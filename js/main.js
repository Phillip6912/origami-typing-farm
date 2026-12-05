import {
  AVATARS,
  CROPS,
  RARITIES,
  FORAGE_ITEMS,
  ANIMALS,
  getCropAlmanacId,
  getTotalAlmanacCount,
} from './data/farm_items.js';
import {
  loadFarmState,
  saveFarmState,
  resetFarmState,
  pickWordForFarm,
} from './storage.js';
import { FarmCanvasWorld } from './canvas_world.js';
import {
  getAvatarSVG,
  getCropAlmanacSVG,
  getForageAlmanacSVG,
  getAnimalAlmanacSVG,
} from './svg_origami.js';
import { soundFX } from './audio.js';

// ================= STATE =================
let selectedSetupLang = 'zh';
let selectedSetupAvatar = 'denim_boy';
let activeLang = null;
let state = null;
let isGameStarted = false;
let isComposing = false;
let wordStartMs = null;
let almanacTab = 'crops';
let toastTimer = null;
let lastFrameTime = performance.now();

// DOM Refs
const canvas = document.getElementById('farm-canvas');
const world = new FarmCanvasWorld(canvas);

const hudTop = document.getElementById('hud-top');
const hudFarmBtn = document.getElementById('hud-farm-btn');
const hudFarmBadge = document.getElementById('hud-farm-badge');
const hudDayIcon = document.getElementById('hud-day-icon');
const hudDayText = document.getElementById('hud-day-text');
const hudEnergyPips = document.getElementById('hud-energy-pips');
const hudEnergyNum = document.getElementById('hud-energy-num');
const hudGold = document.getElementById('hud-gold');
const hudAlmanacCount = document.getElementById('hud-almanac-count');
const almanacBadge = document.getElementById('almanac-badge');

const typingDock = document.getElementById('typing-dock');
const typingForm = document.getElementById('typing-form');
const typingInput = document.getElementById('typing-input');
const zhuyinToggleWrap = document.getElementById('zhuyin-toggle-wrap');
const zhuyinCheckbox = document.getElementById('zhuyin-checkbox');
const typingHelperRow = document.getElementById('typing-helper-row');
const stageToast = document.getElementById('stage-toast');

const setupModal = document.getElementById('setup-modal');
const daySummaryModal = document.getElementById('day-summary-modal');
const almanacModal = document.getElementById('almanac-modal');
const statsModal = document.getElementById('stats-modal');
const settingsModal = document.getElementById('settings-modal');
const certModal = document.getElementById('cert-modal');

// ================= INIT & LOOP =================
function init() {
  renderSetupModal();
  bindEvents();
  requestAnimationFrame(gameLoop);
  setInterval(tickPracticeTimer, 1000);
}

function gameLoop(now) {
  const dt = Math.min(0.05, (now - lastFrameTime) / 1000);
  lastFrameTime = now;
  world.update(dt);
  world.render(state, isGameStarted ? typingInput.value : '');
  requestAnimationFrame(gameLoop);
}

function tickPracticeTimer() {
  if (!isGameStarted || !state) return;
  const anyModalOpen = [setupModal, daySummaryModal, almanacModal, statsModal, settingsModal, certModal]
    .some((m) => !m.classList.contains('hidden'));
  if (!anyModalOpen) {
    state.stats.practiceSeconds += 1;
    if (state.stats.practiceSeconds % 10 === 0) {
      saveFarmState(activeLang, state);
    }
  }
}

