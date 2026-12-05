// Independent localStorage persistence for Chinese Farm ('zh') and English Farm ('en')

import { pickUniqueWordZh } from './data/words_zh.js';
import { pickUniqueWordEn } from './data/words_en.js';
import { FORAGE_ITEMS } from './data/farm_items.js';

const SAVE_KEYS = {
  zh: 'origami_farm_v2_zh',
  en: 'origami_farm_v2_en',
};

export function pickWordForFarm(lang, difficulty, usedSet) {
  return lang === 'zh'
    ? pickUniqueWordZh(difficulty, usedSet)
    : pickUniqueWordEn(difficulty, usedSet);
}

export function createInitialFarmState(lang, avatarId = 'denim_boy') {
  const difficulty = lang === 'zh' ? 2 : 1;
  const used = new Set();

  // 6 plots: 2 weeds, 1 rock, 3 tilled soil ready for planting
  const initialKinds = ['weed', 'weed', 'rock', 'tilled', 'tilled', 'tilled'];
  const plots = initialKinds.map((kind, index) => ({
    index,
    kind, // 'weed' | 'rock' | 'tilled' | 'crop'
    cropId: null,
    rarity: 'normal',
    stage: 0, // 1=sprout, 2=bud, 3=ripe
    wateredToday: false,
    word: pickWordForFarm(lang, difficulty, used),
  }));

  const forageSpots = [0, 1, 2].map((slot) => ({
    slot,
    itemId: FORAGE_ITEMS[slot % FORAGE_ITEMS.length].id,
    harvestedToday: false,
    word: pickWordForFarm(lang, difficulty, used),
  }));

  const animals = [
    {
      uid: `${lang}_chick_starter`,
      animalId: 'chick',
      fedToday: false,
      pettedToday: false,
      giftReady: false,
      word: pickWordForFarm(lang, difficulty, used),
    },
  ];

  return {
    lang,
    avatarId,
    difficulty,
    showZhuyin: true,
    day: 1,
    phase: 'day', // 'day' | 'evening'
    energy: 6,
    maxEnergy: 6,
    gold: 15,
    todayGold: 0,
    todayWords: 0,
    forageUnlocked: false,
    plots,
    forageSpots,
    animals,
    upgrades: {
      energyLv: 0,
      goldenLv: 0,
      bonusLv: 0,
    },
    marketOffers: [],
    almanac: ['chick'],
    unreadAlmanac: 0,
    stats: {
      practiceSeconds: 0,
      wordsCount: 0,
      charsCount: 0,
      attemptsCount: 0,
      wordTimings: {},
    },
  };
}

export function loadFarmState(lang) {
  const key = SAVE_KEYS[lang];
  if (!key) return createInitialFarmState(lang);
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return createInitialFarmState(lang);
    const parsed = JSON.parse(raw);
    const base = createInitialFarmState(lang, parsed.avatarId || 'denim_boy');
    return {
      ...base,
      ...parsed,
      lang,
      stats: { ...base.stats, ...(parsed.stats || {}) },
      upgrades: { ...base.upgrades, ...(parsed.upgrades || {}) },
    };
  } catch {
    return createInitialFarmState(lang);
  }
}

export function saveFarmState(lang, state) {
  const key = SAVE_KEYS[lang];
  if (!key) return;
  try {
    localStorage.setItem(key, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

export function resetFarmState(lang, avatarId) {
  const fresh = createInitialFarmState(lang, avatarId || 'denim_boy');
  saveFarmState(lang, fresh);
  return fresh;
}
