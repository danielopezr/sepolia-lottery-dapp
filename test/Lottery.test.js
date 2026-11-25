import { expect } from "chai";
import { network } from "hardhat";

const { ethers, networkHelpers } = await network.getOrCreate();

const LOT = (amount) => ethers.parseUnits(String(amount), 18);

describe("Lottery", function () {
  async function deployLottery() {
    const [deployer, player, otherPlayer] = await ethers.getSigners();
    const token = await ethers.deployContract("LotteryToken");
    const ticketNFT = await ethers.deployContract("TicketNFT");
    const lottery = await ethers.deployContract("Lottery", [
      await token.getAddress(),
      await ticketNFT.getAddress(),
    ]);
    // Same order as on Sepolia: only the lottery may mint tickets.
    await ticketNFT.transferOwnership(await lottery.getAddress());
    return { token, ticketNFT, lottery, deployer, player, otherPlayer };
  }

  /** Buys `tokens` LOT for `signer` and approves the lottery to spend `approved` LOT. */
  async function fund(token, lottery, signer, tokens, approved = tokens) {
    const price = await token.TOKEN_PRICE();
    await token.connect(signer).buyTokens(tokens, { value: price * BigInt(tokens) });
    await token.connect(signer).approve(await lottery.getAddress(), LOT(approved));
  }

  describe("deployment", function () {
    it("links to the deployed token and ticket NFT", async function () {
      const { token, ticketNFT, lottery } = await networkHelpers.loadFixture(deployLottery);

      expect(await lottery.token()).to.equal(await token.getAddress());
      expect(await lottery.ticketNFT()).to.equal(await ticketNFT.getAddress());
    });

    it("rejects zero addresses", async function () {
      const { token } = await networkHelpers.loadFixture(deployLottery);

      await expect(
        ethers.deployContract("Lottery", [ethers.ZeroAddress, await token.getAddress()]),
      ).to.be.revertedWith("Invalid token address");
      await expect(
        ethers.deployContract("Lottery", [await token.getAddress(), ethers.ZeroAddress]),
      ).to.be.revertedWith("Invalid ticket NFT address");
    });

    it("starts with no tickets and an empty prize pool", async function () {
      const { lottery, player } = await networkHelpers.loadFixture(deployLottery);

      expect(await lottery.nextTicketId()).to.equal(1n);
      expect(await lottery.prizePool()).to.equal(0n);
      expect(await lottery.getTickets(player.address)).to.deep.equal([]);
    });

    it("prices tickets in LOT base units", async function () {
      const { lottery } = await networkHelpers.loadFixture(deployLottery);

      expect(await lottery.TICKET_PRICE_TOKENS()).to.equal(10n);
      expect(await lottery.ticketPriceInUnits()).to.equal(LOT(10));
    });
  });

  describe("buyTickets", function () {
    it("charges LOT, mints one NFT per ticket and grows the prize pool", async function () {
      const { token, ticketNFT, lottery, player } = await networkHelpers.loadFixture(deployLottery);
      await fund(token, lottery, player, 30);

      const tx = await lottery.connect(player).buyTickets(3);

      await expect(tx).to.emit(lottery, "TicketsPurchased").withArgs(player.address, 3, LOT(30));
      await expect(tx).to.changeTokenBalances(
        ethers,
        token,
        [player, lottery],
        [-LOT(30), LOT(30)],
      );

      expect(await lottery.getTickets(player.address)).to.deep.equal([1n, 2n, 3n]);
      expect(await lottery.prizePool()).to.equal(LOT(30));
      expect(await lottery.nextTicketId()).to.equal(4n);
      for (const id of [1, 2, 3]) {
        expect(await ticketNFT.ownerOf(id)).to.equal(player.address);
        const ticket = await lottery.tickets(id);
        expect(ticket.buyer).to.equal(player.address);
      }
    });

    it("keeps numbering tickets across buyers", async function () {
      const { token, lottery, player, otherPlayer } =
        await networkHelpers.loadFixture(deployLottery);
      await fund(token, lottery, player, 20);
      await fund(token, lottery, otherPlayer, 10);

      await lottery.connect(player).buyTickets(2);
      await lottery.connect(otherPlayer).buyTickets(1);

      expect(await lottery.getTickets(player.address)).to.deep.equal([1n, 2n]);
      expect(await lottery.getTickets(otherPlayer.address)).to.deep.equal([3n]);
    });

    it("rejects zero tickets", async function () {
      const { lottery, player } = await networkHelpers.loadFixture(deployLottery);

      await expect(lottery.connect(player).buyTickets(0)).to.be.revertedWith(
        "Must buy at least one ticket",
      );
    });

    it("rejects more than 5 tickets in one purchase", async function () {
      const { token, lottery, player } = await networkHelpers.loadFixture(deployLottery);
      await fund(token, lottery, player, 60);

      await expect(lottery.connect(player).buyTickets(6)).to.be.revertedWith(
        "Max 5 tickets per purchase",
      );
    });

    it("rejects a buyer without enough LOT", async function () {
      const { token, lottery, player } = await networkHelpers.loadFixture(deployLottery);
      await fund(token, lottery, player, 5, 10);

      await expect(lottery.connect(player).buyTickets(1)).to.be.revertedWith(
        "Insufficient LOT balance",
      );
    });

    it("rejects a purchase that was not approved first", async function () {
      const { token, lottery, player } = await networkHelpers.loadFixture(deployLottery);
      await fund(token, lottery, player, 20, 10);

      await expect(lottery.connect(player).buyTickets(2)).to.be.revertedWith(
        "Insufficient allowance",
      );
    });

    it("rejects sales until TicketNFT belongs to the lottery", async function () {
      const [, player] = await ethers.getSigners();
      const token = await ethers.deployContract("LotteryToken");
      const ticketNFT = await ethers.deployContract("TicketNFT");
      const lottery = await ethers.deployContract("Lottery", [
        await token.getAddress(),
        await ticketNFT.getAddress(),
      ]);
      await fund(token, lottery, player, 10);

      await expect(lottery.connect(player).buyTickets(1)).to.be.revertedWith(
        "TicketNFT ownership must be transferred to the lottery",
      );
    });
  });

  describe("drawWinner", function () {
    it("can only be run by the owner", async function () {
      const { token, lottery, player } = await networkHelpers.loadFixture(deployLottery);
      await fund(token, lottery, player, 10);
      await lottery.connect(player).buyTickets(1);

      expect(await lottery.owner()).to.equal((await ethers.getSigners())[0].address);
      await expect(lottery.connect(player).drawWinner())
        .to.be.revertedWithCustomError(lottery, "OwnableUnauthorizedAccount")
        .withArgs(player.address);
    });

    it("needs at least one ticket sold", async function () {
      const { lottery } = await networkHelpers.loadFixture(deployLottery);

      await expect(lottery.drawWinner()).to.be.revertedWith("No tickets sold");
    });

    it("pays the whole prize pool to the winning ticket", async function () {
      const { token, ticketNFT, lottery, player, otherPlayer } =
        await networkHelpers.loadFixture(deployLottery);
      await fund(token, lottery, player, 30);
      await fund(token, lottery, otherPlayer, 20);
      await lottery.connect(player).buyTickets(3);
      await lottery.connect(otherPlayer).buyTickets(2);

      const tx = await lottery.drawWinner();

      const ticketId = await lottery.winningTicket();
      const winner = await lottery.winner();
      expect(ticketId).to.be.within(1n, 5n);
      expect(winner).to.equal(await ticketNFT.ownerOf(ticketId));
      await expect(tx).to.emit(lottery, "WinnerSelected").withArgs(ticketId, winner, LOT(50));
      await expect(tx).to.changeTokenBalances(ethers, token, [lottery, winner], [-LOT(50), LOT(50)]);
      expect(await lottery.drawCompleted()).to.equal(true);
      expect(await lottery.prizePaid()).to.equal(LOT(50));
      expect(await lottery.prizePool()).to.equal(0n);
    });

    it("pays the current NFT holder, not the original buyer", async function () {
      const { token, ticketNFT, lottery, player, otherPlayer } =
        await networkHelpers.loadFixture(deployLottery);
      await fund(token, lottery, player, 10);
      await lottery.connect(player).buyTickets(1);
      await ticketNFT.connect(player).transferFrom(player.address, otherPlayer.address, 1);

      await lottery.drawWinner();

      expect(await lottery.winner()).to.equal(otherPlayer.address);
      expect(await token.balanceOf(otherPlayer.address)).to.equal(LOT(10));
      expect((await lottery.tickets(1)).buyer).to.equal(player.address);
    });

    it("cannot pay the prize twice", async function () {
      const { token, lottery, player } = await networkHelpers.loadFixture(deployLottery);
      await fund(token, lottery, player, 10);
      await lottery.connect(player).buyTickets(1);
      await lottery.drawWinner();

      await expect(lottery.drawWinner()).to.be.revertedWith("Draw already completed");
    });

    it("closes ticket sales after the draw", async function () {
      const { token, lottery, player } = await networkHelpers.loadFixture(deployLottery);
      await fund(token, lottery, player, 20);
      await lottery.connect(player).buyTickets(1);
      await lottery.drawWinner();

      await expect(lottery.connect(player).buyTickets(1)).to.be.revertedWith(
        "The lottery has already been drawn",
      );
    });
  });
});
