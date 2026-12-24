(function () {
const {
  GRID_COLS,
  GRID_ROWS,
  TOTAL_CELLS,
  BASE_MAX_ENERGY,
  ENERGY_REGEN_MS,
  CHAINS,
  CUSTOMERS,
  FACILITIES,
  SHOP_OFFERS,
  getItemDef,
  createInitialBoard,
} = window.PatisserieData;
const sound = window.PatisserieSound;

const SAVE_KEY = 'patisserie_merge_save_v1';

// ===== State =====
let state = createDefaultState();

// Ephemeral UI state
let selectedIdx = null;
let hintPair = null;
let hintTimeout = null;
let popCells = new Set();
let comboCount = 0;
let lastMergeTime = 0;
let activeMobileTab = 'board';

// Drag state
let dragState = null;

// ===== DOM References =====
const el = {
  energyText: document.getElementById('energy-text'),
  energyFill: document.getElementById('energy-regen-fill'),
  coinText: document.getElementById('coin-text'),
  starText: document.getElementById('star-text'),
  rankBadge: document.getElementById('bakery-rank-badge'),
  codexBadge: document.getElementById('codex-badge'),
  soundIcon: document.getElementById('sound-icon'),

  ordersContainer: document.getElementById('orders-container'),
  board: document.getElementById('merge-board'),
  fxLayer: document.getElementById('fx-layer'),
  inspectorBar: document.getElementById('inspector-bar'),
  dragGhost: document.getElementById('drag-ghost'),
  toastContainer: document.getElementById('toast-container'),

  bakeryProgressText: document.getElementById('bakery-progress-text'),
  bakerySubtitle: document.getElementById('bakery-subtitle'),
  bakeryReadyDot: document.getElementById('bakery-ready-dot'),
  facilitiesList: document.getElementById('facilities-list'),
  dioramaLights: document.getElementById('diorama-lights'),
  dioramaSign: document.getElementById('diorama-sign'),
  dioramaOven: document.getElementById('diorama-oven'),
  dioramaShowcase: document.getElementById('diorama-showcase'),
  dioramaCafe: document.getElementById('diorama-cafe'),
  dioramaFruit: document.getElementById('diorama-fruit'),
  dioramaTerrace: document.getElementById('diorama-terrace'),

  tabBoard: document.getElementById('tab-board'),
  tabBakery: document.getElementById('tab-bakery'),
  panelBoard: document.getElementById('panel-board'),
  panelBakery: document.getElementById('panel-bakery'),

  modalCodex: document.getElementById('modal-codex'),
  codexSummary: document.getElementById('codex-summary'),
  codexBody: document.getElementById('codex-body'),

  modalShop: document.getElementById('modal-shop'),
  shopBody: document.getElementById('shop-body'),

  modalHelp: document.getElementById('modal-help'),
  helpBody: document.getElementById('help-body'),
  helpStats: document.getElementById('help-stats'),
};

function createDefaultState() {
  const board = createInitialBoard();
  const discovered = [];
  for (const cell of board) {
    if (cell && !cell.locked) {
      const key = `${cell.chain}:${cell.level}`;
      if (!discovered.includes(key)) discovered.push(key);
    }
  }

  const s = {
    board,
    coins: 25,
    stars: 0,
    energy: BASE_MAX_ENERGY,
    lastRegenAt: Date.now(),
    facilities: {
      showcase: 0,
      fruit_corner: 0,
      oven_kitchen: 0,
      cafe_counter: 0,
      terrace: 0,
      grand_sign: 0,
    },
    discovered,
    completedChains: [],
    pendingRewards: [],
    orders: [],
    stats: {
      merges: 0,
      ordersDone: 0,
      spawned: 0,
    },
    muted: false,
  };

  // Create 3 starter-friendly orders
  s.orders = [
    {
      id: uid(),
      customerIdx: 0,
      reqs: [{ chain: 'fruit', level: 2 }],
      coins: 12,
      stars: 1,
    },
    {
      id: uid(),
      customerIdx: 1,
      reqs: [{ chain: 'sweets', level: 2 }],
      coins: 12,
      stars: 1,
    },
    {
      id: uid(),
      customerIdx: 2,
      reqs: [
        { chain: 'fruit', level: 3 },
        { chain: 'sweets', level: 2 },
      ],
      coins: 26,
      stars: 2,
    },
  ];

  return s;
}

function uid() {
  return Math.random().toString(36).slice(2, 10);
}

// ===== Persistence =====
function saveGame() {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

function loadGame() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.board) || parsed.board.length !== TOTAL_CELLS) {
      return;
    }
    const base = createDefaultState();
    state = {
      ...base,
      ...parsed,
      facilities: { ...base.facilities, ...(parsed.facilities || {}) },
      stats: { ...base.stats, ...(parsed.stats || {}) },
      discovered: Array.isArray(parsed.discovered) ? parsed.discovered : base.discovered,
      completedChains: Array.isArray(parsed.completedChains) ? parsed.completedChains : [],
      pendingRewards: Array.isArray(parsed.pendingRewards) ? parsed.pendingRewards : [],
      orders: Array.isArray(parsed.orders) && parsed.orders.length === 3 ? parsed.orders : base.orders,
    };
    sound.setMuted(!!state.muted);
    applyOfflineEnergyRegen();
  } catch {
    state = createDefaultState();
  }
}

// ===== Calculations & Helpers =====
function getMaxEnergy() {
  const t = state.facilities.terrace || 0;
  const bonus = [0, 15, 30, 50][t] || 0;
  return BASE_MAX_ENERGY + bonus;
}

function getOrderCoinMultiplier() {
  const s = state.facilities.showcase || 0;
  return 1 + ([0, 0.15, 0.30, 0.50][s] || 0);
}

function getOrderStarBonus() {
  return (state.facilities.grand_sign || 0) >= 1 ? 1 : 0;
}

function getTotalFacilityLevel() {
  return Object.values(state.facilities).reduce((sum, v) => sum + v, 0);
}

function getBakeryRank(totalLv) {
  if (totalLv >= 18) return '伝説のグランパティスリー';
  if (totalLv >= 13) return '三ツ星パティスリー';
  if (totalLv >= 8) return '街の人気カフェ';
  if (totalLv >= 4) return 'にぎやかベーカリー';
  if (totalLv >= 1) return 'ほっこり菓子工房';
  return '見習いベーカリー';
}

function hasUnlockedChainGenerator(chainPrefix) {
  return state.board.some((c) => c && !c.locked && c.chain === chainPrefix);
}

