/**
 * Every visible text of the interface lives here, in English and Spanish.
 * `{name}` placeholders are filled with t(key, { name: value }).
 * Keys ending in `Html` contain trusted inline markup (<code>, <strong>...).
 */
const en = {
  'meta.title': 'Sepolia Lottery | Blockchain Lab',
  'brand.home': 'Lottery home',
  'brand.name': 'Sepolia Lottery',
  'brand.subtitle': 'Blockchain Lab · UdeA',
  'lang.switch': 'Change language',

  'network.disconnected': 'Sepolia · not connected',
  'network.connected': 'Sepolia · connected',
  'network.wrong': 'Wrong network',
  'connect.button': 'Connect MetaMask',
  'connect.connected': 'Account connected',
  'connect.switch': 'Switch to Sepolia',

  'hero.eyebrow': 'ETHEREUM SEPOLIA · TESTNET',
  'hero.titleHtml': 'Buy a ticket.<br /><span class="gradient-text">Win the jackpot.</span>',
  'hero.text':
    'A lottery that lives on Ethereum Sepolia: LOT tokens (ERC-20), NFT tickets (ERC-721) and a draw anyone can verify on-chain.',
  'hero.play': 'Start playing',
  'hero.refresh': 'Refresh data',
  'facts.lot': '= 0.001 test ETH',
  'facts.ticket': 'per NFT ticket',
  'facts.winner': 'winner takes all',

  'jackpot.label': 'Current jackpot',
  'jackpot.paidLabel': 'Jackpot paid',
  'jackpot.connect': 'Connect your wallet to see the live jackpot.',
  'jackpot.meta': '{tickets} ticket(s) in the draw · one winner takes it all',
  'jackpot.empty': 'No tickets yet. Be the first one in!',
  'jackpot.won': 'NFT ticket #{id} took it all.',
  'badge.unknown': 'Offline',
  'badge.open': 'Live',
  'badge.paused': 'Paused',
  'badge.closed': 'Drawn',

  'dashboard.title': 'On-chain status',
  'stat.eth': 'Your ETH balance',
  'stat.ethHint': 'Gas and LOT purchases',
  'stat.lot': 'Your LOT balance',
  'stat.lotHint': 'ERC-20 token',
  'stat.tickets': 'Tickets sold',
  'stat.ticketsHint': 'ERC-721 NFTs minted',
  'stat.myTickets': 'Your tickets',
  'stat.myTicketsHintIdle': 'Up to 10 per wallet',
  'stat.myTicketsHint': 'You can buy {left} more',
  'caption.account': 'ACCOUNT',
  'caption.round': 'ROUND',
  'caption.sales': 'SALES',
  'account.placeholder': 'Connect MetaMask to start',
  'round.unknown': 'Not checked',
  'round.open': 'Open',
  'round.closed': 'Drawn and closed',
  'sales.open': 'Open',
  'sales.paused': 'Paused',
  'sales.closed': 'Closed',

  'lab.title': 'How to play',
  'lab.subtitle': 'Three steps for players. MetaMask asks you to confirm each one.',
  'step.done': 'Done',
  'step1.title': 'Buy LOT tokens',
  'step1.textHtml': 'You send test ETH to <code>LotteryToken</code>; the contract gives you LOT.',
  'step1.input': 'LOT amount',
  'step1.button': 'Buy LOT',
  'step2.title': 'Approve the spending',
  'step2.textHtml':
    '<code>approve</code> lets <code>Lottery</code> use your LOT. <strong>It does not move any tokens.</strong>',
  'step2.input': 'Tickets you want to buy',
  'step2.unit': 'tickets',
  'step2.button': 'Approve LOT',
  'step3.title': 'Buy NFT tickets',
  'step3.textHtml': '<code>transferFrom</code> charges the LOT; <code>mintTicket</code> mints each NFT.',
  'step3.allowance': 'Available allowance',
  'step3.cost': 'Cost of your selection',
  'step3.remaining': 'Left for your wallet',
  'step3.button': 'Buy tickets',
  'hint.connect': 'Connect MetaMask to see the price.',
  'hint.lotCost': '{amount} LOT cost {eth} Sepolia ETH, plus gas.',
  'hint.lotInvalid': 'Enter a valid whole number of LOT.',
  'hint.ticketPrice': '1 ticket = {price} LOT. Up to {max} per purchase.',
  'hint.invalidQuantity': 'Invalid quantity',
  'hint.ofMax': '{left} of {max}',

  'tickets.eyebrow': 'ERC-721',
  'tickets.title': 'My tickets',
  'tickets.textHtml':
    'Tickets bought with this account. Each one checks who <strong>currently</strong> owns the NFT.',
  'tickets.connect': 'Connect MetaMask to see your tickets.',
  'tickets.empty': 'You have not bought tickets with this account yet.',
  'tickets.label': 'NFT TICKET',
  'tickets.item': 'NFT ticket #{id}',
  'tickets.owned': 'In your wallet',
  'tickets.winner': 'Winning ticket 🏆',
  'tickets.transferred': 'Transferred · {to}',

  'draw.eyebrow': 'ADMIN ONLY',
  'draw.title': 'The draw',
  'draw.textHtml': 'Only the account that deployed <code>Lottery</code> can run <code>drawWinner()</code>.',
  'draw.ticket': 'Winning NFT',
  'draw.address': 'Winning address',
  'draw.prize': 'Prize paid',
  'draw.button': 'Run the draw',
  'draw.pending': 'Pending',
  'draw.confirm': 'This draw is IRREVERSIBLE: it pays the prize and closes the only round. Continue?',
  'winner.title': 'We have a winner!',
  'winner.text': 'NFT ticket #{id} won {prize}.',
  'winner.you': 'Your NFT ticket #{id} won {prize}!',
  'pause.button': 'Pause sales',
  'resume.button': 'Resume sales',
  'admin.connect': 'Connect the admin account to enable the draw.',
  'admin.closed': 'The only round is over. No more tickets or draws are accepted.',
  'admin.notAdmin': 'Only the admin account can run the draw.',
  'admin.nftOwner': 'Warning: transfer TicketNFT ownership to Lottery from Remix first.',
  'admin.paused': 'Ticket sales are paused. Resume them to keep selling.',
  'admin.noTickets': 'The contract is ready. Wait until at least one ticket is sold.',
  'admin.ready': 'You are the admin. Check the sales before running the draw.',

  'improvement.sectionTitle': 'Team improvements',
  'improvement.sectionSubtitle': 'New functions the team added to the contract.',
  'improvement.one': 'IMPROVEMENT 1',
  'improvement.two': 'IMPROVEMENT 2',
  'improvement.pauseTitle': 'Pause and resume sales',
  'improvement.pauseDescriptionHtml':
    'The admin can stop ticket sales at any moment with <code>pause()</code> and resume them with <code>unpause()</code> (OpenZeppelin <code>Pausable</code>).',
  'improvement.pauseConnect': 'Connect the admin account to use it.',
  'improvement.pauseAdminOnly': 'Only the admin account can pause or resume sales.',
  'improvement.pauseAdmin': 'You are the admin: you can pause or resume sales.',
  'improvement.pauseClosed': 'The round is over and sales are closed for good.',
  'improvement.button': 'Check improvement ↗',
  'improvement.capTitle': 'Ticket limit per wallet',
  'improvement.capDescriptionHtml':
    'Each wallet can buy up to 10 tickets in total. <code>remainingTickets(address)</code> returns how many your connected wallet can still buy.',
  'improvement.capSuffix': 'tickets left',
  'improvement.capMeter': '{used} of {max} tickets used',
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
  'tx.pause': 'Pause ticket sales',
  'tx.resume': 'Resume ticket sales',
  'tx.notEnoughLot': 'You do not have enough LOT. Buy tokens first.',
  'tx.notApproved': 'Missing approval. Press «Approve LOT» first.',
  'tx.paused': 'Ticket sales are paused right now.',
  'tx.walletLimit': 'That goes over the limit of {max} tickets per wallet. You can buy {left} more.',

  'error.integer': 'Enter a whole number between 1 and {max}.',
  'error.rejected': 'You rejected the request in MetaMask.',
  'error.unknown': 'An unknown error occurred.',
  'error.funds': 'Not enough Sepolia ETH for this transaction and its gas.',
  'error.allowance': 'Approve enough LOT before buying tickets.',
  'error.balance': 'Buy enough LOT before buying tickets.',
  'error.notOwner': 'Only the admin account can do this.',
  'error.paused': 'Ticket sales are paused.',
  'error.walletLimit': 'Your wallet reached the ticket limit.',
};

