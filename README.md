# Sepolia Lottery DApp

A decentralized lottery built with Solidity for the Ethereum Sepolia testnet: players buy an
ERC-20 token (LOT) with test ETH and use it to buy lottery tickets.

Academic project for the Blockchain course at Universidad de Antioquia. It only runs on
Sepolia; test ETH has no real value and this must never be deployed to Mainnet.

![Sepolia Lottery frontend](docs/screenshot.jpg)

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

## Improvements

On top of the base lottery built in class, `Lottery` adds two functional improvements:

1. **Pause and resume ticket sales.** The owner can call `pause()` and `unpause()`
   (OpenZeppelin `Pausable`). While paused, `buyTickets` reverts with `EnforcedPause`;
   buying LOT and the rest of the contract keep working. `paused()` tells the current state.
2. **Ticket limit per wallet.** Besides the 5-tickets-per-purchase limit, each wallet can
   buy at most `MAX_TICKETS_PER_WALLET` (10) tickets in total. `remainingTickets(address)`
   returns how many it can still buy. The limit counts the original buyer, so transferring a
   ticket NFT does not free a slot.

Both are covered in `test/LotteryImprovements.test.js`.

> **Randomness disclaimer.** The winner is picked from block data (`prevrandao`,
> `timestamp`, `number`). This is **not secure**: validators and whoever triggers the draw
> can influence the result. It is acceptable for this academic project only; a real
> lottery would need a verifiable randomness source such as Chainlink VRF.

Built on [OpenZeppelin Contracts 5.7](https://docs.openzeppelin.com/contracts/5.x).

## Project structure

```
contracts/   LotteryToken.sol · TicketNFT.sol · Lottery.sol
test/        Hardhat test suite (Mocha + ethers)
frontend/    Vite + ethers.js web app that talks to the contracts through MetaMask
docs/        Deployment guide and screenshot
```

## Getting started

Requirements: Node.js 22 or newer, and MetaMask for the frontend.

```bash
npm install
npm test        # compiles the contracts and runs the test suite
```

### Frontend

```bash
cd frontend
npm install
npm run dev     # http://localhost:5173/
```

Set the deployed contract addresses in `frontend/src/contracts.js`. The app checks that
MetaMask is on Sepolia, reads balances, tickets, prize pool and winner from the chain, and
sends the main transactions: buy LOT, approve, buy tickets and, for the owner, pause or
resume sales and run the draw.

The interface is available in English and Spanish (EN/ES switch in the header). The
"Improvements" section shows both improvements: the owner's pause/resume control and
the ticket limit per wallet, read on-chain with `remainingTickets` (configured in
`frontend/src/improvement.js`).

### Deployment

The contracts are deployed on Sepolia (chain id `11155111`):

| Contract | Address |
|---|---|
| `LotteryToken` (LOT) | [`0xa627aB58De9149833F6154033Ec18D4F07A12F79`](https://sepolia.etherscan.io/address/0xa627aB58De9149833F6154033Ec18D4F07A12F79) |
| `TicketNFT` (TIX) | [`0x5Cd9f1C359125D5B48D8eF8bAd3F3270c74ce832`](https://sepolia.etherscan.io/address/0x5Cd9f1C359125D5B48D8eF8bAd3F3270c74ce832) |
| `Lottery` | [`0x3e481283D7D8f2565860ce8e7C1Bc439c3cec777`](https://sepolia.etherscan.io/address/0x3e481283D7D8f2565860ce8e7C1Bc439c3cec777) |

`TicketNFT` is owned by `Lottery`, so only the lottery can mint tickets. The contracts were
deployed from Remix with MetaMask; see [docs/deployment.md](docs/deployment.md) to deploy
your own set.

## License

[MIT](LICENSE)
