// The game state: calendar, coins, the twenty-four plots, seed pouch, harvest
// basket, neighbour orders and lifetime tallies — plus the small helpers that
// read a crop's stage, today's price and a season's growth rate from it.

import {
  BED_COUNT, CROP_IDS, CROPS, DAY_START_HOUR, PLOTS_PER_BED, SAVE_KEY,
  SEASON_DAYS, START_COINS, START_SEEDS,
} from './config.js';

export function emptyPlot() {
  return { crop: null, growth: 0, moisture: 0, weeds: false };
}

export function createState(rng) {
  const seeds = {};
  const basket = {};
  for (const id of CROP_IDS) {
    seeds[id] = START_SEEDS[id] ?? 0;
    basket[id] = 0;
  }
  return {
    rng,
    season: 0,
    day: 1,
    year: 1,
    hour: DAY_START_HOUR,
    weather: 'sun',
    coins: START_COINS,
    seeds,
    basket,
    plots: Array.from({ length: BED_COUNT * PLOTS_PER_BED }, emptyPlot),
    bedsOpen: [true, true, false, false],
    tool: 'can',
    selectedSeed: 'radish',
    orders: [],
    tallies: { harvested: 0, earned: 0, ordersFilled: 0 },
    gardener: { x: 300, y: 262, tx: 300, ty: 262, facing: 1, swing: 0, moving: false },
    cursor: 0,
    cursorVisible: false,
    hover: -1,
    toast: 'Welcome to Willowbrook Garden. Pick a tool and tend a bed.',
    toastTimer: 6,
    muted: false,
    sleepSummary: null,
    animTime: 0,
  };
}

export function cropStage(plot) {
  if (!plot.crop) return -1;
  const progress = plot.growth / CROPS[plot.crop].days;
  if (progress >= 1) return 3;
  if (progress >= 0.55) return 2;
  if (progress >= 0.2) return 1;
  return 0;
}

export function isMature(plot) {
  return plot.crop !== null && plot.growth >= CROPS[plot.crop].days;
}

export function likesSeason(cropId, season) {
  return CROPS[cropId].likes.includes(season);
}

export function sellPriceToday(state, cropId) {
  const base = CROPS[cropId].sellPrice;
  return likesSeason(cropId, state.season) ? Math.round(base * 1.5) : base;
}

export function growthRate(state, cropId) {
  const crop = CROPS[cropId];
  if (likesSeason(cropId, state.season)) return 1.5;
  if (state.season === 3 && !crop.hardy) return 0.25;
  return 1;
}

export function basketTotal(state) {
  let total = 0;
  for (const id of CROP_IDS) total += state.basket[id];
  return total;
}

export function bedOf(index) {
  return Math.floor(index / PLOTS_PER_BED);
}

export function plotIsOpen(state, index) {
  return state.bedsOpen[bedOf(index)];
}

export function saveState(state) {
  try {
    const data = {
      season: state.season, day: state.day, year: state.year, hour: state.hour,
      weather: state.weather, coins: state.coins, seeds: state.seeds,
      basket: state.basket, plots: state.plots, bedsOpen: state.bedsOpen,
      tool: state.tool, selectedSeed: state.selectedSeed, orders: state.orders,
      tallies: state.tallies, muted: state.muted,
    };
    window.localStorage.setItem(SAVE_KEY, JSON.stringify(data));
  } catch {
    // Storage may be unavailable; the garden then lasts this visit only.
  }
}

export function loadState(state) {
  try {
    const raw = window.localStorage.getItem(SAVE_KEY);
    if (!raw) return false;
    const data = JSON.parse(raw);
    if (!Array.isArray(data.plots) || data.plots.length !== state.plots.length) return false;
    Object.assign(state, {
      season: data.season ?? 0, day: data.day ?? 1, year: data.year ?? 1,
      hour: data.hour ?? DAY_START_HOUR, weather: data.weather ?? 'sun',
      coins: data.coins ?? START_COINS, seeds: data.seeds, basket: data.basket,
      plots: data.plots, bedsOpen: data.bedsOpen, tool: data.tool ?? 'can',
      selectedSeed: data.selectedSeed ?? 'radish', orders: data.orders ?? [],
      tallies: data.tallies ?? state.tallies, muted: data.muted ?? false,
    });
    if (state.day < 1 || state.day > SEASON_DAYS) state.day = 1;
    return true;
  } catch {
    return false;
  }
}
