import '@fontsource-variable/space-grotesk';
import '@fontsource-variable/inter';
import { BrowserProvider, Contract, formatEther, formatUnits } from 'ethers';
import { ADDRESSES, SEPOLIA, TOKEN_ABI, NFT_ABI, LOTTERY_ABI } from './contracts.js';
import { IMPROVEMENT } from './improvement.js';
import { t, locale, applyTexts, setLanguage } from './i18n.js';
import { celebrate } from './confetti.js';
import './style.css';

// Flow: connect → buy LOT → approve → buy tickets → draw.
// Private keys are never handled here: MetaMask signs every transaction.
const ZERO_ADDRESS = '0x0000000000000000000000000000000000000000';
const TOAST_ICONS = { info: 'i', success: '✓', error: '!' };
const $ = (id) => document.getElementById(id);
const ui = {
  btnImprovement: $('btnImprovement'),
  btnConnect: $('btnConnect'),
  btnRefresh: $('btnRefresh'),
  btnBuyLOT: $('btnBuyLOT'),
  btnApprove: $('btnApprove'),
  btnBuyTickets: $('btnBuyTickets'),
  btnDraw: $('btnDraw'),
  btnPause: $('btnPause'),
  lotAmount: $('lotAmount'),
  ticketAmount: $('ticketAmount'),
};

let wallet = null;
let loading = false;
let txInProgress = false;
let state = null; // Last snapshot read from the chain.
let connection = { network: 'network.disconnected', button: 'connect.button', mode: 'connect' };
let improvementValue = null;
let shownJackpot = null;
let toastTimer = null;

function shorten(address) {
  if (!address || address === ZERO_ADDRESS) return '—';
  return `${address.slice(0, 7)}…${address.slice(-5)}`;
}

function wholeNumber(value, max = 100000) {
  const number = Number(value);
  if (!Number.isSafeInteger(number) || number <= 0 || number > max) {
    throw new Error(t('error.integer', { max }));
  }
  return number;
}

function formatAmount(amount, decimals = 18) {
  // Show up to six decimals while keeping full precision in the calculations.
  const [whole, fraction = ''] = formatUnits(amount, decimals).split('.');
  const wholeText = BigInt(whole).toLocaleString(locale());
  const relevant = fraction.slice(0, 6).replace(/0+$/, '');
  const separator = (1.1).toLocaleString(locale()).charAt(1);
  return relevant ? `${wholeText}${separator}${relevant}` : wholeText;
}

function showStatus(message, type = 'info', txHash = null) {
  const toast = $('statusToast');
  toast.hidden = false;
  toast.className = `toast ${type}`;
  $('toastIcon').textContent = TOAST_ICONS[type] ?? TOAST_ICONS.info;
  $('toastMessage').textContent = message;
  const link = $('toastLink');
  link.hidden = !txHash;
  if (txHash) link.href = `${SEPOLIA.explorer}/tx/${txHash}`;
  // Success messages close by themselves; errors stay until the user closes them.
  clearTimeout(toastTimer);
  if (type === 'success') toastTimer = setTimeout(() => { toast.hidden = true; }, 8000);
}

function errorText(error) {
  if (error?.code === 4001 || error?.code === 'ACTION_REJECTED') return t('error.rejected');
  const customError = error?.revert?.name;
  if (customError === 'OwnableUnauthorizedAccount') return t('error.notOwner');
  if (customError === 'EnforcedPause') return t('error.paused');
  const reason = error?.revert?.args?.[0] || error?.reason || error?.shortMessage || error?.message;
  if (!reason) return t('error.unknown');
  const message = String(reason);
  if (/user denied|user rejected/i.test(message)) return t('error.rejected');
  if (/insufficient funds/i.test(message)) return t('error.funds');
  if (/Insufficient allowance/i.test(message)) return t('error.allowance');
  if (/Insufficient LOT balance/i.test(message)) return t('error.balance');
  if (/Wallet ticket limit reached/i.test(message)) return t('error.walletLimit');
  return message.slice(0, 280);
}

function linkExplorer() {
  $('linkToken').href = `${SEPOLIA.explorer}/address/${ADDRESSES.token}`;
  $('linkNFT').href = `${SEPOLIA.explorer}/address/${ADDRESSES.nft}`;
  $('linkLottery').href = `${SEPOLIA.explorer}/address/${ADDRESSES.lottery}`;
}

