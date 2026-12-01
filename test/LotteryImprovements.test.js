import { expect } from "chai";
import { network } from "hardhat";

const { ethers, networkHelpers } = await network.getOrCreate();

const LOT = (amount) => ethers.parseUnits(String(amount), 18);

describe("Lottery improvements", function () {
  async function deployLottery() {
    const [owner, player, otherPlayer] = await ethers.getSigners();
    const token = await ethers.deployContract("LotteryToken");
    const ticketNFT = await ethers.deployContract("TicketNFT");
    const lottery = await ethers.deployContract("Lottery", [
      await token.getAddress(),
      await ticketNFT.getAddress(),
    ]);
    await ticketNFT.transferOwnership(await lottery.getAddress());

    // Every player starts with 200 LOT already approved for the lottery.
    const price = await token.TOKEN_PRICE();
    for (const signer of [player, otherPlayer]) {
      await token.connect(signer).buyTokens(200, { value: price * 200n });
      await token.connect(signer).approve(await lottery.getAddress(), LOT(200));
    }
    return { token, ticketNFT, lottery, owner, player, otherPlayer };
  }

  describe("1. pause and resume ticket sales", function () {
    it("starts with sales open", async function () {
      const { lottery } = await networkHelpers.loadFixture(deployLottery);

      expect(await lottery.paused()).to.equal(false);
    });

    it("lets the owner pause and resume", async function () {
      const { lottery, owner } = await networkHelpers.loadFixture(deployLottery);

      await expect(lottery.pause()).to.emit(lottery, "Paused").withArgs(owner.address);
      expect(await lottery.paused()).to.equal(true);
      await expect(lottery.unpause()).to.emit(lottery, "Unpaused").withArgs(owner.address);
      expect(await lottery.paused()).to.equal(false);
    });

    it("blocks ticket purchases while paused", async function () {
      const { lottery, player } = await networkHelpers.loadFixture(deployLottery);
      await lottery.pause();

      await expect(lottery.connect(player).buyTickets(1)).to.be.revertedWithCustomError(
        lottery,
        "EnforcedPause",
      );
    });

    it("accepts purchases again after resuming", async function () {
      const { lottery, player } = await networkHelpers.loadFixture(deployLottery);
      await lottery.pause();
      await lottery.unpause();

      await lottery.connect(player).buyTickets(2);

      expect(await lottery.getTickets(player.address)).to.deep.equal([1n, 2n]);
    });

    it("keeps LOT sales open while tickets are paused", async function () {
      const { token, lottery, player } = await networkHelpers.loadFixture(deployLottery);
      await lottery.pause();
      const price = await token.TOKEN_PRICE();

      await expect(token.connect(player).buyTokens(1, { value: price })).to.emit(
        token,
        "TokensPurchased",
      );
    });

    it("can only be used by the owner", async function () {
      const { lottery, player } = await networkHelpers.loadFixture(deployLottery);

      await expect(lottery.connect(player).pause())
        .to.be.revertedWithCustomError(lottery, "OwnableUnauthorizedAccount")
        .withArgs(player.address);
      await lottery.pause();
      await expect(lottery.connect(player).unpause())
        .to.be.revertedWithCustomError(lottery, "OwnableUnauthorizedAccount")
        .withArgs(player.address);
    });
  });

  describe("2. ticket limit per wallet", function () {
    it("allows 10 tickets per wallet", async function () {
      const { lottery, player } = await networkHelpers.loadFixture(deployLottery);

      expect(await lottery.MAX_TICKETS_PER_WALLET()).to.equal(10n);
      expect(await lottery.remainingTickets(player.address)).to.equal(10n);
    });

    it("counts down as the wallet buys tickets", async function () {
      const { lottery, player } = await networkHelpers.loadFixture(deployLottery);

      await lottery.connect(player).buyTickets(3);
      expect(await lottery.remainingTickets(player.address)).to.equal(7n);
      await lottery.connect(player).buyTickets(5);
      expect(await lottery.remainingTickets(player.address)).to.equal(2n);
    });

    it("rejects a purchase that would go over the limit", async function () {
      const { lottery, player } = await networkHelpers.loadFixture(deployLottery);
      await lottery.connect(player).buyTickets(5);
      await lottery.connect(player).buyTickets(4);

      await expect(lottery.connect(player).buyTickets(2)).to.be.revertedWith(
        "Wallet ticket limit reached",
      );
      await lottery.connect(player).buyTickets(1);
      expect(await lottery.remainingTickets(player.address)).to.equal(0n);
      await expect(lottery.connect(player).buyTickets(1)).to.be.revertedWith(
        "Wallet ticket limit reached",
      );
    });

    it("applies the limit to each wallet separately", async function () {
      const { lottery, player, otherPlayer } = await networkHelpers.loadFixture(deployLottery);
      await lottery.connect(player).buyTickets(5);
      await lottery.connect(player).buyTickets(5);

      await lottery.connect(otherPlayer).buyTickets(5);

      expect(await lottery.remainingTickets(otherPlayer.address)).to.equal(5n);
    });

    it("does not free slots when a ticket NFT is transferred", async function () {
      const { ticketNFT, lottery, player, otherPlayer } =
        await networkHelpers.loadFixture(deployLottery);
      await lottery.connect(player).buyTickets(5);
      await lottery.connect(player).buyTickets(5);

      await ticketNFT.connect(player).transferFrom(player.address, otherPlayer.address, 1);

      expect(await lottery.remainingTickets(player.address)).to.equal(0n);
      await expect(lottery.connect(player).buyTickets(1)).to.be.revertedWith(
        "Wallet ticket limit reached",
      );
    });
  });
});
