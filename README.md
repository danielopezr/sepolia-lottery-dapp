# Sepolia Lottery DApp

A decentralized lottery built with Solidity for the Ethereum Sepolia testnet: players buy an
ERC-20 token (LOT) with test ETH and use it to buy lottery tickets.

Academic project for the Blockchain course at Universidad de Antioquia. It only runs on
Sepolia; test ETH has no real value and this must never be deployed to Mainnet.

## Contracts

| Contract | Standard | Role |
|---|---|---|
| `LotteryToken` | ERC-20 | LOT token, sold for test ETH at a fixed price (1 LOT = 0.001 ETH) |
| `TicketNFT` | ERC-721 | One NFT per ticket; only the `Lottery` contract can mint |
| `Lottery` | — | Sells tickets for LOT (10 LOT each, up to 5 per purchase), keeps the prize pool and runs the draw |

How a round works:

1. A player buys LOT with test ETH (`LotteryToken.buyTokens`). The ETH stays in the token
   contract and LOT cannot be sold back.
2. The player approves the lottery to spend their LOT (`LotteryToken.approve`).
3. The player buys tickets (`Lottery.buyTickets`): the lottery pulls the LOT with
   `transferFrom`, mints one NFT per ticket and adds the LOT to the prize pool.
4. The owner draws the winner (`Lottery.drawWinner`). The whole prize pool goes to the
   **current holder** of the winning ticket NFT. The draw can only happen once and closes
   the round.

> **Randomness disclaimer.** The winner is picked from block data (`prevrandao`,
> `timestamp`, `number`). This is **not secure**: validators and whoever triggers the draw
> can influence the result. It is acceptable for this academic project only; a real
> lottery would need a verifiable randomness source such as Chainlink VRF.

Built on [OpenZeppelin Contracts 5.7](https://docs.openzeppelin.com/contracts/5.x).

## Getting started

Requirements: Node.js 22 or newer.

```bash
npm install
npm test        # compiles the contracts and runs the test suite
```

## License

[MIT](LICENSE)