function disableActions() {
  for (const key of ['btnRefresh', 'btnBuyLOT', 'btnApprove', 'btnBuyTickets', 'btnDraw', 'btnPause']) {
    ui[key].disabled = true;
  }
}

function updateActions() {
  const ready = Boolean(wallet && state && !txInProgress && !loading);
  ui.btnImprovement.disabled = !ready || !IMPROVEMENT.enabled;
  ui.btnRefresh.disabled = !wallet || txInProgress || loading;
  ui.btnBuyLOT.disabled = !ready || state.drawCompleted;
  const roundOpen = ready && !state.drawCompleted;
  const salesOpen = roundOpen && !state.paused;
  ui.btnApprove.disabled = !salesOpen;
  ui.btnBuyTickets.disabled = !salesOpen || state.remaining === 0n;
  ui.btnDraw.disabled = !roundOpen || !state.isAdmin || state.totalTickets === 0n;
  ui.btnPause.disabled = !roundOpen || !state.isAdmin;
}

function renderConnection() {
  $('networkText').textContent = t(connection.network);
  $('networkPill').classList.toggle('connected', connection.network === 'network.connected');
  ui.btnConnect.textContent = t(connection.button);
}

function setConnection(network, button, mode = 'connect') {
  connection = { network, button, mode };
  renderConnection();
}

async function connectWallet(requestAccess = true) {
  if (!window.ethereum) {
    showStatus(t('status.noMetaMask'), 'error');
    return;
  }
  try {
    disableActions();
    const method = requestAccess ? 'eth_requestAccounts' : 'eth_accounts';
    const accounts = await window.ethereum.request({ method });
    if (!accounts?.length) {
      wallet = null;
      showStatus(t('status.noAccount'), 'error');
      return;
    }
    if (Object.values(ADDRESSES).some((address) => address === ZERO_ADDRESS)) {
      throw new Error(t('status.missingAddresses'));
    }
    const provider = new BrowserProvider(window.ethereum);
    const network = await provider.getNetwork();
    if (network.chainId !== SEPOLIA.chainId) {
      wallet = null;
      setConnection('network.wrong', 'connect.switch', 'switch');
      showStatus(t('status.wrongNetwork'), 'error');
      return;
    }
    const signer = await provider.getSigner();
    const account = await signer.getAddress();
    const token = new Contract(ADDRESSES.token, TOKEN_ABI, signer);
    const nft = new Contract(ADDRESSES.nft, NFT_ABI, signer);
    const lottery = new Contract(ADDRESSES.lottery, LOTTERY_ABI, signer);
    // Fail clearly if an address has no contract on Sepolia.
    const codes = await Promise.all(Object.values(ADDRESSES).map((a) => provider.getCode(a)));
    if (codes.some((code) => code === '0x')) throw new Error(t('status.noContract'));

    wallet = { provider, signer, account, token, nft, lottery };
    $('accountText').removeAttribute('data-i18n');
    setConnection('network.connected', 'connect.connected');
    await refreshData();
    showStatus(t('status.connected'), 'success');
  } catch (error) {
    wallet = null;
    state = null;
    disableActions();
    showStatus(errorText(error), 'error');
  }
}

async function switchNetwork() {
  if (!window.ethereum) {
    showStatus(t('status.metaMaskUnavailable'), 'error');
    return;
  }
  try {
    await window.ethereum.request({
      method: 'wallet_switchEthereumChain',
      params: [{ chainId: SEPOLIA.chainIdHex }],
    });
    await connectWallet();
  } catch (error) {
    showStatus(t('status.switchManually', { error: errorText(error) }), 'error');
  }
}