// ================= EVENTS =================
function bindEvents() {
  // Setup Modal
  document.getElementById('setup-lang-zh').addEventListener('click', () => {
    selectedSetupLang = 'zh';
    updateSetupSelectionUI();
  });
  document.getElementById('setup-lang-en').addEventListener('click', () => {
    selectedSetupLang = 'en';
    updateSetupSelectionUI();
  });
  document.getElementById('setup-start-btn').addEventListener('click', () => {
    startFarm(selectedSetupLang, selectedSetupAvatar);
  });

  // Top HUD
  hudFarmBtn.addEventListener('click', () => openSettingsModal());
  document.getElementById('btn-almanac').addEventListener('click', openAlmanacModal);
  document.getElementById('btn-stats').addEventListener('click', openStatsModal);
  document.getElementById('btn-settings').addEventListener('click', openSettingsModal);

  // Close Modals
  document.querySelectorAll('[data-close]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.getElementById(btn.dataset.close).classList.add('hidden');
      focusTypingInput();
    });
  });

  // Canvas click focuses typing input
  canvas.addEventListener('click', () => {
    if (isGameStarted) focusTypingInput();
  });

  // Zhuyin Toggle
  zhuyinCheckbox.addEventListener('change', () => {
    if (!state) return;
    state.showZhuyin = zhuyinCheckbox.checked;
    saveFarmState(activeLang, state);
    focusTypingInput();
  });

  // Typing Input & IME
  typingInput.addEventListener('compositionstart', () => {
    isComposing = true;
    if (!wordStartMs) wordStartMs = performance.now();
  });
  typingInput.addEventListener('compositionend', () => {
    isComposing = false;
  });
  typingInput.addEventListener('input', () => {
    if (!wordStartMs && typingInput.value.trim().length > 0) {
      wordStartMs = performance.now();
    }
    if (typingInput.value.trim().length === 0) {
      wordStartMs = null;
    }
    if (!isComposing) {
      soundFX.playKeyTap();
    }
  });

  typingForm.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!isGameStarted || !state || world.avatar.walking) return;
    handleWordSubmit();
  });

  // Day Summary -> Evening Market
  document.getElementById('enter-evening-btn').addEventListener('click', () => {
    daySummaryModal.classList.add('hidden');
    enterEveningMarket();
  });

  // Almanac Tabs
  document.querySelectorAll('[data-almanac-tab]').forEach((tab) => {
    tab.addEventListener('click', () => {
      almanacTab = tab.dataset.almanacTab;
      document.querySelectorAll('[data-almanac-tab]').forEach((t) => t.classList.remove('active'));
      tab.classList.add('active');
      renderAlmanacGrid();
    });
  });

  // Settings Controls
  document.getElementById('settings-difficulty').addEventListener('change', (e) => {
    if (!state) return;
    state.difficulty = Number(e.target.value);
    refreshAllStageWords();
    saveFarmState(activeLang, state);
    showToast('已更新題庫難度，並換上新詞彙！');
  });

  document.getElementById('toggle-sfx-btn').addEventListener('click', () => {
    soundFX.setSfxEnabled(!soundFX.sfxEnabled);
    updateSettingsToggleButtons();
  });
  document.getElementById('toggle-key-sfx-btn').addEventListener('click', () => {
    soundFX.setKeySfxEnabled(!soundFX.keySfxEnabled);
    updateSettingsToggleButtons();
  });
  document.getElementById('toggle-zhuyin-btn').addEventListener('click', () => {
    if (!state) return;
    state.showZhuyin = !state.showZhuyin;
    zhuyinCheckbox.checked = state.showZhuyin;
    saveFarmState(activeLang, state);
    updateSettingsToggleButtons();
  });

  document.getElementById('btn-reset-farm').addEventListener('click', () => {
    if (!state) return;
    const label = activeLang === 'zh' ? '中文農場' : 'English Farm';
    if (window.confirm(`確定要重新開始「${label}」嗎？另一座農場的進度會完整保留。`)) {
      state = resetFarmState(activeLang, state.avatarId);
      world.snapAvatarTo(0.34, 0.44);
      settingsModal.classList.add('hidden');
      syncHUD();
      showToast(`已重新整理好「${label}」囉！🌱`);
      focusTypingInput();
    }
  });

  // Certificate
  document.getElementById('btn-certificate').addEventListener('click', () => {
    settingsModal.classList.add('hidden');
    certModal.classList.remove('hidden');
  });
  document.getElementById('cert-render-btn').addEventListener('click', renderCertificate);
  document.getElementById('cert-download-btn').addEventListener('click', downloadCertificate);
}

// ================= SETUP & SWITCHING =================
function renderSetupModal() {
  const zhSaved = loadFarmState('zh');
  const enSaved = loadFarmState('en');
  document.getElementById('setup-meta-zh').textContent = `第 ${zhSaved.day} 天・${zhSaved.gold} 🪙`;
  document.getElementById('setup-meta-en').textContent = `Day ${enSaved.day}・${enSaved.gold} 🪙`;

  selectedSetupAvatar = zhSaved.avatarId || 'denim_boy';
  const grid = document.getElementById('setup-avatar-grid');
  grid.innerHTML = AVATARS.map((av) => `
    <button type="button" class="avatar-card ${av.id === selectedSetupAvatar ? 'active' : ''}" data-avatar="${av.id}">
      <div class="avatar-preview">${getAvatarSVG(av)}</div>
      <span class="avatar-name">${av.name}</span>
    </button>
  `).join('');

  grid.querySelectorAll('.avatar-card').forEach((card) => {
    card.addEventListener('click', () => {
      selectedSetupAvatar = card.dataset.avatar;
      grid.querySelectorAll('.avatar-card').forEach((c) => c.classList.remove('active'));
      card.classList.add('active');
    });
  });

  updateSetupSelectionUI();
}

