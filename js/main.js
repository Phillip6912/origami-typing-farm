import {
  FARM_META,
  CROPS,
  ANIMALS,
  FORAGE_POOL,
  DECORATIONS,
  PLOT_UNLOCK_COSTS,
  expForNextLevel,
} from './data/farm_items.js';
import { pickRandomWordZh } from './data/words_zh.js';
import { pickRandomWordEn } from './data/words_en.js';
import { getCropStageSVG, getAnimalSVG, getForageSVG, getDecorationSVG } from './svg_origami.js';
import { loadFarmState, saveFarmState, resetFarmState } from './storage.js';
import { TypingSession } from './typing.js';
import { soundFX } from './audio.js';

let currentFarmId = null;
let state = null;
let activeDockTab = 'seeds';
let passiveTimer = null;
let lastActionContext = null;

// DOM References
const gateScreen = document.getElementById('gate-screen');
const gameScreen = document.getElementById('game-screen');
const gateArtZh = document.getElementById('gate-art-zh');
const gateArtEn = document.getElementById('gate-art-en');
const gateStatsZh = document.getElementById('gate-stats-zh');
const gateStatsEn = document.getElementById('gate-stats-en');

const hudFarmName = document.getElementById('hud-farm-name');
const hudModePill = document.getElementById('hud-mode-pill');
const hudLevel = document.getElementById('hud-level');
const hudExpBar = document.getElementById('hud-exp-bar');
const hudCoins = document.getElementById('hud-coins');
const hudStreak = document.getElementById('hud-streak');
const difficultySelect = document.getElementById('difficulty-select');
const toggleHintBtn = document.getElementById('toggle-hint-btn');
const soundBtn = document.getElementById('sound-btn');

const plotsGrid = document.getElementById('plots-grid');
const pastureMeadow = document.getElementById('pasture-meadow');
const forageRow = document.getElementById('forage-row');
const decoLayer = document.getElementById('deco-layer');
const dockItems = document.getElementById('dock-items');
const cozyTipBanner = document.getElementById('cozy-tip-banner');
const floatingFxLayer = document.getElementById('floating-fx-layer');
const autoNextCheckbox = document.getElementById('auto-next-checkbox');

const typingSession = new TypingSession({
  overlay: document.getElementById('typing-overlay'),
  input: document.getElementById('typing-input'),
  inputWrap: document.getElementById('typing-input-wrap'),
  targetDisplay: document.getElementById('typing-target-display'),
  hintTop: document.getElementById('typing-hint-top'),
  statusMsg: document.getElementById('typing-status-msg'),
  keyboardEl: document.getElementById('origami-keyboard'),
  badgeEl: document.getElementById('typing-badge'),
  titleEl: document.getElementById('typing-action-title'),
  rewardEl: document.getElementById('typing-reward-preview'),
  artEl: document.getElementById('typing-art'),
});

