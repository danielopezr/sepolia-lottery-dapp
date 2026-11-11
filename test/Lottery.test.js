import { expect } from "chai";
import { network } from "hardhat";

const { ethers, networkHelpers } = await network.getOrCreate();

describe("Lottery", function () {
  async function deployLottery() {
    const token = await ethers.deployContract("LotteryToken");
    const lottery = await ethers.deployContract("Lottery", [await token.getAddress()]);
    return { token, lottery };
  }

  it("links to the deployed LotteryToken", async function () {
    const { token, lottery } = await networkHelpers.loadFixture(deployLottery);

    expect(await lottery.token()).to.equal(await token.getAddress());
  });

  it("rejects the zero address as token", async function () {
    await expect(ethers.deployContract("Lottery", [ethers.ZeroAddress])).to.be.revertedWith(
      "Invalid token address",
    );
  });
});
