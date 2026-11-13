// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {LotteryToken} from "./LotteryToken.sol";

/**
 * @title Lottery
 * @notice Main lottery logic: links to the deployed LotteryToken and defines
 *         how tickets are priced and stored. Ticket sales are added next.
 */
contract Lottery {
    LotteryToken public immutable token;

    uint256 public constant TICKET_PRICE_TOKENS = 10;
    uint256 public constant MAX_TICKETS_PER_PURCHASE = 5;

    /// @notice Number that the next ticket sold will get (tickets start at 1).
    uint256 public nextTicketId = 1;

    /// @notice LOT collected from ticket sales, in base units (18 decimals).
    uint256 public prizePool;

    struct Ticket {
        uint256 id;
        address buyer;
    }

    mapping(uint256 => Ticket) public tickets;
    mapping(address => uint256[]) private ticketsByBuyer;

    constructor(address tokenAddress) {
        require(tokenAddress != address(0), "Invalid token address");
        token = LotteryToken(tokenAddress);
    }

    /// @notice Price of one ticket in LOT base units.
    function ticketPriceInUnits() public view returns (uint256) {
        return TICKET_PRICE_TOKENS * 10 ** token.decimals();
    }

    /// @notice Ticket numbers originally bought by `buyer`.
    function getTickets(address buyer) external view returns (uint256[] memory) {
        return ticketsByBuyer[buyer];
    }
}
