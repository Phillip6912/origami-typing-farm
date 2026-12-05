// English Word Bank across 3 Tiers (excluding 'home' and 'sleep')

export const WORDS_EN = {
  1: [
    { text: 'sun', hint: '太陽' },
    { text: 'cow', hint: '乳牛' },
    { text: 'pig', hint: '小豬' },
    { text: 'egg', hint: '雞蛋' },
    { text: 'hen', hint: '母雞' },
    { text: 'bee', hint: '蜜蜂' },
    { text: 'sky', hint: '天空' },
    { text: 'tea', hint: '茶葉' },
    { text: 'hay', hint: '乾草' },
    { text: 'cat', hint: '小貓' },
    { text: 'dog', hint: '小狗' },
    { text: 'cup', hint: '杯子' },
    { text: 'pot', hint: '花盆' },
    { text: 'bed', hint: '花床' },
    { text: 'hoe', hint: '鋤頭' },
    { text: 'dew', hint: '露水' },
    { text: 'nut', hint: '堅果' },
    { text: 'bud', hint: '花苞' },
    { text: 'joy', hint: '快樂' },
    { text: 'red', hint: '紅色' },
  ],
  2: [
    { text: 'farm', hint: '農場' },
    { text: 'pear', hint: '梨子' },
    { text: 'seed', hint: '種子' },
    { text: 'milk', hint: '牛奶' },
    { text: 'wool', hint: '羊毛' },
    { text: 'rain', hint: '下雨' },
    { text: 'leaf', hint: '葉子' },
    { text: 'tree', hint: '大樹' },
    { text: 'bird', hint: '小鳥' },
    { text: 'star', hint: '星星' },
    { text: 'wind', hint: '微風' },
    { text: 'apple', hint: '蘋果' },
    { text: 'wheat', hint: '小麥' },
    { text: 'sheep', hint: '綿羊' },
    { text: 'chick', hint: '小雞' },
    { text: 'bunny', hint: '兔子' },
    { text: 'water', hint: '澆水' },
    { text: 'plant', hint: '種植' },
    { text: 'berry', hint: '莓果' },
    { text: 'cloud', hint: '白雲' },
    { text: 'green', hint: '綠色' },
    { text: 'paper', hint: '紙張' },
    { text: 'towel', hint: '毛巾' },
  ],
  3: [
    { text: 'carrot', hint: '胡蘿蔔' },
    { text: 'flower', hint: '花朵' },
    { text: 'clover', hint: '幸運草' },
    { text: 'garden', hint: '花園' },
    { text: 'pumpkin', hint: '南瓜' },
    { text: 'harvest', hint: '收成' },
    { text: 'meadow', hint: '草地' },
    { text: 'origami', hint: '摺紙' },
    { text: 'rainbow', hint: '彩虹' },
    { text: 'sunflower', hint: '向日葵' },
    { text: 'strawberry', hint: '草莓' },
    { text: 'butterfly', hint: '蝴蝶' },
    { text: 'windmill', hint: '風車' },
    { text: 'bluebird', hint: '藍鳥' },
  ],
};

export function pickUniqueWordEn(difficulty, usedWordsSet) {
  const pool = WORDS_EN[difficulty] || WORDS_EN[2];
  const candidates = pool.filter((w) => !usedWordsSet.has(w.text));
  const list = candidates.length > 0 ? candidates : pool;
  const chosen = list[Math.floor(Math.random() * list.length)];
  usedWordsSet.add(chosen.text);
  return chosen;
}