function getTotalCodexItems() {
  return Object.values(CHAINS).reduce((acc, ch) => acc + ch.items.length, 0);
}

function applyOfflineEnergyRegen() {
  const maxE = getMaxEnergy();
  if (state.energy >= maxE) {
    state.lastRegenAt = Date.now();
    return;
  }
  const now = Date.now();
  const elapsed = Math.max(0, now - (state.lastRegenAt || now));
  const gained = Math.floor(elapsed / ENERGY_REGEN_MS);
  if (gained > 0) {
    state.energy = Math.min(maxE, state.energy + gained);
    state.lastRegenAt = state.energy >= maxE ? now : state.lastRegenAt + gained * ENERGY_REGEN_MS;
  }
}

function registerDiscovery(chainId, level, silent = false) {
  const key = `${chainId}:${level}`;
  if (state.discovered.includes(key)) return false;

  state.discovered.push(key);
  if (!silent) {
    const def = getItemDef(chainId, level);
    const bonus = Math.max(2, level * 3);
    state.coins += bonus;
    sound.playDiscovery();
    showToast(`✨ 図鑑NEW！「${def.name}」発見！(+${bonus}🪙)`, true);

    // Check if entire chain is now complete
    const chain = CHAINS[chainId];
    const allFound = chain.items.every((it) => state.discovered.includes(`${chainId}:${it.level}`));
    if (allFound && !state.completedChains.includes(chainId)) {
      state.completedChains.push(chainId);
      const chainBonus = chain.items.length * 8;
      state.coins += chainBonus;
      state.stars += 1;
      showToast(`🏆「${chain.name}」図鑑コンプリート！(+${chainBonus}🪙 +1⭐)`, true);
    }
  }
  return true;
}

function findNearestEmptyCell(originIdx) {
  const ox = originIdx % GRID_COLS;
  const oy = Math.floor(originIdx / GRID_COLS);
  let bestIdx = -1;
  let bestDist = Infinity;

  for (let i = 0; i < TOTAL_CELLS; i++) {
    if (state.board[i] !== null) continue;
    const x = i % GRID_COLS;
    const y = Math.floor(i / GRID_COLS);
    const dist = Math.hypot(x - ox, y - oy);
    if (dist < bestDist) {
      bestDist = dist;
      bestIdx = i;
    }
  }
  return bestIdx;
}

function findAnyEmptyCell() {
  for (let i = 0; i < TOTAL_CELLS; i++) {
    if (state.board[i] === null) return i;
  }
  return -1;
}

function addItemToBoardOrQueue(item) {
  const idx = findAnyEmptyCell();
  if (idx !== -1) {
    state.board[idx] = { chain: item.chain, level: item.level, locked: false };
    popCells.add(idx);
    registerDiscovery(item.chain, item.level);
    return idx;
  }
  state.pendingRewards.push({ chain: item.chain, level: item.level });
  return -1;
}

function flushPendingRewards() {
  let placed = 0;
  while (state.pendingRewards.length > 0) {
    const idx = findAnyEmptyCell();
    if (idx === -1) break;
    const next = state.pendingRewards.shift();
    state.board[idx] = { chain: next.chain, level: next.level, locked: false };
    popCells.add(idx);
    registerDiscovery(next.chain, next.level);
    placed++;
  }
  if (placed > 0) {
    sound.playSpawn();
  }
}

// ===== Orders Logic =====
function generateOrder() {
  const done = state.stats.ordersDone;
  const availableChains = [];
  if (hasUnlockedChainGenerator('gen_fruit') || state.board.some((c) => c && !c.locked && c.chain === 'fruit')) {
    availableChains.push('fruit');
  }
  if (hasUnlockedChainGenerator('gen_sweets') || state.board.some((c) => c && !c.locked && c.chain === 'sweets')) {
    availableChains.push('sweets');
  }
  if (
    state.facilities.cafe_counter >= 1 ||
    hasUnlockedChainGenerator('gen_cafe') ||
    state.board.some((c) => c && !c.locked && c.chain === 'cafe')
  ) {
    availableChains.push('cafe');
  }
  if (availableChains.length === 0) availableChains.push('fruit', 'sweets');

  // Determine difficulty tier based on orders completed
  const maxTier = Math.min(7, 3 + Math.floor(done / 4));
  const minTier = Math.min(4, 2 + Math.floor(done / 7));
  const twoReqs = done >= 2 && Math.random() < 0.55;

  const reqs = [];
  const count = twoReqs ? 2 : 1;
  for (let i = 0; i < count; i++) {
    const chainId = availableChains[Math.floor(Math.random() * availableChains.length)];
    const chainMax = Math.min(CHAINS[chainId].maxLevel, maxTier);
    const low = Math.min(minTier, chainMax);
    const lv = low + Math.floor(Math.random() * (chainMax - low + 1));
    reqs.push({ chain: chainId, level: lv });
  }

  // Reward scales exponentially with item tier
  let coinSum = 0;
  let starSum = 0;
  for (const r of reqs) {
    coinSum += Math.round(Math.pow(2.15, r.level) * 2.2);
    starSum += r.level >= 5 ? 2 : 1;
  }
  if (reqs.length === 2) coinSum = Math.round(coinSum * 1.15);

  return {
    id: uid(),
    customerIdx: Math.floor(Math.random() * CUSTOMERS.length),
    reqs,
    coins: Math.max(8, coinSum),
    stars: Math.max(1, starSum),
  };
}

function matchOrderCells(order) {
  const used = new Set();
  const matchedIndices = [];
  const reqMetFlags = [];

  for (const req of order.reqs) {
    let found = -1;
    for (let i = 0; i < TOTAL_CELLS; i++) {
      if (used.has(i)) continue;
      const cell = state.board[i];
      if (cell && !cell.locked && cell.chain === req.chain && cell.level === req.level) {
        found = i;
        break;
      }
    }
    if (found !== -1) {
      used.add(found);
      matchedIndices.push(found);
      reqMetFlags.push(true);
    } else {
      reqMetFlags.push(false);
    }
  }

  return {
    ready: reqMetFlags.every(Boolean),
    matchedIndices,
    reqMetFlags,
  };
}

function getAllOrderWantedSet() {
  const wanted = new Set();
  for (const order of state.orders) {
    for (const req of order.reqs) {
      wanted.add(`${req.chain}:${req.level}`);
    }
  }
  return wanted;
}