/** Reads everything the interface shows from the contracts. */
async function refreshData() {
  if (!wallet || loading || txInProgress) return;
  loading = true;
  updateActions();
  try {
    const { account, provider, token, lottery, nft } = wallet;
    const [ethBalance, lotBalance, allowance, decimals, tokenPrice, ticketPrice, maxTickets,
      totalTickets, prizePool, prizePaid, drawCompleted, winningTicket, winner,
      lotteryOwner, nftOwner, myTickets, paused, maxPerWallet, remaining] = await Promise.all([
      provider.getBalance(account),
      token.balanceOf(account),
      token.allowance(account, ADDRESSES.lottery),
      token.decimals(),
      token.TOKEN_PRICE(),
      lottery.ticketPriceInUnits(),
      lottery.MAX_TICKETS_PER_PURCHASE(),
      lottery.totalTickets(),
      lottery.prizePool(),
      lottery.prizePaid(),
      lottery.drawCompleted(),
      lottery.winningTicket(),
      lottery.winner(),
      lottery.owner(),
      nft.owner(),
      lottery.getTickets(account),
      lottery.paused(),
      lottery.MAX_TICKETS_PER_WALLET(),
      lottery.remainingTickets(account),
    ]);
    const ids = [...myTickets].map((id) => BigInt(id));
    const holders = await Promise.all(ids.map((id) => nft.ownerOf(id)));
    state = {
      account, ethBalance, lotBalance, allowance, tokenPrice, ticketPrice, totalTickets,
      prizePool, prizePaid, drawCompleted, winningTicket, winner, paused, remaining, maxPerWallet,
      decimals: Number(decimals),
      maxTickets: Number(maxTickets),
      isAdmin: account.toLowerCase() === lotteryOwner.toLowerCase(),
      nftReady: nftOwner.toLowerCase() === ADDRESSES.lottery.toLowerCase(),
      tickets: ids.map((id, i) => ({ id, holder: holders[i] })),
    };
    render();
  } catch (error) {
    state = null;
    showStatus(t('status.readFailed', { error: errorText(error) }), 'error');
  } finally {
    loading = false;
    updateActions();
  }
}

/** Counts the jackpot up (or down) to its new value. */
function animateJackpot(amount, decimals) {
  const el = $('jackpotAmount');
  const target = Number(formatUnits(amount, decimals));
  const finalText = formatAmount(amount, decimals);
  const from = shownJackpot ?? 0;
  shownJackpot = target;
  if (from === target || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    el.textContent = finalText;
    return;
  }
  const card = el.closest('.jackpot-card');
  card.classList.remove('bump');
  void card.offsetWidth; // Restart the CSS animation.
  card.classList.add('bump');
  const start = performance.now();
  const duration = 1100;
  const step = (now) => {
    const progress = Math.min((now - start) / duration, 1);
    const eased = 1 - (1 - progress) ** 3;
    el.textContent = Math.round(from + (target - from) * eased).toLocaleString(locale());
    if (progress < 1) requestAnimationFrame(step);
    else el.textContent = finalText;
  };
  requestAnimationFrame(step);
}

