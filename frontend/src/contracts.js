/**
 * PUBLIC CONTRACT ADDRESSES — replace the three zero addresses after deploying to Sepolia.
 * These are contract addresses, not transaction hashes.
 * Never put private keys or seed phrases in this file.
 */
export const SEPOLIA = {
  chainId: 11155111n,
  chainIdHex: '0xaa36a7',
  name: 'Ethereum Sepolia',
  explorer: 'https://sepolia.etherscan.io',
};

export const ADDRESSES = {
  token: '0x0000000000000000000000000000000000000000', // LotteryToken
  nft: '0x0000000000000000000000000000000000000000', // TicketNFT
  lottery: '0x0000000000000000000000000000000000000000', // Lottery
};

/**
 * Minimal human-readable ABIs (ethers v6): only the functions the interface uses.
 * If a function name, its parameters or its return type change in Solidity, update it here.
 */
export const TOKEN_ABI = [
  'function TOKEN_PRICE() view returns (uint256)',
  'function decimals() view returns (uint8)',
  'function symbol() view returns (string)',
  'function balanceOf(address) view returns (uint256)',
  'function allowance(address owner, address spender) view returns (uint256)',
  'function buyTokens(uint256 tokenAmount) payable',
  'function approve(address spender, uint256 amount) returns (bool)',
];

export const NFT_ABI = [
  'function owner() view returns (address)',
  'function ownerOf(uint256 tokenId) view returns (address)',
];

export const LOTTERY_ABI = [
  'function owner() view returns (address)',
  'function TICKET_PRICE_TOKENS() view returns (uint256)',
  'function MAX_TICKETS_PER_PURCHASE() view returns (uint256)',
  'function prizePool() view returns (uint256)',
  'function prizePaid() view returns (uint256)',
  'function winningTicket() view returns (uint256)',
  'function winner() view returns (address)',
  'function drawCompleted() view returns (bool)',
  'function totalTickets() view returns (uint256)',
  'function ticketPriceInUnits() view returns (uint256)',
  'function getTickets(address buyer) view returns (uint256[])',
  'function buyTickets(uint256 quantity)',
  'function drawWinner()',
  // Team improvement 1: pause and resume ticket sales.
  'function paused() view returns (bool)',
  'function pause()',
  'function unpause()',
  // Team improvement 2: ticket limit per wallet.
  'function MAX_TICKETS_PER_WALLET() view returns (uint256)',
  'function remainingTickets(address account) view returns (uint256)',
  'error OwnableUnauthorizedAccount(address account)',
  'error EnforcedPause()',
  'error ExpectedPause()',
];