function deliverOrder(orderId) {
  const idx = state.orders.findIndex((o) => o.id === orderId);
  if (idx === -1) return;
  const order = state.orders[idx];
  const match = matchOrderCells(order);
  if (!match.ready) return;

  // Consume matched items from board
  for (const cellIdx of match.matchedIndices) {
    spawnBurst(cellIdx, '#10b981');
    state.board[cellIdx] = null;
    if (selectedIdx === cellIdx) selectedIdx = null;
  }

  const gainedCoins = Math.round(order.coins * getOrderCoinMultiplier());
  const gainedStars = order.stars + getOrderStarBonus();

  state.coins += gainedCoins;
  state.stars += gainedStars;
  state.stats.ordersDone += 1;

  sound.playOrderComplete();
  showToast(`🛎️ お届け完了！ +${gainedCoins}🪙 +${gainedStars}⭐`, true);

  // Replace with new order
  state.orders[idx] = generateOrder();

  flushPendingRewards();
  saveGame();
  renderAll();
}

// ===== Core Board Actions =====
function spawnFromGenerator(idx) {
  const cell = state.board[idx];
  if (!cell || cell.locked) return;
  const chain = CHAINS[cell.chain];
  if (!chain || !chain.generator) return;

  if (state.energy < 1) {
    sound.playError();
    showToast('⚡ エネルギーがありません！（4秒で1回復）');
    return;
  }

  const targetIdx = findNearestEmptyCell(idx);
  if (targetIdx === -1) {
    sound.playError();
    showToast('盤面がいっぱいです！アイテムを合体または整理しよう');
    showHint();
    return;
  }

  const def = getItemDef(cell.chain, cell.level);
  const totalWeight = def.drops.reduce((sum, d) => sum + d.weight, 0);
  let roll = Math.random() * totalWeight;
  let picked = def.drops[0];
  for (const d of def.drops) {
    roll -= d.weight;
    if (roll <= 0) {
      picked = d;
      break;
    }
  }

  state.energy -= 1;
  if (state.energy === getMaxEnergy() - 1) {
    state.lastRegenAt = Date.now();
  }
  state.stats.spawned += 1;

  state.board[targetIdx] = { chain: picked.chain, level: picked.level, locked: false };
  popCells.add(targetIdx);

  sound.playSpawn();
  spawnFloatingText(idx, '-1⚡', '#2563eb');
  spawnBurst(targetIdx, CHAINS[picked.chain].color);
  registerDiscovery(picked.chain, picked.level);

  clearHint();
  saveGame();
  renderAll();
}

function collectItem(idx) {
  const cell = state.board[idx];
  if (!cell || cell.locked) return;
  const chain = CHAINS[cell.chain];
  if (!chain || !chain.collectible) return;
  const def = getItemDef(cell.chain, cell.level);

  if (cell.chain === 'coin') {
    state.coins += def.value;
    sound.playCoin();
    spawnFloatingText(idx, `+${def.value}🪙`, '#ca8a04');
    spawnBurst(idx, '#f59e0b');
  } else if (cell.chain === 'energy') {
    const maxE = getMaxEnergy();
    // Allow slight overflow cap up to max + 30 when drinking energy items!
    state.energy = Math.min(maxE + 30, state.energy + def.value);
    sound.playEnergy();
    spawnFloatingText(idx, `+${def.value}⚡`, '#2563eb');
    spawnBurst(idx, '#3b82f6');
  }

  state.board[idx] = null;
  if (selectedIdx === idx) selectedIdx = null;
  flushPendingRewards();
  saveGame();
  renderAll();
}

function openGiftBox(idx) {
  const cell = state.board[idx];
  if (!cell || cell.locked || cell.chain !== 'gift') return;

  // Remove box first so that slot is also freed!
  state.board[idx] = null;
  if (selectedIdx === idx) selectedIdx = null;

  const pool = [
    { chain: 'coin', level: 2 },
    { chain: 'energy', level: 2 },
    { chain: 'fruit', level: 3 },
    { chain: 'sweets', level: 3 },
    { chain: 'fruit', level: 4 },
    { chain: 'sweets', level: 4 },
  ];

  // Drop 1 item right where the box was, plus 2 more in nearby/pending slots
  const lootCount = 3;
  for (let i = 0; i < lootCount; i++) {
    const pick = pool[Math.floor(Math.random() * pool.length)];
    if (i === 0) {
      state.board[idx] = { chain: pick.chain, level: pick.level, locked: false };
      popCells.add(idx);
      registerDiscovery(pick.chain, pick.level);
    } else {
      const empty = findNearestEmptyCell(idx);
      if (empty !== -1) {
        state.board[empty] = { chain: pick.chain, level: pick.level, locked: false };
        popCells.add(empty);
        registerDiscovery(pick.chain, pick.level);
      } else {
        state.pendingRewards.push(pick);
      }
    }
  }

  sound.playDiscovery();
  spawnBurst(idx, '#a855f7');
  spawnFloatingText(idx, '🎁オープン！', '#9333ea');
  showToast('🎁 ギフトボックスからアイテムが出ました！', true);
  saveGame();
  renderAll();
}

function sellItem(idx) {
  const cell = state.board[idx];
  if (!cell || cell.locked) return;
  const chain = CHAINS[cell.chain];
  if (chain.generator) {
    // Prevent accidental selling of last generator of a type
    const sameGenCount = state.board.filter((c) => c && !c.locked && c.chain === cell.chain).length;
    if (sameGenCount <= 1) {
      sound.playError();
      showToast('最後の生産マシンは売却できません！');
      return;
    }
  }
  const def = getItemDef(cell.chain, cell.level);
  const price = def.sell || 1;
  state.coins += price;
  state.board[idx] = null;
  if (selectedIdx === idx) selectedIdx = null;

  sound.playCoin();
  spawnFloatingText(idx, `+${price}🪙`, '#ca8a04');
  flushPendingRewards();
  saveGame();
  renderAll();
}

function canMerge(originCell, targetCell) {
  if (!originCell || !targetCell) return false;
  if (originCell.locked) return false;
  if (originCell.chain !== targetCell.chain) return false;
  if (originCell.level !== targetCell.level) return false;
  const chain = CHAINS[originCell.chain];
  return originCell.level < chain.maxLevel;
}