function updateSetupSelectionUI() {
  document.getElementById('setup-lang-zh').classList.toggle('active', selectedSetupLang === 'zh');
  document.getElementById('setup-lang-en').classList.toggle('active', selectedSetupLang === 'en');
}

function startFarm(lang, avatarId) {
  activeLang = lang;
  state = loadFarmState(lang);
  if (avatarId) {
    state.avatarId = avatarId;
    saveFarmState(lang, state);
  }
  isGameStarted = true;
  setupModal.classList.add('hidden');
  hudTop.classList.remove('hidden');
  typingDock.classList.remove('hidden');
  world.snapAvatarTo(0.28, 0.44);

  syncHUD();
  soundFX.playAction();
  focusTypingInput();
}

function syncHUD() {
  if (!state) return;
  const isZh = activeLang === 'zh';
  hudFarmBadge.textContent = isZh ? '🌾 中文農場' : '🌻 English Farm';
  hudDayIcon.textContent = state.phase === 'day' ? '☀️' : '🌙';
  hudDayText.textContent = isZh
    ? `第 ${state.day} 天${state.phase === 'evening' ? ' 傍晚' : ''}`
    : `Day ${state.day}${state.phase === 'evening' ? ' Eve' : ''}`;

  // Energy Pips
  hudEnergyPips.innerHTML = '';
  for (let i = 0; i < state.maxEnergy; i++) {
    const pip = document.createElement('span');
    pip.className = `energy-pip ${i < state.energy ? 'full' : 'empty'}`;
    hudEnergyPips.appendChild(pip);
  }
  hudEnergyNum.textContent = `${state.energy}/${state.maxEnergy}`;
  hudGold.textContent = state.gold;

  // Almanac count
  hudAlmanacCount.textContent = `${state.almanac.length}/${getTotalAlmanacCount()}`;
  if (state.unreadAlmanac > 0) {
    almanacBadge.textContent = state.unreadAlmanac;
    almanacBadge.classList.remove('hidden');
  } else {
    almanacBadge.classList.add('hidden');
  }

  // Bottom Input Mode
  zhuyinToggleWrap.classList.toggle('hidden', !isZh);
  zhuyinCheckbox.checked = state.showZhuyin;
  typingInput.placeholder = isZh ? '輸入畫面上的中文詞彙後按 Enter...' : 'Type a word on screen & press Enter...';
  typingHelperRow.innerHTML = isZh
    ? '💡 輸入農田、動物或房子下方的詞彙後按 <kbd>Enter</kbd>，主角就會走過去工作！'
    : '💡 Type any word on a plot, animal, or house and press <kbd>Enter</kbd>!';
}

function focusTypingInput() {
  setTimeout(() => typingInput.focus(), 20);
}

// ================= CORE TYPING ACTION HANDLER =================
function collectUsedWords() {
  const used = new Set();
  if (!state) return used;
  state.plots.forEach((p) => p.word && used.add(p.word.text));
  state.forageSpots.forEach((f) => f.word && used.add(f.word.text));
  state.animals.forEach((a) => a.word && used.add(a.word.text));
  state.marketOffers.forEach((m) => m.word && used.add(m.word.text));
  return used;
}

function refreshAllStageWords() {
  const used = new Set();
  state.plots.forEach((p) => { p.word = pickWordForFarm(activeLang, state.difficulty, used); });
  state.forageSpots.forEach((f) => { f.word = pickWordForFarm(activeLang, state.difficulty, used); });
  state.animals.forEach((a) => { a.word = pickWordForFarm(activeLang, state.difficulty, used); });
  state.marketOffers.forEach((m) => { m.word = pickWordForFarm(activeLang, state.difficulty, used); });
}

function handleWordSubmit() {
  const raw = typingInput.value.trim();
  if (!raw) return;

  state.stats.attemptsCount += 1;
  const targets = world.getActiveTargets(state);
  const normInput = activeLang === 'en' ? raw.toLowerCase() : raw;

  const matched = targets.find((t) => {
    const w = activeLang === 'en' ? t.word.text.toLowerCase() : t.word.text;
    return w === normInput;
  });

  if (!matched) {
    soundFX.playSoftError();
    shakeInput();
    showToast(activeLang === 'zh' ? `畫面上沒有「${raw}」喔，再看仔細一點！` : `No "${raw}" found on the farm!`);
    saveFarmState(activeLang, state);
    return;
  }

  // Check energy
  if (matched.energyCost > state.energy) {
    soundFX.playSoftError();
    shakeInput();
    showToast(activeLang === 'zh'
      ? '體力用完囉！輸入「回家」進屋休息吧 🏠'
      : 'Out of energy! Type "home" to rest 🏠');
    return;
  }

  // Record typing stats
  const elapsedMs = wordStartMs ? Math.max(400, Math.min(20000, performance.now() - wordStartMs)) : 1800;
  wordStartMs = null;
  state.stats.wordsCount += 1;
  state.stats.charsCount += matched.word.text.length;
  state.todayWords += 1;

  if (matched.type !== 'home' && matched.type !== 'sleep') {
    const key = matched.word.text;
    const prev = state.stats.wordTimings[key] || { totalMs: 0, count: 0, zhuyin: matched.word.zhuyin?.join(' ') || '' };
    prev.totalMs += elapsedMs;
    prev.count += 1;
    state.stats.wordTimings[key] = prev;
  }

  typingInput.value = '';
  saveFarmState(activeLang, state);

  // Walk avatar to target and execute action
  world.walkTo(matched.nx, matched.ny, () => executeTargetAction(matched));
}

