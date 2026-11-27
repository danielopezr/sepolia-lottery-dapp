/**
 * PANEL THAT SHOWS ONE OF THE TEAM'S OWN IMPROVEMENTS.
 * Only view / pure functions (reads) are supported here, and the function
 * must really exist in the deployed Solidity contract.
 *
 * Example: a function that counts unique buyers in Lottery would use
 *   enabled: true,
 *   functionName: 'totalParticipants',
 *   signature: 'function totalParticipants() view returns (uint256)',
 *   contract: 'lottery',
 *   argument: 'none',
 *
 * If the function reads data for the connected user, use argument: 'account'
 * and a signature with (address), for example:
 * 'function remainingTickets(address account) view returns (uint256)'
 */
export const IMPROVEMENT = {
  enabled: false, // set to true once the improvement is implemented and deployed
  title: 'Team improvement',
  description: 'Describe what the new function computes and why it is useful.',
  contract: 'lottery', // 'lottery' | 'token' | 'nft'
  signature: 'function totalParticipants() view returns (uint256)',
  functionName: 'totalParticipants',
  argument: 'none', // 'none' | 'account'
  suffix: 'participants',
};