// ================= INITIALIZATION =================
function init() {
  renderGateScreen();
  updateSoundIcon();

  document.getElementById('enter-zh-btn').addEventListener('click', () => enterFarm('zh'));
  document.getElementById('enter-en-btn').addEventListener('click', () => enterFarm('en'));
  document.getElementById('back-gate-btn').addEventListener('click', exitToGate);

  document.getElementById('gate-help-btn').addEventListener('click', () => openModal('help-modal', false));
  document.getElementById('help-btn').addEventListener('click', () => openModal('help-modal', true));
  document.getElementById('almanac-btn').addEventListener('click', openAlmanacModal);

  document.querySelectorAll('[data-close-modal]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.getElementById(btn.dataset.closeModal).classList.add('hidden');
    });
  });

  document.querySelectorAll('.modal-backdrop').forEach((backdrop) => {
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) backdrop.classList.add('hidden');
    });
  });

  document.getElementById('typing-close-btn').addEventListener('click', () => {
    typingSession.close();
  });

  document.getElementById('typing-skip-word-btn').addEventListener('click', () => {
    if (!typingSession.active) return;
    typingSession.setWord(pickWord(currentFarmId, state.difficulty));
  });

  difficultySelect.addEventListener('change', () => {
    if (!state) return;
    state.difficulty = Number(difficultySelect.value);
    saveFarmState(currentFarmId, state);
  });

  toggleHintBtn.addEventListener('click', () => {
    if (!state) return;
    state.showHints = !state.showHints;
    saveFarmState(currentFarmId, state);
    updateHintButton();
    typingSession.updateHintsVisibility(state.showHints);
  });

  soundBtn.addEventListener('click', () => {
    soundFX.toggleMute();
    updateSoundIcon();
  });

  document.querySelectorAll('.dock-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      activeDockTab = tab.dataset.tab;
      document.querySelectorAll('.dock-tab').forEach((t) => t.classList.remove('active'));
      tab.classList.add('active');
      renderDock();
    });
  });

  document.getElementById('quick-task-btn').addEventListener('click', triggerNextCozyTask);

  document.getElementById('reset-current-farm-btn').addEventListener('click', () => {
    if (!currentFarmId) return;
    const farmName = FARM_META[currentFarmId].name;
    if (window.confirm(`確定要重置「${farmName}」的所有進度嗎？另一座農場不會受到影響。`)) {
      state = resetFarmState(currentFarmId);
      document.getElementById('help-modal').classList.add('hidden');
      renderAll();
      showToast('已重新整理好新的摺紙農田囉！🌱');
    }
  });
}

// ================= GATE SCREEN =================
function renderGateScreen() {
  gateArtZh.innerHTML = `
    <div style="width:74px;height:74px">${getCropStageSVG('sakura', 3)}</div>
    <div style="width:68px;height:68px;margin-left:-10px">${getAnimalSVG('crane')}</div>
  `;
  gateArtEn.innerHTML = `
    <div style="width:74px;height:74px">${getCropStageSVG('sunflower', 3)}</div>
    <div style="width:68px;height:68px;margin-left:-10px">${getAnimalSVG('bunny')}</div>
  `;

  renderGateStats('zh', gateStatsZh);
  renderGateStats('en', gateStatsEn);
}

function renderGateStats(farmId, targetEl) {
  const saved = loadFarmState(farmId);
  const totalAlmanac = CROPS[farmId].length + ANIMALS[farmId].length + FORAGE_POOL[farmId].length;
  targetEl.innerHTML = `
    <span>⭐ Lv.${saved.level}</span>
    <span>🪙 ${saved.coins}</span>
    <span>🐾 ${saved.animals.length} 隻</span>
    <span>📖 ${saved.almanac.length}/${totalAlmanac}</span>
  `;
}

function enterFarm(farmId) {
  currentFarmId = farmId;
  state = loadFarmState(farmId);
  activeDockTab = 'seeds';

  document.body.className = FARM_META[farmId].themeClass;
  gateScreen.classList.add('hidden');
  gameScreen.classList.remove('hidden');

  difficultySelect.value = String(state.difficulty);
  updateHintButton();
  renderAll();
  startPassiveLoop();
  soundFX.playFoldSuccess();
}

function exitToGate() {
  stopPassiveLoop();
  typingSession.close();
  if (currentFarmId && state) {
    saveFarmState(currentFarmId, state);
  }
  currentFarmId = null;
  state = null;
  document.body.className = 'theme-gate';
  gameScreen.classList.add('hidden');
  gateScreen.classList.remove('hidden');
  renderGateScreen();
}

