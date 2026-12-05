// Independent localStorage persistence for Chinese Farm ('zh') and English Farm ('en')

const SAVE_KEYS = {
  zh: 'origami_typing_farm_zh_v1',
  en: 'origami_typing_farm_en_v1',
};

export function createInitialFarmState(farmId) {
  const defaultCrop = farmId === 'zh' ? 'rice' : 'wheat';
  const defaultForage = farmId === 'zh'
    ? [{ slot: 0, itemId: 'clover' }, { slot: 1, itemId: null }, { slot: 2, itemId: 'berry' }]
    : [{ slot: 0, itemId: 'clover' }, { slot: 1, itemId: null }, { slot: 2, itemId: 'berry' }];

  return {
    farmId,
    coins: 35,
    level: 1,
    exp: 0,
    difficulty: 1,
    showHints: true,
    selectedSeed: defaultCrop,
    streak: 0,
    bestStreak: 0,
    wordsCompleted: 0,
    // 9 plots: first 4 unlocked, rest locked
    plots: Array.from({ length: 9 }, (_, i) => ({
      index: i,
      unlocked: i < 4,
      cropId: i === 0 ? defaultCrop : null,
      stage: i === 0 ? 1 : 0, // 0=seed, 1=sprout, 2=bud, 3=ripe
      lastTickAt: Date.now(),
    })),
    // Animals living on the pasture
    animals: [
      {
        uid: `${farmId}_starter_chick`,
        animalId: 'chick',
        fed: false,
        petted: false,
        productReady: false,
        happiness: 1,
      },
    ],
    // 3 forage spots around the border
    forageSpots: defaultForage,
    // Bought decorations
    decorations: [],
    // Discovered almanac item IDs
    almanac: [defaultCrop, 'chick'],
    updatedAt: Date.now(),
  };
}

export function loadFarmState(farmId) {
  const key = SAVE_KEYS[farmId];
  if (!key) return createInitialFarmState(farmId);
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return createInitialFarmState(farmId);
    const parsed = JSON.parse(raw);
    const base = createInitialFarmState(farmId);
    return {
      ...base,
      ...parsed,
      farmId,
      plots: Array.isArray(parsed.plots) && parsed.plots.length === 9 ? parsed.plots : base.plots,
      animals: Array.isArray(parsed.animals) ? parsed.animals : base.animals,
      forageSpots: Array.isArray(parsed.forageSpots) && parsed.forageSpots.length === 3 ? parsed.forageSpots : base.forageSpots,
      decorations: Array.isArray(parsed.decorations) ? parsed.decorations : [],
      almanac: Array.isArray(parsed.almanac) ? parsed.almanac : base.almanac,
    };
  } catch {
    return createInitialFarmState(farmId);
  }
}

export function saveFarmState(farmId, state) {
  const key = SAVE_KEYS[farmId];
  if (!key) return;
  try {
    state.updatedAt = Date.now();
    localStorage.setItem(key, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function resetFarmState(farmId) {
  const fresh = createInitialFarmState(farmId);
  saveFarmState(farmId, fresh);
  return fresh;
}
