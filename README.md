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
| `Lottery` | — | Sells tickets for LOT (10 LOT each, up to 5 per purchase) and keeps the prize pool |

Buying a ticket follows the ERC-20 allowance flow: the player calls `approve` on
`LotteryToken`, then `buyTickets` on `Lottery`, which pulls the LOT with `transferFrom`
and mints the ticket NFTs.

Built on [OpenZeppelin Contracts 5.7](https://docs.openzeppelin.com/contracts/5.x).

## Getting started

Requirements: Node.js 22 or newer.

```bash
npm install
npm test        # compiles the contracts and runs the test suite
```

## License

[MIT](LICENSE)