function executeDrop(originIdx, targetIdx) {
  if (originIdx === targetIdx || targetIdx === null || targetIdx < 0 || targetIdx >= TOTAL_CELLS) {
    return;
  }
  const origin = state.board[originIdx];
  if (!origin || origin.locked) return;
  const target = state.board[targetIdx];

  clearHint();

  // Case 1: Empty target -> Move
  if (!target) {
    state.board[targetIdx] = origin;
    state.board[originIdx] = null;
    selectedIdx = targetIdx;
    sound.playMove();
    saveGame();
    renderAll();
    return;
  }

  // Case 2: Merge!
  if (canMerge(origin, target)) {
    const wasLocked = target.locked;
    const newLevel = origin.level + 1;
    const chainId = origin.chain;

    state.board[targetIdx] = { chain: chainId, level: newLevel, locked: false };
    state.board[originIdx] = null;
    selectedIdx = targetIdx;
    popCells.add(targetIdx);

    const now = Date.now();
    if (now - lastMergeTime < 2600) {
      comboCount = Math.min(5, comboCount + 1);
    } else {
      comboCount = 1;
    }
    lastMergeTime = now;

    state.stats.merges += 1;

    if (wasLocked) {
      sound.playUnlock();
      spawnFloatingText(targetIdx, '🎀封印解除！', '#db2777');
    } else {
      sound.playMerge(newLevel, comboCount);
      const label = comboCount >= 2 ? `合体！x${comboCount}` : '合体！';
      spawnFloatingText(targetIdx, label, CHAINS[chainId].color);
    }
    spawnBurst(targetIdx, CHAINS[chainId].color);

    registerDiscovery(chainId, newLevel);
    flushPendingRewards();
    saveGame();
    renderAll();
    return;
  }

  // Case 3: Locked non-matching target -> Reject
  if (target.locked) {
    sound.playError();
    showToast('🎀 同じアイテムを重ねると封印を解けます！');
    return;
  }

  // Case 4: Different unlocked item -> Swap
  state.board[targetIdx] = origin;
  state.board[originIdx] = target;
  selectedIdx = targetIdx;
  sound.playMove();
  saveGame();
  renderAll();
}

// ===== Hint Finder =====
function findMergeablePair() {
  // Prefer pairs that unlock a locked tile first!
  for (let i = 0; i < TOTAL_CELLS; i++) {
    const a = state.board[i];
    if (!a || a.locked) continue;
    for (let j = 0; j < TOTAL_CELLS; j++) {
      if (i === j) continue;
      const b = state.board[j];
      if (b && b.locked && canMerge(a, b)) {
        return [i, j];
      }
    }
  }
  for (let i = 0; i < TOTAL_CELLS; i++) {
    const a = state.board[i];
    if (!a || a.locked) continue;
    for (let j = i + 1; j < TOTAL_CELLS; j++) {
      const b = state.board[j];
      if (b && !b.locked && canMerge(a, b)) {
        return [i, j];
      }
    }
  }
  return null;
}

function showHint() {
  const pair = findMergeablePair();
  if (!pair) {
    showToast('今合体できるペアがありません。生産マシンをタップしよう！');
    return;
  }
  hintPair = pair;
  if (hintTimeout) clearTimeout(hintTimeout);
  hintTimeout = setTimeout(() => {
    hintPair = null;
    renderBoard();
  }, 3000);
  sound.playSelect();
  renderBoard();
}

function clearHint() {
  if (hintTimeout) clearTimeout(hintTimeout);
  hintPair = null;
}

// ===== Bakery Upgrades =====
function upgradeFacility(facilityId) {
  const fac = FACILITIES.find((f) => f.id === facilityId);
  if (!fac) return;
  const curLv = state.facilities[facilityId] || 0;
  if (curLv >= fac.levels.length) return;

  const nextSpec = fac.levels[curLv];
  if (state.coins < nextSpec.costCoins || state.stars < nextSpec.costStars) {
    sound.playError();
    showToast('コインまたはスターが足りません！');
    return;
  }

  state.coins -= nextSpec.costCoins;
  state.stars -= nextSpec.costStars;
  state.facilities[facilityId] = curLv + 1;

  let queuedNotice = false;
  if (nextSpec.giftReward) {
    if (addItemToBoardOrQueue(nextSpec.giftReward) === -1) queuedNotice = true;
  }
  if (nextSpec.extraReward) {
    if (addItemToBoardOrQueue(nextSpec.extraReward) === -1) queuedNotice = true;
  }

  // If cafe_counter was just unlocked to Lv1, refresh one non-ready order or let future orders include cafe
  sound.playUpgrade();
  showToast(`🏠「${fac.name}」Lv.${curLv + 1}に発展！`, true);
  if (queuedNotice) {
    showToast('🎁 盤面がいっぱいのため受取待ちに入りました！');
  }

  saveGame();
  renderAll();
}

// ===== Shop =====
function buyShopOffer(offerId) {
  const offer = SHOP_OFFERS.find((o) => o.id === offerId);
  if (!offer) return;
  if (state.coins < offer.cost) {
    sound.playError();
    showToast('コインが足りません！');
    return;
  }

  const idx = findAnyEmptyCell();
  if (idx === -1) {
    sound.playError();
    showToast('盤面に空きマスを1つ作ってください！');
    return;
  }

  state.coins -= offer.cost;
  state.board[idx] = { chain: offer.chain, level: offer.level, locked: false };
  popCells.add(idx);
  registerDiscovery(offer.chain, offer.level);

  sound.playCoin();
  showToast(`🛒「${offer.name}」を購入して盤面に配置しました！`);
  saveGame();
  renderAll();
  renderShopModal();
}

// ===== Visual FX =====
function getCellCenter(idx) {
  const cellEl = el.board.children[idx];
  if (!cellEl) return { x: 0, y: 0 };
  const boardRect = el.board.getBoundingClientRect();
  const cellRect = cellEl.getBoundingClientRect();
  return {
    x: cellRect.left - boardRect.left + cellRect.width / 2,
    y: cellRect.top - boardRect.top + cellRect.height / 2,
  };
}

function spawnFloatingText(idx, text, color = '#be185d') {
  requestAnimationFrame(() => {
    const { x, y } = getCellCenter(idx);
    const node = document.createElement('div');
    node.className = 'fx-float';
    node.textContent = text;
    node.style.left = `${x}px`;
    node.style.top = `${y}px`;
    node.style.color = color;
    el.fxLayer.appendChild(node);
    setTimeout(() => node.remove(), 1000);
  });
}

