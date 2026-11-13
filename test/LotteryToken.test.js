import { expect } from "chai";
import { network } from "hardhat";

const { ethers, networkHelpers } = await network.getOrCreate();

describe("LotteryToken", function () {
  async function deployToken() {
    const [deployer, buyer] = await ethers.getSigners();
    const token = await ethers.deployContract("LotteryToken");
    return { token, deployer, buyer };
  }

  it("mints the whole supply to the contract itself", async function () {
    const { token } = await networkHelpers.loadFixture(deployToken);
    const supply = ethers.parseUnits("1000000", 18);

    expect(await token.totalSupply()).to.equal(supply);
    expect(await token.balanceOf(await token.getAddress())).to.equal(supply);
    expect(await token.availableTokens()).to.equal(1_000_000n);
  });

  it("uses 18 decimals and prices LOT in wei", async function () {
    const { token } = await networkHelpers.loadFixture(deployToken);

    expect(await token.decimals()).to.equal(18n);
    expect(await token.TOKEN_PRICE()).to.equal(10n ** 15n); // 0.001 ether
  });

  it("sells LOT for the exact ETH price", async function () {
    const { token, buyer } = await networkHelpers.loadFixture(deployToken);
    const cost = (await token.TOKEN_PRICE()) * 5n;

    await expect(token.connect(buyer).buyTokens(5, { value: cost }))
      .to.emit(token, "TokensPurchased")
      .withArgs(buyer.address, 5, cost);

    expect(await token.balanceOf(buyer.address)).to.equal(ethers.parseUnits("5", 18));
    expect(await token.availableTokens()).to.equal(999_995n);
  });

  it("keeps the ETH paid inside the token contract", async function () {
    const { token, buyer } = await networkHelpers.loadFixture(deployToken);
    const cost = (await token.TOKEN_PRICE()) * 3n;

    await expect(token.connect(buyer).buyTokens(3, { value: cost })).to.changeEtherBalances(
      ethers,
      [buyer, token],
      [-cost, cost],
    );
  });

  it("rejects an incorrect ETH amount", async function () {
    const { token, buyer } = await networkHelpers.loadFixture(deployToken);

    await expect(
      token.connect(buyer).buyTokens(5, { value: ethers.parseEther("0.001") }),
    ).to.be.revertedWith("Incorrect ETH amount");
  });

  it("rejects buying zero tokens", async function () {
    const { token, buyer } = await networkHelpers.loadFixture(deployToken);

    await expect(token.connect(buyer).buyTokens(0)).to.be.revertedWith(
      "Amount must be greater than zero",
    );
  });
});