/** Paints the last snapshot. Also used when the language changes. */
function render() {
  renderConnection();
  renderImprovement();
  if (!state) return;
  const s = state;
  const lot = (amount) => `${formatAmount(amount, s.decimals)} LOT`;
  const salesState = s.drawCompleted ? 'closed' : s.paused ? 'paused' : 'open';

  // Jackpot card
  animateJackpot(s.drawCompleted ? s.prizePaid : s.prizePool, s.decimals);
  $('jackpotLabel').textContent = t(s.drawCompleted ? 'jackpot.paidLabel' : 'jackpot.label');
  $('jackpotMeta').textContent = s.drawCompleted ? t('jackpot.won', { id: s.winningTicket })
    : s.totalTickets === 0n ? t('jackpot.empty')
      : t('jackpot.meta', { tickets: s.totalTickets });
  $('roundBadge').textContent = t(`badge.${salesState}`);
  $('roundBadge').dataset.state = salesState;

  // Stats and account bar
  $('ethBalance').textContent = `${Number(formatEther(s.ethBalance)).toLocaleString(locale(), {
    minimumFractionDigits: 4,
    maximumFractionDigits: 4,
  })} ETH`;
  $('lotBalance').textContent = lot(s.lotBalance);
  $('totalTickets').textContent = s.totalTickets.toString();
  $('myTicketsStat').textContent = String(s.tickets.length);
  $('myTicketsHint').textContent = t('stat.myTicketsHint', { left: s.remaining });
  $('accountText').textContent = s.account;
  $('accountText').title = s.account;
  $('roundStatus').textContent = t(s.drawCompleted ? 'round.closed' : 'round.open');
  $('salesStatus').textContent = t(`sales.${salesState}`);
  $('salesStatus').classList.toggle('is-paused', s.paused && !s.drawCompleted);

  // Steps: mark what is done and highlight the next one.
  const hasTickets = s.tickets.length > 0;
  const done = [s.lotBalance > 0n || hasTickets, s.allowance > 0n || hasTickets, hasTickets];
  const next = s.drawCompleted ? -1 : done.indexOf(false);
  ['step1', 'step2', 'step3'].forEach((id, i) => {
    $(id).classList.toggle('is-done', done[i]);
    $(id).classList.toggle('is-next', i === next);
  });
  $('allowance').textContent = lot(s.allowance);
  $('walletRemaining').textContent = t('hint.ofMax', { left: s.remaining, max: s.maxPerWallet });
  $('ticketPriceHint').textContent = t('hint.ticketPrice', {
    price: formatAmount(s.ticketPrice, s.decimals),
    max: s.maxTickets,
  });
  ui.ticketAmount.max = String(s.maxTickets);

  // Draw panel
  $('winnerTicket').textContent = s.drawCompleted ? `#${s.winningTicket}` : t('draw.pending');
  $('winnerAddress').textContent = s.drawCompleted ? shorten(s.winner) : t('draw.pending');
  $('winnerAddress').title = s.drawCompleted ? s.winner : '';
  $('paidPrize').textContent = s.drawCompleted ? lot(s.prizePaid) : t('draw.pending');
  $('winnerBanner').hidden = !s.drawCompleted;
  if (s.drawCompleted) {
    const mine = s.winner.toLowerCase() === s.account.toLowerCase();
    $('winnerBannerText').textContent = t(mine ? 'winner.you' : 'winner.text', {
      id: s.winningTicket,
      prize: lot(s.prizePaid),
    });
  }
  $('adminNote').textContent = t(
    s.drawCompleted ? 'admin.closed'
      : !s.isAdmin ? 'admin.notAdmin'
        : !s.nftReady ? 'admin.nftOwner'
          : s.paused ? 'admin.paused'
            : s.totalTickets === 0n ? 'admin.noTickets'
              : 'admin.ready',
  );

  // Improvement 1: pause / resume sales
  $('pauseState').dataset.state = salesState;
  $('pauseStateText').textContent = t(`sales.${salesState}`);
  ui.btnPause.textContent = t(s.paused ? 'resume.button' : 'pause.button');
  $('pauseNote').textContent = t(
    s.drawCompleted ? 'improvement.pauseClosed' : s.isAdmin ? 'improvement.pauseAdmin' : 'improvement.pauseAdminOnly',
  );

  // Improvement 2: ticket limit per wallet
  const used = s.maxPerWallet - s.remaining;
  $('capBar').style.width = `${Number((used * 100n) / s.maxPerWallet)}%`;
  $('capBar').parentElement.classList.toggle('is-full', s.remaining === 0n);
  $('capText').textContent = t('improvement.capMeter', { used, max: s.maxPerWallet });

  renderTickets(s);
  updateCost();
}

function renderTickets(s) {
  $('myTicketsCount').textContent = String(s.tickets.length);
  const list = $('ticketsList');
  list.replaceChildren();
  if (!s.tickets.length) {
    const p = document.createElement('p');
    p.className = 'empty';
    p.textContent = t('tickets.empty');
    list.append(p);
  }
  for (const { id, holder } of s.tickets) {
    const owned = holder.toLowerCase() === s.account.toLowerCase();
    const won = s.drawCompleted && id === s.winningTicket;
    const ticket = document.createElement('div');
    ticket.className = 'ticket';
    ticket.classList.toggle('is-winner', won);
    ticket.classList.toggle('is-transferred', !owned);
    ticket.setAttribute('aria-label', t('tickets.item', { id }));

    const main = document.createElement('div');
    main.className = 'ticket-main';
    const label = document.createElement('span');
    label.className = 'ticket-label';
    label.textContent = t('tickets.label');
    const number = document.createElement('strong');
    number.className = 'ticket-number';
    number.textContent = `#${String(id).padStart(3, '0')}`;
    const status = document.createElement('span');
    status.className = 'ticket-status';
    status.textContent = won ? t('tickets.winner')
      : owned ? t('tickets.owned') : t('tickets.transferred', { to: shorten(holder) });
    status.title = holder;
    main.append(label, number, status);

    const stub = document.createElement('span');
    stub.className = 'ticket-stub';
    stub.setAttribute('aria-hidden', 'true');
    stub.textContent = '★';
    ticket.append(main, stub);
    list.append(ticket);
  }
}

