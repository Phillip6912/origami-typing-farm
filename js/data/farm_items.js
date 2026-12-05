// Game definitions for Avatars, Crops (with 3 rarities), Forage Items, Animals, and Market Upgrades

export const AVATARS = [
  { id: 'denim_boy', name: '陽光丹寧少年', hat: '#4d7ea8', shirt: '#5b8ec9', hair: '#4a3525', skin: '#ffdec2' },
  { id: 'forest_boy', name: '森林領巾少年', hat: '#5e9e68', shirt: '#e08b4f', hair: '#3b2d22', skin: '#ffe0c4' },
  { id: 'sunflower_girl', name: '向日葵少女', hat: '#f2c14e', shirt: '#73b369', hair: '#5c3c24', skin: '#ffe4cc' },
  { id: 'berry_girl', name: '草莓雙馬尾少女', hat: '#e66c7d', shirt: '#f4a261', hair: '#4a2e28', skin: '#ffe2c9' },
];

export const CROPS = [
  { id: 'mint', name: '清香薄荷', nameEn: 'Fresh Mint', baseGold: 24, color: '#64c47a', shade: '#439c57' },
  { id: 'radish', name: '白玉蘿蔔', nameEn: 'Crisp Radish', baseGold: 28, color: '#fff8ee', shade: '#dfd2be' },
  { id: 'carrot', name: '甜脆胡蘿蔔', nameEn: 'Sweet Carrot', baseGold: 30, color: '#ff9442', shade: '#d96e1e' },
  { id: 'strawberry', name: '粉紅草莓', nameEn: 'Ruby Berry', baseGold: 34, color: '#ff697d', shade: '#cf3c51' },
  { id: 'pumpkin', name: '圓滾南瓜', nameEn: 'Cozy Pumpkin', baseGold: 40, color: '#ffa13d', shade: '#d47417' },
];

export const RARITIES = [
  { id: 'normal', label: '普通', mult: 1.0, badge: '' },
  { id: 'rare', label: '閃亮', mult: 1.45, badge: '✨' },
  { id: 'gold', label: '黃金', mult: 2.0, badge: '👑' },
];

export const FORAGE_ITEMS = [
  { id: 'apple', name: '蜜糖紅蘋果', nameEn: 'Honey Apple', gold: 16, color: '#f05454' },
  { id: 'blueberry', name: '森林藍莓', nameEn: 'Wild Blueberry', gold: 18, color: '#586fe0' },
  { id: 'clover', name: '幸運四葉草', nameEn: 'Lucky Clover', gold: 20, color: '#64c265' },
  { id: 'butterfly', name: '粉彩紙蝴蝶', nameEn: 'Paper Butterfly', gold: 24, color: '#ff96b5' },
];

export const ANIMALS = [
  { id: 'chick', name: '紙小雞', nameEn: 'Paper Chick', cost: 28, product: '紙金蛋', reward: 14, color: '#ffe066' },
  { id: 'bunny', name: '摺紙白兔', nameEn: 'Origami Bunny', cost: 42, product: '幸運兔毛球', reward: 18, color: '#fffdf8' },
  { id: 'sheep', name: '雲朵綿羊', nameEn: 'Cloud Sheep', cost: 58, product: '軟綿羊毛', reward: 24, color: '#f3ede2' },
  { id: 'piggy', name: '粉彩小豬', nameEn: 'Rosy Piggy', cost: 72, product: '松露小葉', reward: 28, color: '#ffb3c1' },
  { id: 'cow', name: '牛奶乳牛', nameEn: 'Meadow Cow', cost: 88, product: '香濃牛奶', reward: 34, color: '#ffffff' },
  { id: 'crane', name: '幸運紙鶴', nameEn: 'Paper Crane', cost: 110, product: '祝福星砂', reward: 44, color: '#ff8da3' },
];

export const FIXED_WORDS = {
  zh: {
    home: { text: '回家', zhuyin: ['ㄏㄨㄟˊ', 'ㄐㄧㄚ'] },
    sleep: { text: '睡覺', zhuyin: ['ㄕㄨㄟˋ', 'ㄐㄧㄠˋ'] },
  },
  en: {
    home: { text: 'home', hint: '🏠 回家' },
    sleep: { text: 'sleep', hint: '🌙 睡覺' },
  },
};

export function getCropAlmanacId(cropId, rarityId) {
  return `crop_${cropId}_${rarityId}`;
}

export function getTotalAlmanacCount() {
  return CROPS.length * RARITIES.length + FORAGE_ITEMS.length + ANIMALS.length; // 15 + 4 + 6 = 25
}
