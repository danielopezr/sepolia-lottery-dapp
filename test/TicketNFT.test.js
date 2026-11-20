import { expect } from "chai";
import { network } from "hardhat";

const { ethers, networkHelpers } = await network.getOrCreate();

describe("TicketNFT", function () {
  async function deployTicketNFT() {
    const [deployer, minter, player] = await ethers.getSigners();
    const ticketNFT = await ethers.deployContract("TicketNFT");
    return { ticketNFT, deployer, minter, player };
  }

  it("has the lottery ticket name and symbol", async function () {
    const { ticketNFT } = await networkHelpers.loadFixture(deployTicketNFT);

    expect(await ticketNFT.name()).to.equal("Lottery Ticket");
    expect(await ticketNFT.symbol()).to.equal("TIX");
  });

  it("lets the owner mint a ticket", async function () {
    const { ticketNFT, player } = await networkHelpers.loadFixture(deployTicketNFT);

    await expect(ticketNFT.mintTicket(player.address, 1))
      .to.emit(ticketNFT, "TicketMinted")
      .withArgs(player.address, 1);
    expect(await ticketNFT.ownerOf(1)).to.equal(player.address);
  });

  it("stops anyone else from minting", async function () {
    const { ticketNFT, player } = await networkHelpers.loadFixture(deployTicketNFT);

    await expect(ticketNFT.connect(player).mintTicket(player.address, 1))
      .to.be.revertedWithCustomError(ticketNFT, "OwnableUnauthorizedAccount")
      .withArgs(player.address);
  });

  it("hands minting rights over with transferOwnership", async function () {
    const { ticketNFT, deployer, minter, player } =
      await networkHelpers.loadFixture(deployTicketNFT);

    await ticketNFT.transferOwnership(minter.address);

    await expect(ticketNFT.mintTicket(player.address, 1)).to.be.revertedWithCustomError(
      ticketNFT,
      "OwnableUnauthorizedAccount",
    ).withArgs(deployer.address);
    await ticketNFT.connect(minter).mintTicket(player.address, 1);
    expect(await ticketNFT.ownerOf(1)).to.equal(player.address);
  });
});