// ================= PASSIVE COZY LOOP =================
function startPassiveLoop() {
  stopPassiveLoop();
  passiveTimer = setInterval(() => {
    if (!state || !currentFarmId) return;
    let changed = false;
    const now = Date.now();

    // Gentle crop growth over time
    state.plots.forEach((plot) => {
      if (!plot.unlocked || !plot.cropId || plot.stage >= 3) return;
      const crop = CROPS[currentFarmId].find((c) => c.id === plot.cropId);
      const secPerStage = crop ? crop.growSec / 3 : 8;
      if (now - (plot.lastTickAt || now) >= secPerStage * 1000) {
        plot.stage += 1;
        plot.lastTickAt = now;
        changed = true;
      }
    });

    // Periodically spawn wild forage if empty slots exist
    const emptyForage = state.forageSpots.filter((f) => !f.itemId);
    if (emptyForage.length > 0 && Math.random() < 0.35) {
      const slotObj = emptyForage[Math.floor(Math.random() * emptyForage.length)];
      const pool = FORAGE_POOL[currentFarmId];
      slotObj.itemId = pool[Math.floor(Math.random() * pool.length)].id;
      changed = true;
    }

    if (changed) {
      saveFarmState(currentFarmId, state);
      renderPlots();
      renderForage();
    }
  }, 3500);
}

function stopPassiveLoop() {
  if (passiveTimer) {
    clearInterval(passiveTimer);
    passiveTimer = null;
  }
}

// ================= RENDERING =================
function renderAll() {
  renderHUD();
  renderDecorations();
  renderPlots();
  renderPasture();
  renderForage();
  renderDock();
}

function renderHUD() {
  const meta = FARM_META[currentFarmId];
  hudFarmName.textContent = meta.name;
  hudModePill.textContent = meta.modeLabel;
  hudLevel.textContent = `Lv.${state.level}`;
  const needExp = expForNextLevel(state.level);
  const pct = Math.min(100, Math.round((state.exp / needExp) * 100));
  hudExpBar.style.width = `${pct}%`;
  hudCoins.textContent = state.coins;
  hudStreak.textContent = `連擊 ${state.streak}`;
}

function renderDecorations() {
  decoLayer.innerHTML = state.decorations
    .map((decoId) => `<div class="deco-mini" title="${decoId}">${getDecorationSVG(decoId)}</div>`)
    .join('');
}

function renderPlots() {
  plotsGrid.innerHTML = '';
  state.plots.forEach((plot) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'plot-tile';

    if (!plot.unlocked) {
      btn.classList.add('plot-locked');
      const unlockCost = PLOT_UNLOCK_COSTS[plot.index] || 50;
      btn.innerHTML = `
        <span style="font-size:1.35rem">🔒</span>
        <span class="plot-label">解鎖田地 ${unlockCost}🪙</span>
      `;
      btn.addEventListener('click', () => handleUnlockPlot(plot.index, unlockCost, btn));
    } else if (!plot.cropId) {
      const seedCrop = getSelectedSeedCrop();
      btn.innerHTML = `
        <div class="plot-art" style="opacity:0.55;font-size:1.6rem">🌱</div>
        <span class="plot-label">種下 ${seedCrop.name}</span>
      `;
      btn.addEventListener('click', () => handlePlantPlot(plot.index, btn));
    } else {
      const crop = CROPS[currentFarmId].find((c) => c.id === plot.cropId) || CROPS[currentFarmId][0];
      if (plot.stage >= 3) {
        btn.classList.add('plot-ripe');
      }
      const dots = [0, 1, 2]
        .map((i) => `<span class="stage-dot ${plot.stage > i ? 'filled' : ''}"></span>`)
        .join('');
      const labelText = plot.stage >= 3 ? `✨ 收成 ${crop.name}` : `💧 澆水 ${crop.name}`;
      btn.innerHTML = `
        <div class="plot-art">${getCropStageSVG(crop.id, plot.stage)}</div>
        <div class="plot-stage-dots">${dots}</div>
        <span class="plot-label">${labelText}</span>
      `;
      btn.addEventListener('click', () => handleCropPlot(plot.index, btn));
    }

    plotsGrid.appendChild(btn);
  });
}