function executeTargetAction(target) {
  const used = collectUsedWords();

  if (target.type === 'home') {
    soundFX.playAction();
    openDaySummaryModal();
    return;
  }

  if (target.type === 'sleep') {
    sleepAndAdvanceDay();
    return;
  }

  if (target.type === 'plot') {
    const plot = state.plots[target.index];
    state.energy = Math.max(0, state.energy - 1);

    if (plot.kind === 'weed' || plot.kind === 'rock') {
      const reward = plot.kind === 'weed' ? 10 : 12;
      plot.kind = 'tilled';
      plot.word = pickWordForFarm(activeLang, state.difficulty, used);
      awardGold(reward, target.nx, target.ny);
      soundFX.playAction();
      world.spawnConfetti(target.nx, target.ny, 8);
    } else if (plot.kind === 'tilled') {
      const crop = CROPS[Math.floor(Math.random() * CROPS.length)];
      plot.kind = 'crop';
      plot.cropId = crop.id;
      plot.rarity = rollRarity();
      plot.stage = 1;
      plot.wateredToday = false;
      plot.word = pickWordForFarm(activeLang, state.difficulty, used);
      soundFX.playAction();
      world.spawnFloatingText(target.nx, target.ny, `🌱 ${activeLang === 'zh' ? crop.name : crop.nameEn}`, '#458a3d');
    } else if (plot.kind === 'crop' && plot.stage < 3) {
      plot.wateredToday = true;
      plot.word = pickWordForFarm(activeLang, state.difficulty, used);
      soundFX.playAction();
      world.spawnFloatingText(target.nx, target.ny, activeLang === 'zh' ? '💧 澆水完成' : '💧 Watered!', '#3a84bd');
    } else if (plot.kind === 'crop' && plot.stage >= 3) {
      const crop = CROPS.find((c) => c.id === plot.cropId) || CROPS[0];
      const rar = RARITIES.find((r) => r.id === plot.rarity) || RARITIES[0];
      const bonusMult = 1 + state.upgrades.bonusLv * 0.15;
      const reward = Math.round(crop.baseGold * rar.mult * bonusMult);
      unlockAlmanac(getCropAlmanacId(crop.id, rar.id));

      plot.kind = 'tilled';
      plot.cropId = null;
      plot.stage = 0;
      plot.wateredToday = false;
      plot.word = pickWordForFarm(activeLang, state.difficulty, used);

      awardGold(reward, target.nx, target.ny);
      soundFX.playHarvest();
      world.spawnConfetti(target.nx, target.ny, 16);
    }
  } else if (target.type === 'forage') {
    const spot = state.forageSpots[target.index];
    const item = FORAGE_ITEMS.find((f) => f.id === spot.itemId) || FORAGE_ITEMS[0];
    state.energy = Math.max(0, state.energy - 1);
    spot.harvestedToday = true;
    unlockAlmanac(`forage_${item.id}`);

    const reward = Math.round(item.gold * (1 + state.upgrades.bonusLv * 0.15));
    awardGold(reward, target.nx, target.ny);
    soundFX.playHarvest();
    world.spawnConfetti(target.nx, target.ny, 12);
    showToast(`🧺 採集到「${activeLang === 'zh' ? item.name : item.nameEn}」！`);
  } else if (target.type === 'animal') {
    const animal = state.animals[target.index];
    const def = ANIMALS.find((a) => a.id === animal.animalId) || ANIMALS[0];

    if (animal.giftReady) {
      state.energy = Math.max(0, state.energy - 1);
      animal.giftReady = false;
      animal.fedToday = false;
      animal.pettedToday = false;
      unlockAlmanac(def.id);
      awardGold(def.reward, target.nx, target.ny);
      soundFX.playHarvest();
      world.spawnConfetti(target.nx, target.ny, 12);
      showToast(`🎁 收到 ${activeLang === 'zh' ? def.name : def.nameEn} 的禮物！`);
    } else if (!animal.fedToday) {
      state.energy = Math.max(0, state.energy - 1);
      animal.fedToday = true;
      awardGold(4, target.nx, target.ny);
      soundFX.playAction();
      world.spawnFloatingText(target.nx, target.ny, '🍎 開心吃飽！', '#d16b2c');
    } else {
      animal.pettedToday = true;
      animal.giftReady = true;
      soundFX.playAction();
      world.spawnFloatingText(target.nx, target.ny, '💕 準備禮物中！', '#d65a7b');
    }
    animal.word = pickWordForFarm(activeLang, state.difficulty, used);
  } else if (target.type === 'market') {
    const offer = state.marketOffers[target.index];
    if (state.gold < offer.cost) {
      soundFX.playSoftError();
      showToast(activeLang === 'zh' ? `金幣還差 ${offer.cost - state.gold} 🪙 喔！` : `Need ${offer.cost - state.gold} more coins!`);
      return;
    }
    state.gold -= offer.cost;
    offer.purchased = true;
    applyMarketOffer(offer);
    soundFX.playUpgrade();
    world.spawnConfetti(target.nx, target.ny, 16);
  }

  saveFarmState(activeLang, state);
  syncHUD();
}

