// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";
import {ReentrancyGuard} from "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import {Pausable} from "@openzeppelin/contracts/utils/Pausable.sol";
import {LotteryToken} from "./LotteryToken.sol";
import {TicketNFT} from "./TicketNFT.sol";

/**
 * @title Lottery
 * @notice Sells lottery tickets paid with LOT, mints each ticket as a TicketNFT
 *         and lets the owner draw one winner, who receives the whole prize pool.
 *
 *         Team improvements over the base version:
 *         1. The owner can pause and resume ticket sales (OpenZeppelin Pausable).
 *         2. Each wallet can buy at most MAX_TICKETS_PER_WALLET tickets in total,
 *            and `remainingTickets` tells how many it can still buy.
 *
 * @dev ACADEMIC USE ONLY: the winner is picked with block data, which is NOT a
 *      secure source of randomness. Never use this contract with real money.
 *      This version runs a single round: after the draw, the lottery is closed.
 */
contract Lottery is Ownable, ReentrancyGuard, Pausable {
    LotteryToken public immutable token;
    TicketNFT public immutable ticketNFT;

    uint256 public constant TICKET_PRICE_TOKENS = 10;
    uint256 public constant MAX_TICKETS_PER_PURCHASE = 5;
    uint256 public constant MAX_TICKETS_PER_WALLET = 10;

    /// @notice Number that the next ticket sold will get (tickets start at 1).
    uint256 public nextTicketId = 1;

    /// @notice LOT collected from ticket sales, in base units (18 decimals).
    uint256 public prizePool;

    // Draw result (single round).
    bool public drawCompleted;
    uint256 public winningTicket;
    address public winner;
    uint256 public prizePaid; // LOT base units.

    struct Ticket {
        uint256 id;
        address buyer; // Original buyer, even if the NFT is transferred later.
    }

    mapping(uint256 => Ticket) public tickets;
    mapping(address => uint256[]) private ticketsByBuyer;

    event TicketsPurchased(address indexed buyer, uint256 quantity, uint256 totalCost);
    event WinnerSelected(uint256 indexed ticketId, address indexed winner, uint256 prize);

    constructor(address tokenAddress, address ticketNFTAddress) Ownable(msg.sender) {
        require(tokenAddress != address(0), "Invalid token address");
        require(ticketNFTAddress != address(0), "Invalid ticket NFT address");

        token = LotteryToken(tokenAddress);
        ticketNFT = TicketNFT(ticketNFTAddress);
    }

    /// @notice Price of one ticket in LOT base units.
    function ticketPriceInUnits() public view returns (uint256) {
        return TICKET_PRICE_TOKENS * 10 ** token.decimals();
    }

    /// @notice Number of tickets sold so far.
    function totalTickets() public view returns (uint256) {
        return nextTicketId - 1;
    }

    /**
     * @notice Buys between 1 and MAX_TICKETS_PER_PURCHASE tickets.
     * @dev The buyer must first call `approve(lotteryAddress, cost)` on
     *      LotteryToken so this contract can pull the LOT with `transferFrom`.
     */
    function buyTickets(uint256 quantity) external nonReentrant whenNotPaused {
        require(!drawCompleted, "The lottery has already been drawn");
        require(quantity > 0, "Must buy at least one ticket");
        require(quantity <= MAX_TICKETS_PER_PURCHASE, "Max 5 tickets per purchase");
        require(
            ticketsByBuyer[msg.sender].length + quantity <= MAX_TICKETS_PER_WALLET,
            "Wallet ticket limit reached"
        );
        require(
            ticketNFT.owner() == address(this),
            "TicketNFT ownership must be transferred to the lottery"
        );

        uint256 totalCost = quantity * ticketPriceInUnits();
        require(token.balanceOf(msg.sender) >= totalCost, "Insufficient LOT balance");
        require(token.allowance(msg.sender, address(this)) >= totalCost, "Insufficient allowance");
        require(token.transferFrom(msg.sender, address(this), totalCost), "LOT transfer failed");

        for (uint256 i = 0; i < quantity; i++) {
            uint256 ticketId = nextTicketId;
            tickets[ticketId] = Ticket({id: ticketId, buyer: msg.sender});
            ticketsByBuyer[msg.sender].push(ticketId);
            ticketNFT.mintTicket(msg.sender, ticketId);
            nextTicketId++;
        }

        prizePool += totalCost;
        emit TicketsPurchased(msg.sender, quantity, totalCost);
    }

    /// @notice Ticket numbers originally bought by `buyer`.
    function getTickets(address buyer) external view returns (uint256[] memory) {
        return ticketsByBuyer[buyer];
    }

    /// @notice How many more tickets `account` can buy before reaching the wallet limit.
    function remainingTickets(address account) external view returns (uint256) {
        return MAX_TICKETS_PER_WALLET - ticketsByBuyer[account].length;
    }

    /// @notice Stops ticket sales (for example, while something is being checked).
    function pause() external onlyOwner {
        _pause();
    }

    /// @notice Resumes ticket sales.
    function unpause() external onlyOwner {
        _unpause();
    }

    /**
     * @notice Picks the winning ticket and pays the whole prize pool to the
     *         CURRENT holder of that ticket NFT. Can only run once.
     * @dev NOT SECURE: block.prevrandao and block.timestamp can be influenced,
     *      and whoever decides when to call this can affect the result.
     *      A real lottery would use a verifiable randomness source (e.g. Chainlink VRF).
     */
    function drawWinner() external onlyOwner nonReentrant {
        require(!drawCompleted, "Draw already completed");

        uint256 ticketCount = totalTickets();
        require(ticketCount > 0, "No tickets sold");
        uint256 prize = prizePool;
        require(prize > 0, "Prize pool is empty");

        uint256 seed = uint256(
            keccak256(
                abi.encodePacked(
                    block.prevrandao,
                    block.timestamp,
                    block.number,
                    address(this),
                    ticketCount
                )
            )
        );
        uint256 ticketId = (seed % ticketCount) + 1;
        address receiver = ticketNFT.ownerOf(ticketId);

        // Effects before the interaction (checks-effects-interactions).
        drawCompleted = true;
        winningTicket = ticketId;
        winner = receiver;
        prizePaid = prize;
        prizePool = 0;

        require(token.transfer(receiver, prize), "Prize transfer failed");
        emit WinnerSelected(ticketId, receiver, prize);
    }
}
