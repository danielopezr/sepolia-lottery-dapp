// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {LotteryToken} from "./LotteryToken.sol";
import {TicketNFT} from "./TicketNFT.sol";

/**
 * @title Lottery
 * @notice Sells lottery tickets paid with LOT. Each ticket is minted as a
 *         TicketNFT and the LOT paid goes to the prize pool.
 */
contract Lottery {
    LotteryToken public immutable token;
    TicketNFT public immutable ticketNFT;

    uint256 public constant TICKET_PRICE_TOKENS = 10;
    uint256 public constant MAX_TICKETS_PER_PURCHASE = 5;

    /// @notice Number that the next ticket sold will get (tickets start at 1).
    uint256 public nextTicketId = 1;

    /// @notice LOT collected from ticket sales, in base units (18 decimals).
    uint256 public prizePool;

    struct Ticket {
        uint256 id;
        address buyer; // Original buyer, even if the NFT is transferred later.
    }

    mapping(uint256 => Ticket) public tickets;
    mapping(address => uint256[]) private ticketsByBuyer;

    event TicketsPurchased(address indexed buyer, uint256 quantity, uint256 totalCost);

    constructor(address tokenAddress, address ticketNFTAddress) {
        require(tokenAddress != address(0), "Invalid token address");
        require(ticketNFTAddress != address(0), "Invalid ticket NFT address");

        token = LotteryToken(tokenAddress);
        ticketNFT = TicketNFT(ticketNFTAddress);
    }

    /// @notice Price of one ticket in LOT base units.
    function ticketPriceInUnits() public view returns (uint256) {
        return TICKET_PRICE_TOKENS * 10 ** token.decimals();
    }

    /**
     * @notice Buys between 1 and MAX_TICKETS_PER_PURCHASE tickets.
     * @dev The buyer must first call `approve(lotteryAddress, cost)` on
     *      LotteryToken so this contract can pull the LOT with `transferFrom`.
     */
    function buyTickets(uint256 quantity) external {
        require(quantity > 0, "Must buy at least one ticket");
        require(quantity <= MAX_TICKETS_PER_PURCHASE, "Max 5 tickets per purchase");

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
}
