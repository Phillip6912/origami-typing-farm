// Definitions of Crops, Animals, Forage Items, and Decorations per Farm (zh / en)

export const FARM_META = {
  zh: {
    id: 'zh',
    name: '和風彩紙農莊',
    modeLabel: '中文打字版',
    themeClass: 'theme-zh',
    currencyName: '紙金幣',
  },
  en: {
    id: 'en',
    name: 'Sunny Paper Meadow',
    modeLabel: 'English Typing',
    themeClass: 'theme-en',
    currencyName: 'Paper Coins',
  },
};

export const CROPS = {
  zh: [
    { id: 'rice', name: '黃金水稻', seedCost: 5, sellPrice: 16, exp: 12, unlockLv: 1, growSec: 22 },
    { id: 'radish', name: '白玉蘿蔔', seedCost: 8, sellPrice: 24, exp: 16, unlockLv: 1, growSec: 25 },
    { id: 'strawberry', name: '粉紅草莓', seedCost: 12, sellPrice: 34, exp: 20, unlockLv: 1, growSec: 28 },
    { id: 'tea', name: '青翠茶葉', seedCost: 16, sellPrice: 44, exp: 26, unlockLv: 2, growSec: 32 },
    { id: 'pumpkin', name: '圓滾南瓜', seedCost: 22, sellPrice: 58, exp: 32, unlockLv: 2, growSec: 35 },
    { id: 'sakura', name: '摺紙櫻花', seedCost: 30, sellPrice: 80, exp: 42, unlockLv: 3, growSec: 40 },
  ],
  en: [
    { id: 'wheat', name: 'Golden Wheat', seedCost: 5, sellPrice: 16, exp: 12, unlockLv: 1, growSec: 22 },
    { id: 'carrot', name: 'Paper Carrot', seedCost: 8, sellPrice: 24, exp: 16, unlockLv: 1, growSec: 25 },
    { id: 'strawberry', name: 'Sweet Berry', seedCost: 12, sellPrice: 34, exp: 20, unlockLv: 1, growSec: 28 },
    { id: 'sunflower', name: 'Sunflower', seedCost: 16, sellPrice: 44, exp: 26, unlockLv: 2, growSec: 32 },
    { id: 'pumpkin', name: 'Cozy Pumpkin', seedCost: 22, sellPrice: 58, exp: 32, unlockLv: 2, growSec: 35 },
    { id: 'apple', name: 'Origami Apple', seedCost: 30, sellPrice: 80, exp: 42, unlockLv: 3, growSec: 40 },
  ],
};

export const ANIMALS = {
  zh: [
    { id: 'chick', name: '紙小雞', cost: 28, product: '紙金蛋', reward: 14, exp: 14, unlockLv: 1 },
    { id: 'bunny', name: '摺紙白兔', cost: 45, product: '幸運兔毛球', reward: 20, exp: 18, unlockLv: 1 },
    { id: 'sheep', name: '雲朵綿羊', cost: 65, product: '軟綿羊毛', reward: 28, exp: 22, unlockLv: 2 },
    { id: 'cow', name: '牛奶乳牛', cost: 90, product: '香濃紙牛奶', reward: 38, exp: 28, unlockLv: 2 },
    { id: 'crane', name: '幸運紙鶴', cost: 130, product: '祝福星砂', reward: 52, exp: 36, unlockLv: 3 },
  ],
  en: [
    { id: 'chick', name: 'Paper Chick', cost: 28, product: 'Golden Egg', reward: 14, exp: 14, unlockLv: 1 },
    { id: 'bunny', name: 'Origami Bunny', cost: 45, product: 'Fluffy Pom', reward: 20, exp: 18, unlockLv: 1 },
    { id: 'sheep', name: 'Cloud Sheep', cost: 65, product: 'Soft Wool', reward: 28, exp: 22, unlockLv: 2 },
    { id: 'piggy', name: 'Rosy Piggy', cost: 85, product: 'Truffle Leaf', reward: 35, exp: 26, unlockLv: 2 },
    { id: 'cow', name: 'Meadow Cow', cost: 110, product: 'Fresh Milk', reward: 45, exp: 32, unlockLv: 3 },
  ],
};

export const FORAGE_POOL = {
  zh: [
    { id: 'clover', name: '四葉幸運草', reward: 12, exp: 10 },
    { id: 'berry', name: '森林野莓', reward: 15, exp: 12 },
    { id: 'bamboo', name: '嫩綠竹筍', reward: 18, exp: 14 },
    { id: 'origami_paper', name: '閃亮色紙', reward: 22, exp: 16 },
    { id: 'butterfly', name: '粉彩紙蝴蝶', reward: 26, exp: 20 },
  ],
  en: [
    { id: 'clover', name: 'Lucky Clover', reward: 12, exp: 10 },
    { id: 'berry', name: 'Wild Berry', reward: 15, exp: 12 },
    { id: 'pinecone', name: 'Paper Pinecone', reward: 18, exp: 14 },
    { id: 'origami_paper', name: 'Sparkle Paper', reward: 22, exp: 16 },
    { id: 'butterfly', name: 'Paper Butterfly', reward: 26, exp: 20 },
  ],
};

export const DECORATIONS = {
  zh: [
    { id: 'lantern', name: '紙燈籠', cost: 40, desc: '為農莊增添溫暖燈影' },
    { id: 'windmill', name: '紙風車', cost: 65, desc: '隨微風轉動的彩紙風車' },
    { id: 'pond', name: '紙蓮池塘', cost: 95, desc: '摺紙蓮花漂浮在藍紙水面上' },
  ],
  en: [
    { id: 'windmill', name: 'Paper Windmill', cost: 40, desc: 'Spins gently above the meadow' },
    { id: 'scarecrow', name: 'Folded Scarecrow', cost: 65, desc: 'Friendly guardian of the crops' },
    { id: 'pond', name: 'Origami Pond', cost: 95, desc: 'A calm paper pond with lily pads' },
  ],
};

export const PLOT_UNLOCK_COSTS = [0, 0, 0, 0, 25, 40, 60, 85, 115];

export function expForNextLevel(level) {
  return 40 + (level - 1) * 35;
}
