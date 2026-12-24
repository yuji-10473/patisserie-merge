// Patisserie Merge - Game Data & Definitions
(function (global) {
const GRID_COLS = 6;
const GRID_ROWS = 6;
const TOTAL_CELLS = GRID_COLS * GRID_ROWS;

const BASE_MAX_ENERGY = 50;
const ENERGY_REGEN_MS = 4000; // +1 energy every 4s

const CHAINS = {
  fruit: {
    id: 'fruit',
    name: 'フルーツ',
    color: '#FF6B8B',
    bg: '#FFF0F3',
    border: '#FFB3C1',
    maxLevel: 8,
    items: [
      { level: 1, name: 'さくらんぼ', icon: '🍒', desc: '甘酸っぱい採れたてチェリー。合体して大きくしよう！', sell: 1 },
      { level: 2, name: 'いちご', icon: '🍓', desc: 'ケーキに欠かせない真っ赤ないちご。', sell: 2 },
      { level: 3, name: 'みかん', icon: '🍊', desc: 'ビタミンたっぷりジューシーなみかん。', sell: 5 },
      { level: 4, name: 'りんご', icon: '🍎', desc: 'シャキッと甘い人気のりんご。', sell: 11 },
      { level: 5, name: 'もも', icon: '🍑', desc: 'とろける香りの白桃。タルトにぴったり！', sell: 24 },
      { level: 6, name: 'ぶどう', icon: '🍇', desc: '宝石みたいにきらめく高級ぶどう。', sell: 52 },
      { level: 7, name: 'メロン', icon: '🍈', desc: '芳醇な香りのマスクメロン。常連さんの憧れ。', sell: 110 },
      { level: 8, name: '黄金フルーツパフェ', icon: '🍨', desc: '伝説のフルーツが輝く至高のパフェ！', sell: 240, crown: true },
    ],
  },
  sweets: {
    id: 'sweets',
    name: 'スイーツ',
    color: '#D97706',
    bg: '#FFFBEB',
    border: '#FCD34D',
    maxLevel: 8,
    items: [
      { level: 1, name: 'バタークッキー', icon: '🍪', desc: 'サクサク香ばしい基本の焼き菓子。', sell: 1 },
      { level: 2, name: 'シュガードーナツ', icon: '🍩', desc: 'ふんわり甘いリングドーナツ。', sell: 2 },
      { level: 3, name: 'カップケーキ', icon: '🧁', desc: 'クリームたっぷりの可愛いスイーツ。', sell: 5 },
      { level: 4, name: 'とろけるプリン', icon: '🍮', desc: 'ほろ苦カラメルの特製カスタードプリン。', sell: 11 },
      { level: 5, name: 'スフレパンケーキ', icon: '🥞', desc: 'ふわっふわに重ねた焼きたてパンケーキ。', sell: 24 },
      { level: 6, name: 'ショートケーキ', icon: '🍰', desc: 'いちごを乗せた王道生クリームケーキ。', sell: 52 },
      { level: 7, name: 'ホールケーキ', icon: '🎂', desc: 'お祝いにぴったりの華やかデコレーションケーキ！', sell: 110 },
      { level: 8, name: 'ロイヤルウエディングタルト', icon: '🏰', desc: '王室御用達！夢と魔法が詰まった究極スイーツ。', sell: 250, crown: true },
    ],
  },
  cafe: {
    id: 'cafe',
    name: 'カフェドリンク',
    color: '#0D9488',
    bg: '#F0FDFA',
    border: '#5EEAD4',
    maxLevel: 6,
    items: [
      { level: 1, name: 'こだわりミルク', icon: '🥛', desc: '牧場直送のまろやかミルク。', sell: 1 },
      { level: 2, name: 'ダージリンティー', icon: '🫖', desc: '香り豊かなポットサービス紅茶。', sell: 3 },
      { level: 3, name: '特製抹茶ラテ', icon: '🍵', desc: '宇治抹茶とミルクのほっとする一杯。', sell: 7 },
      { level: 4, name: 'タピオカミルクティー', icon: '🧋', desc: 'もちもち食感が人気のスイーツドリンク！', sell: 16 },
      { level: 5, name: 'いちごフラッペ', icon: '🍧', desc: 'ひんやり爽やかなご褒美フローズン。', sell: 36 },
      { level: 6, name: 'アフタヌーンティーセット', icon: '🥂', desc: '極上のティータイムを演出する特別セット。', sell: 85, crown: true },
    ],
  },
  coin: {
    id: 'coin',
    name: 'コイン',
    color: '#CA8A04',
    bg: '#FEFCE8',
    border: '#FDE047',
    collectible: true,
    maxLevel: 4,
    items: [
      { level: 1, name: 'プチコイン', icon: '🪙', desc: 'タップで回収。2つ合わせるともっとお得！', value: 2, sell: 2 },
      { level: 2, name: 'コインの束', icon: '💰', desc: 'チャリンと貯まるコインの山。', value: 6, sell: 6 },
      { level: 3, name: 'ゴールドバッグ', icon: '💼', desc: 'お店の発展に役立つたっぷり資金！', value: 18, sell: 18 },
      { level: 4, name: '王家の財宝', icon: '💎', desc: 'まばゆい宝石箱！タップで大量コイン獲得！', value: 55, sell: 55, crown: true },
    ],
  },
  energy: {
    id: 'energy',
    name: 'エネルギー',
    color: '#2563EB',
    bg: '#EFF6FF',
    border: '#93C5FD',
    collectible: true,
    maxLevel: 3,
    items: [
      { level: 1, name: '元気ドロップ', icon: '⚡', desc: 'タップでエネルギー+3。合体すると効率UP！', value: 3, sell: 1 },
      { level: 2, name: 'エナジーボトル', icon: '🔋', desc: 'タップでエネルギー+10！', value: 10, sell: 3 },
      { level: 3, name: '黄金エスプレッソ', icon: '☕', desc: 'タップでエネルギー+28の大回復！', value: 28, sell: 8, crown: true },
    ],
  },
  gen_fruit: {
    id: 'gen_fruit',
    name: 'フルーツ生産',
    color: '#E11D48',
    bg: '#FFE4E6',
    border: '#FDA4AF',
    generator: true,
    maxLevel: 3,
    items: [
      {
        level: 1,
        name: 'フルーツカゴ Lv.1',
        icon: '🧺',
        desc: 'タップすると⚡1でフルーツを出します。同じカゴ同士で合体！',
        sell: 15,
        drops: [
          { chain: 'fruit', level: 1, weight: 82 },
          { chain: 'fruit', level: 2, weight: 18 },
        ],
      },
      {
        level: 2,
        name: 'フルーツカゴ Lv.2',
        icon: '🧺',
        badge: '★2',
        desc: 'いちご以上のフルーツも出やすい豪華バスケット。',
        sell: 35,
        drops: [
          { chain: 'fruit', level: 1, weight: 55 },
          { chain: 'fruit', level: 2, weight: 32 },
          { chain: 'fruit', level: 3, weight: 10 },
          { chain: 'coin', level: 1, weight: 3 },
        ],
      },
      {
        level: 3,
        name: '果実園の黄金カゴ Lv.3',
        icon: '🧺',
        badge: 'MAX',
        desc: '高レベルフルーツを次々生み出す最高級バスケット！',
        sell: 80,
        crown: true,
        drops: [
          { chain: 'fruit', level: 1, weight: 25 },
          { chain: 'fruit', level: 2, weight: 42 },
          { chain: 'fruit', level: 3, weight: 24 },
          { chain: 'fruit', level: 4, weight: 5 },
          { chain: 'coin', level: 1, weight: 4 },
        ],
      },
    ],
  },
  gen_sweets: {
    id: 'gen_sweets',
    name: 'スイーツ生産',
    color: '#B45309',
    bg: '#FFEDD5',
    border: '#FDBA74',
    generator: true,
    maxLevel: 3,
    items: [
      {
        level: 1,
        name: 'ミニオーブン Lv.1',
        icon: '♨️',
        desc: 'タップすると⚡1で焼きたてスイーツを出します。',
        sell: 15,
        drops: [
          { chain: 'sweets', level: 1, weight: 82 },
          { chain: 'sweets', level: 2, weight: 18 },
        ],
      },
      {
        level: 2,
        name: 'パティシエオーブン Lv.2',
        icon: '♨️',
        badge: '★2',
        desc: 'ドーナツやカップケーキも焼けちゃう中級オーブン。',
        sell: 35,
        drops: [
          { chain: 'sweets', level: 1, weight: 55 },
          { chain: 'sweets', level: 2, weight: 32 },
          { chain: 'sweets', level: 3, weight: 10 },
          { chain: 'coin', level: 1, weight: 3 },
        ],
      },
      {
        level: 3,
        name: '石窯グランオーブン Lv.3',
        icon: '♨️',
        badge: 'MAX',
        desc: '伝説の焼成温度！高ティアのスイーツがどんどん登場！',
        sell: 80,
        crown: true,
        drops: [
          { chain: 'sweets', level: 1, weight: 25 },
          { chain: 'sweets', level: 2, weight: 42 },
          { chain: 'sweets', level: 3, weight: 24 },
          { chain: 'sweets', level: 4, weight: 5 },
          { chain: 'coin', level: 1, weight: 4 },
        ],
      },
    ],
  },
  gen_cafe: {
    id: 'gen_cafe',
    name: 'カフェ生産',
    color: '#0F766E',
    bg: '#CCFBF1',
    border: '#5EEAD4',
    generator: true,
    maxLevel: 3,
    items: [
      {
        level: 1,
        name: 'カフェサーバー Lv.1',
        icon: '🧋',
        desc: 'タップすると⚡1でカフェドリンクを出します。',
        sell: 18,
        drops: [
          { chain: 'cafe', level: 1, weight: 84 },
          { chain: 'cafe', level: 2, weight: 16 },
        ],
      },
      {
        level: 2,
        name: 'バリスタマシン Lv.2',
        icon: '🧋',
        badge: '★2',
        desc: '本格的なラテや紅茶が淹れられるマシン。',
        sell: 40,
        drops: [
          { chain: 'cafe', level: 1, weight: 54 },
          { chain: 'cafe', level: 2, weight: 34 },
          { chain: 'cafe', level: 3, weight: 9 },
          { chain: 'energy', level: 1, weight: 3 },
        ],
      },
      {
        level: 3,
        name: '王室ティーサロン Lv.3',
        icon: '🧋',
        badge: 'MAX',
        desc: '極上ドリンクと元気ドロップが湧き出る最高峰マシン！',
        sell: 90,
        crown: true,
        drops: [
          { chain: 'cafe', level: 1, weight: 28 },
          { chain: 'cafe', level: 2, weight: 42 },
          { chain: 'cafe', level: 3, weight: 22 },
          { chain: 'cafe', level: 4, weight: 4 },
          { chain: 'energy', level: 1, weight: 4 },
        ],
      },
    ],
  },
  gift: {
    id: 'gift',
    name: 'ギフトボックス',
    color: '#9333EA',
    bg: '#FAF5FF',
    border: '#D8B4FE',
    openable: true,
    maxLevel: 1,
    items: [
      {
        level: 1,
        name: 'お楽しみギフト',
        icon: '🎁',
        desc: 'タップで開封！コインやエネルギー、素敵なスイーツが飛び出します！',
        sell: 10,
      },
    ],
  },
};

function getItemDef(chainId, level) {
  const chain = CHAINS[chainId];
  if (!chain) return null;
  return chain.items.find((i) => i.level === level) || null;
}

// Customer personas for Orders
const CUSTOMERS = [
  { name: '邪辺流', avatar: './png200/jabel.png', quote: '蓄えが欲しい' },
  { name: 'かず子', avatar: './png200/kazuko.png', quote: '美味し物が食べたい' },
  { name: '凪咲', avatar: './png200/nagisa.png', quote: 'なにかいいものあるかな？' },
  { name: '波恵', avatar: './png200/namie.png', quote: '新鮮なものが欲しい' },
  { name: '進渡波濤', avatar: './png200/shindbad.png', quote: '珍しいものはあるかな？' },
  { name: '弥三郎', avatar: './png200/yasaburo.png', quote: '今日も何かいただけるかい' },
];

// Bakery facilities the player develops with Coins & Stars
const FACILITIES = [
  {
    id: 'showcase',
    name: 'スイーツショーケース',
    icon: '🧁',
    desc: '注文のコイン報酬がアップ！さらに素敵なお店に。',
    levels: [
      { level: 1, costCoins: 25, costStars: 1, rewardText: '注文コイン報酬 +15%', giftReward: { chain: 'coin', level: 2 } },
      { level: 2, costCoins: 80, costStars: 4, rewardText: '注文コイン報酬 +30%', giftReward: { chain: 'gift', level: 1 } },
      { level: 3, costCoins: 200, costStars: 9, rewardText: '注文コイン報酬 +50% & 豪華装飾！', giftReward: { chain: 'gen_sweets', level: 1 } },
    ],
  },
  {
    id: 'fruit_corner',
    name: 'フルーツマルシェ',
    icon: '🍓',
    desc: '新鮮フルーツコーナーを拡張！バスケットを追加獲得。',
    levels: [
      { level: 1, costCoins: 30, costStars: 2, rewardText: 'フルーツカゴ Lv.1 を1個獲得！', giftReward: { chain: 'gen_fruit', level: 1 } },
      { level: 2, costCoins: 95, costStars: 5, rewardText: 'フルーツカゴ Lv.1 & 元気ボトル獲得！', giftReward: { chain: 'gen_fruit', level: 1 }, extraReward: { chain: 'energy', level: 2 } },
      { level: 3, costCoins: 220, costStars: 10, rewardText: 'フルーツカゴ Lv.2 を獲得！', giftReward: { chain: 'gen_fruit', level: 2 } },
    ],
  },
  {
    id: 'oven_kitchen',
    name: '石窯キッチン',
    icon: '🔥',
    desc: 'オーブンを増設して、ケーキ作りを加速しよう！',
    levels: [
      { level: 1, costCoins: 35, costStars: 2, rewardText: 'ミニオーブン Lv.1 を1個獲得！', giftReward: { chain: 'gen_sweets', level: 1 } },
      { level: 2, costCoins: 100, costStars: 5, rewardText: 'ミニオーブン Lv.1 & ギフト獲得！', giftReward: { chain: 'gen_sweets', level: 1 }, extraReward: { chain: 'gift', level: 1 } },
      { level: 3, costCoins: 240, costStars: 11, rewardText: 'パティシエオーブン Lv.2 を獲得！', giftReward: { chain: 'gen_sweets', level: 2 } },
    ],
  },
  {
    id: 'cafe_counter',
    name: 'カフェカウンター',
    icon: '☕',
    desc: 'ドリンクメニュー解禁！カフェサーバーを設置します。',
    levels: [
      { level: 1, costCoins: 50, costStars: 3, rewardText: 'カフェサーバー Lv.1 解放！ドリンク注文解禁', giftReward: { chain: 'gen_cafe', level: 1 } },
      { level: 2, costCoins: 130, costStars: 6, rewardText: 'カフェサーバー Lv.1 追加獲得！', giftReward: { chain: 'gen_cafe', level: 1 } },
      { level: 3, costCoins: 280, costStars: 12, rewardText: 'バリスタマシン Lv.2 獲得！', giftReward: { chain: 'gen_cafe', level: 2 } },
    ],
  },
  {
    id: 'terrace',
    name: 'ガーデンテラス席',
    icon: '🌿',
    desc: '最大エネルギー上限が増えて、もっと連続プレイ可能に！',
    levels: [
      { level: 1, costCoins: 40, costStars: 2, rewardText: '最大エネルギー +15（合計65）', giftReward: { chain: 'energy', level: 2 } },
      { level: 2, costCoins: 110, costStars: 5, rewardText: '最大エネルギー +15（合計80）', giftReward: { chain: 'energy', level: 3 } },
      { level: 3, costCoins: 250, costStars: 10, rewardText: '最大エネルギー +20（合計100）', giftReward: { chain: 'gift', level: 1 } },
    ],
  },
  {
    id: 'grand_sign',
    name: '夢のイルミネーション',
    icon: '✨',
    desc: '街一番の名店へ！スター獲得ボーナスが付きます。',
    levels: [
      { level: 1, costCoins: 70, costStars: 4, rewardText: '注文のスター獲得 +1', giftReward: { chain: 'coin', level: 3 } },
      { level: 2, costCoins: 180, costStars: 8, rewardText: 'ギフトボックス×2 お祝いプレゼント！', giftReward: { chain: 'gift', level: 1 }, extraReward: { chain: 'gift', level: 1 } },
      { level: 3, costCoins: 380, costStars: 15, rewardText: '王家の財宝＆伝説のパティスリー達成！', giftReward: { chain: 'coin', level: 4 } },
    ],
  },
];

// Shop purchasable items for Coins
const SHOP_OFFERS = [
  { id: 'shop_energy1', name: 'エナジーボトル', chain: 'energy', level: 2, cost: 15, desc: 'すぐ使えるエネルギー+10アイテム' },
  { id: 'shop_fruit1', name: 'さくらんぼ', chain: 'fruit', level: 1, cost: 5, desc: 'あと1個足りないときに便利！' },
  { id: 'shop_sweets1', name: 'バタークッキー', chain: 'sweets', level: 1, cost: 5, desc: 'サクッとクッキーを追加！' },
  { id: 'shop_gen_fruit', name: 'フルーツカゴ Lv.1', chain: 'gen_fruit', level: 1, cost: 60, desc: '合体してLv.2以上を目指そう' },
  { id: 'shop_gen_sweets', name: 'ミニオーブン Lv.1', chain: 'gen_sweets', level: 1, cost: 65, desc: '合体してオーブンを強化しよう' },
  { id: 'shop_gift', name: 'お楽しみギフト', chain: 'gift', level: 1, cost: 45, desc: '何が出るかお楽しみの宝箱' },
];

// Initial 6x6 board setup (index 0..35)
// Locked (ribbon-sealed) tiles can be unlocked by merging a matching unlocked item onto them!
function createInitialBoard() {
  const board = Array(TOTAL_CELLS).fill(null);

  // Generators near center-top
  board[14] = { chain: 'gen_fruit', level: 1, locked: false };
  board[15] = { chain: 'gen_sweets', level: 1, locked: false };

  // Starter free items ready to merge!
  board[20] = { chain: 'fruit', level: 1, locked: false };
  board[21] = { chain: 'fruit', level: 1, locked: false };
  board[26] = { chain: 'sweets', level: 1, locked: false };
  board[27] = { chain: 'sweets', level: 1, locked: false };
  board[22] = { chain: 'coin', level: 1, locked: false };

  // Ribbon-locked outer tiles (merge matching item onto them to break the ribbon!)
  board[0] = { chain: 'fruit', level: 4, locked: true };
  board[1] = { chain: 'fruit', level: 2, locked: true };
  board[4] = { chain: 'sweets', level: 2, locked: true };
  board[5] = { chain: 'sweets', level: 4, locked: true };

  board[6] = { chain: 'coin', level: 1, locked: true };
  board[11] = { chain: 'energy', level: 1, locked: true };

  board[24] = { chain: 'sweets', level: 3, locked: true };
  board[29] = { chain: 'fruit', level: 3, locked: true };

  board[30] = { chain: 'energy', level: 2, locked: true };
  board[31] = { chain: 'fruit', level: 2, locked: true };
  board[34] = { chain: 'sweets', level: 2, locked: true };
  board[35] = { chain: 'coin', level: 2, locked: true };

  return board;
}

global.PatisserieData = {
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
};
})(window);