function updateCost() {
  if (!state) return;
  try {
    const amount = wholeNumber(ui.lotAmount.value);
    const cost = state.tokenPrice * BigInt(amount);
    $('ethPriceHint').textContent = t('hint.lotCost', { amount, eth: formatAmount(cost) });
  } catch {
    $('ethPriceHint').textContent = t('hint.lotInvalid');
  }
  try {
    const quantity = wholeNumber(ui.ticketAmount.value, state.maxTickets);
    const cost = state.ticketPrice * BigInt(quantity);
    $('ticketCost').textContent = `${formatAmount(cost, state.decimals)} LOT`;
  } catch {
    $('ticketCost').textContent = t('hint.invalidQuantity');
  }
}

/** Sends one transaction, reports its progress and returns true when it is confirmed. */
async function runTransaction(label, buildTransaction) {
  if (!wallet || txInProgress) return false;
  txInProgress = true;
  updateActions();
  let confirmed = false;
  try {
    showStatus(t('tx.confirm', { label }));
    const tx = await buildTransaction();
    showStatus(t('tx.sent', { label }), 'info', tx.hash);
    const receipt = await tx.wait();
    if (!receipt || receipt.status !== 1) throw new Error(t('tx.failed'));
    showStatus(t('tx.confirmed', { label }), 'success', tx.hash);
    confirmed = true;
  } catch (error) {
    showStatus(`${label}: ${errorText(error)}`, 'error');
  } finally {
    txInProgress = false;
    await refreshData();
  }
  return confirmed;
}

function selectedTickets() {
  return wholeNumber(ui.ticketAmount.value, state.maxTickets);
}

async function buyLOT() {
  if (!state) return;
  let amount;
  try { amount = wholeNumber(ui.lotAmount.value); }
  catch (error) { showStatus(error.message, 'error'); return; }
  const cost = state.tokenPrice * BigInt(amount);
  await runTransaction(t('tx.buyLot', { amount }), () =>
    wallet.token.buyTokens(BigInt(amount), { value: cost }));
}

async function approveLOT() {
  if (!state || state.drawCompleted) return;
  let quantity;
  try { quantity = selectedTickets(); }
  catch (error) { showStatus(error.message, 'error'); return; }
  const cost = state.ticketPrice * BigInt(quantity);
  await runTransaction(t('tx.approve', { amount: formatAmount(cost, state.decimals) }), () =>
    wallet.token.approve(ADDRESSES.lottery, cost));
}

async function buyTickets() {
  if (!state || state.drawCompleted) return;
  let quantity;
  try { quantity = selectedTickets(); }
  catch (error) { showStatus(error.message, 'error'); return; }
  const cost = state.ticketPrice * BigInt(quantity);
  if (state.paused) { showStatus(t('tx.paused'), 'error'); return; }
  if (BigInt(quantity) > state.remaining) {
    showStatus(t('tx.walletLimit', { max: state.maxPerWallet, left: state.remaining }), 'error');
    return;
  }
  if (state.lotBalance < cost) { showStatus(t('tx.notEnoughLot'), 'error'); return; }
  if (state.allowance < cost) { showStatus(t('tx.notApproved'), 'error'); return; }
  const bought = await runTransaction(t('tx.buyTickets', { amount: quantity }), () =>
    wallet.lottery.buyTickets(BigInt(quantity)));
  if (bought) celebrate({ particles: 70, duration: 2200 });
}

async function draw() {
  if (!state || !state.isAdmin || state.drawCompleted || state.totalTickets === 0n) return;
  if (!window.confirm(t('draw.confirm'))) return;
  const drawn = await runTransaction(t('tx.draw'), () => wallet.lottery.drawWinner());
  if (drawn) celebrate({ particles: 220, duration: 4200 });
}