function renderPasture() {
  pastureMeadow.innerHTML = '';
  if (state.animals.length === 0) {
    pastureMeadow.innerHTML = `<div class="empty-pasture-hint">牧場還空空的，快從下方領養一隻摺紙小動物吧！🐾</div>`;
    return;
  }

  state.animals.forEach((animalState, idx) => {
    const def = ANIMALS[currentFarmId].find((a) => a.id === animalState.animalId);
    if (!def) return;

    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'animal-card';

    let bubbleText = '🍎 餵食';
    let bubbleClass = 'animal-bubble';
    if (animalState.productReady) {
      bubbleText = `🎁 收取${def.product}`;
      bubbleClass = 'animal-bubble ready';
    } else if (animalState.fed && !animalState.petted) {
      bubbleText = '💕 摸摸牠';
    }

    card.innerHTML = `
      <span class="${bubbleClass}">${bubbleText}</span>
      <div class="animal-art">${getAnimalSVG(def.id)}</div>
      <span class="animal-name">${def.name}</span>
    `;
    card.addEventListener('click', () => handleAnimalClick(idx, card));
    pastureMeadow.appendChild(card);
  });
}

function renderForage() {
  forageRow.innerHTML = '';
  state.forageSpots.forEach((spot) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'forage-spot';

    if (!spot.itemId) {
      btn.classList.add('forage-empty');
      btn.disabled = true;
      btn.innerHTML = `
        <span style="font-size:1.3rem">🍃</span>
        <span class="forage-label">等待風吹來...</span>
      `;
    } else {
      const def = FORAGE_POOL[currentFarmId].find((f) => f.id === spot.itemId);
      btn.innerHTML = `
        <div class="forage-art">${getForageSVG(def.id)}</div>
        <span class="forage-label">🧺 採集 ${def.name}</span>
      `;
      btn.addEventListener('click', () => handleForageClick(spot.slot, btn));
    }
    forageRow.appendChild(btn);
  });
}

function renderDock() {
  document.querySelectorAll('.dock-tab').forEach((t) => {
    t.classList.toggle('active', t.dataset.tab === activeDockTab);
  });
  dockItems.innerHTML = '';

  if (activeDockTab === 'seeds') {
    CROPS[currentFarmId].forEach((crop) => {
      const locked = state.level < crop.unlockLv;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `dock-item-btn ${state.selectedSeed === crop.id ? 'selected' : ''}`;
      btn.disabled = locked;
      btn.innerHTML = `
        <div class="dock-item-art">${getCropStageSVG(crop.id, 3)}</div>
        <div class="dock-item-info">
          <span class="dock-item-name">${crop.name}</span>
          <span class="dock-item-sub">${locked ? `🔒 Lv.${crop.unlockLv} 解鎖` : `🌱 ${crop.seedCost}🪙 → 收成 ${crop.sellPrice}🪙`}</span>
        </div>
      `;
      btn.addEventListener('click', () => {
        state.selectedSeed = crop.id;
        saveFarmState(currentFarmId, state);
        renderDock();
        renderPlots();
        soundFX.playKeyTap();
      });
      dockItems.appendChild(btn);
    });
  } else if (activeDockTab === 'animals') {
    ANIMALS[currentFarmId].forEach((animal) => {
      const locked = state.level < animal.unlockLv;
      const fullPasture = state.animals.length >= 6;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'dock-item-btn';
      btn.disabled = locked || fullPasture;
      btn.innerHTML = `
        <div class="dock-item-art">${getAnimalSVG(animal.id)}</div>
        <div class="dock-item-info">
          <span class="dock-item-name">${animal.name}</span>
          <span class="dock-item-sub">${
            locked
              ? `🔒 Lv.${animal.unlockLv} 解鎖`
              : fullPasture
                ? '牧場已滿 (最多6隻)'
                : `領養 ${animal.cost}🪙 (${animal.product})`
          }</span>
        </div>
      `;
      btn.addEventListener('click', () => handleAdoptAnimal(animal, btn));
      dockItems.appendChild(btn);
    });
  } else if (activeDockTab === 'decos') {
    DECORATIONS[currentFarmId].forEach((deco) => {
      const owned = state.decorations.includes(deco.id);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `dock-item-btn ${owned ? 'selected' : ''}`;
      btn.disabled = owned;
      btn.innerHTML = `
        <div class="dock-item-art">${getDecorationSVG(deco.id)}</div>
        <div class="dock-item-info">
          <span class="dock-item-name">${deco.name}</span>
          <span class="dock-item-sub">${owned ? '✅ 已擺放在農莊' : `購買 ${deco.cost}🪙`}</span>
        </div>
      `;
      btn.addEventListener('click', () => handleBuyDecoration(deco, btn));
      dockItems.appendChild(btn);
    });
  }
}

