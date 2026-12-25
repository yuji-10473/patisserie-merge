// Patisserie Merge - Game Data & Definitions
(function (global) {
const APP_VERSION = '0.1.4';
const GRID_COLS = 9;
const GRID_ROWS = 7;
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
    maxLevel: 11,
    items: [
      { level: 1, name: 'さくらんぼ', icon: '🍒', desc: '甘酸っぱい採れたてチェリー。合体して大きくしよう！', sell: 1 },
      { level: 2, name: 'バナナ', icon: '🍌', desc: '甘くて食べごたえ抜群の完熟バナナ。', sell: 2 },
      { level: 3, name: 'みかん', icon: '🍊', desc: 'ビタミンたっぷりジューシーなみかん。', sell: 5 },
      { level: 4, name: 'りんご', icon: '🍎', desc: 'シャキッと甘い人気のりんご。', sell: 11 },
      { level: 5, name: '洋なし', icon: '🍐', desc: 'みずみずしく上品な甘さのラ・フランス。', sell: 24 },
      { level: 6, name: 'もも', icon: '🍑', desc: 'とろける香りの白桃。みんなの大好物！', sell: 52 },
      { level: 7, name: 'ぶどう', icon: '🍇', desc: '宝石みたいにきらめく高級ぶどう。', sell: 110 },
      { level: 8, name: 'いちご', icon: '🍓', desc: '真っ赤に実った大粒ブランドいちご！', sell: 230 },
      { level: 9, name: 'マンゴー', icon: '🥭', desc: '南国の太陽を閉じ込めた濃厚完熟マンゴー！', sell: 480 },
      { level: 10, name: 'メロン', icon: '🍈', desc: '芳醇な香りの高級マスクメロン！', sell: 1000 },
      { level: 11, name: '大スイカ', icon: '🍉', desc: '果樹園の王様！伝説級の超特大スイカ！', sell: 2200, crown: true },
    ],
  },
  seafood: {
    id: 'seafood',
    name: '海鮮',
    color: '#0284C7',
    bg: '#F0F9FF',
    border: '#7DD3FC',
    maxLevel: 11,
    items: [
      { level: 1, name: '巻き貝', icon: '🐚', desc: '波打ち際で見つけた小さな貝。合体して海の幸を増やそう！', sell: 1 },
      { level: 2, name: '小魚', icon: '🐟', desc: 'ピチピチ新鮮な獲れたての小魚。', sell: 2 },
      { level: 3, name: 'イカ', icon: '🦑', desc: 'つやつや透き通る活きのいいイカ。', sell: 5 },
      { level: 4, name: '熱帯魚', icon: '🐠', desc: '色鮮やかに輝く珍しい海の魚。', sell: 11 },
      { level: 5, name: 'タコ', icon: '🐙', desc: 'ぷりぷり弾力のある大ダコ。', sell: 24 },
      { level: 6, name: 'エビ', icon: '🦐', desc: '甘みたっぷり！市場でも人気の新鮮エビ。', sell: 52 },
      { level: 7, name: 'カキ', icon: '🦪', desc: '海のミルクと呼ばれる濃厚な大粒カキ。', sell: 110 },
      { level: 8, name: 'カニ', icon: '🦀', desc: '身がぎっしり詰まった高級カニ！', sell: 230 },
      { level: 9, name: 'ロブスター', icon: '🦞', desc: '祝宴の主役！堂々たる風格の大ロブスター。', sell: 480 },
      { level: 10, name: 'フグ', icon: '🐡', desc: '美食家垂涎の極上トラフグ！', sell: 1000 },
      { level: 11, name: '大サメ', icon: '🦈', desc: '大海原の覇者！伝説級の超特大サメ！', sell: 2200, crown: true },
    ],
  },
  vegetable: {
    id: 'vegetable',
    name: '野菜',
    color: '#15803D',
    bg: '#F0FDF4',
    border: '#86EFAC',
    maxLevel: 11,
    items: [
      { level: 1, name: 'じゃがいも', icon: '🥔', desc: 'ホクホク採れたてのじゃがいも。合体して立派な野菜を育てよう！', sell: 1 },
      { level: 2, name: 'にんじん', icon: '🥕', desc: '甘みたっぷりの真っ赤なにんじん。', sell: 2 },
      { level: 3, name: 'たまねぎ', icon: '🧅', desc: '料理の旨味を引き立てるみずみずしいたまねぎ。', sell: 5 },
      { level: 4, name: 'レタス', icon: '🥬', desc: 'シャキシャキ食感の朝採れレタス。', sell: 11 },
      { level: 5, name: 'きゅうり', icon: '🥒', desc: 'パリッと爽やかな新鮮きゅうり。', sell: 24 },
      { level: 6, name: 'なす', icon: '🍆', desc: 'つやつや紫に輝く肉厚なす。', sell: 52 },
      { level: 7, name: 'とうもろこし', icon: '🌽', desc: '太陽をたっぷり浴びた黄金色のとうもろこし！', sell: 110 },
      { level: 8, name: 'トマト', icon: '🍅', desc: '甘みと酸味が絶妙な完熟ブランドトマト！', sell: 230 },
      { level: 9, name: 'ピーマン', icon: '🫑', desc: '肉厚ジューシーで香り高い特選ピーマン。', sell: 480 },
      { level: 10, name: 'ブロッコリー', icon: '🥦', desc: '栄養満点！みずみずしい極上ブロッコリー！', sell: 1000 },
      { level: 11, name: '大アボカド', icon: '🥑', desc: '森のバターと呼ばれる大地の宝石！伝説級の完熟アボカド！', sell: 2200, crown: true },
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
    maxLevel: 6,
    items: [
      {
        level: 1,
        name: '若葉の苗木 Lv.1',
        icon: '🌿',
        desc: 'タップすると⚡1で新鮮なフルーツを出します。同じ木や花同士で合体！',
        sell: 15,
        drops: [
          { chain: 'fruit', level: 1, weight: 82 },
          { chain: 'fruit', level: 2, weight: 18 },
        ],
      },
      {
        level: 2,
        name: '小さな花壇 Lv.2',
        icon: '🌼',
        badge: '★2',
        desc: 'バナナやみかんも実る可愛らしい花壇。',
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
        name: 'チューリップ園 Lv.3',
        icon: '🌷',
        badge: '★3',
        desc: '甘い香りに包まれ、りんごまで実る華やかな果樹園！',
        sell: 75,
        drops: [
          { chain: 'fruit', level: 1, weight: 25 },
          { chain: 'fruit', level: 2, weight: 42 },
          { chain: 'fruit', level: 3, weight: 24 },
          { chain: 'fruit', level: 4, weight: 5 },
          { chain: 'coin', level: 1, weight: 4 },
        ],
      },
      {
        level: 4,
        name: 'ひまわり果樹園 Lv.4',
        icon: '🌻',
        badge: '★4',
        desc: '太陽の恵みいっぱい！みかん・りんご・洋なしまで豊作！',
        sell: 160,
        drops: [
          { chain: 'fruit', level: 2, weight: 30 },
          { chain: 'fruit', level: 3, weight: 42 },
          { chain: 'fruit', level: 4, weight: 20 },
          { chain: 'fruit', level: 5, weight: 4 },
          { chain: 'coin', level: 1, weight: 4 },
        ],
      },
      {
        level: 5,
        name: 'バラの温室 Lv.5',
        icon: '🌹',
        badge: '★5',
        desc: '優雅な温室栽培でもも級までの高級果実がどんどん実る！',
        sell: 340,
        drops: [
          { chain: 'fruit', level: 3, weight: 28 },
          { chain: 'fruit', level: 4, weight: 42 },
          { chain: 'fruit', level: 5, weight: 21 },
          { chain: 'fruit', level: 6, weight: 5 },
          { chain: 'coin', level: 1, weight: 4 },
        ],
      },
      {
        level: 6,
        name: '祝福の花束果樹園 Lv.6',
        icon: '💐',
        badge: 'MAX',
        desc: '奇跡の花々が咲き誇る伝説の果樹園！ぶどう級までの極上フルーツが続々登場！',
        sell: 720,
        crown: true,
        drops: [
          { chain: 'fruit', level: 4, weight: 26 },
          { chain: 'fruit', level: 5, weight: 42 },
          { chain: 'fruit', level: 6, weight: 22 },
          { chain: 'fruit', level: 7, weight: 6 },
          { chain: 'coin', level: 1, weight: 4 },
        ],
      },
    ],
  },
  gen_seafood: {
    id: 'gen_seafood',
    name: '海鮮生産',
    color: '#0369A1',
    bg: '#E0F2FE',
    border: '#7DD3FC',
    generator: true,
    maxLevel: 6,
    items: [
      {
        level: 1,
        name: '磯バケツ Lv.1',
        icon: '🪣',
        desc: 'タップすると⚡1で新鮮な海鮮を出します。同じ漁具同士で合体！',
        sell: 15,
        drops: [
          { chain: 'seafood', level: 1, weight: 82 },
          { chain: 'seafood', level: 2, weight: 18 },
        ],
      },
      {
        level: 2,
        name: '釣り針セット Lv.2',
        icon: '🪝',
        badge: '★2',
        desc: '小魚やイカも狙える中級漁具。',
        sell: 35,
        drops: [
          { chain: 'seafood', level: 1, weight: 55 },
          { chain: 'seafood', level: 2, weight: 32 },
          { chain: 'seafood', level: 3, weight: 10 },
          { chain: 'coin', level: 1, weight: 3 },
        ],
      },
      {
        level: 3,
        name: '釣り竿 Lv.3',
        icon: '🎣',
        badge: '★3',
        desc: '沖合の魚まで釣り上げる本格釣り竿！',
        sell: 75,
        drops: [
          { chain: 'seafood', level: 1, weight: 25 },
          { chain: 'seafood', level: 2, weight: 42 },
          { chain: 'seafood', level: 3, weight: 24 },
          { chain: 'seafood', level: 4, weight: 5 },
          { chain: 'coin', level: 1, weight: 4 },
        ],
      },
      {
        level: 4,
        name: 'カヌー漁 Lv.4',
        icon: '🛶',
        badge: '★4',
        desc: '沖へ漕ぎ出し、イカ・熱帯魚・タコまで大漁収穫！',
        sell: 160,
        drops: [
          { chain: 'seafood', level: 2, weight: 30 },
          { chain: 'seafood', level: 3, weight: 42 },
          { chain: 'seafood', level: 4, weight: 20 },
          { chain: 'seafood', level: 5, weight: 4 },
          { chain: 'coin', level: 1, weight: 4 },
        ],
      },
      {
        level: 5,
        name: '漁師の手漕ぎ舟 Lv.5',
        icon: '🚣',
        badge: '★5',
        desc: '荒波を越えてエビまで獲れる熟練の漁船！',
        sell: 340,
        drops: [
          { chain: 'seafood', level: 3, weight: 28 },
          { chain: 'seafood', level: 4, weight: 42 },
          { chain: 'seafood', level: 5, weight: 21 },
          { chain: 'seafood', level: 6, weight: 5 },
          { chain: 'coin', level: 1, weight: 4 },
        ],
      },
      {
        level: 6,
        name: '大漁帆船 Lv.6',
        icon: '⛵',
        badge: 'MAX',
        desc: '大海原を制する伝説の帆船！カキ級までの高級海鮮が次々登場！',
        sell: 720,
        crown: true,
        drops: [
          { chain: 'seafood', level: 4, weight: 26 },
          { chain: 'seafood', level: 5, weight: 42 },
          { chain: 'seafood', level: 6, weight: 22 },
          { chain: 'seafood', level: 7, weight: 6 },
          { chain: 'coin', level: 1, weight: 4 },
        ],
      },
    ],
  },
  gen_vegetable: {
    id: 'gen_vegetable',
    name: '野菜生産',
    color: '#166534',
    bg: '#DCFCE7',
    border: '#86EFAC',
    generator: true,
    maxLevel: 6,
    items: [
      {
        level: 1,
        name: 'プランター Lv.1',
        icon: '🪴',
        desc: 'タップすると⚡1で新鮮な野菜を収穫します。同じ道具同士で合体！',
        sell: 18,
        drops: [
          { chain: 'vegetable', level: 1, weight: 84 },
          { chain: 'vegetable', level: 2, weight: 16 },
        ],
      },
      {
        level: 2,
        name: '育苗ポット Lv.2',
        icon: '🌱',
        badge: '★2',
        desc: 'にんじんやたまねぎも育つ元気な苗ポット。',
        sell: 40,
        drops: [
          { chain: 'vegetable', level: 1, weight: 54 },
          { chain: 'vegetable', level: 2, weight: 34 },
          { chain: 'vegetable', level: 3, weight: 9 },
          { chain: 'energy', level: 1, weight: 3 },
        ],
      },
      {
        level: 3,
        name: '水やり設備 Lv.3',
        icon: '💧',
        badge: '★3',
        desc: '清らかな水でみずみずしい野菜が育つ灌水設備！',
        sell: 85,
        drops: [
          { chain: 'vegetable', level: 1, weight: 28 },
          { chain: 'vegetable', level: 2, weight: 42 },
          { chain: 'vegetable', level: 3, weight: 22 },
          { chain: 'vegetable', level: 4, weight: 4 },
          { chain: 'energy', level: 1, weight: 4 },
        ],
      },
      {
        level: 4,
        name: '耕運クワ Lv.4',
        icon: '⛏️',
        badge: '★4',
        desc: 'ふかふかの畑を耕し、レタスやきゅうりまで豊作！',
        sell: 180,
        drops: [
          { chain: 'vegetable', level: 2, weight: 30 },
          { chain: 'vegetable', level: 3, weight: 42 },
          { chain: 'vegetable', level: 4, weight: 20 },
          { chain: 'vegetable', level: 5, weight: 4 },
          { chain: 'energy', level: 1, weight: 4 },
        ],
      },
      {
        level: 5,
        name: '農園の小屋 Lv.5',
        icon: '🛖',
        badge: '★5',
        desc: '本格農具が揃う農園小屋！なす級までどんどん収穫！',
        sell: 380,
        drops: [
          { chain: 'vegetable', level: 3, weight: 28 },
          { chain: 'vegetable', level: 4, weight: 42 },
          { chain: 'vegetable', level: 5, weight: 21 },
          { chain: 'vegetable', level: 6, weight: 5 },
          { chain: 'energy', level: 1, weight: 4 },
        ],
      },
      {
        level: 6,
        name: '大豊作の畑 Lv.6',
        icon: '🌾',
        badge: 'MAX',
        desc: '黄金に実る伝説の広大な畑！極上野菜と元気ドロップが湧き出る！',
        sell: 780,
        crown: true,
        drops: [
          { chain: 'vegetable', level: 4, weight: 26 },
          { chain: 'vegetable', level: 5, weight: 42 },
          { chain: 'vegetable', level: 6, weight: 22 },
          { chain: 'vegetable', level: 7, weight: 6 },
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
        desc: 'タップで開封！コインやエネルギー、フルーツや海鮮が飛び出します！',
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
    name: '陳列棚',
    icon: '🛍️',
    desc: '注文のコイン報酬がアップ！さらに素敵なお店に。',
    levels: [
      { level: 1, costCoins: 25, costStars: 1, rewardText: '注文コイン報酬 +15%', giftReward: { chain: 'coin', level: 2 } },
      { level: 2, costCoins: 80, costStars: 4, rewardText: '注文コイン報酬 +30%', giftReward: { chain: 'gift', level: 1 } },
      { level: 3, costCoins: 200, costStars: 9, rewardText: '注文コイン報酬 +50% & 豪華装飾！', giftReward: { chain: 'gen_seafood', level: 2 } },
    ],
  },
  {
    id: 'fruit_corner',
    name: '果実市場',
    icon: '🍓',
    desc: '新鮮な果実市場を拡張！苗木や花壇を追加獲得。',
    levels: [
      { level: 1, costCoins: 30, costStars: 2, rewardText: '若葉の苗木 Lv.1 を1個獲得！', giftReward: { chain: 'gen_fruit', level: 1 } },
      { level: 2, costCoins: 95, costStars: 5, rewardText: '小さな花壇 Lv.2 & 元気ボトル獲得！', giftReward: { chain: 'gen_fruit', level: 2 }, extraReward: { chain: 'energy', level: 2 } },
      { level: 3, costCoins: 220, costStars: 10, rewardText: 'チューリップ園 Lv.3 を獲得！', giftReward: { chain: 'gen_fruit', level: 3 } },
    ],
  },
  {
    id: 'oven_kitchen',
    name: '海鮮いけす・漁港',
    icon: '⚓',
    desc: '漁具を増設して、海の幸の収穫を加速しよう！',
    levels: [
      { level: 1, costCoins: 35, costStars: 2, rewardText: '磯バケツ Lv.1 を1個獲得！', giftReward: { chain: 'gen_seafood', level: 1 } },
      { level: 2, costCoins: 100, costStars: 5, rewardText: '釣り針セット Lv.2 & ギフト獲得！', giftReward: { chain: 'gen_seafood', level: 2 }, extraReward: { chain: 'gift', level: 1 } },
      { level: 3, costCoins: 240, costStars: 11, rewardText: '釣り竿 Lv.3 を獲得！', giftReward: { chain: 'gen_seafood', level: 3 } },
    ],
  },
  {
    id: 'cafe_counter',
    name: '野菜農園',
    icon: '🥬',
    desc: '新鮮野菜を解禁！プランターや農具を設置します。',
    levels: [
      { level: 1, costCoins: 50, costStars: 3, rewardText: 'プランター Lv.1 解放！野菜注文解禁', giftReward: { chain: 'gen_vegetable', level: 1 } },
      { level: 2, costCoins: 130, costStars: 6, rewardText: '育苗ポット Lv.2 獲得！', giftReward: { chain: 'gen_vegetable', level: 2 } },
      { level: 3, costCoins: 280, costStars: 12, rewardText: '水やり設備 Lv.3 獲得！', giftReward: { chain: 'gen_vegetable', level: 3 } },
    ],
  },
  {
    id: 'terrace',
    name: '庭園席',
    icon: '🌿',
    desc: '最大エネルギー上限が増えて、もっと連続プレイ可能に！',
    levels: [
      { level: 1, costCoins: 40, costStars: 2, rewardText: '最大エネルギー +15（合計65）', giftReward: { chain: 'energy', level: 2 } },
      { level: 2, costCoins: 110, costStars: 5, rewardText: '最大エネルギー +15（合計80）', giftReward: { chain: 'energy', level: 3 } },
      { level: 3, costCoins: 250, costStars: 10, rewardText: '最大エネルギー +20（合計100）', giftReward: { chain: 'gift', level: 1 } },
      { level: 4, costCoins: 450, costStars: 16, rewardText: '最大エネルギー +25（合計125）', giftReward: { chain: 'energy', level: 3 } },
      { level: 5, costCoins: 800, costStars: 24, rewardText: '最大エネルギー +25（合計150）', giftReward: { chain: 'gift', level: 1 }, extraReward: { chain: 'energy', level: 3 } },
      { level: 6, costCoins: 1500, costStars: 35, rewardText: '最大エネルギー +50（合計200）＆豪華庭園完成！', giftReward: { chain: 'coin', level: 4 }, extraReward: { chain: 'gift', level: 1 } },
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
      { level: 3, costCoins: 380, costStars: 15, rewardText: '王家の財宝＆伝説の市場達成！', giftReward: { chain: 'coin', level: 4 } },
    ],
  },
];

// Shop purchasable items for Coins
const SHOP_OFFERS = [
  { id: 'shop_energy_lv1', name: '元気ドロップ', chain: 'energy', level: 1, cost: 8, desc: 'すぐ使えるエネルギー+3（合体でボトルに進化！）' },
  { id: 'shop_energy1', name: 'エナジーボトル', chain: 'energy', level: 2, cost: 15, desc: 'すぐ使えるエネルギー+10アイテム' },
  { id: 'shop_fruit1', name: 'さくらんぼ', chain: 'fruit', level: 1, cost: 5, desc: 'あと1個足りないときに便利！' },
  { id: 'shop_seafood1', name: '巻き貝', chain: 'seafood', level: 1, cost: 5, desc: 'あと1個足りないときに便利！' },
  { id: 'shop_gen_fruit', name: '若葉の苗木 Lv.1', chain: 'gen_fruit', level: 1, cost: 55, desc: '合体して花壇・果樹園を育てよう' },
  { id: 'shop_gen_fruit2', name: '小さな花壇 Lv.2', chain: 'gen_fruit', level: 2, cost: 120, desc: 'Lv.6 祝福の花束果樹園への近道！' },
  { id: 'shop_gen_seafood', name: '磯バケツ Lv.1', chain: 'gen_seafood', level: 1, cost: 55, desc: '合体して釣り具・漁船を強化しよう' },
  { id: 'shop_gen_seafood2', name: '釣り針セット Lv.2', chain: 'gen_seafood', level: 2, cost: 120, desc: 'Lv.6 大漁帆船への近道！' },
  {
    id: 'shop_gen_vegetable',
    name: 'プランター Lv.1',
    chain: 'gen_vegetable',
    level: 1,
    cost: 55,
    desc: '合体して農園・大豊作の畑を育てよう',
    requiresFacility: { id: 'cafe_counter', level: 1, label: '野菜農園 Lv.1で解放' },
  },
  {
    id: 'shop_gen_vegetable2',
    name: '育苗ポット Lv.2',
    chain: 'gen_vegetable',
    level: 2,
    cost: 120,
    desc: 'Lv.6 大豊作の畑への近道！',
    requiresFacility: { id: 'cafe_counter', level: 1, label: '野菜農園 Lv.1で解放' },
  },
  { id: 'shop_gift', name: 'お楽しみギフト', chain: 'gift', level: 1, cost: 45, desc: '何が出るかお楽しみの宝箱' },
];

// Initial 7x9 board setup (logical 7 rows x 9 cols, index 0..62)
// Locked (ribbon-sealed) tiles can be unlocked by merging a matching unlocked item onto them!
function createInitialBoard() {
  const board = Array(TOTAL_CELLS).fill(null);
  const at = (r, c) => r * GRID_COLS + c;

  // Generators near center
  board[at(2, 3)] = { chain: 'gen_fruit', level: 1, locked: false };
  board[at(2, 5)] = { chain: 'gen_seafood', level: 1, locked: false };

  // Starter free items ready to merge!
  board[at(3, 3)] = { chain: 'fruit', level: 1, locked: false };
  board[at(3, 4)] = { chain: 'fruit', level: 1, locked: false };
  board[at(4, 4)] = { chain: 'seafood', level: 1, locked: false };
  board[at(4, 5)] = { chain: 'seafood', level: 1, locked: false };
  board[at(3, 5)] = { chain: 'coin', level: 1, locked: false };

  // Ribbon-locked outer tiles (16 tiles symmetrically arranged; merge matching item onto them to break the ribbon!)
  board[at(0, 0)] = { chain: 'fruit', level: 4, locked: true };
  board[at(0, 1)] = { chain: 'fruit', level: 2, locked: true };
  board[at(0, 4)] = { chain: 'coin', level: 1, locked: true };
  board[at(0, 7)] = { chain: 'seafood', level: 2, locked: true };
  board[at(0, 8)] = { chain: 'seafood', level: 4, locked: true };

  board[at(1, 0)] = { chain: 'coin', level: 1, locked: true };
  board[at(1, 8)] = { chain: 'energy', level: 1, locked: true };

  board[at(3, 0)] = { chain: 'fruit', level: 2, locked: true };
  board[at(3, 8)] = { chain: 'seafood', level: 2, locked: true };

  board[at(5, 0)] = { chain: 'seafood', level: 3, locked: true };
  board[at(5, 8)] = { chain: 'fruit', level: 3, locked: true };

  board[at(6, 0)] = { chain: 'energy', level: 2, locked: true };
  board[at(6, 1)] = { chain: 'fruit', level: 2, locked: true };
  board[at(6, 4)] = { chain: 'energy', level: 1, locked: true };
  board[at(6, 7)] = { chain: 'seafood', level: 2, locked: true };
  board[at(6, 8)] = { chain: 'coin', level: 2, locked: true };

  return board;
}

global.PatisserieData = {
  APP_VERSION,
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