function spawnBurst(idx, color = '#ff5c8a') {
  requestAnimationFrame(() => {
    const { x, y } = getCellCenter(idx);
    for (let i = 0; i < 8; i++) {
      const p = document.createElement('div');
      p.className = 'fx-particle';
      const angle = (Math.PI * 2 * i) / 8 + Math.random() * 0.3;
      const dist = 24 + Math.random() * 22;
      p.style.left = `${x}px`;
      p.style.top = `${y}px`;
      p.style.background = color;
      p.style.setProperty('--dx', `${Math.cos(angle) * dist}px`);
      p.style.setProperty('--dy', `${Math.sin(angle) * dist}px`);
      el.fxLayer.appendChild(p);
      setTimeout(() => p.remove(), 700);
    }
  });
}

function showToast(msg, celebrate = false) {
  const node = document.createElement('div');
  node.className = `toast${celebrate ? ' celebrate' : ''}`;
  node.textContent = msg;
  el.toastContainer.appendChild(node);
  setTimeout(() => node.remove(), 2700);
}

// ===== Pointer Drag & Tap Controller =====
function createItemTileNode(cell, wantedSet) {
  const chain = CHAINS[cell.chain];
  const def = getItemDef(cell.chain, cell.level);

  const tile = document.createElement('div');
  tile.className = `item-tile${cell.locked ? ' locked' : ''}`;
  tile.style.background = chain.bg;
  tile.style.borderColor = chain.border;

  const emoji = document.createElement('span');
  emoji.className = 'item-emoji';
  emoji.textContent = def.icon;
  tile.appendChild(emoji);

  const lvBadge = document.createElement('span');
  const isMax = cell.level >= chain.maxLevel;
  lvBadge.className = `item-level${isMax ? ' max' : ''}`;
  lvBadge.textContent = chain.maxLevel === 1 ? '🎁' : isMax ? 'MAX' : `Lv.${cell.level}`;
  tile.appendChild(lvBadge);

  if (chain.generator && !cell.locked) {
    const bolt = document.createElement('span');
    bolt.className = 'item-gen-bolt';
    bolt.textContent = '⚡';
    tile.appendChild(bolt);
  } else if (chain.collectible && !cell.locked) {
    const spark = document.createElement('span');
    spark.className = 'item-collect-spark';
    spark.textContent = '✨';
    tile.appendChild(spark);
  }

  if (!cell.locked && wantedSet && wantedSet.has(`${cell.chain}:${cell.level}`)) {
    const chk = document.createElement('span');
    chk.className = 'item-order-check';
    chk.textContent = '✓';
    tile.appendChild(chk);
  }

  if (cell.locked) {
    const ribbon = document.createElement('div');
    ribbon.className = 'lock-ribbon';
    const rIcon = document.createElement('span');
    rIcon.className = 'lock-ribbon-icon';
    rIcon.textContent = '🎀';
    ribbon.appendChild(rIcon);
    tile.appendChild(ribbon);
  }

  return tile;
}

function handleBoardPointerDown(e) {
  if (e.button !== undefined && e.button !== 0) return;
  const cellEl = e.target.closest('.cell');
  if (!cellEl) return;

  const idx = Number(cellEl.dataset.index);
  const cell = state.board[idx];
  if (!cell) {
    selectedIdx = null;
    renderBoard();
    renderInspector();
    return;
  }

  sound.init();

  dragState = {
    originIdx: idx,
    startX: e.clientX,
    startY: e.clientY,
    dragging: false,
    hoverIdx: null,
  };
}

function handleWindowPointerMove(e) {
  if (!dragState) return;
  const cell = state.board[dragState.originIdx];
  if (!cell) {
    cleanupDrag();
    return;
  }

  const dx = e.clientX - dragState.startX;
  const dy = e.clientY - dragState.startY;

  if (!dragState.dragging && Math.hypot(dx, dy) >= 8) {
    // Locked items cannot be dragged!
    if (cell.locked) {
      const lockedIdx = dragState.originIdx;
      cleanupDrag();
      selectedIdx = lockedIdx;
      sound.playError();
      showToast('🎀 このマスは封印中！同じアイテムを重ねて解放しよう');
      renderBoard();
      renderInspector();
      return;
    }

    dragState.dragging = true;
    selectedIdx = dragState.originIdx;

    // Build drag ghost
    el.dragGhost.innerHTML = '';
    const originCellEl = el.board.children[dragState.originIdx];
    const ghostTile = createItemTileNode(cell, null);
    if (originCellEl) {
      ghostTile.style.width = `${originCellEl.clientWidth * 0.92}px`;
      ghostTile.style.height = `${originCellEl.clientHeight * 0.92}px`;
    }
    el.dragGhost.appendChild(ghostTile);
    el.dragGhost.classList.remove('hidden');

    highlightMergeCandidates(dragState.originIdx);
  }

  if (dragState.dragging) {
    el.dragGhost.style.left = `${e.clientX}px`;
    el.dragGhost.style.top = `${e.clientY}px`;

    const elemBelow = document.elementFromPoint(e.clientX, e.clientY);
    const targetCellEl = elemBelow ? elemBelow.closest('.cell') : null;
    const nextHover = targetCellEl ? Number(targetCellEl.dataset.index) : null;

    if (dragState.hoverIdx !== nextHover) {
      if (dragState.hoverIdx !== null && el.board.children[dragState.hoverIdx]) {
        el.board.children[dragState.hoverIdx].classList.remove('drop-hover');
      }
      if (nextHover !== null && el.board.children[nextHover]) {
        el.board.children[nextHover].classList.add('drop-hover');
      }
      dragState.hoverIdx = nextHover;
    }
  }
}

function handleWindowPointerUp(e) {
  if (!dragState) return;
  const { originIdx, dragging } = dragState;

  if (dragging) {
    const elemBelow = document.elementFromPoint(e.clientX, e.clientY);
    const targetCellEl = elemBelow ? elemBelow.closest('.cell') : null;
    const targetIdx = targetCellEl ? Number(targetCellEl.dataset.index) : null;
    cleanupDrag();
    if (targetIdx !== null && targetIdx !== originIdx) {
      executeDrop(originIdx, targetIdx);
    } else {
      renderBoard();
    }
    return;
  }

  cleanupDrag();
  handleCellTap(originIdx);
}

function cleanupDrag() {
  el.dragGhost.classList.add('hidden');
  el.dragGhost.innerHTML = '';
  for (const child of el.board.children) {
    child.classList.remove('drag-origin', 'merge-candidate', 'drop-hover');
  }
  dragState = null;
}