// ================= GAMEPLAY ACTIONS =================
function getSelectedSeedCrop() {
  const list = CROPS[currentFarmId];
  return list.find((c) => c.id === state.selectedSeed && state.level >= c.unlockLv) || list[0];
}

function handleUnlockPlot(index, cost, anchorEl) {
  if (state.coins < cost) {
    soundFX.playSoftError();
    showToast(`還差 ${cost - state.coins} 🪙 就能解鎖這塊田囉！`, anchorEl);
    return;
  }
  state.coins -= cost;
  state.plots[index].unlocked = true;
  soundFX.playLevelUp();
  saveFarmState(currentFarmId, state);
  spawnFX('✨ 新田地解鎖！', anchorEl);
  renderAll();
}

function handlePlantPlot(plotIndex, anchorEl) {
  const crop = getSelectedSeedCrop();
  // Cozy safeguard: if student is low on coins, make starter seed free so they are never stuck
  const effectiveCost = state.coins < crop.seedCost && crop.seedCost === 5 ? 0 : crop.seedCost;
  if (state.coins < effectiveCost) {
    soundFX.playSoftError();
    showToast(`紙金幣不夠買「${crop.name}」，先採集野果或照顧小動物賺金幣吧！`, anchorEl);
    return;
  }

  openTaskTyping({
    badge: '🌱 種植摺紙種子',
    title: `種下 ${crop.name}`,
    rewardText: effectiveCost === 0 ? '免費公益種子！完成後發芽 +8 EXP' : `花費 ${effectiveCost}🪙 ・ 完成後種下 +8 EXP`,
    artHtml: getCropStageSVG(crop.id, 0),
    anchorEl,
    onDone: () => {
      state.coins = Math.max(0, state.coins - effectiveCost);
      state.plots[plotIndex].cropId = crop.id;
      state.plots[plotIndex].stage = 1;
      state.plots[plotIndex].lastTickAt = Date.now();
      unlockAlmanac(crop.id);
      grantRewards(0, 8, '🌱 種好囉！', anchorEl);
    },
  });
}

function handleCropPlot(plotIndex, anchorEl) {
  const plot = state.plots[plotIndex];
  const crop = CROPS[currentFarmId].find((c) => c.id === plot.cropId) || CROPS[currentFarmId][0];

  if (plot.stage < 3) {
    openTaskTyping({
      badge: '💧 照料作物',
      title: `幫 ${crop.name} 澆水`,
      rewardText: '完成後：作物長大一階 +6 EXP',
      artHtml: getCropStageSVG(crop.id, plot.stage),
      anchorEl,
      onDone: () => {
        plot.stage = Math.min(3, plot.stage + 1);
        plot.lastTickAt = Date.now();
        grantRewards(2, 6, '💧 成長 +1！', anchorEl);
      },
    });
  } else {
    openTaskTyping({
      badge: '🧺 歡樂收成',
      title: `收成 ${crop.name}`,
      rewardText: `獲得 +${crop.sellPrice}🪙 ・ +${crop.exp} EXP`,
      artHtml: getCropStageSVG(crop.id, 3),
      isHarvest: true,
      anchorEl,
      onDone: () => {
        plot.cropId = null;
        plot.stage = 0;
        unlockAlmanac(crop.id);
        grantRewards(crop.sellPrice, crop.exp, `🎉 +${crop.sellPrice}🪙`, anchorEl, true);
      },
    });
  }
}

