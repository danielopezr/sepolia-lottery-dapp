import { BrowserProvider, Contract, formatEther, formatUnits } from 'ethers';
import { ADDRESSES, SEPOLIA, TOKEN_ABI, NFT_ABI, LOTTERY_ABI } from './contracts.js';
import { IMPROVEMENT } from './improvement.js';
import { t, locale, applyTexts } from './i18n.js';
import './style.css';

// Flow: connect → buy LOT → approve → buy tickets → draw.
// Private keys are never handled here: MetaMask signs every transaction.
const ZERO_ADDRESS = '0x0000000000000000000000000000000000000000';
const $ = (id) => document.getElementById(id);
const ui = {
  btnImprovement: $('btnImprovement'),
  btnConnect: $('btnConnect'),
  btnRefresh: $('btnRefresh'),
  btnBuyLOT: $('btnBuyLOT'),
  btnApprove: $('btnApprove'),
  btnBuyTickets: $('btnBuyTickets'),
  btnDraw: $('btnDraw'),
  lotAmount: $('lotAmount'),
  ticketAmount: $('ticketAmount'),
};

let wallet = null;
let loading = false;
let txInProgress = false;
let state = null;
let connectMode = 'connect'; // 'connect' | 'switch'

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
  $('toastMessage').textContent = message;
  const link = $('toastLink');
  link.hidden = !txHash;
  if (txHash) link.href = `${SEPOLIA.explorer}/tx/${txHash}`;
}

function errorText(error) {
  if (error?.code === 4001 || error?.code === 'ACTION_REJECTED') return t('error.rejected');
  if (error?.revert?.name === 'OwnableUnauthorizedAccount') return t('error.notOwner');
  const reason = error?.revert?.args?.[0] || error?.reason || error?.shortMessage || error?.message;
  if (!reason) return t('error.unknown');
  const message = String(reason);
  if (/user denied|user rejected/i.test(message)) return t('error.rejected');
  if (/insufficient funds/i.test(message)) return t('error.funds');
  if (/Insufficient allowance/i.test(message)) return t('error.allowance');
  if (/Insufficient LOT balance/i.test(message)) return t('error.balance');
  return message.slice(0, 280);
}

function linkExplorer() {
  $('linkToken').href = `${SEPOLIA.explorer}/address/${ADDRESSES.token}`;
  $('linkNFT').href = `${SEPOLIA.explorer}/address/${ADDRESSES.nft}`;
  $('linkLottery').href = `${SEPOLIA.explorer}/address/${ADDRESSES.lottery}`;
}

function disableActions() {
  for (const key of ['btnRefresh', 'btnBuyLOT', 'btnApprove', 'btnBuyTickets', 'btnDraw']) {
    ui[key].disabled = true;
  }
}

function updateActions() {
  const ready = Boolean(wallet && state && !txInProgress && !loading);
  ui.btnImprovement.disabled = !ready || !IMPROVEMENT.enabled;
  ui.btnRefresh.disabled = !wallet || txInProgress || loading;
  ui.btnBuyLOT.disabled = !ready || state.drawCompleted;
  const roundOpen = ready && !state.drawCompleted;
  ui.btnApprove.disabled = !roundOpen;
  ui.btnBuyTickets.disabled = !roundOpen;
  ui.btnDraw.disabled = !roundOpen || !state.isAdmin || state.totalTickets === 0n;
}

function setNetwork(key, connected = false) {
  $('networkText').textContent = t(key);
  $('networkPill').classList.toggle('connected', connected);
}