function rollRarity() {
  const goldenChance = 0.08 + state.upgrades.goldenLv * 0.08;
  const rareChance = 0.22 + state.upgrades.goldenLv * 0.1;
  const r = Math.random();
  if (r < goldenChance) return 'gold';
  if (r < goldenChance + rareChance) return 'rare';
  return 'normal';
}

function awardGold(amount, nx, ny) {
  state.gold += amount;
  state.todayGold += amount;
  world.spawnFloatingText(nx, ny, `+${amount} 🪙`, '#c97a16');
  world.spawnFlyingCoins(nx, ny, Math.min(6, Math.max(2, Math.floor(amount / 6))));
}

function unlockAlmanac(id) {
  if (!state.almanac.includes(id)) {
    state.almanac.push(id);
    state.unreadAlmanac += 1;
  }
}

// ================= DAY / EVENING / SLEEP LOOP =================
function openDaySummaryModal() {
  document.getElementById('summary-title').textContent =
    activeLang === 'zh' ? `🌅 第 ${state.day} 天・辛苦了！` : `🌅 Day ${state.day} Complete!`;
  document.getElementById('summary-stats-box').innerHTML = `
    <div class="summary-stat-item">
      <span class="summary-stat-val">+${state.todayGold} 🪙</span>
      <span class="summary-stat-lbl">今日賺取金幣</span>
    </div>
    <div class="summary-stat-item">
      <span class="summary-stat-val">${state.todayWords} 詞</span>
      <span class="summary-stat-lbl">今日完成打字</span>
    </div>
  `;
  daySummaryModal.classList.remove('hidden');
}

function enterEveningMarket() {
  state.phase = 'evening';
  state.marketOffers = buildMarketOffers();
  world.snapAvatarTo(0.32, 0.62);
  saveFarmState(activeLang, state);
  syncHUD();
  focusTypingInput();
}

function buildMarketOffers() {
  const used = collectUsedWords();
  const offers = [];

  if (state.upgrades.energyLv < 4) {
    const cost = 20 + state.upgrades.energyLv * 15;
    offers.push({
      kind: 'energy',
      title: activeLang === 'zh' ? '體力毛巾' : 'Cozy Towel',
      subtitle: `⚡ ${state.maxEnergy} → ${state.maxEnergy + 2}`,
      cost,
      purchased: false,
      word: pickWordForFarm(activeLang, state.difficulty, used),
    });
  }

  if (!state.forageUnlocked) {
    offers.push({
      kind: 'bridge',
      title: activeLang === 'zh' ? '過河小橋' : 'River Bridge',
      subtitle: activeLang === 'zh' ? '解鎖森林採集區' : 'Unlock Foraging',
      cost: 20,
      purchased: false,
      word: pickWordForFarm(activeLang, state.difficulty, used),
    });
  }

  const ownedIds = new Set(state.animals.map((a) => a.animalId));
  const nextAnimal = ANIMALS.find((a) => !ownedIds.has(a.id));
  if (nextAnimal && state.animals.length < 6) {
    offers.push({
      kind: 'animal',
      animalId: nextAnimal.id,
      title: activeLang === 'zh' ? `領養 ${nextAnimal.name}` : `Adopt ${nextAnimal.nameEn}`,
      subtitle: activeLang === 'zh' ? `產出 ${nextAnimal.product}` : `Gives gifts!`,
      cost: nextAnimal.cost,
      purchased: false,
      word: pickWordForFarm(activeLang, state.difficulty, used),
    });
  }

  offers.push({
    kind: 'golden',
    title: activeLang === 'zh' ? '黃金魔法肥料' : 'Magic Fertilizer',
    subtitle: activeLang === 'zh' ? '稀有作物機率提升' : 'More rare crops!',
    cost: 25 + state.upgrades.goldenLv * 15,
    purchased: false,
    word: pickWordForFarm(activeLang, state.difficulty, used),
  });

  return offers.slice(0, 4);
}

