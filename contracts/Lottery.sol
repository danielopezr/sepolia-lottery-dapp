// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {LotteryToken} from "./LotteryToken.sol";

/**
 * @title Lottery
 * @notice Main lottery logic. For now it only links to the already deployed
 *         LotteryToken; ticket sales are added next.
 */
contract Lottery {
    LotteryToken public immutable token;

    constructor(address tokenAddress) {
        require(tokenAddress != address(0), "Invalid token address");
        token = LotteryToken(tokenAddress);
    }
}