function highlightMergeCandidates(originIdx) {
  const origin = state.board[originIdx];
  if (!origin) return;
  if (el.board.children[originIdx]) {
    el.board.children[originIdx].classList.add('drag-origin');
  }
  for (let i = 0; i < TOTAL_CELLS; i++) {
    if (i === originIdx) continue;
    const target = state.board[i];
    if (target && canMerge(origin, target)) {
      el.board.children[i].classList.add('merge-candidate');
    }
  }
}

function handleCellTap(idx) {
  const cell = state.board[idx];
  if (!cell) {
    selectedIdx = null;
    renderBoard();
    renderInspector();
    return;
  }

  if (cell.locked) {
    selectedIdx = idx;
    sound.playSelect();
    renderBoard();
    renderInspector();
    return;
  }

  const chain = CHAINS[cell.chain];

  // Generator: single tap spawns immediately!
  if (chain.generator) {
    selectedIdx = idx;
    spawnFromGenerator(idx);
    return;
  }

  // Gift box: single tap opens immediately!
  if (chain.openable) {
    openGiftBox(idx);
    return;
  }

  // Collectible: tap when already selected collects it!
  if (chain.collectible && selectedIdx === idx) {
    collectItem(idx);
    return;
  }

  selectedIdx = idx;
  sound.playSelect();
  renderBoard();
  renderInspector();
}

// ===== Render Functions =====
function renderAll() {
  renderHUD();
  renderOrders();
  renderBoard();
  renderInspector();
  renderBakery();
}

function renderHUD() {
  const maxE = getMaxEnergy();
  el.energyText.textContent = `${state.energy} / ${maxE}`;
  el.coinText.textContent = state.coins;
  el.starText.textContent = state.stars;

  const totalFacLv = getTotalFacilityLevel();
  el.rankBadge.textContent = getBakeryRank(totalFacLv);
  el.codexBadge.textContent = `${state.discovered.length}/${getTotalCodexItems()}`;
  el.soundIcon.textContent = state.muted ? '🔇' : '🔊';

  updateEnergyProgressBar();
}

function updateEnergyProgressBar() {
  const maxE = getMaxEnergy();
  if (state.energy >= maxE) {
    el.energyFill.style.width = '100%';
    return;
  }
  const elapsed = (Date.now() - (state.lastRegenAt || Date.now())) % ENERGY_REGEN_MS;
  const pct = Math.min(100, Math.max(0, (elapsed / ENERGY_REGEN_MS) * 100));
  el.energyFill.style.width = `${pct}%`;
}

function renderOrders() {
  el.ordersContainer.innerHTML = '';

  for (const order of state.orders) {
    const cust = CUSTOMERS[order.customerIdx % CUSTOMERS.length];
    const match = matchOrderCells(order);

    const card = document.createElement('div');
    card.className = `order-card${match.ready ? ' ready' : ''}`;

    const avatarHtml = /\.(png|jpe?g|webp|gif|svg)$/i.test(cust.avatar)
      ? `<img class="order-avatar-img" src="${cust.avatar}" alt="${cust.name}" />`
      : cust.avatar;
    const top = document.createElement('div');
    top.className = 'order-customer';
    top.title = cust.quote || '';
    top.innerHTML = `
      <span class="order-avatar">${avatarHtml}</span>
      <span class="order-cname">${cust.name}</span>
    `;
    card.appendChild(top);

    const reqsWrap = document.createElement('div');
    reqsWrap.className = 'order-reqs';
    order.reqs.forEach((req, i) => {
      const def = getItemDef(req.chain, req.level);
      const pill = document.createElement('span');
      pill.className = `order-req-pill${match.reqMetFlags[i] ? ' met' : ''}`;
      pill.title = `${def.name} (Lv.${req.level})`;
      pill.innerHTML = `
        <span class="order-req-icon">${def.icon}</span>
        <span>Lv.${req.level}${match.reqMetFlags[i] ? ' ✓' : ''}</span>
      `;
      reqsWrap.appendChild(pill);
    });
    card.appendChild(reqsWrap);

    const footer = document.createElement('div');
    footer.className = 'order-footer';

    const coinReward = Math.round(order.coins * getOrderCoinMultiplier());
    const starReward = order.stars + getOrderStarBonus();

    const rewards = document.createElement('div');
    rewards.className = 'order-rewards';
    rewards.innerHTML = `<span>🪙${coinReward}</span><span>⭐${starReward}</span>`;
    footer.appendChild(rewards);

    const btn = document.createElement('button');
    btn.className = `deliver-btn${match.ready ? ' active' : ''}`;
    btn.textContent = match.ready ? 'お届け！' : '作成中';
    btn.disabled = !match.ready;
    btn.addEventListener('click', () => deliverOrder(order.id));
    footer.appendChild(btn);

    card.appendChild(footer);
    el.ordersContainer.appendChild(card);
  }
}

function renderBoard() {
  const wantedSet = getAllOrderWantedSet();
  el.board.innerHTML = '';

  for (let i = 0; i < TOTAL_CELLS; i++) {
    const row = Math.floor(i / GRID_COLS);
    const col = i % GRID_COLS;
    const isAlt = (row + col) % 2 === 1;

    const cellEl = document.createElement('div');
    cellEl.className = `cell${isAlt ? ' alt' : ''}`;
    if (selectedIdx === i) cellEl.classList.add('selected');
    if (hintPair && (hintPair[0] === i || hintPair[1] === i)) {
      cellEl.classList.add('hint-pulse');
    }
    cellEl.dataset.index = String(i);

    const cellData = state.board[i];
    if (cellData) {
      const tile = createItemTileNode(cellData, wantedSet);
      if (popCells.has(i)) {
        tile.classList.add('pop-in');
      }
      cellEl.appendChild(tile);
    }

    el.board.appendChild(cellEl);
  }

  popCells.clear();
}

