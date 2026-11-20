// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {ERC721} from "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title TicketNFT
 * @notice Every lottery ticket is an ERC-721 token whose id is the ticket number.
 * @dev After deployment, ownership is transferred to the Lottery contract
 *      (`transferOwnership(lotteryAddress)`), so only the lottery can mint tickets.
 */
contract TicketNFT is ERC721, Ownable {
    event TicketMinted(address indexed buyer, uint256 indexed ticketId);

    constructor() ERC721("Lottery Ticket", "TIX") Ownable(msg.sender) {}

    function mintTicket(address buyer, uint256 ticketId) external onlyOwner {
        _safeMint(buyer, ticketId);
        emit TicketMinted(buyer, ticketId);
    }
}