const es = {
  'meta.title': 'Lotería Sepolia | Laboratorio Blockchain',
  'brand.home': 'Inicio de la lotería',
  'brand.name': 'Lotería Sepolia',
  'brand.subtitle': 'Laboratorio Blockchain · UdeA',
  'lang.switch': 'Cambiar idioma',

  'network.disconnected': 'Sepolia · sin conectar',
  'network.connected': 'Sepolia · conectada',
  'network.wrong': 'Red incorrecta',
  'connect.button': 'Conectar MetaMask',
  'connect.connected': 'Cuenta conectada',
  'connect.switch': 'Cambiar a Sepolia',

  'hero.eyebrow': 'ETHEREUM SEPOLIA · RED DE PRUEBA',
  'hero.titleHtml': 'Compra un boleto.<br /><span class="gradient-text">Gana el premio mayor.</span>',
  'hero.text':
    'Una lotería que vive en Ethereum Sepolia: tokens LOT (ERC-20), boletos NFT (ERC-721) y un sorteo que cualquiera puede verificar en blockchain.',
  'hero.play': 'Empezar a jugar',
  'hero.refresh': 'Actualizar datos',
  'facts.lot': '= 0,001 ETH de prueba',
  'facts.ticket': 'por boleto NFT',
  'facts.winner': 'ganador se lleva todo',

  'jackpot.label': 'Premio acumulado',
  'jackpot.paidLabel': 'Premio pagado',
  'jackpot.connect': 'Conecta tu billetera para ver el premio en vivo.',
  'jackpot.meta': '{tickets} boleto(s) en juego · un solo ganador se lo lleva todo',
  'jackpot.empty': 'Todavía no hay boletos. ¡Sé el primero!',
  'jackpot.won': 'El boleto NFT #{id} se lo llevó todo.',
  'badge.unknown': 'Sin conexión',
  'badge.open': 'En vivo',
  'badge.paused': 'Pausada',
  'badge.closed': 'Sorteada',

  'dashboard.title': 'Estado en blockchain',
  'stat.eth': 'Tu saldo ETH',
  'stat.ethHint': 'Gas y compra de LOT',
  'stat.lot': 'Tu saldo LOT',
  'stat.lotHint': 'Token ERC-20',
  'stat.tickets': 'Boletos vendidos',
  'stat.ticketsHint': 'NFTs ERC-721 emitidos',
  'stat.myTickets': 'Tus boletos',
  'stat.myTicketsHintIdle': 'Hasta 10 por billetera',
  'stat.myTicketsHint': 'Puedes comprar {left} más',
  'caption.account': 'CUENTA',
  'caption.round': 'RONDA',
  'caption.sales': 'VENTAS',
  'account.placeholder': 'Conecta MetaMask para empezar',
  'round.unknown': 'Sin consultar',
  'round.open': 'Abierta',
  'round.closed': 'Sorteada y cerrada',
  'sales.open': 'Abiertas',
  'sales.paused': 'Pausadas',
  'sales.closed': 'Cerradas',

  'lab.title': 'Cómo jugar',
  'lab.subtitle': 'Tres pasos para participar. MetaMask te pide confirmar cada uno.',
  'step.done': 'Listo',
  'step1.title': 'Comprar tokens LOT',
  'step1.textHtml': 'Envías ETH de prueba a <code>LotteryToken</code>; el contrato te entrega LOT.',
  'step1.input': 'Cantidad de LOT',
  'step1.button': 'Comprar LOT',
  'step2.title': 'Autorizar el gasto',
  'step2.textHtml':
    '<code>approve</code> permite que <code>Lottery</code> use tus LOT. <strong>No transfiere tokens.</strong>',
  'step2.input': 'Boletos que quieres comprar',
  'step2.unit': 'boletos',
  'step2.button': 'Autorizar LOT',
  'step3.title': 'Comprar boletos NFT',
  'step3.textHtml': '<code>transferFrom</code> cobra los LOT; <code>mintTicket</code> emite cada NFT.',
  'step3.allowance': 'Autorización disponible',
  'step3.cost': 'Costo de tu selección',
  'step3.remaining': 'Disponibles para tu billetera',
  'step3.button': 'Comprar boletos',
  'hint.connect': 'Conecta MetaMask para consultar el precio.',
  'hint.lotCost': '{amount} LOT cuestan {eth} ETH de Sepolia, más gas.',
  'hint.lotInvalid': 'Introduce una cantidad entera válida de LOT.',
  'hint.ticketPrice': '1 boleto = {price} LOT. Máximo {max} por compra.',
  'hint.invalidQuantity': 'Cantidad no válida',
  'hint.ofMax': '{left} de {max}',

  'tickets.eyebrow': 'ERC-721',
  'tickets.title': 'Mis boletos',
  'tickets.textHtml':
    'Boletos comprados con esta cuenta. Cada uno comprueba quién posee <strong>actualmente</strong> el NFT.',
  'tickets.connect': 'Conecta MetaMask para consultar tus boletos.',
  'tickets.empty': 'Aún no has comprado boletos con esta cuenta.',
  'tickets.label': 'BOLETO NFT',
  'tickets.item': 'Boleto NFT #{id}',
  'tickets.owned': 'En tu billetera',
  'tickets.winner': 'Boleto ganador 🏆',
  'tickets.transferred': 'Transferido · {to}',

  'draw.eyebrow': 'SOLO ADMINISTRADOR',
  'draw.title': 'El sorteo',
  'draw.textHtml': 'Solo la cuenta que desplegó <code>Lottery</code> puede ejecutar <code>drawWinner()</code>.',
  'draw.ticket': 'NFT ganador',
  'draw.address': 'Dirección ganadora',
  'draw.prize': 'Premio pagado',
  'draw.button': 'Ejecutar sorteo',
  'draw.pending': 'Pendiente',
  'draw.confirm': 'Este sorteo es IRREVERSIBLE: pagará el premio y cerrará la única ronda. ¿Continuar?',
  'winner.title': '¡Tenemos ganador!',
  'winner.text': 'El boleto NFT #{id} ganó {prize}.',
  'winner.you': '¡Tu boleto NFT #{id} ganó {prize}!',
  'pause.button': 'Pausar ventas',
  'resume.button': 'Reanudar ventas',
  'admin.connect': 'Conecta la cuenta administradora para habilitar el sorteo.',
  'admin.closed': 'La única ronda ya terminó. No se aceptan más boletos ni sorteos.',
  'admin.notAdmin': 'Solo la cuenta administradora puede ejecutar el sorteo.',
  'admin.nftOwner': 'Atención: primero transfiere la administración de TicketNFT a Lottery desde Remix.',
  'admin.paused': 'La venta de boletos está pausada. Reanúdala para seguir vendiendo.',
  'admin.noTickets': 'El contrato está listo. Espera a que se compre al menos un boleto.',
  'admin.ready': 'Eres administrador. Revisa las ventas antes de ejecutar el sorteo.',

  'improvement.sectionTitle': 'Mejoras del equipo',
  'improvement.sectionSubtitle': 'Funciones nuevas que el equipo agregó al contrato.',
  'improvement.one': 'MEJORA 1',
  'improvement.two': 'MEJORA 2',
  'improvement.pauseTitle': 'Pausar y reanudar ventas',
  'improvement.pauseDescriptionHtml':
    'El administrador puede detener la venta de boletos en cualquier momento con <code>pause()</code> y reanudarla con <code>unpause()</code> (<code>Pausable</code> de OpenZeppelin).',
  'improvement.pauseConnect': 'Conecta la cuenta administradora para usarla.',
  'improvement.pauseAdminOnly': 'Solo la cuenta administradora puede pausar o reanudar las ventas.',
  'improvement.pauseAdmin': 'Eres administrador: puedes pausar o reanudar las ventas.',
  'improvement.pauseClosed': 'La ronda terminó y las ventas quedaron cerradas.',
  'improvement.button': 'Consultar mejora ↗',
  'improvement.capTitle': 'Límite de boletos por billetera',
  'improvement.capDescriptionHtml':
    'Cada billetera puede comprar máximo 10 boletos en total. <code>remainingTickets(address)</code> devuelve cuántos puede comprar todavía tu billetera conectada.',
  'improvement.capSuffix': 'boletos disponibles',
  'improvement.capMeter': '{used} de {max} boletos usados',
  'improvement.pending': 'Pendiente: programa la mejora en Solidity y configúrala en src/improvement.js.',
  'improvement.ready': 'Conecta MetaMask y pulsa Consultar mejora.',
  'improvement.loading': 'Consultando Sepolia…',
  'improvement.failed': 'No se pudo consultar la mejora.',
  'improvement.ok': 'Mejora del equipo: lectura exitosa desde Sepolia.',
  'improvement.error': 'Mejora del equipo: {error}. Revisa src/improvement.js y que la función exista en Solidity.',
  'improvement.badContract': 'contract debe ser token, nft o lottery.',
  'improvement.badArgument': 'argument debe ser none o account.',
  'improvement.yes': 'Sí',
  'improvement.no': 'No',

  'notice.textHtml':
    '<strong>Laboratorio académico.</strong> Los ETH de Sepolia no tienen valor económico real. La selección del ganador usa información del bloque y <strong>no es suficientemente segura para dinero real</strong>. Esta versión permite una sola ronda.',
  'links.title': 'CONTRATOS EN SEPOLIA',
  'footer.text': 'Laboratorio del curso de Blockchain · Universidad de Antioquia',
  'toast.close': 'Cerrar aviso',
  'toast.link': 'Ver transacción ↗',

  'status.noMetaMask': 'No se detectó MetaMask. Instala o habilita la extensión en este navegador.',
  'status.noAccount': 'No hay una cuenta autorizada para esta página.',
  'status.missingAddresses':
    'Faltan direcciones: abre src/contracts.js y pon en token, nft y lottery tus contratos de Sepolia.',
  'status.wrongNetwork': 'MetaMask debe estar en la red Ethereum Sepolia. Usa el botón de conexión para cambiarla.',
  'status.noContract': 'Una dirección configurada no contiene un contrato en Sepolia. Revisa src/contracts.js.',
  'status.connected': 'Conexión correcta. Ya puedes usar los contratos desplegados en Sepolia.',
  'status.metaMaskUnavailable': 'MetaMask no está disponible.',
  'status.switchManually': 'Selecciona manualmente Sepolia en MetaMask. {error}',
  'status.readFailed': 'No se pudieron leer los contratos: {error}',
  'status.disconnected': 'MetaMask desconectado. Recarga o vuelve a conectar.',
  'tx.confirm': '{label}: confirma la solicitud en MetaMask.',
  'tx.sent': '{label}: transacción enviada. Esperando confirmación…',
  'tx.failed': 'La transacción no fue exitosa.',
  'tx.confirmed': '{label}: transacción confirmada en Sepolia.',
  'tx.buyLot': 'Comprar {amount} LOT',
  'tx.approve': 'Autorizar {amount} LOT',
  'tx.buyTickets': 'Comprar {amount} boleto(s) NFT',
  'tx.draw': 'Sortear y pagar el premio',
  'tx.pause': 'Pausar la venta de boletos',
  'tx.resume': 'Reanudar la venta de boletos',
  'tx.notEnoughLot': 'No tienes suficientes LOT. Primero compra tokens.',
  'tx.notApproved': 'Falta autorización. Primero pulsa «Autorizar LOT».',
  'tx.paused': 'La venta de boletos está pausada en este momento.',
  'tx.walletLimit': 'Eso supera el límite de {max} boletos por billetera. Puedes comprar {left} más.',

  'error.integer': 'Introduce un entero entre 1 y {max}.',
  'error.rejected': 'Cancelaste la solicitud en MetaMask.',
  'error.unknown': 'Ocurrió un error desconocido.',
  'error.funds': 'No tienes suficiente ETH de Sepolia para esta transacción y el gas.',
  'error.allowance': 'Debes autorizar suficientes LOT antes de comprar boletos.',
  'error.balance': 'Compra suficientes LOT antes de adquirir boletos.',
  'error.notOwner': 'Solo la cuenta administradora puede hacer esto.',
  'error.paused': 'La venta de boletos está pausada.',
  'error.walletLimit': 'Tu billetera alcanzó el límite de boletos.',
};

const dictionaries = { en, es };
const LOCALES = { en: 'en-US', es: 'es-CO' };
const STORAGE_KEY = 'lottery-language';

let language = dictionaries[localStorage.getItem(STORAGE_KEY)] ? localStorage.getItem(STORAGE_KEY) : 'en';

export function t(key, vars = {}) {
  const text = dictionaries[language][key] ?? en[key] ?? key;
  return text.replace(/\{(\w+)\}/g, (_, name) => String(vars[name] ?? `{${name}}`));
}

export function getLanguage() {
  return language;
}

export function locale() {
  return LOCALES[language];
}

export function setLanguage(next) {
  if (!dictionaries[next]) return;
  language = next;
  localStorage.setItem(STORAGE_KEY, next);
  applyTexts();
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
  for (const el of root.querySelectorAll('[data-lang]')) {
    el.setAttribute('aria-pressed', String(el.dataset.lang === language));
  }
}