function renderInspector() {
  el.inspectorBar.innerHTML = '';

  // Pending rewards banner if any!
  if (state.pendingRewards.length > 0) {
    const emptyExists = findAnyEmptyCell() !== -1;
    const wrap = document.createElement('div');
    wrap.className = 'inspector-info';
    wrap.innerHTML = `
      <span class="inspector-icon" style="background:#faf5ff">🎁</span>
      <div class="inspector-meta">
        <h4>受取待ちアイテム (${state.pendingRewards.length}個)</h4>
        <p>${emptyExists ? '空きマスができました！下のボタンで盤面に受け取れます。' : '盤面に空きマスを作ると受け取れます。'}</p>
      </div>
    `;
    const btn = document.createElement('button');
    btn.className = 'btn btn-primary';
    btn.textContent = '盤面に出す';
    btn.disabled = !emptyExists;
    btn.addEventListener('click', () => {
      flushPendingRewards();
      saveGame();
      renderAll();
    });
    el.inspectorBar.appendChild(wrap);
    el.inspectorBar.appendChild(btn);
    return;
  }

  if (selectedIdx === null || !state.board[selectedIdx]) {
    el.inspectorBar.innerHTML = `
      <div class="inspector-empty">
        <span>👆 同じアイテムをドラッグで重ねて合体！バスケットやオーブンはタップで生産できます。</span>
      </div>
    `;
    return;
  }

  const cell = state.board[selectedIdx];
  const chain = CHAINS[cell.chain];
  const def = getItemDef(cell.chain, cell.level);

  const info = document.createElement('div');
  info.className = 'inspector-info';
  info.innerHTML = `
    <span class="inspector-icon" style="background:${chain.bg};border:1.5px solid ${chain.border}">${def.icon}</span>
    <div class="inspector-meta">
      <h4>
        ${def.name}
        <span class="inspector-tag">${chain.name} Lv.${cell.level}/${chain.maxLevel}</span>
        ${cell.locked ? '<span class="inspector-tag" style="background:#ffe4e6;color:#be123c">🎀 封印中</span>' : ''}
      </h4>
      <p>${cell.locked ? '同じレベルの同じアイテムを重ねてリボンを解きましょう！' : def.desc}</p>
    </div>
  `;
  el.inspectorBar.appendChild(info);

  if (cell.locked) return;

  const actions = document.createElement('div');
  actions.className = 'inspector-actions';

  if (chain.generator) {
    const genBtn = document.createElement('button');
    genBtn.className = 'btn btn-primary';
    genBtn.textContent = '✨ 生産 (⚡1)';
    genBtn.addEventListener('click', () => spawnFromGenerator(selectedIdx));
    actions.appendChild(genBtn);
  } else if (chain.collectible) {
    const colBtn = document.createElement('button');
    colBtn.className = 'btn btn-mint';
    colBtn.textContent = cell.chain === 'coin' ? `🪙 回収 (+${def.value})` : `⚡ 回復 (+${def.value})`;
    colBtn.addEventListener('click', () => collectItem(selectedIdx));
    actions.appendChild(colBtn);
  } else if (chain.openable) {
    const openBtn = document.createElement('button');
    openBtn.className = 'btn btn-primary';
    openBtn.textContent = '🎁 開ける！';
    openBtn.addEventListener('click', () => openGiftBox(selectedIdx));
    actions.appendChild(openBtn);
  }

  if (!chain.collectible) {
    const sellBtn = document.createElement('button');
    sellBtn.className = 'btn btn-soft';
    sellBtn.textContent = `売る (+${def.sell}🪙)`;
    sellBtn.addEventListener('click', () => sellItem(selectedIdx));
    actions.appendChild(sellBtn);
  }

  el.inspectorBar.appendChild(actions);
}

function renderBakery() {
  const totalLv = getTotalFacilityLevel();
  const maxTotal = FACILITIES.length * 3;
  el.bakeryProgressText.textContent = `${totalLv} / ${maxTotal}`;
  el.bakerySubtitle.textContent =
    totalLv >= maxTotal ? '🎉 街一番の伝説パティスリーが完成！' : '設備を育てて夢の名店にしよう！';

  // Update visual diorama
  const f = state.facilities;
  el.dioramaLights.classList.toggle('hidden', f.grand_sign < 1);
  el.dioramaSign.classList.toggle('upgraded', f.grand_sign >= 2);
  el.dioramaSign.innerHTML =
    f.grand_sign >= 3 ? '<span>👑 GRAND PATISSERIE ✨</span>' : '<span>🍰 PATISSERIE</span>';

  el.dioramaOven.querySelector('.spot-emoji').textContent = ['🧱', '♨️', '🔥', '🏰'][f.oven_kitchen];
  el.dioramaShowcase.querySelector('.spot-emoji').textContent = ['🪟', '🧁', '🍰', '🎂'][f.showcase];
  el.dioramaCafe.querySelector('.spot-emoji').textContent = ['🪑', '☕', '🧋', '🥂'][f.cafe_counter];
  el.dioramaFruit.innerHTML = `<span>${['🧺', '🍓', '🍑', '🍈✨'][f.fruit_corner]}</span>`;
  el.dioramaTerrace.innerHTML = `<span>${['🌱', '🪴', '💐', '⛲🌿'][f.terrace]}</span>`;

  // Render facility upgrade cards
  el.facilitiesList.innerHTML = '';
  let anyAffordable = false;

  for (const fac of FACILITIES) {
    const curLv = state.facilities[fac.id] || 0;
    const isMax = curLv >= fac.levels.length;
    const nextSpec = isMax ? null : fac.levels[curLv];
    const canAfford =
      !isMax && state.coins >= nextSpec.costCoins && state.stars >= nextSpec.costStars;

    if (canAfford) anyAffordable = true;

    const card = document.createElement('div');
    card.className = `facility-card${isMax ? ' maxed' : canAfford ? ' can-afford' : ''}`;

    const starsStr = '★'.repeat(curLv) + '☆'.repeat(fac.levels.length - curLv);

    const left = document.createElement('div');
    left.className = 'facility-left';
    left.innerHTML = `
      <div class="facility-icon">${fac.icon}</div>
      <div class="facility-info">
        <h4>${fac.name} <span class="facility-stars">${starsStr}</span></h4>
        <p class="facility-desc">${fac.desc}</p>
        ${
          nextSpec
            ? `<p class="facility-reward">次Lv特典: ${nextSpec.rewardText}</p>`
            : `<p class="facility-reward" style="color:#15803d">✨ 最大レベル達成！</p>`
        }
      </div>
    `;
    card.appendChild(left);

    const btn = document.createElement('button');
    if (isMax) {
      btn.className = 'facility-btn maxed';
      btn.textContent = 'MAX ✓';
      btn.disabled = true;
    } else {
      btn.className = `facility-btn${canAfford ? ' ready' : ''}`;
      btn.innerHTML = `
        <span>強化 Lv.${curLv + 1}</span>
        <span>🪙${nextSpec.costCoins} ⭐${nextSpec.costStars}</span>
      `;
      btn.addEventListener('click', () => upgradeFacility(fac.id));
    }
    card.appendChild(btn);

    el.facilitiesList.appendChild(card);
  }

  el.bakeryReadyDot.classList.toggle('hidden', !anyAffordable);
}

