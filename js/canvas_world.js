// Full-viewport HTML5 Canvas Origami Farm World Renderer & Animator

import { AVATARS, CROPS, FORAGE_ITEMS, ANIMALS, FIXED_WORDS } from './data/farm_items.js';

export class FarmCanvasWorld {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.width = 1280;
    this.height = 720;
    this.dpr = window.devicePixelRatio || 1;

    this.time = 0;
    this.avatar = {
      x: 0.34,
      y: 0.44,
      targetX: 0.34,
      targetY: 0.44,
      facing: 1,
      walking: false,
      onArrive: null,
    };

    this.particles = [];
    this.floatingTexts = [];
    this.flyingCoins = [];
    this.lastTargets = [];

    this.resize();
    window.addEventListener('resize', () => this.resize());
  }

  resize() {
    const rect = this.canvas.parentElement.getBoundingClientRect();
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = Math.max(360, rect.width);
    this.height = Math.max(420, rect.height);
    this.canvas.width = Math.round(this.width * this.dpr);
    this.canvas.height = Math.round(this.height * this.dpr);
  }

  walkTo(normX, normY, onArrive) {
    this.avatar.targetX = normX;
    this.avatar.targetY = normY;
    this.avatar.facing = normX >= this.avatar.x ? 1 : -1;
    this.avatar.walking = true;
    this.avatar.onArrive = onArrive;
  }

  snapAvatarTo(normX, normY) {
    this.avatar.x = normX;
    this.avatar.y = normY;
    this.avatar.targetX = normX;
    this.avatar.targetY = normY;
    this.avatar.walking = false;
    this.avatar.onArrive = null;
  }

  spawnFloatingText(normX, normY, text, color = '#c97a16') {
    this.floatingTexts.push({
      x: normX * this.width,
      y: normY * this.height - 22,
      text,
      color,
      life: 1.2,
      maxLife: 1.2,
    });
  }

  spawnConfetti(normX, normY, count = 14) {
    const palette = ['#ff8fa3', '#ffd166', '#72d687', '#7cc6fe', '#f4a261'];
    const cx = normX * this.width;
    const cy = normY * this.height;
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const spd = 70 + Math.random() * 110;
      this.particles.push({
        x: cx,
        y: cy,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 65,
        size: 6 + Math.random() * 6,
        rot: Math.random() * Math.PI,
        vrot: (Math.random() - 0.5) * 8,
        color: palette[i % palette.length],
        life: 0.9,
        maxLife: 0.9,
      });
    }
  }

  spawnFlyingCoins(normX, normY, count = 4) {
    const sx = normX * this.width;
    const sy = normY * this.height;
    for (let i = 0; i < count; i++) {
      this.flyingCoins.push({
        x: sx + (Math.random() - 0.5) * 20,
        y: sy,
        tx: Math.min(420, this.width * 0.36),
        ty: 30,
        progress: -i * 0.12,
      });
    }
  }

  update(dt) {
    this.time += dt;

    // Avatar movement
    if (this.avatar.walking) {
      const dx = this.avatar.targetX - this.avatar.x;
      const dy = this.avatar.targetY - this.avatar.y;
      const dist = Math.hypot(dx, dy);
      const speed = 0.78; // normalized screen units per second
      if (dist <= speed * dt || dist < 0.008) {
        this.avatar.x = this.avatar.targetX;
        this.avatar.y = this.avatar.targetY;
        this.avatar.walking = false;
        const cb = this.avatar.onArrive;
        this.avatar.onArrive = null;
        if (cb) cb();
      } else {
        this.avatar.x += (dx / dist) * speed * dt;
        this.avatar.y += (dy / dist) * speed * dt;
      }
    }

    // Particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 240 * dt;
      p.rot += p.vrot * dt;
      if (p.life <= 0) this.particles.splice(i, 1);
    }

    // Floating texts
    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const ft = this.floatingTexts[i];
      ft.life -= dt;
      ft.y -= 34 * dt;
      if (ft.life <= 0) this.floatingTexts.splice(i, 1);
    }

    // Flying coins
    for (let i = this.flyingCoins.length - 1; i >= 0; i--) {
      const fc = this.flyingCoins[i];
      fc.progress += dt * 1.8;
      if (fc.progress >= 1) {
        this.flyingCoins.splice(i, 1);
      }
    }
  }

  // Returns list of active word targets currently visible on screen
  getActiveTargets(state) {
    if (!state) return [];
    const targets = [];

    if (state.phase === 'day') {
      // 1. Farmhouse -> home
      targets.push({
        type: 'home',
        nx: 0.16,
        ny: 0.36,
        word: FIXED_WORDS[state.lang].home,
        amber: true,
        energyCost: 0,
      });

      // 2. 6 Farm Plots (3x2 grid)
      const cols = 3;
      state.plots.forEach((plot, idx) => {
        if (plot.kind === 'crop' && plot.stage < 3 && plot.wateredToday) {
          return; // already watered today
        }
        const col = idx % cols;
        const row = Math.floor(idx / cols);
        const nx = 0.34 + col * 0.125;
        const ny = 0.48 + row * 0.165;
        targets.push({
          type: 'plot',
          index: idx,
          nx,
          ny,
          word: plot.word,
          amber: false,
          energyCost: 1,
        });
      });

      // 3. Pasture Animals
      state.animals.forEach((animal, idx) => {
        if (animal.fedToday && animal.pettedToday && !animal.giftReady) return;
        const col = idx % 2;
        const row = Math.floor(idx / 2);
        const nx = 0.72 + col * 0.105;
        const ny = 0.56 + row * 0.115;
        targets.push({
          type: 'animal',
          index: idx,
          nx,
          ny,
          word: animal.word,
          amber: false,
          energyCost: animal.pettedToday && !animal.giftReady ? 0 : 1,
        });
      });

      // 4. Across-the-river Forage Spots
      if (state.forageUnlocked) {
        state.forageSpots.forEach((spot, idx) => {
          if (spot.harvestedToday) return;
          const coords = [
            { nx: 0.75, ny: 0.25 },
            { nx: 0.86, ny: 0.29 },
            { nx: 0.91, ny: 0.19 },
          ];
          const pos = coords[idx] || coords[0];
          targets.push({
            type: 'forage',
            index: idx,
            nx: pos.nx,
            ny: pos.ny,
            word: spot.word,
            amber: false,
            energyCost: 1,
          });
        });
      }
    } else {
      // Evening Market Phase
      targets.push({
        type: 'sleep',
        nx: 0.20,
        ny: 0.58,
        word: FIXED_WORDS[state.lang].sleep,
        amber: true,
        energyCost: 0,
      });

      state.marketOffers.forEach((offer, idx) => {
        if (offer.purchased) return;
        const nx = 0.44 + idx * 0.145;
        const ny = 0.62;
        targets.push({
          type: 'market',
          index: idx,
          offer,
          nx,
          ny,
          word: offer.word,
          amber: false,
          energyCost: 0,
        });
      });
    }

    this.lastTargets = targets;
    return targets;
  }

  render(state, typedText = '') {
    const ctx = this.ctx;
    ctx.save();
    ctx.scale(this.dpr, this.dpr);
    ctx.clearRect(0, 0, this.width, this.height);

    if (!state) {
      this.drawDayBackdrop(ctx, false);
      ctx.restore();
      return;
    }

    const targets = this.getActiveTargets(state);

    if (state.phase === 'day') {
      this.drawDayBackdrop(ctx, state.forageUnlocked);
      this.drawDayFarmhouse(ctx, state, targets, typedText);
      this.drawBarnAndPasture(ctx, state, targets, typedText);
      this.drawPlots(ctx, state, targets, typedText);
      this.drawForageHill(ctx, state, targets, typedText);
    } else {
      this.drawEveningBackdrop(ctx);
      this.drawEveningHouse(ctx, state, targets, typedText);
      this.drawMarketStall(ctx, state, targets, typedText);
    }

    this.drawAvatar(ctx, state.avatarId);
    this.drawEffects(ctx);

    ctx.restore();
  }

  // ================= BACKDROPS =================
  drawDayBackdrop(ctx, forageUnlocked) {
    const w = this.width;
    const h = this.height;

    // Sky gradient
    const sky = ctx.createLinearGradient(0, 0, 0, h * 0.45);
    sky.addColorStop(0, '#cbe9fb');
    sky.addColorStop(1, '#f4f8eb');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    // Origami Sun
    this.drawOrigamiSun(ctx, w * 0.84, h * 0.11, 28, '#ffd166', '#f7b733');

    // Drifting paper clouds
    const c1 = ((this.time * 10) % (w + 180)) - 90;
    const c2 = ((this.time * 6 + w * 0.45) % (w + 180)) - 90;
    this.drawPaperCloud(ctx, c1, h * 0.10, 1.0);
    this.drawPaperCloud(ctx, c2, h * 0.16, 0.8);

    // Layered Folded Paper Hills (Horizon)
    ctx.fillStyle = '#c8e4b2';
    ctx.beginPath();
    ctx.moveTo(0, h * 0.30);
    ctx.lineTo(w * 0.22, h * 0.20);
    ctx.lineTo(w * 0.48, h * 0.28);
    ctx.lineTo(w * 0.72, h * 0.18);
    ctx.lineTo(w, h * 0.27);
    ctx.lineTo(w, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fill();

    // Main Meadow Paper Ground
    ctx.fillStyle = '#d9ecc0';
    ctx.beginPath();
    ctx.moveTo(0, h * 0.33);
    ctx.lineTo(w * 0.36, h * 0.28);
    ctx.lineTo(w * 0.65, h * 0.32);
    ctx.lineTo(w, h * 0.30);
    ctx.lineTo(w, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fill();

    // Warm soil/path patch leading from farmhouse to plots
    ctx.fillStyle = '#ead6b3';
    ctx.beginPath();
    ctx.moveTo(w * 0.13, h * 0.38);
    ctx.lineTo(w * 0.23, h * 0.38);
    ctx.lineTo(w * 0.36, h * 0.56);
    ctx.lineTo(w * 0.24, h * 0.58);
    ctx.closePath();
    ctx.fill();

    // Diagonal Origami River separating foraging hillside (upper right)
    ctx.fillStyle = '#89cff0';
    ctx.beginPath();
    ctx.moveTo(w * 0.58, h * 0.22);
    ctx.lineTo(w * 0.65, h * 0.22);
    ctx.lineTo(w * 0.96, h * 0.45);
    ctx.lineTo(w * 0.86, h * 0.47);
    ctx.closePath();
    ctx.fill();

    // River highlight fold
    ctx.fillStyle = '#b4e4fa';
    ctx.beginPath();
    ctx.moveTo(w * 0.61, h * 0.23);
    ctx.lineTo(w * 0.64, h * 0.23);
    ctx.lineTo(w * 0.92, h * 0.44);
    ctx.lineTo(w * 0.89, h * 0.45);
    ctx.closePath();
    ctx.fill();

    // Paper Bridge across the river
    const bx = w * 0.72;
    const by = h * 0.32;
    if (forageUnlocked) {
      ctx.fillStyle = '#c9935b';
      ctx.strokeStyle = '#8a5d32';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(bx - 28, by - 12);
      ctx.lineTo(bx + 26, by - 22);
      ctx.lineTo(bx + 36, by + 6);
      ctx.lineTo(bx - 18, by + 16);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.save();
      ctx.setLineDash([5, 5]);
      ctx.strokeStyle = '#9c8363';
      ctx.lineWidth = 2;
      ctx.strokeRect(bx - 24, by - 14, 48, 28);
      ctx.restore();
    }
  }

  drawEveningBackdrop(ctx) {
    const w = this.width;
    const h = this.height;

    const sky = ctx.createLinearGradient(0, 0, 0, h * 0.58);
    sky.addColorStop(0, '#463f6e');
    sky.addColorStop(0.55, '#a86b7d');
    sky.addColorStop(1, '#f2b880');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    // Origami Crescent Moon / Stars
    this.drawOrigamiSun(ctx, w * 0.86, h * 0.14, 24, '#ffe699', '#f4c95d');

    // Warm dusk plaza ground
    ctx.fillStyle = '#d4b892';
    ctx.beginPath();
    ctx.moveTo(0, h * 0.44);
    ctx.lineTo(w, h * 0.44);
    ctx.lineTo(w, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fill();

    // Cobblestone paper plaza mat
    ctx.fillStyle = '#e8d7bc';
    ctx.beginPath();
    ctx.roundRect(w * 0.10, h * 0.48, w * 0.80, h * 0.34, 24);
    ctx.fill();

    // Festive String Lights across top
    ctx.strokeStyle = '#5c4938';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(w * 0.05, h * 0.16);
    ctx.quadraticCurveTo(w * 0.5, h * 0.26, w * 0.95, h * 0.16);
    ctx.stroke();

    const bulbs = 11;
    for (let i = 1; i < bulbs; i++) {
      const t = i / bulbs;
      const lx = w * (0.05 + 0.9 * t);
      const ly = h * 0.16 + Math.sin(t * Math.PI) * h * 0.05;
      const glow = 0.75 + Math.sin(this.time * 3 + i) * 0.25;
      ctx.fillStyle = i % 2 === 0 ? `rgba(255, 224, 102, ${glow})` : `rgba(255, 166, 158, ${glow})`;
      ctx.beginPath();
      ctx.arc(lx, ly + 6, 6.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // ================= BUILDINGS & ZONES =================
  drawDayFarmhouse(ctx, state, targets, typedText) {
    const x = this.width * 0.16;
    const y = this.height * 0.27;
    this.drawOrigamiHouse(ctx, x, y, 1.0, false);

    const homeTarget = targets.find((t) => t.type === 'home');
    if (homeTarget) {
      this.drawWordCard(ctx, homeTarget.nx * this.width, homeTarget.ny * this.height, homeTarget.word, state, typedText, true);
    }
  }

  drawEveningHouse(ctx, state, targets, typedText) {
    const x = this.width * 0.20;
    const y = this.height * 0.46;
    this.drawOrigamiHouse(ctx, x, y, 1.15, true);

    const sleepTarget = targets.find((t) => t.type === 'sleep');
    if (sleepTarget) {
      this.drawWordCard(ctx, sleepTarget.nx * this.width, sleepTarget.ny * this.height, sleepTarget.word, state, typedText, true);
    }
  }

  drawOrigamiHouse(ctx, cx, cy, scale, litWindow) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);

    // Shadow
    ctx.fillStyle = 'rgba(70, 55, 35, 0.16)';
    ctx.beginPath();
    ctx.ellipse(0, 44, 58, 12, 0, 0, Math.PI * 2);
    ctx.fill();

    // Wall front & side (folded paper)
    ctx.fillStyle = '#fff5e4';
    ctx.strokeStyle = '#c8b496';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.rect(-42, -6, 64, 48);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#efe0c8';
    ctx.beginPath();
    ctx.moveTo(22, -6);
    ctx.lineTo(48, -14);
    ctx.lineTo(48, 34);
    ctx.lineTo(22, 42);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Red/Coral Origami Roof
    ctx.fillStyle = '#e07a5f';
    ctx.strokeStyle = '#b45239';
    ctx.beginPath();
    ctx.moveTo(-52, -4);
    ctx.lineTo(-10, -44);
    ctx.lineTo(30, -4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#c96249';
    ctx.beginPath();
    ctx.moveTo(-10, -44);
    ctx.lineTo(26, -48);
    ctx.lineTo(54, -12);
    ctx.lineTo(30, -4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Door & Window
    ctx.fillStyle = '#8b5e3c';
    ctx.fillRect(-18, 14, 18, 28);
    ctx.fillStyle = litWindow ? '#ffe066' : '#a8d5f2';
    ctx.fillRect(6, 10, 12, 12);

    ctx.restore();
  }

  drawBarnAndPasture(ctx, state, targets, typedText) {
    const bx = this.width * 0.46;
    const by = this.height * 0.24;

    // Cute Yellow Paper Barn in background
    ctx.save();
    ctx.translate(bx, by);
    ctx.fillStyle = '#f6d57a';
    ctx.strokeStyle = '#c49d3b';
    ctx.lineWidth = 2;
    ctx.fillRect(-30, -4, 60, 36);
    ctx.strokeRect(-30, -4, 60, 36);
    ctx.fillStyle = '#e89d42';
    ctx.beginPath();
    ctx.moveTo(-36, -4);
    ctx.lineTo(0, -30);
    ctx.lineTo(36, -4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fff5e4';
    ctx.fillRect(-10, 12, 20, 20);
    ctx.restore();

    // Fenced Pasture Area on the right
    const px = this.width * 0.65;
    const py = this.height * 0.49;
    const pw = this.width * 0.28;
    const ph = this.height * 0.29;

    ctx.save();
    ctx.fillStyle = '#bde296';
    ctx.strokeStyle = '#8cb962';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(px, py, pw, ph, 18);
    ctx.fill();
    ctx.stroke();

    // Fence posts
    ctx.fillStyle = '#d7b588';
    for (let i = 0; i <= 4; i++) {
      ctx.fillRect(px + (pw * i) / 4 - 3, py - 6, 6, 12);
    }
    ctx.restore();

    // Draw adopted origami animals inside pasture
    state.animals.forEach((animal, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const ax = this.width * (0.72 + col * 0.105);
      const ay = this.height * (0.56 + row * 0.115);
      const bob = Math.sin(this.time * 3 + idx * 1.3) * 3;
      const def = ANIMALS.find((a) => a.id === animal.animalId) || ANIMALS[0];

      this.drawCanvasOrigamiAnimal(ctx, ax, ay + bob - 14, def);

      // Status bubble
      let icon = null;
      if (animal.giftReady) icon = '🎁';
      else if (!animal.fedToday) icon = '🍎';
      else if (!animal.pettedToday) icon = '💕';

      if (icon) {
        this.drawActionBubble(ctx, ax, ay - 46, icon);
        this.drawWordCard(ctx, ax, ay + 20, animal.word, state, typedText, false);
      }
    });
  }

  drawPlots(ctx, state, targets, typedText) {
    const cols = 3;
    const tileW = Math.min(116, this.width * 0.105);
    const tileH = Math.min(72, this.height * 0.105);

    state.plots.forEach((plot, idx) => {
      const col = idx % cols;
      const row = Math.floor(idx / cols);
      const cx = this.width * (0.34 + col * 0.125);
      const cy = this.height * (0.48 + row * 0.165);

      // Soil Paper Tile
      ctx.save();
      const watered = plot.kind === 'crop' && plot.wateredToday;
      ctx.fillStyle = watered ? '#a67b4d' : '#cfa676';
      ctx.strokeStyle = watered ? '#78542f' : '#a17a4d';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(cx - tileW / 2, cy - tileH / 2, tileW, tileH, 12);
      ctx.fill();
      ctx.stroke();

      // Furrow lines
      ctx.strokeStyle = 'rgba(90, 62, 34, 0.2)';
      ctx.lineWidth = 2;
      for (let f = -1; f <= 1; f++) {
        ctx.beginPath();
        ctx.moveTo(cx - tileW * 0.32, cy + f * 12);
        ctx.lineTo(cx + tileW * 0.32, cy + f * 12);
        ctx.stroke();
      }
      ctx.restore();

      // Plot Content + Action Bubble
      let bubbleIcon = null;
      if (plot.kind === 'weed') {
        this.drawOrigamiWeed(ctx, cx, cy - 8);
        bubbleIcon = '🪓';
      } else if (plot.kind === 'rock') {
        this.drawOrigamiRock(ctx, cx, cy - 6);
        bubbleIcon = '⛏️';
      } else if (plot.kind === 'tilled') {
        bubbleIcon = '🌱';
      } else if (plot.kind === 'crop') {
        this.drawOrigamiCrop(ctx, cx, cy - 8, plot.cropId, plot.stage, plot.rarity);
        if (plot.stage >= 3) {
          bubbleIcon = '🧺';
        } else if (!plot.wateredToday) {
          bubbleIcon = '💧';
        }
      }

      if (bubbleIcon) {
        this.drawActionBubble(ctx, cx, cy - tileH / 2 - 14, bubbleIcon);
        this.drawWordCard(ctx, cx, cy + tileH / 2 + 18, plot.word, state, typedText, false);
      }
    });
  }

  drawForageHill(ctx, state, targets, typedText) {
    const coords = [
      { nx: 0.75, ny: 0.25 },
      { nx: 0.86, ny: 0.29 },
      { nx: 0.91, ny: 0.19 },
    ];

    // Label tag if locked
    if (!state.forageUnlocked) {
      ctx.save();
      ctx.fillStyle = 'rgba(255, 253, 247, 0.85)';
      ctx.strokeStyle = '#c8b393';
      ctx.lineWidth = 1.5;
      const lx = this.width * 0.82;
      const ly = this.height * 0.25;
      ctx.beginPath();
      ctx.roundRect(lx - 72, ly - 16, 144, 32, 12);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#6f5b43';
      ctx.font = '800 13px "Nunito", "Noto Sans TC", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('🌲 新地區（市集解鎖小橋）', lx, ly);
      ctx.restore();
      return;
    }

    state.forageSpots.forEach((spot, idx) => {
      const pos = coords[idx] || coords[0];
      const cx = this.width * pos.nx;
      const cy = this.height * pos.ny;
      const item = FORAGE_ITEMS.find((f) => f.id === spot.itemId) || FORAGE_ITEMS[0];

      // Origami Tree/Bush
      this.drawOrigamiTree(ctx, cx, cy - 10, spot.harvestedToday ? null : item.color);

      if (!spot.harvestedToday) {
        this.drawActionBubble(ctx, cx, cy - 42, '🧺');
        this.drawWordCard(ctx, cx, cy + 24, spot.word, state, typedText, false);
      }
    });
  }

  drawMarketStall(ctx, state, targets, typedText) {
    const w = this.width;
    const h = this.height;

    // Red-and-White Origami Market Canopy behind stalls
    const mx = w * 0.66;
    const my = h * 0.36;
    ctx.save();
    ctx.fillStyle = '#fff5e6';
    ctx.strokeStyle = '#d3b896';
    ctx.lineWidth = 2;
    ctx.fillRect(mx - w * 0.28, my, w * 0.56, 70);
    ctx.strokeRect(mx - w * 0.28, my, w * 0.56, 70);

    // Canopy stripes
    const stripes = 8;
    const canopyW = w * 0.60;
    const sw = canopyW / stripes;
    for (let i = 0; i < stripes; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#e65c5c' : '#fffdf8';
      ctx.beginPath();
      ctx.moveTo(mx - canopyW / 2 + i * sw, my);
      ctx.lineTo(mx - canopyW / 2 + (i + 1) * sw, my);
      ctx.lineTo(mx - canopyW / 2 + (i + 1) * sw + 4, my - 26);
      ctx.lineTo(mx - canopyW / 2 + i * sw + 4, my - 26);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // Draw Market Upgrade Cards
    state.marketOffers.forEach((offer, idx) => {
      const cx = w * (0.44 + idx * 0.145);
      const cy = h * 0.56;

      ctx.save();
      ctx.fillStyle = offer.purchased ? 'rgba(240, 232, 218, 0.7)' : '#fffdf7';
      ctx.strokeStyle = offer.purchased ? '#c5b8a4' : '#e0bd68';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(cx - 58, cy - 52, 116, 98, 14);
      ctx.fill();
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.fillStyle = '#3c3228';
      ctx.font = '900 14px "Nunito", "Noto Sans TC", sans-serif';
      ctx.fillText(offer.title, cx, cy - 28);

      ctx.fillStyle = '#588c5e';
      ctx.font = '800 12px "Nunito", "Noto Sans TC", sans-serif';
      ctx.fillText(offer.subtitle, cx, cy - 6);

      ctx.fillStyle = offer.purchased ? '#8a7c6c' : '#b87616';
      ctx.font = '900 14px "Nunito", "Noto Sans TC", sans-serif';
      ctx.fillText(offer.purchased ? '✅ 已購買' : `🪙 ${offer.cost}`, cx, cy + 22);
      ctx.restore();

      if (!offer.purchased) {
        this.drawWordCard(ctx, cx, cy + 68, offer.word, state, typedText, false);
      }
    });
  }

  // ================= ORIGAMI SPRITES =================
  drawOrigamiSun(ctx, cx, cy, r, c1, c2) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(this.time * 0.18);
    ctx.fillStyle = c2;
    for (let i = 0; i < 8; i++) {
      ctx.rotate(Math.PI / 4);
      ctx.beginPath();
      ctx.moveTo(-6, -r + 2);
      ctx.lineTo(0, -r - 10);
      ctx.lineTo(6, -r + 2);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = c1;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.72, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  drawPaperCloud(ctx, x, y, scale) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
    ctx.beginPath();
    ctx.moveTo(-42, 12);
    ctx.lineTo(-24, -10);
    ctx.lineTo(0, -18);
    ctx.lineTo(24, -6);
    ctx.lineTo(44, 12);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  drawOrigamiWeed(ctx, cx, cy) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.fillStyle = '#6db364';
    ctx.strokeStyle = '#488241';
    ctx.lineWidth = 1.5;
    [
      [-14, 10, -20, -10, -4, 6],
      [-4, 10, 0, -16, 6, 10],
      [4, 10, 18, -8, 16, 10],
    ].forEach(([x1, y1, x2, y2, x3, y3]) => {
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.lineTo(x3, y3);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    });
    ctx.restore();
  }

  drawOrigamiRock(ctx, cx, cy) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.fillStyle = '#aeb4ba';
    ctx.strokeStyle = '#737b82';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-18, 10);
    ctx.lineTo(-10, -10);
    ctx.lineTo(8, -14);
    ctx.lineTo(20, 4);
    ctx.lineTo(14, 12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#8e959c';
    ctx.beginPath();
    ctx.moveTo(8, -14);
    ctx.lineTo(20, 4);
    ctx.lineTo(14, 12);
    ctx.lineTo(0, 10);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  drawOrigamiCrop(ctx, cx, cy, cropId, stage, rarity) {
    const def = CROPS.find((c) => c.id === cropId) || CROPS[0];
    ctx.save();
    ctx.translate(cx, cy);

    if (stage === 1) {
      // Cute origami sprout
      ctx.fillStyle = '#7bd46e';
      ctx.strokeStyle = '#468a3d';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, 10);
      ctx.lineTo(-14, -4);
      ctx.lineTo(-2, -6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, 10);
      ctx.lineTo(14, -4);
      ctx.lineTo(2, -6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (stage === 2) {
      // Growing leafy bud
      ctx.fillStyle = '#5eb856';
      ctx.strokeStyle = '#3d7d37';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-16, 10);
      ctx.lineTo(-8, -12);
      ctx.lineTo(0, 6);
      ctx.lineTo(10, -14);
      ctx.lineTo(16, 10);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else {
      // Ripe stage 3 crop
      ctx.fillStyle = '#6ec264';
      ctx.beginPath();
      ctx.moveTo(0, -12);
      ctx.lineTo(-14, -22);
      ctx.lineTo(0, -4);
      ctx.lineTo(14, -22);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = rarity === 'gold' ? '#ffd447' : def.color;
      ctx.strokeStyle = rarity === 'gold' ? '#c28b12' : def.shade;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(0, -14);
      ctx.lineTo(16, -2);
      ctx.lineTo(10, 14);
      ctx.lineTo(-10, 14);
      ctx.lineTo(-16, -2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      if (rarity !== 'normal') {
        const pulse = 0.6 + Math.sin(this.time * 5) * 0.4;
        ctx.fillStyle = `rgba(255, 240, 130, ${pulse})`;
        ctx.beginPath();
        ctx.arc(12, -16, 4, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  drawOrigamiTree(ctx, cx, cy, fruitColor) {
    ctx.save();
    ctx.translate(cx, cy);
    // Trunk
    ctx.fillStyle = '#9c6e44';
    ctx.fillRect(-5, 0, 10, 22);
    // Folded foliage triangles
    ctx.fillStyle = '#6ec26a';
    ctx.strokeStyle = '#438540';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-24, 4);
    ctx.lineTo(0, -32);
    ctx.lineTo(24, 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    if (fruitColor) {
      ctx.fillStyle = fruitColor;
      [[-8, -8], [7, -4], [0, -18]].forEach(([fx, fy]) => {
        ctx.beginPath();
        ctx.arc(fx, fy, 4.5, 0, Math.PI * 2);
        ctx.fill();
      });
    }
    ctx.restore();
  }

  drawCanvasOrigamiAnimal(ctx, cx, cy, animalDef) {
    ctx.save();
    ctx.translate(cx, cy);
    // Body polygon
    ctx.fillStyle = animalDef.color;
    ctx.strokeStyle = '#7c6b58';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-16, 6);
    ctx.lineTo(0, -14);
    ctx.lineTo(16, 6);
    ctx.lineTo(10, 18);
    ctx.lineTo(-10, 18);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Cute ears/crest
    ctx.beginPath();
    ctx.moveTo(-10, -4);
    ctx.lineTo(-14, -18);
    ctx.lineTo(-2, -10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(10, -4);
    ctx.lineTo(14, -18);
    ctx.lineTo(2, -10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Eyes
    ctx.fillStyle = '#3c3228';
    ctx.beginPath();
    ctx.arc(-5, 2, 2, 0, Math.PI * 2);
    ctx.arc(5, 2, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  drawAvatar(ctx, avatarId) {
    const av = AVATARS.find((a) => a.id === avatarId) || AVATARS[0];
    const x = this.avatar.x * this.width;
    const y = this.avatar.y * this.height;
    const stepBob = this.avatar.walking ? Math.abs(Math.sin(this.time * 16)) * 5 : Math.sin(this.time * 2.5) * 1.5;

    ctx.save();
    ctx.translate(x, y - stepBob);

    // Shadow
    ctx.fillStyle = 'rgba(60, 45, 25, 0.22)';
    ctx.beginPath();
    ctx.ellipse(0, 22 + stepBob, 14, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Body (folded tunic)
    ctx.fillStyle = av.shirt;
    ctx.strokeStyle = '#3c3228';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-11, 0);
    ctx.lineTo(11, 0);
    ctx.lineTo(14, 18);
    ctx.lineTo(-14, 18);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Head
    ctx.fillStyle = av.skin;
    ctx.beginPath();
    ctx.arc(0, -10, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Origami Hat
    ctx.fillStyle = av.hat;
    ctx.beginPath();
    ctx.moveTo(-16, -14);
    ctx.lineTo(0, -29);
    ctx.lineTo(16, -14);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Eyes
    ctx.fillStyle = '#3c3228';
    const eyeOffset = this.avatar.facing * 2;
    ctx.beginPath();
    ctx.arc(-4 + eyeOffset, -10, 1.8, 0, Math.PI * 2);
    ctx.arc(4 + eyeOffset, -10, 1.8, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  // ================= FLOATING WORD CARDS & BUBBLES =================
  drawActionBubble(ctx, cx, cy, icon) {
    const floatY = Math.sin(this.time * 3.5 + cx * 0.02) * 2.5;
    ctx.save();
    ctx.translate(cx, cy + floatY);
    ctx.fillStyle = '#fffdf8';
    ctx.strokeStyle = '#d4c1a0';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(-15, -14, 30, 26, 10);
    ctx.fill();
    ctx.stroke();

    ctx.font = '15px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(icon, 0, -1);
    ctx.restore();
  }

  drawWordCard(ctx, cx, cy, wordObj, state, typedText, isAmber) {
    if (!wordObj || !wordObj.text) return;
    const text = wordObj.text;
    const zhuyinList = wordObj.zhuyin || null;
    const showZhuyin = state.lang === 'zh' && state.showZhuyin && Array.isArray(zhuyinList);

    const normalizedTyped = state.lang === 'en' ? typedText.trim().toLowerCase() : typedText.trim();
    const normalizedWord = state.lang === 'en' ? text.toLowerCase() : text;
    const isMatchedPrefix = normalizedTyped.length > 0 && normalizedWord.startsWith(normalizedTyped);

    ctx.save();
    ctx.font = '900 16px "Nunito", "Noto Sans TC", sans-serif';
    const textW = ctx.measureText(text).width;
    const charSpacing = state.lang === 'zh' && showZhuyin ? Math.max(textW, text.length * 26) : textW;
    const cardW = Math.max(64, charSpacing + 24);
    const cardH = showZhuyin ? 44 : 32;

    // Card Paper Background
    ctx.fillStyle = isMatchedPrefix ? '#eefbec' : isAmber ? '#fff6de' : 'rgba(255, 253, 247, 0.96)';
    ctx.strokeStyle = isMatchedPrefix ? '#4ca354' : isAmber ? '#e3a62b' : '#d6c3a1';
    ctx.lineWidth = isMatchedPrefix ? 2.6 : 2;
    ctx.beginPath();
    ctx.roundRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 10);
    ctx.fill();
    ctx.stroke();

    // Draw Zhuyin + Characters
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    if (showZhuyin) {
      const step = (cardW - 16) / text.length;
      const startX = cx - ((text.length - 1) * step) / 2;
      for (let i = 0; i < text.length; i++) {
        const chX = startX + i * step;
        // Zhuyin above character
        ctx.font = '700 10px "Noto Sans TC", sans-serif';
        ctx.fillStyle = '#996b34';
        ctx.fillText(zhuyinList[i] || '', chX, cy - 11);

        // Character
        ctx.font = '900 16px "Noto Sans TC", sans-serif';
        ctx.fillStyle = isMatchedPrefix && i < normalizedTyped.length ? '#378f40' : '#3c3228';
        ctx.fillText(text[i], chX, cy + 8);
      }
    } else {
      ctx.font = '900 16px "Nunito", "Noto Sans TC", sans-serif';
      if (isMatchedPrefix) {
        const matchedPart = text.slice(0, normalizedTyped.length);
        const restPart = text.slice(normalizedTyped.length);
        const totalW = ctx.measureText(text).width;
        const matchedW = ctx.measureText(matchedPart).width;
        ctx.textAlign = 'left';
        ctx.fillStyle = '#378f40';
        ctx.fillText(matchedPart, cx - totalW / 2, cy);
        ctx.fillStyle = '#3c3228';
        ctx.fillText(restPart, cx - totalW / 2 + matchedW, cy);
      } else {
        ctx.fillStyle = '#3c3228';
        ctx.fillText(text, cx, cy);
      }
    }

    ctx.restore();
  }

  // ================= VISUAL EFFECTS =================
  drawEffects(ctx) {
    // Flying gold coins
    this.flyingCoins.forEach((fc) => {
      if (fc.progress < 0) return;
      const t = Math.min(1, fc.progress);
      const ease = 1 - Math.pow(1 - t, 3);
      const x = fc.x + (fc.tx - fc.x) * ease;
      const y = fc.y + (fc.ty - fc.y) * ease - Math.sin(t * Math.PI) * 55;
      ctx.save();
      ctx.fillStyle = '#ffd166';
      ctx.strokeStyle = '#c28b12';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(x, y, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    });

    // Origami confetti
    this.particles.forEach((p) => {
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.moveTo(0, -p.size);
      ctx.lineTo(p.size, p.size * 0.7);
      ctx.lineTo(-p.size * 0.8, p.size * 0.9);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    });

    // Floating gold / message text
    this.floatingTexts.forEach((ft) => {
      ctx.save();
      ctx.globalAlpha = Math.max(0, ft.life / ft.maxLife);
      ctx.font = '900 18px "Nunito", "Noto Sans TC", sans-serif';
      ctx.textAlign = 'center';
      ctx.strokeStyle = '#fffdf8';
      ctx.lineWidth = 4;
      ctx.strokeText(ft.text, ft.x, ft.y);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, ft.x, ft.y);
      ctx.restore();
    });
  }
}
