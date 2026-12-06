# Deploying to Sepolia

The contracts are deployed from [Remix](https://remix.ethereum.org) and signed with
MetaMask, so no private key or seed phrase ever touches this repository.

## 1. Get Sepolia test ETH

1. In MetaMask, select **Ethereum Sepolia** and copy your public address (`0x…`).
2. Request test ETH from the
   [Google Cloud Web3 faucet](https://cloud.google.com/application/web3/faucet/ethereum/sepolia)
   (0.05 ETH per day). Alternative: the [Sepolia PoW faucet](https://sepolia-faucet.pk910.de/).
3. Wait until the balance shows up in MetaMask. About 0.05 ETH covers the deployment and a
   full demo (the demo alone buys 20 LOT = 0.02 ETH), as long as you lower the network fee
   as explained in the next section.

### Lower the network fee before confirming

Deploying a contract uses a lot of gas (9 to 15 million units each), and MetaMask's default
priority fee on Sepolia (1.5 gwei) makes one deployment cost around 0.01–0.02 ETH. The real
base fee on Sepolia is almost zero, so on every confirmation open **Network fee → Advanced**,
set the **priority fee to 0.01 gwei** and save. With that, each deployment costs well under
0.001 ETH.

## 2. Open and compile the contracts in Remix

1. In Remix, clone this repository into a new workspace
   (`https://github.com/danielopezr/sepolia-lottery-dapp`).
2. In **Solidity Compiler**, select compiler **0.8.28** and compile `contracts/Lottery.sol`
   (it also compiles `LotteryToken.sol` and `TicketNFT.sol`). Remix downloads the
   OpenZeppelin imports automatically.

## 3. Deploy, in this order

In **Deploy & Run Transactions**, choose the MetaMask environment (**Injected Provider -
MetaMask**, shown as **Browser Extension → Sepolia Testnet - MetaMask** in recent Remix
versions) and check that the network is Sepolia (chain id `11155111`). Pick each contract in
the contract list (they appear as `LotteryToken`, `TicketNFT` and `Lottery`, compiled from
`Lottery.sol`). Every step opens MetaMask to confirm.

If Remix's gas estimate fails, switch **Gas limit** to *custom* and enter 14000000 for
`LotteryToken` and `TicketNFT` and 15500000 for `Lottery` (Sepolia allows up to about
16.7 million per transaction). If Remix shows *creation of … errored* after you confirmed,
check your address on Etherscan before trying again: the contract may already be deployed.

1. Deploy `LotteryToken`.
2. Deploy `TicketNFT`.
3. Deploy `Lottery` with the constructor arguments `tokenAddress, ticketNFTAddress`
   (the two addresses above, in that order).
4. On `TicketNFT`, call `transferOwnership(lotteryAddress)`.
5. Check that `TicketNFT.owner()` returns the `Lottery` address. Until then, ticket sales
   are rejected.

The account that deploys `Lottery` is its owner (admin): only it can run the draw.

## 4. Connect the frontend

Copy the three **contract addresses** (not transaction hashes) into
`frontend/src/contracts.js` → `ADDRESSES`, then run the frontend:

```bash
cd frontend
npm install
npm run dev
```

Open exactly <http://localhost:5173/> in the browser that has MetaMask.

## Notes

- This version runs a single round: after the draw no more tickets can be sold. To play
  again, deploy a new set of contracts.
- The draw is irreversible. Leave it for the end of the demo.
- Only share public addresses. Never share a seed phrase, a private key or real funds.
