// Boot and the one loop: input lands here, the garden rules answer, particles
// and sound fire at once, and the renderer paints. Screens: title, play, help,
// pause and the sleep card that ends each day cleanly.
//
// ?shot=garden|watering|harvest|autumn (with &seed=N) stages that scene instead
// of running the loop, paints it twice and sets window.__shotReady.

import { BED_H, CROP_IDS, CROPS, SECONDS_PER_HOUR, TOOLS, bedRect, plotRect } from './config.js';
import { createRandom } from './random.js';
import { createState, loadState, saveState } from './state.js';
import { applyTool, buySeed, endDay, sellAll, sellCrop, unlockBed } from './garden.js';
import { deliverOrder, refillOrders } from './orders.js';
import { createParticles } from './particles.js';
import { createAudio } from './audio.js';
import { createUI } from './ui.js';
import { createRenderer, SCREEN_HELP, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_SLEEP, SCREEN_TITLE } from './render.js';
import { createInput } from './input.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const state = createState(createRandom(seed));
const particles = createParticles(createRandom(seed ^ 0x9e3779b9));
const audio = createAudio();
const ui = createUI();
const renderer = createRenderer(canvas, ui, particles);

function runShot(name) {
  const view = stageShot(name, state, particles);
  let painted = 0;
  function paint() {
    renderer.draw(state, view);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const loaded = loadState(state);
  refillOrders(state);
  audio.setMuted(state.muted);
  let screen = SCREEN_TITLE;
  let helpReturn = SCREEN_TITLE;
  let sleepTimer = 0;
  let pourTimer = 0;
  let last = performance.now();

  function announce(message) {
    status.textContent = message;
  }

  function setToast(message, seconds = 4.5) {
    state.toast = message;
    state.toastTimer = seconds;
    announce(message);
  }

  function sendGardenerTo(plotIndex) {
    const rect = plotRect(plotIndex);
    const bed = bedRect(rect.bed);
    const g = state.gardener;
    g.tx = rect.x + rect.w / 2 - 48;
    g.ty = Math.min(bed.y + BED_H + 18, 642);
    g.facing = g.tx >= g.x ? 1 : -1;
  }

  function actOnPlot(index) {
    if (screen !== SCREEN_PLAY) return;
    state.cursor = index;
    sendGardenerTo(index);
    state.gardener.swing = 1;
    const result = applyTool(state, index);
    const rect = plotRect(index);
    const cx = rect.x + rect.w / 2;
    const yBase = rect.y + rect.h - 10;
    if (!result.ok) {
      audio.play('refuse');
      setToast(result.reason);
      return;
    }
    setToast(result.message);
    if (result.kind === 'water') {
      audio.play('water');
      pourTimer = 0.65;
      particles.droplets(cx - 34, rect.y - 6, cx, yBase, 18);
    } else if (result.kind === 'plant') {
      audio.play('plant');
      particles.spawn('puff', cx, yBase - 4, 7, 26);
    } else if (result.kind === 'harvest') {
      audio.play('harvest');
      particles.spawn('sparkle', cx, yBase - 26, 12, 40);
      particles.floater(`+1 ${CROPS[result.crop].name}`, cx, rect.y - 4, '#3f7d43');
    } else if (result.kind === 'hoe') {
      audio.play('hoe');
      particles.spawn('puff', cx, yBase - 2, 9, 34);
    }
    saveState(state);
  }

  function handleResult(result, sound, floaterAt = null) {
    if (!result.ok) {
      audio.play('refuse');
      setToast(result.reason);
      return;
    }
    audio.play(sound);
    setToast(result.message);
    if (floaterAt && result.coins) particles.floater(`+${result.coins} coins`, floaterAt[0], floaterAt[1], '#b8860b');
    saveState(state);
  }

  function startSleep() {
    if (screen !== SCREEN_PLAY) return;
    audio.play('sleep');
    state.sleepSummary = endDay(state);
    screen = SCREEN_SLEEP;
    sleepTimer = 3.4;
    saveState(state);
    announce('Night falls.');
  }

  function wakeUp() {
    screen = SCREEN_PLAY;
    const s = state.sleepSummary;
    const ripe = s && s.ripeNow > 0 ? ` ${s.ripeNow} crop${s.ripeNow === 1 ? '' : 's'} ready to harvest.` : '';
    setToast(`Good morning! Day ${state.day} of the season.${ripe}`, 5);
  }

  function onRegion(region) {
    const { action, data } = region;
    if (action === 'start') {
      screen = SCREEN_PLAY;
      audio.play('click');
      setToast(loaded ? 'Welcome back to Willowbrook Garden.' : 'Pick the Seed Pouch, plant a radish, then water it.', 6);
      return;
    }
    if (action === 'closeOverlay') {
      audio.play('click');
      if (screen === SCREEN_SLEEP) wakeUp();
      else if (screen === SCREEN_HELP) screen = helpReturn;
      else screen = SCREEN_PLAY;
      return;
    }
    if (action === 'help') {
      helpReturn = screen === SCREEN_TITLE ? SCREEN_TITLE : SCREEN_PLAY;
      screen = SCREEN_HELP;
      audio.play('click');
      return;
    }
    if (action === 'mute') {
      state.muted = !state.muted;
      audio.setMuted(state.muted);
      if (!state.muted) audio.play('click');
      saveState(state);
      return;
    }
    if (screen !== SCREEN_PLAY) return;
    if (action === 'tool') {
      state.tool = data;
      audio.play('click');
      const tool = TOOLS.find((t) => t.id === data);
      setToast(`${tool.name} in hand. Click a plot to use it.`, 2.6);
    } else if (action === 'selectSeed') {
      state.selectedSeed = data;
      state.tool = 'pouch';
      audio.play('click');
      setToast(`${CROPS[data].name} seeds selected — click an empty plot to plant.`, 2.6);
    } else if (action === 'buy') {
      handleResult(buySeed(state, data), 'coin');
    } else if (action === 'sell') {
      handleResult(sellCrop(state, data), 'coin', [940, 70]);
    } else if (action === 'sellAll') {
      handleResult(sellAll(state), 'coin', [940, 70]);
    } else if (action === 'deliver') {
      const order = deliverOrder(state, data);
      if (order) {
        audio.play('deliver');
        setToast(`Delivered ${order.count} ${CROPS[order.crop].name} to ${order.name} for ${order.reward} coins.`, 5);
        particles.floater(`+${order.reward} coins`, 1080, 560 + data * 48, '#b8860b');
        saveState(state);
      }
    } else if (action === 'unlock') {
      handleResult(unlockBed(state, data), 'unlock');
    } else if (action === 'sleep') {
      startSleep();
    }
  }

  const input = createInput(canvas, ui, {
    onAnyInput() {
      audio.ensure();
    },
    onHover(index) {
      state.hover = index;
      if (index >= 0) state.cursorVisible = false;
    },
    onRegion,
    onPlot: actOnPlot,
    onCursorMove(dx, dy) {
      if (screen !== SCREEN_PLAY) return;
      const col = state.cursor % 6;
      const row = Math.floor(state.cursor / 6);
      const nextCol = Math.min(5, Math.max(0, col + dx));
      const nextRow = Math.min(3, Math.max(0, row + dy));
      state.cursor = nextRow * 6 + nextCol;
      state.cursorVisible = true;
      state.hover = -1;
    },
    onCursorApply() {
      if (screen === SCREEN_PLAY) actOnPlot(state.cursor);
      else if (screen === SCREEN_TITLE) onRegion({ action: 'start' });
      else onRegion({ action: 'closeOverlay' });
    },
    onToolKey(i) {
      if (screen === SCREEN_PLAY) onRegion({ action: 'tool', data: TOOLS[i].id });
    },
    onCycleSeed(dir) {
      if (screen !== SCREEN_PLAY) return;
      const idx = CROP_IDS.indexOf(state.selectedSeed);
      const next = CROP_IDS[(idx + dir + CROP_IDS.length) % CROP_IDS.length];
      onRegion({ action: 'selectSeed', data: next });
    },
    onSleepKey() {
      startSleep();
    },
    onMuteKey() {
      onRegion({ action: 'mute' });
    },
    onHelpKey() {
      if (screen === SCREEN_HELP) onRegion({ action: 'closeOverlay' });
      else onRegion({ action: 'help' });
    },
    onPauseKey() {
      if (screen === SCREEN_PLAY) screen = SCREEN_PAUSED;
      else if (screen === SCREEN_PAUSED || screen === SCREEN_HELP) onRegion({ action: 'closeOverlay' });
    },
  });

  function update(dt) {
    state.animTime += dt;
    particles.update(dt);
    audio.ambience(dt);
    if (state.toastTimer > 0) state.toastTimer -= dt;
    if (pourTimer > 0) pourTimer -= dt;
    const g = state.gardener;
    if (g.swing > 0) g.swing = Math.max(0, g.swing - dt * 2.4);
    const dx = g.tx - g.x;
    const dy = g.ty - g.y;
    const dist = Math.hypot(dx, dy);
    if (dist > 2) {
      const step = Math.min(dist, 320 * dt);
      g.x += (dx / dist) * step;
      g.y += (dy / dist) * step;
      g.facing = dx >= 0 ? 1 : -1;
      g.moving = true;
    } else {
      g.moving = false;
    }
    if (screen === SCREEN_PLAY) {
      state.hour += dt / SECONDS_PER_HOUR;
      if (state.hour >= 20) startSleep();
    } else if (screen === SCREEN_SLEEP) {
      sleepTimer -= dt;
      if (sleepTimer <= 0) wakeUp();
    }
  }

  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    if (screen !== SCREEN_PAUSED) update(dt);
    const tooltipIndex = state.hover >= 0 ? state.hover : state.cursorVisible ? state.cursor : -1;
    renderer.draw(state, {
      screen,
      tooltipIndex,
      pouring: pourTimer > 0,
      mouseIn: input.pointer.inside,
      mouseX: input.pointer.x,
      mouseY: input.pointer.y,
    });
  }
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