// ===== Modals =====
function renderCodexModal() {
  const total = getTotalCodexItems();
  el.codexSummary.textContent = `発見数: ${state.discovered.length} / ${total} (${Math.round(
    (state.discovered.length / total) * 100
  )}%)`;

  el.codexBody.innerHTML = '';

  for (const chain of Object.values(CHAINS)) {
    const foundCount = chain.items.filter((it) =>
      state.discovered.includes(`${chain.id}:${it.level}`)
    ).length;

    const section = document.createElement('div');
    section.className = 'codex-chain';
    section.innerHTML = `
      <div class="codex-chain-head">
        <span style="color:${chain.color}">${chain.name}</span>
        <span>${foundCount} / ${chain.items.length}</span>
      </div>
    `;

    const grid = document.createElement('div');
    grid.className = 'codex-items';

    for (const item of chain.items) {
      const unlocked = state.discovered.includes(`${chain.id}:${item.level}`);
      const slot = document.createElement('div');
      slot.className = `codex-slot${unlocked ? '' : ' locked'}`;
      if (unlocked) {
        slot.style.background = chain.bg;
        slot.style.borderColor = chain.border;
      }
      slot.title = unlocked ? item.desc : '未発見のアイテムです';
      slot.innerHTML = `
        <span class="codex-slot-icon">${item.icon}</span>
        <span class="codex-slot-name">${unlocked ? item.name : '？？？'}</span>
        <span class="codex-slot-lv">Lv.${item.level}</span>
      `;
      grid.appendChild(slot);
    }

    section.appendChild(grid);
    el.codexBody.appendChild(section);
  }
}

function renderShopModal() {
  el.shopBody.innerHTML = '';
  const grid = document.createElement('div');
  grid.className = 'shop-grid';

  for (const offer of SHOP_OFFERS) {
    const def = getItemDef(offer.chain, offer.level);
    const canBuy = state.coins >= offer.cost;

    const card = document.createElement('div');
    card.className = 'shop-item';
    card.innerHTML = `
      <div class="shop-item-top">
        <span class="shop-item-icon">${def.icon}</span>
        <div>
          <h4>${offer.name}</h4>
          <p>${offer.desc}</p>
        </div>
      </div>
    `;

    const btn = document.createElement('button');
    btn.className = `btn ${canBuy ? 'btn-gold' : 'btn-soft'}`;
    btn.textContent = `🪙 ${offer.cost} で購入`;
    btn.disabled = !canBuy;
    btn.addEventListener('click', () => buyShopOffer(offer.id));
    card.appendChild(btn);

    grid.appendChild(card);
  }

  el.shopBody.appendChild(grid);
}

function renderHelpStats() {
  el.helpStats.innerHTML = `
    <div class="stat-box"><strong>${state.stats.merges}</strong><span>合体回数</span></div>
    <div class="stat-box"><strong>${state.stats.ordersDone}</strong><span>お届け数</span></div>
    <div class="stat-box"><strong>${state.stats.spawned}</strong><span>生産回数</span></div>
  `;
}

function openModal(modalEl) {
  modalEl.classList.remove('hidden');
}

function closeModal(modalEl) {
  modalEl.classList.add('hidden');
}

function switchMobileTab(tab) {
  activeMobileTab = tab;
  const isBoard = tab === 'board';
  el.tabBoard.classList.toggle('active', isBoard);
  el.tabBakery.classList.toggle('active', !isBoard);
  el.panelBoard.classList.toggle('active-panel', isBoard);
  el.panelBakery.classList.toggle('active-panel', !isBoard);
}

// ===== Event Bindings & Loop =====
function bindEvents() {
  el.board.addEventListener('pointerdown', handleBoardPointerDown);
  window.addEventListener('pointermove', handleWindowPointerMove);
  window.addEventListener('pointerup', handleWindowPointerUp);
  window.addEventListener('pointercancel', cleanupDrag);

  document.getElementById('btn-hint').addEventListener('click', showHint);

  document.getElementById('btn-codex').addEventListener('click', () => {
    renderCodexModal();
    openModal(el.modalCodex);
  });

  document.getElementById('btn-shop').addEventListener('click', () => {
    renderShopModal();
    openModal(el.modalShop);
  });

  document.getElementById('btn-sound').addEventListener('click', () => {
    state.muted = !state.muted;
    sound.setMuted(state.muted);
    if (!state.muted) sound.playSelect();
    saveGame();
    renderHUD();
  });

  document.getElementById('btn-help').addEventListener('click', () => {
    renderHelpStats();
    openModal(el.modalHelp);
    if (el.helpBody) el.helpBody.scrollTop = 0;
  });

  document.querySelectorAll('.help-toc-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetId = btn.dataset.helpTarget;
      const targetEl = document.getElementById(targetId);
      if (targetEl) {
        targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeModal(el.modalCodex);
      closeModal(el.modalShop);
      closeModal(el.modalHelp);
    }
  });

  document.getElementById('btn-reset-game').addEventListener('click', () => {
    if (!window.confirm('セーブデータをすべてリセットして最初から遊びますか？')) return;
    localStorage.removeItem(SAVE_KEY);
    state = createDefaultState();
    selectedIdx = null;
    hintPair = null;
    saveGame();
    closeModal(el.modalHelp);
    renderAll();
    showToast('新しくゲームを開始しました！');
  });

  document.querySelectorAll('.modal-close').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetId = btn.dataset.close;
      closeModal(document.getElementById(targetId));
    });
  });

  document.querySelectorAll('.modal-backdrop').forEach((backdrop) => {
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) closeModal(backdrop);
    });
  });

  el.tabBoard.addEventListener('click', () => switchMobileTab('board'));
  el.tabBakery.addEventListener('click', () => switchMobileTab('bakery'));
}

function startEnergyLoop() {
  setInterval(() => {
    const maxE = getMaxEnergy();
    if (state.energy < maxE) {
      const now = Date.now();
      const elapsed = now - (state.lastRegenAt || now);
      if (elapsed >= ENERGY_REGEN_MS) {
        const gained = Math.floor(elapsed / ENERGY_REGEN_MS);
        state.energy = Math.min(maxE, state.energy + gained);
        state.lastRegenAt =
          state.energy >= maxE ? now : state.lastRegenAt + gained * ENERGY_REGEN_MS;
        saveGame();
        renderHUD();
        return;
      }
    } else {
      state.lastRegenAt = Date.now();
    }
    updateEnergyProgressBar();
  }, 250);
}

// ===== Boot =====
loadGame();
bindEvents();
renderAll();
startEnergyLoop();
})();