/** Team improvement 1: the owner pauses or resumes ticket sales. */
async function togglePause() {
  if (!state || !state.isAdmin || state.drawCompleted) return;
  if (state.paused) {
    await runTransaction(t('tx.resume'), () => wallet.lottery.unpause());
  } else {
    await runTransaction(t('tx.pause'), () => wallet.lottery.pause());
  }
}

/** Team improvement 2 (or any read-only improvement configured in src/improvement.js). */
async function checkImprovement() {
  if (!wallet || !IMPROVEMENT.enabled) return;
  const result = $('improvementResult');
  result.textContent = t('improvement.loading');
  ui.btnImprovement.disabled = true;
  try {
    if (!['token', 'nft', 'lottery'].includes(IMPROVEMENT.contract)) {
      throw new Error(t('improvement.badContract'));
    }
    if (!['none', 'account'].includes(IMPROVEMENT.argument)) {
      throw new Error(t('improvement.badArgument'));
    }
    const contract = new Contract(ADDRESSES[IMPROVEMENT.contract], [IMPROVEMENT.signature], wallet.provider);
    const args = IMPROVEMENT.argument === 'account' ? [wallet.account] : [];
    improvementValue = await contract[IMPROVEMENT.functionName](...args);
    renderImprovement();
    showStatus(t('improvement.ok'), 'success');
  } catch (error) {
    improvementValue = null;
    result.textContent = t('improvement.failed');
    showStatus(t('improvement.error', { error: errorText(error) }), 'error');
  } finally {
    updateActions();
  }
}

function renderImprovement() {
  const result = $('improvementResult');
  if (improvementValue === null) {
    result.textContent = t(IMPROVEMENT.enabled ? 'improvement.ready' : 'improvement.pending');
    result.classList.remove('has-value');
    return;
  }
  const value = improvementValue;
  // BigInt, bool, address or string: turn it into visible text.
  const text = typeof value === 'bigint' ? value.toString()
    : typeof value === 'boolean' ? t(value ? 'improvement.yes' : 'improvement.no')
      : Array.isArray(value) ? value.map(String).join(', ')
        : String(value);
  result.textContent = `${text} ${t(IMPROVEMENT.suffixKey)}`;
  result.classList.add('has-value');
}

function initImprovement() {
  $('improvementTitle').dataset.i18n = IMPROVEMENT.titleKey;
  $('improvementDescription').dataset.i18nHtml = IMPROVEMENT.descriptionKey;
  ui.btnImprovement.disabled = true;
}

ui.btnConnect.addEventListener('click', () => (connection.mode === 'switch' ? switchNetwork() : connectWallet()));
ui.btnRefresh.addEventListener('click', refreshData);
ui.btnImprovement.addEventListener('click', checkImprovement);
ui.btnBuyLOT.addEventListener('click', buyLOT);
ui.btnApprove.addEventListener('click', approveLOT);
ui.btnBuyTickets.addEventListener('click', buyTickets);
ui.btnDraw.addEventListener('click', draw);
ui.btnPause.addEventListener('click', togglePause);
ui.lotAmount.addEventListener('input', updateCost);
ui.ticketAmount.addEventListener('input', updateCost);
$('closeToast').addEventListener('click', () => { $('statusToast').hidden = true; });
for (const button of document.querySelectorAll('[data-lang]')) {
  button.addEventListener('click', () => {
    setLanguage(button.dataset.lang);
    render();
  });
}

if (window.ethereum?.on) {
  window.ethereum.on('accountsChanged', (accounts) => {
    if (!accounts?.length) {
      wallet = null;
      state = null;
      disableActions();
      $('accountText').dataset.i18n = 'account.placeholder';
      applyTexts();
      showStatus(t('status.disconnected'), 'info');
      return;
    }
    improvementValue = null;
    connectWallet(false);
  });
  // ethers recommends recreating the provider when the chain changes.
  window.ethereum.on('chainChanged', () => window.location.reload());
}

initImprovement();
applyTexts();
render();
linkExplorer();
disableActions();
// No automatic connection: each user decides when to authorize their wallet.