function setConnectButton(key, mode = 'connect') {
  ui.btnConnect.textContent = t(key);
  connectMode = mode;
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
      setNetwork('network.wrong');
      showStatus(t('status.wrongNetwork'), 'error');
      setConnectButton('connect.switch', 'switch');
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
    $('accountText').textContent = account;
    $('accountText').title = account;
    $('accountText').removeAttribute('data-i18n');
    setNetwork('network.connected', true);
    setConnectButton('connect.connected');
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

async function refreshData() {
  if (!wallet || loading || txInProgress) return;
  loading = true;
  updateActions();
  try {
    const { account, provider, token, lottery, nft } = wallet;
    const [ethBalance, lotBalance, allowance, decimals, tokenPrice, ticketPrice, maxTickets,
      totalTickets, prizePool, prizePaid, drawCompleted, winningTicket, winner,
      lotteryOwner, nftOwner, myTickets] = await Promise.all([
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
    ]);
    const isAdmin = account.toLowerCase() === lotteryOwner.toLowerCase();
    state = {
      tokenPrice, ticketPrice, decimals: Number(decimals), maxTickets: Number(maxTickets),
      isAdmin, drawCompleted, totalTickets, allowance, lotBalance,
    };

    $('ethBalance').textContent = `${Number(formatEther(ethBalance)).toFixed(4)} ETH`;
    $('lotBalance').textContent = `${formatAmount(lotBalance, state.decimals)} LOT`;
    $('totalTickets').textContent = totalTickets.toString();
    $('totalPrize').textContent = `${formatAmount(prizePool, state.decimals)} LOT`;
    $('allowance').textContent = `${formatAmount(allowance, state.decimals)} LOT`;
    $('roundStatus').textContent = t(drawCompleted ? 'round.closed' : 'round.open');
    $('winnerTicket').textContent = drawCompleted ? `#${winningTicket}` : t('draw.pending');
    $('winnerAddress').textContent = drawCompleted ? shorten(winner) : t('draw.pending');
    $('winnerAddress').title = drawCompleted ? winner : '';
    $('paidPrize').textContent = drawCompleted
      ? `${formatAmount(prizePaid, state.decimals)} LOT`
      : t('draw.pending');
    $('ticketPriceHint').textContent = t('hint.ticketPrice', {
      price: formatAmount(ticketPrice, state.decimals),
      max: maxTickets,
    });
    ui.ticketAmount.max = String(maxTickets);
    $('adminNote').textContent = t(
      drawCompleted ? 'admin.closed'
        : !isAdmin ? 'admin.notAdmin'
          : nftOwner.toLowerCase() !== ADDRESSES.lottery.toLowerCase() ? 'admin.nftOwner'
            : totalTickets === 0n ? 'admin.noTickets'
              : 'admin.ready',
    );

    const ids = [...myTickets].map((id) => BigInt(id));
    $('myTicketsCount').textContent = String(ids.length);
    const holders = await Promise.all(ids.map((id) => nft.ownerOf(id)));
    const list = $('ticketsList');
    list.replaceChildren();
    if (!ids.length) {
      const p = document.createElement('p');
      p.className = 'empty-state';
      p.textContent = t('tickets.empty');
      list.append(p);
    } else {
      ids.forEach((id, i) => {
        const owned = holders[i].toLowerCase() === account.toLowerCase();
        const row = document.createElement('div');
        row.className = 'ticket-row';
        const title = document.createElement('strong');
        title.textContent = t('tickets.item', { id });
        const status = document.createElement('span');
        status.textContent = owned ? t('tickets.owned') : t('tickets.transferred', { to: shorten(holders[i]) });
        status.title = holders[i];
        if (!owned) status.classList.add('transferred');
        row.append(title, status);
        list.append(row);
      });
    }
    updateCost();
  } catch (error) {
    state = null;
    showStatus(t('status.readFailed', { error: errorText(error) }), 'error');
  } finally {
    loading = false;
    updateActions();
  }
}

function updateCost() {
  if (!state) return;
  try {
    const amount = wholeNumber(ui.lotAmount.value);
    const cost = state.tokenPrice * BigInt(amount);
    $('ethPriceHint').textContent = t('hint.lotCost', { amount, eth: formatEther(cost) });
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

async function runTransaction(label, buildTransaction) {
  if (!wallet || txInProgress) return;
  txInProgress = true;
  updateActions();
  try {
    showStatus(t('tx.confirm', { label }));
    const tx = await buildTransaction();
    showStatus(t('tx.sent', { label }), 'info', tx.hash);
    const receipt = await tx.wait();
    if (!receipt || receipt.status !== 1) throw new Error(t('tx.failed'));
    showStatus(t('tx.confirmed', { label }), 'success', tx.hash);
  } catch (error) {
    showStatus(`${label}: ${errorText(error)}`, 'error');
  } finally {
    txInProgress = false;
    await refreshData();
  }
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
  try { quantity = wholeNumber(ui.ticketAmount.value, state.maxTickets); }
  catch (error) { showStatus(error.message, 'error'); return; }
  const cost = state.ticketPrice * BigInt(quantity);
  await runTransaction(t('tx.approve', { amount: formatAmount(cost, state.decimals) }), () =>
    wallet.token.approve(ADDRESSES.lottery, cost));
}

async function buyTickets() {
  if (!state || state.drawCompleted) return;
  let quantity;
  try { quantity = wholeNumber(ui.ticketAmount.value, state.maxTickets); }
  catch (error) { showStatus(error.message, 'error'); return; }
  const cost = state.ticketPrice * BigInt(quantity);
  if (state.lotBalance < cost) { showStatus(t('tx.notEnoughLot'), 'error'); return; }
  if (state.allowance < cost) { showStatus(t('tx.notApproved'), 'error'); return; }
  await runTransaction(t('tx.buyTickets', { amount: quantity }), () =>
    wallet.lottery.buyTickets(BigInt(quantity)));
}

async function draw() {
  if (!state || !state.isAdmin || state.drawCompleted || state.totalTickets === 0n) return;
  if (!window.confirm(t('draw.confirm'))) return;
  await runTransaction(t('tx.draw'), () => wallet.lottery.drawWinner());
}

/** Reads a NEW function added by the team, different from the base functions. */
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
    const value = await contract[IMPROVEMENT.functionName](...args);
    // BigInt, bool, address or string: turn it into visible text.
    const text = typeof value === 'bigint' ? value.toString()
      : typeof value === 'boolean' ? t(value ? 'improvement.yes' : 'improvement.no')
        : Array.isArray(value) ? value.map(String).join(', ')
          : String(value);
    result.textContent = `${text}${IMPROVEMENT.suffix ? ` ${IMPROVEMENT.suffix}` : ''}`;
    showStatus(t('improvement.ok'), 'success');
  } catch (error) {
    result.textContent = t('improvement.failed');
    showStatus(t('improvement.error', { error: errorText(error) }), 'error');
  } finally {
    updateActions();
  }
}

function initImprovement() {
  $('improvementTitle').textContent = IMPROVEMENT.title;
  $('improvementDescription').textContent = IMPROVEMENT.description;
  $('improvementResult').textContent = t(IMPROVEMENT.enabled ? 'improvement.ready' : 'improvement.pending');
  ui.btnImprovement.disabled = true;
}

ui.btnConnect.addEventListener('click', () => (connectMode === 'switch' ? switchNetwork() : connectWallet()));
ui.btnRefresh.addEventListener('click', refreshData);
ui.btnImprovement.addEventListener('click', checkImprovement);
ui.btnBuyLOT.addEventListener('click', buyLOT);
ui.btnApprove.addEventListener('click', approveLOT);
ui.btnBuyTickets.addEventListener('click', buyTickets);
ui.btnDraw.addEventListener('click', draw);
ui.lotAmount.addEventListener('input', updateCost);
ui.ticketAmount.addEventListener('input', updateCost);
$('closeToast').addEventListener('click', () => { $('statusToast').hidden = true; });

if (window.ethereum?.on) {
  window.ethereum.on('accountsChanged', (accounts) => {
    if (!accounts?.length) {
      wallet = null;
      state = null;
      disableActions();
      $('accountText').textContent = t('account.placeholder');
      showStatus(t('status.disconnected'), 'info');
      return;
    }
    connectWallet(false);
  });
  // ethers recommends recreating the provider when the chain changes.
  window.ethereum.on('chainChanged', () => window.location.reload());
}

applyTexts();
linkExplorer();
initImprovement();
disableActions();
// No automatic connection: each user decides when to authorize their wallet.
