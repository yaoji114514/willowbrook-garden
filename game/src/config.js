// Willowbrook Garden tuning: every number the game runs on lives here as data —
// the stage layout, the eight crops, the four seasons, tools, neighbours and palette.
// No logic in this file; state.js and garden.js read these tables.

export const STAGE_W = 1280;
export const STAGE_H = 720;

export const TOP_H = 68;
export const BOTTOM_Y = 646;
export const GARDEN = { x: 16, y: 78, w: 842, h: 560 };
export const PANEL = { x: 868, y: 78, w: 396, h: 560 };

export const BED_COUNT = 4;
export const PLOTS_PER_BED = 6;
export const BED_X = 44;
export const BED_W = 788;
export const BED_H = 98;
export const BED_Y0 = 146;
export const BED_GAP = 30;
export const BED_UNLOCK_PRICE = [0, 0, 60, 120];

export function bedRect(bed) {
  return { x: BED_X, y: BED_Y0 + bed * (BED_H + BED_GAP), w: BED_W, h: BED_H };
}

export function plotRect(index) {
  const bed = Math.floor(index / PLOTS_PER_BED);
  const slot = index % PLOTS_PER_BED;
  const b = bedRect(bed);
  const innerW = BED_W - 20;
  const step = innerW / PLOTS_PER_BED;
  return { x: b.x + 10 + slot * step + 4, y: b.y + 9, w: step - 8, h: BED_H - 18, bed, slot };
}

export const SEASON_DAYS = 14;
export const DAY_START_HOUR = 6;
export const DAY_END_HOUR = 20;
export const SECONDS_PER_HOUR = 9;

export const SEASONS = [
  { id: 'spring', name: 'Spring', sky: '#bfe3f2', skyLow: '#e8f6e9', grass: '#7fb069', grassDark: '#6a9a57', accent: '#e78fb3' },
  { id: 'summer', name: 'Summer', sky: '#8ecdf0', skyLow: '#d8f3dc', grass: '#5da85c', grassDark: '#4c9150', accent: '#f4d35e' },
  { id: 'autumn', name: 'Autumn', sky: '#f2c99a', skyLow: '#f7e3b8', grass: '#a9a04e', grassDark: '#8f8842', accent: '#e07a3f' },
  { id: 'winter', name: 'Winter', sky: '#cfdbe8', skyLow: '#eef3f7', grass: '#b9c6bb', grassDark: '#a3b3a6', accent: '#7fa8c9' },
];

export const WEATHERS = {
  sun: { name: 'Sunny' },
  cloud: { name: 'Cloudy' },
  rain: { name: 'Rain' },
  snow: { name: 'Snow' },
};

export const WEATHER_WEIGHTS = [
  { sun: 45, cloud: 30, rain: 25, snow: 0 },
  { sun: 60, cloud: 25, rain: 15, snow: 0 },
  { sun: 35, cloud: 35, rain: 30, snow: 0 },
  { sun: 30, cloud: 35, rain: 5, snow: 30 },
];

export const CROPS = {
  radish: { name: 'Radish', seedPrice: 3, sellPrice: 8, days: 2, likes: [0], hardy: false, color: '#d64550', leaf: '#4e9a51' },
  lettuce: { name: 'Lettuce', seedPrice: 4, sellPrice: 11, days: 3, likes: [0, 1], hardy: false, color: '#a7d46f', leaf: '#7cb85c' },
  wheat: { name: 'Wheat', seedPrice: 4, sellPrice: 12, days: 3, likes: [0, 1, 2, 3], hardy: true, color: '#e8c34a', leaf: '#c9a83c' },
  carrot: { name: 'Carrot', seedPrice: 5, sellPrice: 14, days: 4, likes: [0, 2], hardy: false, color: '#ef7d1a', leaf: '#57a75a' },
  snowpea: { name: 'Snowpea', seedPrice: 6, sellPrice: 18, days: 4, likes: [3, 0], hardy: true, color: '#8fd07a', leaf: '#5da85c' },
  strawberry: { name: 'Strawberry', seedPrice: 10, sellPrice: 30, days: 5, likes: [1], hardy: false, color: '#e23e57', leaf: '#4e9a51' },
  tomato: { name: 'Tomato', seedPrice: 8, sellPrice: 26, days: 6, likes: [1], hardy: false, color: '#d93636', leaf: '#4e9a51' },
  pumpkin: { name: 'Pumpkin', seedPrice: 12, sellPrice: 45, days: 8, likes: [2], hardy: false, color: '#ef8f1d', leaf: '#5da85c' },
};
export const CROP_IDS = ['radish', 'lettuce', 'wheat', 'carrot', 'snowpea', 'strawberry', 'tomato', 'pumpkin'];

export const TOOLS = [
  { id: 'can', name: 'Watering Can', key: '1' },
  { id: 'pouch', name: 'Seed Pouch', key: '2' },
  { id: 'basket', name: 'Basket', key: '3' },
  { id: 'hoe', name: 'Hoe', key: '4' },
];

export const NEIGHBOURS = [
  { name: 'Mrs. Maple', pin: '#d64550' },
  { name: 'Old Bram', pin: '#3f7fbf' },
  { name: 'Pip', pin: '#e8a13c' },
  { name: 'Aunt Rosa', pin: '#9b5de5' },
  { name: 'Theo', pin: '#2a9d8f' },
  { name: 'Nana June', pin: '#e78fb3' },
];

export const START_COINS = 40;
export const START_SEEDS = { radish: 3, carrot: 2, wheat: 2 };
export const WEED_CHANCE = 1 / 16;
export const ORDER_PAY_MULTIPLIER = 1.6;
export const SAVE_KEY = 'willowbrook-garden-save-v1';

export const PALETTE = {
  ink: '#2e2a23',
  inkSoft: '#5c5546',
  cream: '#fdf6e3',
  creamEdge: '#e8dcc0',
  panelShadow: 'rgba(46,42,35,0.18)',
  wood: '#9a6b45',
  woodDark: '#7c5334',
  soilDry: '#b08954',
  soilDamp: '#8a6544',
  soilWet: '#5f4128',
  soilLine: 'rgba(46,32,18,0.25)',
  gold: '#f2c14e',
  goldEdge: '#c99327',
  teal: '#2a9d8f',
  tealDark: '#1f7a6e',
  green: '#57a75a',
  greenDark: '#3f7d43',
  red: '#d64550',
  white: '#ffffff',
};

export const FONT = '"Segoe UI", "Trebuchet MS", Verdana, system-ui, sans-serif';
export const STAGE_NAMES = ['Seed', 'Sprout', 'Young', 'Mature'];
export const MOISTURE_NAMES = ['dry', 'damp', 'wet'];
