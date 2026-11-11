import { defineConfig } from "hardhat/config";
import hardhatToolboxMochaEthers from "@nomicfoundation/hardhat-toolbox-mocha-ethers";

// Hardhat is only used to compile and test locally.
// Deployment to Sepolia is done from Remix with MetaMask (see docs/deployment.md),
// so no private key ever lives in this repository.
export default defineConfig({
  plugins: [hardhatToolboxMochaEthers],
  solidity: {
    version: "0.8.28",
  },
});