function applyMarketOffer(offer) {
  const used = collectUsedWords();
  if (offer.kind === 'energy') {
    state.upgrades.energyLv += 1;
    state.maxEnergy += 2;
    state.energy = state.maxEnergy;
    showToast(`⚡ 體力上限提升到 ${state.maxEnergy}！`);
  } else if (offer.kind === 'bridge') {
    state.forageUnlocked = true;
    showToast('🌉 過河小橋蓋好囉，明天可以去對岸採集果實！');
  } else if (offer.kind === 'animal') {
    state.animals.push({
      uid: `${activeLang}_${offer.animalId}_${Date.now()}`,
      animalId: offer.animalId,
      fedToday: false,
      pettedToday: false,
      giftReady: false,
      word: pickWordForFarm(activeLang, state.difficulty, used),
    });
    unlockAlmanac(offer.animalId);
    showToast(`🐾 歡迎新朋友加入牧場！`);
  } else if (offer.kind === 'golden') {
    state.upgrades.goldenLv += 1;
    state.upgrades.bonusLv += 1;
    showToast('✨ 農田變得更閃耀肥沃了！');
  }
}

function sleepAndAdvanceDay() {
  soundFX.playSleep();
  state.day += 1;
  state.phase = 'day';
  state.energy = state.maxEnergy;
  state.todayGold = 0;
  state.todayWords = 0;

  if (state.day >= 3 && !state.forageUnlocked) {
    state.forageUnlocked = true;
  }

  const used = new Set();
  // Advance watered crops
  state.plots.forEach((plot) => {
    if (plot.kind === 'crop') {
      if (plot.wateredToday && plot.stage < 3) {
        plot.stage += 1;
      }
      plot.wateredToday = false;
    }
    plot.word = pickWordForFarm(activeLang, state.difficulty, used);
  });

  // Refresh forage spots
  state.forageSpots.forEach((spot, idx) => {
    spot.harvestedToday = false;
    spot.itemId = FORAGE_ITEMS[(idx + state.day) % FORAGE_ITEMS.length].id;
    spot.word = pickWordForFarm(activeLang, state.difficulty, used);
  });

  // Refresh animals
  state.animals.forEach((animal) => {
    if (animal.fedToday || animal.pettedToday) {
      animal.giftReady = true;
    }
    animal.fedToday = false;
    animal.pettedToday = false;
    animal.word = pickWordForFarm(activeLang, state.difficulty, used);
  });

  world.snapAvatarTo(0.24, 0.42);
  saveFarmState(activeLang, state);
  syncHUD();
  showToast(activeLang === 'zh' ? `☀️ 早安！第 ${state.day} 天開始了！` : `☀️ Good morning! Day ${state.day} begins!`);
}

// ================= ALMANAC, STATS, SETTINGS & CERTIFICATE =================
function openAlmanacModal() {
  if (!state) return;
  state.unreadAlmanac = 0;
  saveFarmState(activeLang, state);
  syncHUD();
  renderAlmanacGrid();
  almanacModal.classList.remove('hidden');
}

function renderAlmanacGrid() {
  const grid = document.getElementById('almanac-grid');
  const sub = document.getElementById('almanac-sub');
  const isZh = activeLang === 'zh';

  if (almanacTab === 'crops') {
    const entries = [];
    CROPS.forEach((crop) => {
      RARITIES.forEach((rar) => {
        const id = getCropAlmanacId(crop.id, rar.id);
        entries.push({
          id,
          name: `${rar.badge}${rar.id === 'normal' ? '' : rar.label + ' '}${isZh ? crop.name : crop.nameEn}`,
          tag: `${rar.label}作物`,
          rarity: rar.id,
          svg: getCropAlmanacSVG(crop, rar.id),
        });
      });
    });
    FORAGE_ITEMS.forEach((item) => {
      entries.push({
        id: `forage_${item.id}`,
        name: isZh ? item.name : item.nameEn,
        tag: '森林採集',
        rarity: 'normal',
        svg: getForageAlmanacSVG(item),
      });
    });

    const found = entries.filter((e) => state.almanac.includes(e.id)).length;
    sub.textContent = `已收集 ${found} / ${entries.length} 種農作物與採集寶物`;
    grid.innerHTML = entries.map((e) => {
      const unlocked = state.almanac.includes(e.id);
      return `
        <div class="almanac-card rarity-${e.rarity} ${unlocked ? '' : 'locked'}">
          <div class="almanac-svg">${e.svg}</div>
          <span class="almanac-name">${unlocked ? e.name : '？？？'}</span>
          <span class="almanac-tag">${e.tag}</span>
        </div>
      `;
    }).join('');
  } else {
    const found = ANIMALS.filter((a) => state.almanac.includes(a.id)).length;
    sub.textContent = `已收集 ${found} / ${ANIMALS.length} 種摺紙動物夥伴`;
    grid.innerHTML = ANIMALS.map((a) => {
      const unlocked = state.almanac.includes(a.id);
      return `
        <div class="almanac-card ${unlocked ? '' : 'locked'}">
          <div class="almanac-svg">${getAnimalAlmanacSVG(a)}</div>
          <span class="almanac-name">${unlocked ? (isZh ? a.name : a.nameEn) : '？？？'}</span>
          <span class="almanac-tag">${unlocked ? a.product : '牧場動物'}</span>
        </div>
      `;
    }).join('');
  }
}

