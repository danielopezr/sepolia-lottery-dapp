/**
 * Every visible text of the interface lives here, apart from the logic.
 * `{name}` placeholders are filled with t(key, { name: value }).
 * Keys ending in `Html` contain trusted inline markup (<code>, <strong>...).
 */
const en = {
  'meta.title': 'Sepolia Lottery | Blockchain Lab',
  'brand.home': 'Lottery home',
  'brand.subtitle': 'Blockchain Lab · UdeA',

  'network.disconnected': 'Sepolia · not connected',
  'network.connected': 'Sepolia · connected',
  'network.wrong': 'Wrong network',
  'connect.button': 'Connect MetaMask',
  'connect.connected': 'Account connected',
  'connect.switch': 'Switch to Sepolia',

  'hero.eyebrow': 'ETHEREUM SEPOLIA · TESTNET',
  'hero.titleHtml': 'One lottery.<br /><em>Three contracts.</em>',
  'hero.text':
    'Buy LOT with test ETH, approve the payment for your tickets, receive NFTs and watch a draw executed on-chain.',
  'hero.refresh': 'Refresh data',
  'hero.explorer': 'Explore Sepolia ↗',

  'dashboard.title': 'On-chain status',
  'dashboard.subtitle': 'Data is read from the contracts, not from the browser.',
  'stat.eth': 'Your ETH balance',
  'stat.ethHint': 'Gas and LOT purchases',
  'stat.lot': 'Your LOT balance',
  'stat.lotHint': 'ERC-20 token',
  'stat.tickets': 'Tickets sold',
  'stat.ticketsHint': 'ERC-721 NFTs minted',
  'stat.prize': 'Prize pool',
  'stat.prizeHint': 'LOT before the draw',
  'caption.account': 'ACCOUNT',
  'caption.round': 'ROUND',
  'account.placeholder': 'Connect MetaMask to start',
  'round.unknown': 'Not checked',
  'round.open': 'Open',
  'round.closed': 'Drawn and closed',

  'lab.title': 'Run the lab',
  'lab.subtitle': 'Three player actions and one admin action.',
  'step1.label': 'STEP 01',
  'step1.title': 'Buy LOT tokens',
  'step1.textHtml': 'You send test ETH to <code>LotteryToken</code>; the contract gives you LOT.',
  'step1.input': 'LOT amount',
  'step1.button': 'Buy LOT',
  'step2.label': 'STEP 02',
  'step2.title': 'Approve the spending',
  'step2.textHtml':
    '<code>approve</code> lets <code>Lottery</code> use your LOT. <strong>It does not move any tokens.</strong>',
  'step2.input': 'Tickets you want to buy',
  'step2.button': '1. Approve LOT',
  'step3.label': 'STEP 03',
  'step3.title': 'Buy NFT tickets',
  'step3.textHtml': '<code>transferFrom</code> charges the LOT; <code>mintTicket</code> mints each NFT.',
  'step3.allowance': 'Available allowance',
  'step3.cost': 'Cost of your selection',
  'step3.button': '2. Buy tickets',
  'hint.connect': 'Connect MetaMask to see the price.',
  'hint.lotCost': '{amount} LOT cost {eth} Sepolia ETH, plus gas.',
  'hint.lotPrice': '1 LOT = {eth} Sepolia ETH, plus gas.',
  'hint.lotInvalid': 'Enter a valid whole number of LOT.',
  'hint.ticketPrice': '1 ticket = {price} LOT. Up to {max} per purchase.',
  'hint.invalidQuantity': 'Invalid quantity',

  'tickets.eyebrow': 'ERC-721',
  'tickets.title': 'My tickets',
  'tickets.textHtml':
    'Tickets bought with this account. Each row checks who <strong>currently</strong> owns the NFT.',
  'tickets.connect': 'Connect MetaMask to see your tickets.',
  'tickets.empty': 'You have not bought tickets with this account yet.',
  'tickets.item': 'NFT ticket #{id}',
  'tickets.owned': 'You own it',
  'tickets.transferred': 'Transferred · {to}',

  'draw.eyebrow': 'ADMIN ONLY',
  'draw.title': 'Draw and pay',
  'draw.textHtml': 'Only the account that deployed <code>Lottery</code> can run <code>drawWinner()</code>.',
  'draw.ticket': 'Winning NFT',
  'draw.address': 'Winning address',
  'draw.prize': 'Prize paid',
  'draw.button': 'Run the draw',
  'draw.pending': 'Pending',
  'draw.confirm': 'This draw is IRREVERSIBLE: it pays the prize and closes the only round. Continue?',
  'admin.connect': 'Connect the admin account to enable the draw.',
  'admin.closed': 'The only round is over. No more tickets or draws are accepted.',
  'admin.notAdmin': 'Only the admin account can run the draw.',
  'admin.nftOwner': 'Warning: transfer TicketNFT ownership to Lottery from Remix first.',
  'admin.noTickets': 'The contract is ready. Wait until at least one ticket is sold.',
  'admin.ready': 'You are the admin. Check the sales before running the draw.',

  'improvement.sectionTitle': 'Team improvement',
  'improvement.sectionSubtitle': 'Shows at least one new function of the contract.',
  'improvement.eyebrow': 'OWN SOLIDITY CODE + FRONTEND',
  'improvement.button': 'Check improvement ↗',
  'improvement.pending': 'Pending: implement the improvement in Solidity and configure it in src/improvement.js.',
  'improvement.ready': 'Connect MetaMask and press Check improvement.',
  'improvement.loading': 'Reading from Sepolia…',
  'improvement.failed': 'Could not read the improvement.',
  'improvement.ok': 'Team improvement: read successfully from Sepolia.',
  'improvement.error': 'Team improvement: {error}. Check src/improvement.js and that the function exists in Solidity.',
  'improvement.badContract': 'contract must be token, nft or lottery.',
  'improvement.badArgument': 'argument must be none or account.',
  'improvement.yes': 'Yes',
  'improvement.no': 'No',

  'notice.textHtml':
    '<strong>Academic lab.</strong> Sepolia ETH has no real value. The winner is picked from block data, which is <strong>not secure enough for real money</strong>. This version runs a single round.',
  'links.title': 'CONTRACTS ON SEPOLIA',
  'footer.text': 'Blockchain course lab · Universidad de Antioquia',
  'toast.close': 'Close message',
  'toast.link': 'View transaction ↗',

  'status.noMetaMask': 'MetaMask was not detected. Install or enable the extension in this browser.',
  'status.noAccount': 'No account is authorized for this page.',
  'status.missingAddresses':
    'Missing addresses: open src/contracts.js and set token, nft and lottery to your Sepolia contracts.',
  'status.wrongNetwork': 'MetaMask must be on Ethereum Sepolia. Use the connect button to switch.',
  'status.noContract': 'One of the configured addresses has no contract on Sepolia. Check src/contracts.js.',
  'status.connected': 'Connected. You can now use the contracts deployed on Sepolia.',
  'status.metaMaskUnavailable': 'MetaMask is not available.',
  'status.switchManually': 'Select Sepolia manually in MetaMask. {error}',
  'status.readFailed': 'Could not read the contracts: {error}',
  'status.disconnected': 'MetaMask disconnected. Reload or connect again.',
  'tx.confirm': '{label}: confirm the request in MetaMask.',
  'tx.sent': '{label}: transaction sent. Waiting for confirmation…',
  'tx.failed': 'The transaction failed.',
  'tx.confirmed': '{label}: transaction confirmed on Sepolia.',
  'tx.buyLot': 'Buy {amount} LOT',
  'tx.approve': 'Approve {amount} LOT',
  'tx.buyTickets': 'Buy {amount} NFT ticket(s)',
  'tx.draw': 'Draw and pay the prize',
  'tx.notEnoughLot': 'You do not have enough LOT. Buy tokens first.',
  'tx.notApproved': 'Missing approval. Press «1. Approve LOT» first.',

  'error.integer': 'Enter a whole number between 1 and {max}.',
  'error.rejected': 'You rejected the request in MetaMask.',
  'error.unknown': 'An unknown error occurred.',
  'error.funds': 'Not enough Sepolia ETH for this transaction and its gas.',
  'error.allowance': 'Approve enough LOT before buying tickets.',
  'error.balance': 'Buy enough LOT before buying tickets.',
  'error.notOwner': 'Only the admin account can do this.',
};

const LOCALES = { en: 'en-US' };
let language = 'en';
const dictionary = { en };

export function t(key, vars = {}) {
  const text = dictionary[language][key] ?? key;
  return text.replace(/\{(\w+)\}/g, (_, name) => String(vars[name] ?? `{${name}}`));
}

export function locale() {
  return LOCALES[language];
}

/** Fills every element marked with data-i18n (text) or data-i18n-html (markup). */
export function applyTexts(root = document) {
  document.documentElement.lang = language;
  document.title = t('meta.title');
  for (const el of root.querySelectorAll('[data-i18n]')) el.textContent = t(el.dataset.i18n);
  for (const el of root.querySelectorAll('[data-i18n-html]')) el.innerHTML = t(el.dataset.i18nHtml);
  for (const el of root.querySelectorAll('[data-i18n-label]')) {
    el.setAttribute('aria-label', t(el.dataset.i18nLabel));
  }
}
