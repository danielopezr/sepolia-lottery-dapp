import { expect } from "chai";
import { network } from "hardhat";

const { ethers, networkHelpers } = await network.getOrCreate();

describe("Lottery", function () {
  async function deployLottery() {
    const [deployer, player] = await ethers.getSigners();
    const token = await ethers.deployContract("LotteryToken");
    const lottery = await ethers.deployContract("Lottery", [await token.getAddress()]);
    return { token, lottery, deployer, player };
  }

  describe("deployment", function () {
    it("links to the deployed LotteryToken", async function () {
      const { token, lottery } = await networkHelpers.loadFixture(deployLottery);

      expect(await lottery.token()).to.equal(await token.getAddress());
    });

    it("rejects the zero address as token", async function () {
      await expect(ethers.deployContract("Lottery", [ethers.ZeroAddress])).to.be.revertedWith(
        "Invalid token address",
      );
    });

    it("starts with no tickets and an empty prize pool", async function () {
      const { lottery, player } = await networkHelpers.loadFixture(deployLottery);

      expect(await lottery.nextTicketId()).to.equal(1n);
      expect(await lottery.prizePool()).to.equal(0n);
      expect(await lottery.getTickets(player.address)).to.deep.equal([]);
    });
  });

  describe("ticket price", function () {
    it("is expressed in LOT base units", async function () {
      const { lottery } = await networkHelpers.loadFixture(deployLottery);

      expect(await lottery.TICKET_PRICE_TOKENS()).to.equal(10n);
      expect(await lottery.ticketPriceInUnits()).to.equal(ethers.parseUnits("10", 18));
    });
  });
});