function openStatsModal() {
  if (!state) return;
  const s = state.stats;
  const mins = Math.floor(s.practiceSeconds / 60);
  const secs = s.practiceSeconds % 60;
  const wpm = s.practiceSeconds > 5 ? Math.round((s.charsCount / s.practiceSeconds) * 60) : 0;
  const acc = s.attemptsCount > 0 ? Math.min(100, Math.round((s.wordsCount / s.attemptsCount) * 100)) : 100;

  document.getElementById('stats-summary-grid').innerHTML = `
    <div class="summary-stat-item">
      <span class="summary-stat-val">${mins}分 ${secs}秒</span>
      <span class="summary-stat-lbl">⏱️ 練習時間</span>
    </div>
    <div class="summary-stat-item">
      <span class="summary-stat-val">${s.wordsCount} 詞 (${s.charsCount} 字)</span>
      <span class="summary-stat-lbl">📝 完成詞數</span>
    </div>
    <div class="summary-stat-item">
      <span class="summary-stat-val">${wpm} 字/分・${acc}%</span>
      <span class="summary-stat-lbl">⚡ 速度 / 正確率</span>
    </div>
  `;

  document.getElementById('stats-progress-grid').innerHTML = `
    <div class="summary-stat-item">
      <span class="summary-stat-val">第 ${state.day} 天</span>
      <span class="summary-stat-lbl">☀️ 農場天數</span>
    </div>
    <div class="summary-stat-item">
      <span class="summary-stat-val">${state.almanac.length} / ${getTotalAlmanacCount()}</span>
      <span class="summary-stat-lbl">📖 圖鑑總收集</span>
    </div>
  `;

  const slowEntries = Object.entries(s.wordTimings)
    .map(([word, info]) => ({ word, avgSec: (info.totalMs / info.count / 1000).toFixed(1), zhuyin: info.zhuyin }))
    .sort((a, b) => Number(b.avgSec) - Number(a.avgSec))
    .slice(0, 8);

  const slowList = document.getElementById('slow-words-list');
  slowList.innerHTML = slowEntries.length === 0
    ? '<span class="slow-word-chip">還沒有足夠紀錄，多打幾個字看看吧！</span>'
    : slowEntries.map((item) => `
      <span class="slow-word-chip">${item.word} ${item.zhuyin ? `(${item.zhuyin})` : ''} ・ ${item.avgSec}秒</span>
    `).join('');

  statsModal.classList.remove('hidden');
}