function handleAnimalClick(animalIdx, anchorEl) {
  const animalState = state.animals[animalIdx];
  const def = ANIMALS[currentFarmId].find((a) => a.id === animalState.animalId);
  if (!def) return;

  if (animalState.productReady) {
    openTaskTyping({
      badge: '🎁 牧場禮物',
      title: `收取 ${def.name} 的${def.product}`,
      rewardText: `獲得 +${def.reward}🪙 ・ +${def.exp} EXP`,
      artHtml: getAnimalSVG(def.id),
      isHarvest: true,
      anchorEl,
      onDone: () => {
        animalState.productReady = false;
        animalState.fed = false;
        animalState.petted = false;
        unlockAlmanac(def.id);
        grantRewards(def.reward, def.exp, `🎁 ${def.product} +${def.reward}🪙`, anchorEl, true);
      },
    });
  } else if (!animalState.fed) {
    openTaskTyping({
      badge: '🍎 餵食時間',
      title: `餵 ${def.name} 吃點心`,
      rewardText: '獲得 +4🪙 ・ +7 EXP（小動物會很開心！）',
      artHtml: getAnimalSVG(def.id),
      anchorEl,
      onDone: () => {
        animalState.fed = true;
        grantRewards(4, 7, '🍎 吃飽飽！', anchorEl);
      },
    });
  } else {
    openTaskTyping({
      badge: '💕 摸摸互動',
      title: `摸摸 ${def.name} 的頭`,
      rewardText: `獲得 +5🪙 ・ 準備好禮物「${def.product}」！`,
      artHtml: getAnimalSVG(def.id),
      anchorEl,
      onDone: () => {
        animalState.petted = true;
        animalState.productReady = true;
        grantRewards(5, 8, `💕 禮物準備好囉！`, anchorEl);
      },
    });
  }
}

function handleForageClick(slotIdx, anchorEl) {
  const spot = state.forageSpots[slotIdx];
  if (!spot || !spot.itemId) return;
  const def = FORAGE_POOL[currentFarmId].find((f) => f.id === spot.itemId);
  if (!def) return;

  openTaskTyping({
    badge: '🧺 自然採集',
    title: `採集 ${def.name}`,
    rewardText: `獲得 +${def.reward}🪙 ・ +${def.exp} EXP`,
    artHtml: getForageSVG(def.id),
    isHarvest: true,
    anchorEl,
    onDone: () => {
      spot.itemId = null;
      unlockAlmanac(def.id);
      grantRewards(def.reward, def.exp, `🧺 +${def.reward}🪙`, anchorEl, true);
    },
  });
}

function handleAdoptAnimal(animalDef, anchorEl) {
  if (state.animals.length >= 6) return;
  if (state.coins < animalDef.cost) {
    soundFX.playSoftError();
    showToast(`還差 ${animalDef.cost - state.coins} 🪙 就能領養 ${animalDef.name}！`, anchorEl);
    return;
  }
  state.coins -= animalDef.cost;
  state.animals.push({
    uid: `${currentFarmId}_${animalDef.id}_${Date.now()}`,
    animalId: animalDef.id,
    fed: false,
    petted: false,
    productReady: false,
    happiness: 1,
  });
  unlockAlmanac(animalDef.id);
  soundFX.playLevelUp();
  saveFarmState(currentFarmId, state);
  spawnFX(`🐾 歡迎 ${animalDef.name}！`, anchorEl, true);
  renderAll();
}

