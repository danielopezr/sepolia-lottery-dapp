// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {ERC20} from "@openzeppelin/contracts/token/ERC20/ERC20.sol";

/**
 * @title LotteryToken
 * @notice ERC-20 token (LOT) used to pay for lottery tickets.
 * @dev The whole supply is minted to this contract, which works as the token
 *      inventory and sells LOT for Sepolia test ETH at a fixed price.
 *      Tokens cannot be sold back for ETH: the ETH stays in the contract.
 */
contract LotteryToken is ERC20 {
    uint256 public constant TOKEN_PRICE = 0.001 ether;
    uint256 public constant INITIAL_SUPPLY = 1_000_000;

    event TokensPurchased(address indexed buyer, uint256 tokenAmount, uint256 ethPaid);

    constructor() ERC20("Lottery Token", "LOT") {
        // LOT uses 18 decimals, like ETH: 1 LOT = 10**18 base units.
        _mint(address(this), INITIAL_SUPPLY * 10 ** decimals());
    }

    /**
     * @notice Buys `tokenAmount` whole LOT paying exactly `tokenAmount * TOKEN_PRICE`.
     */
    function buyTokens(uint256 tokenAmount) external payable {
        require(tokenAmount > 0, "Amount must be greater than zero");
        require(msg.value == tokenAmount * TOKEN_PRICE, "Incorrect ETH amount");

        uint256 units = tokenAmount * 10 ** decimals();
        require(balanceOf(address(this)) >= units, "Not enough tokens in the contract");

        _transfer(address(this), msg.sender, units);
        emit TokensPurchased(msg.sender, tokenAmount, msg.value);
    }

    /// @notice Whole LOT still available for sale.
    function availableTokens() external view returns (uint256) {
        return balanceOf(address(this)) / 10 ** decimals();
    }
}