function openSettingsModal() {
  if (!state) return;
  const zhSaved = loadFarmState('zh');
  const enSaved = loadFarmState('en');

  const slotsEl = document.getElementById('settings-farm-slots');
  slotsEl.innerHTML = `
    <button type="button" class="lang-choice-btn ${activeLang === 'zh' ? 'active' : ''}" id="switch-to-zh">
      <span class="lang-title">${activeLang === 'zh' ? '★ ' : ''}🌾 中文農場</span>
      <span class="lang-meta">第 ${zhSaved.day} 天・${zhSaved.gold} 🪙・圖鑑 ${zhSaved.almanac.length}/${getTotalAlmanacCount()}</span>
    </button>
    <button type="button" class="lang-choice-btn ${activeLang === 'en' ? 'active' : ''}" id="switch-to-en">
      <span class="lang-title">${activeLang === 'en' ? '★ ' : ''}🌻 English Farm</span>
      <span class="lang-meta">Day ${enSaved.day}・${enSaved.gold} 🪙・${enSaved.almanac.length}/${getTotalAlmanacCount()}</span>
    </button>
  `;

  document.getElementById('switch-to-zh').addEventListener('click', () => {
    if (activeLang !== 'zh') {
      settingsModal.classList.add('hidden');
      startFarm('zh');
    }
  });
  document.getElementById('switch-to-en').addEventListener('click', () => {
    if (activeLang !== 'en') {
      settingsModal.classList.add('hidden');
      startFarm('en');
    }
  });

  // Avatar grid
  const avGrid = document.getElementById('settings-avatar-grid');
  avGrid.innerHTML = AVATARS.map((av) => `
    <button type="button" class="avatar-card ${av.id === state.avatarId ? 'active' : ''}" data-sav="${av.id}">
      <div class="avatar-preview">${getAvatarSVG(av)}</div>
      <span class="avatar-name">${av.name}</span>
    </button>
  `).join('');
  avGrid.querySelectorAll('.avatar-card').forEach((card) => {
    card.addEventListener('click', () => {
      state.avatarId = card.dataset.sav;
      saveFarmState(activeLang, state);
      avGrid.querySelectorAll('.avatar-card').forEach((c) => c.classList.remove('active'));
      card.classList.add('active');
    });
  });

  document.getElementById('settings-difficulty').value = String(state.difficulty);
  updateSettingsToggleButtons();
  settingsModal.classList.remove('hidden');
}

function updateSettingsToggleButtons() {
  document.getElementById('toggle-sfx-btn').textContent = `🔊 遊戲音效：${soundFX.sfxEnabled ? '開' : '關'}`;
  document.getElementById('toggle-key-sfx-btn').textContent = `⌨️ 打字按鍵聲：${soundFX.keySfxEnabled ? '開' : '關'}`;
  document.getElementById('toggle-zhuyin-btn').textContent = `ㄅ 注音提示：${state?.showZhuyin ? '開' : '關'}`;
}

function renderCertificate() {
  const certCanvas = document.getElementById('cert-canvas');
  const ctx = certCanvas.getContext('2d');
  const cls = document.getElementById('cert-class').value.trim() || '快樂打字班';
  const name = document.getElementById('cert-name').value.trim() || '小小摺紙農夫';
  const farmLabel = activeLang === 'zh' ? '中文農場（和風彩紙）' : 'English Farm';

  ctx.fillStyle = '#fffdf7';
  ctx.fillRect(0, 0, 760, 500);
  ctx.strokeStyle = '#e0bd68';
  ctx.lineWidth = 10;
  ctx.strokeRect(20, 20, 720, 460);
  ctx.strokeStyle = '#d8c39e';
  ctx.lineWidth = 2;
  ctx.strokeRect(34, 34, 692, 432);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#e07a5f';
  ctx.font = '900 34px "Nunito", "Noto Sans TC", sans-serif';
  ctx.fillText('🏅 摺紙打字農場・學習獎狀', 380, 105);

  ctx.fillStyle = '#3c3228';
  ctx.font = '800 22px "Nunito", "Noto Sans TC", sans-serif';
  ctx.fillText(`${cls}   ${name} 同學`, 380, 175);

  ctx.fillStyle = '#5c4d3c';
  ctx.font = '700 18px "Nunito", "Noto Sans TC", sans-serif';
  ctx.fillText(`認真耕耘「${farmLabel}」，已度過第 ${state.day} 天！`, 380, 235);
  ctx.fillText(`累計完成 ${state.stats.wordsCount} 個詞彙（${state.stats.charsCount} 字）`, 380, 275);
  ctx.fillText(`收集圖鑑 ${state.almanac.length} / ${getTotalAlmanacCount()} 項・擁有 ${state.gold} 紙金幣`, 380, 315);

  ctx.fillStyle = '#64a86b';
  ctx.font = '900 24px "Nunito", "Noto Sans TC", sans-serif';
  ctx.fillText('✨ 表現超級棒，繼續加油！ ✨', 380, 385);

  ctx.fillStyle = '#8b7a65';
  ctx.font = '700 14px "Nunito", "Noto Sans TC", sans-serif';
  ctx.fillText(new Date().toLocaleDateString('zh-TW'), 380, 435);

  certCanvas.classList.remove('hidden');
  document.getElementById('cert-actions').classList.remove('hidden');
}

function downloadCertificate() {
  const certCanvas = document.getElementById('cert-canvas');
  const link = document.createElement('a');
  link.download = `origami-typing-farm-certificate-${activeLang}.png`;
  link.href = certCanvas.toDataURL('image/png');
  link.click();
}

function shakeInput() {
  typingForm.classList.remove('shake');
  void typingForm.offsetWidth;
  typingForm.classList.add('shake');
}

function showToast(msg) {
  stageToast.textContent = msg;
  stageToast.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    stageToast.classList.add('hidden');
  }, 2600);
}

init();