function handleBuyDecoration(deco, anchorEl) {
  if (state.decorations.includes(deco.id)) return;
  if (state.coins < deco.cost) {
    soundFX.playSoftError();
    showToast(`還差 ${deco.cost - state.coins} 🪙 就能擺放 ${deco.name}！`, anchorEl);
    return;
  }
  state.coins -= deco.cost;
  state.decorations.push(deco.id);
  soundFX.playLevelUp();
  saveFarmState(currentFarmId, state);
  spawnFX(`🎏 擺放了 ${deco.name}！`, anchorEl, true);
  renderAll();
}

// ================= TYPING TASK ORCHESTRATION =================
function pickWord(farmId, difficulty) {
  return farmId === 'zh' ? pickRandomWordZh(difficulty) : pickRandomWordEn(difficulty);
}

function openTaskTyping({ badge, title, rewardText, artHtml, anchorEl, isHarvest = false, onDone }) {
  lastActionContext = { anchorEl };
  const wordObj = pickWord(currentFarmId, state.difficulty);
  typingSession.open({
    farmId: currentFarmId,
    showHints: state.showHints,
    badge,
    title,
    rewardText,
    artHtml,
    wordObj,
    onMistake: () => {
      state.streak = 0;
      renderHUD();
    },
    onComplete: () => {
      state.streak += 1;
      state.bestStreak = Math.max(state.bestStreak, state.streak);
      state.wordsCompleted += 1;
      if (isHarvest) {
        soundFX.playHarvest();
      } else {
        soundFX.playFoldSuccess();
      }
      typingSession.close();
      onDone();
      if (autoNextCheckbox.checked) {
        setTimeout(() => {
          if (currentFarmId && !typingSession.active) {
            triggerNextCozyTask();
          }
        }, 320);
      }
    },
  });
}

function triggerNextCozyTask() {
  if (!state || !currentFarmId) return;
  // Priority: 1. Ripe crop, 2. Ready animal gift, 3. Forage spot, 4. Growing crop, 5. Hungry/unpetted animal, 6. Empty plot
  const ripeIdx = state.plots.findIndex((p) => p.unlocked && p.cropId && p.stage >= 3);
  if (ripeIdx !== -1) {
    handleCropPlot(ripeIdx, plotsGrid.children[ripeIdx]);
    return;
  }
  const giftAnimalIdx = state.animals.findIndex((a) => a.productReady);
  if (giftAnimalIdx !== -1) {
    handleAnimalClick(giftAnimalIdx, pastureMeadow.children[giftAnimalIdx]);
    return;
  }
  const forageSpot = state.forageSpots.find((f) => f.itemId);
  if (forageSpot) {
    handleForageClick(forageSpot.slot, forageRow.children[forageSpot.slot]);
    return;
  }
  const growIdx = state.plots.findIndex((p) => p.unlocked && p.cropId && p.stage < 3);
  if (growIdx !== -1) {
    handleCropPlot(growIdx, plotsGrid.children[growIdx]);
    return;
  }
  const careAnimalIdx = state.animals.findIndex((a) => !a.productReady);
  if (careAnimalIdx !== -1) {
    handleAnimalClick(careAnimalIdx, pastureMeadow.children[careAnimalIdx]);
    return;
  }
  const emptyIdx = state.plots.findIndex((p) => p.unlocked && !p.cropId);
  if (emptyIdx !== -1) {
    handlePlantPlot(emptyIdx, plotsGrid.children[emptyIdx]);
    return;
  }
  showToast('農莊都打理得閃閃發光囉！');
}

// ================= REWARDS, ALMANAC & VISUAL FX =================
function grantRewards(coins, exp, toastText, anchorEl, confetti = false) {
  state.coins += coins;
  state.exp += exp;

  let leveledUp = false;
  while (state.exp >= expForNextLevel(state.level)) {
    state.exp -= expForNextLevel(state.level);
    state.level += 1;
    leveledUp = true;
  }

  saveFarmState(currentFarmId, state);
  renderAll();
  spawnFX(toastText, anchorEl, confetti || leveledUp);

  if (leveledUp) {
    soundFX.playLevelUp();
    cozyTipBanner.textContent = `🎉 恭喜升到 Lv.${state.level}！去種子袋或牧場看看新解鎖的夥伴吧！`;
  }
}

