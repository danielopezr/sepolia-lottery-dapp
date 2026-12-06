/**
 * PANEL THAT SHOWS ONE OF THE PROJECT'S OWN IMPROVEMENTS.
 * Only view / pure functions (reads) are supported here, and the function
 * must really exist in the deployed Solidity contract.
 *
 * Texts are keys of src/i18n.js so the panel follows the selected language.
 * `argument: 'account'` passes the connected wallet; 'none' calls it without arguments.
 *
 * The other improvement (pause / resume sales) needs transactions, so it lives in
 * the admin panel instead of here.
 */
export const IMPROVEMENT = {
  enabled: true,
  titleKey: 'improvement.capTitle',
  descriptionKey: 'improvement.capDescriptionHtml', // may contain <code> markup
  suffixKey: 'improvement.capSuffix',
  contract: 'lottery', // 'lottery' | 'token' | 'nft'
  signature: 'function remainingTickets(address account) view returns (uint256)',
  functionName: 'remainingTickets',
  argument: 'account', // 'none' | 'account'
};