function unlockAlmanac(itemId) {
  if (!state.almanac.includes(itemId)) {
    state.almanac.push(itemId);
  }
}

function openAlmanacModal() {
  if (!state || !currentFarmId) return;
  const allEntries = [
    ...CROPS[currentFarmId].map((c) => ({ id: c.id, name: c.name, kind: '作物', svg: getCropStageSVG(c.id, 3) })),
    ...ANIMALS[currentFarmId].map((a) => ({ id: a.id, name: a.name, kind: '動物', svg: getAnimalSVG(a.id) })),
    ...FORAGE_POOL[currentFarmId].map((f) => ({ id: f.id, name: f.name, kind: '採集', svg: getForageSVG(f.id) })),
  ];

  const unlockedCount = allEntries.filter((e) => state.almanac.includes(e.id)).length;
  document.getElementById('almanac-summary').textContent =
    `${FARM_META[currentFarmId].name} 已收集 ${unlockedCount} / ${allEntries.length} 種摺紙作品 ・ 累計完成 ${state.wordsCompleted} 次打字（最高連擊 ${state.bestStreak}）`;

  const grid = document.getElementById('almanac-grid');
  grid.innerHTML = allEntries
    .map((entry) => {
      const unlocked = state.almanac.includes(entry.id);
      return `
        <div class="almanac-entry ${unlocked ? '' : 'locked'}">
          <div class="almanac-art">${entry.svg}</div>
          <span class="almanac-name">${unlocked ? entry.name : '？？？'}</span>
          <span class="almanac-kind">${entry.kind}</span>
        </div>
      `;
    })
    .join('');

  document.getElementById('almanac-modal').classList.remove('hidden');
}

function openModal(modalId, showResetZone) {
  const resetZone = document.getElementById('reset-farm-zone');
  if (resetZone) {
    resetZone.classList.toggle('hidden', !showResetZone);
  }
  document.getElementById(modalId).classList.remove('hidden');
}

function updateHintButton() {
  toggleHintBtn.textContent = state.showHints ? '⌨️ 提示：開' : '⌨️ 提示：關';
}

function updateSoundIcon() {
  soundBtn.textContent = soundFX.muted ? '🔇' : '🔊';
}

function showToast(text, anchorEl) {
  spawnFX(text, anchorEl, false);
}

function spawnFX(text, anchorEl, confetti = false) {
  let x = window.innerWidth / 2;
  let y = window.innerHeight / 2;
  if (anchorEl && anchorEl.getBoundingClientRect) {
    const rect = anchorEl.getBoundingClientRect();
    x = rect.left + rect.width / 2;
    y = rect.top + 12;
  }

  const toast = document.createElement('div');
  toast.className = 'fx-toast';
  toast.textContent = text;
  toast.style.left = `${x}px`;
  toast.style.top = `${y}px`;
  floatingFxLayer.appendChild(toast);
  setTimeout(() => toast.remove(), 1300);

  if (confetti) {
    const colors = ['#ff8fa3', '#ffd166', '#80ed99', '#7cc6fe', '#f4a261'];
    for (let i = 0; i < 12; i++) {
      const piece = document.createElement('div');
      piece.className = 'fx-confetti';
      piece.style.left = `${x}px`;
      piece.style.top = `${y}px`;
      piece.style.background = colors[i % colors.length];
      const angle = (Math.PI * 2 * i) / 12;
      const dist = 48 + Math.random() * 55;
      piece.style.setProperty('--dx', `${Math.cos(angle) * dist}px`);
      piece.style.setProperty('--dy', `${Math.sin(angle) * dist - 20}px`);
      floatingFxLayer.appendChild(piece);
      setTimeout(() => piece.remove(), 1050);
    }
  }
}

init();
