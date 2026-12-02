// The four staged screenshot scenes behind ?shot=garden|watering|harvest|autumn.
// Each builds one exact garden state — season, beds, growth stages, inventories,
// orders, gardener, frozen animation moment — so the same seed always paints
// the same frame, and the cover shows the whole game at a glance.

import { BED_H, CROPS, NEIGHBOURS, bedRect, plotRect } from './config.js';
import { SCREEN_PLAY } from './render.js';

function setPlot(state, index, crop, growth, moisture, weeds = false) {
  const plot = state.plots[index];
  plot.crop = crop;
  plot.growth = growth;
  plot.moisture = moisture;
  plot.weeds = weeds;
}

function placeGardener(state, plotIndex, swing = 0) {
  const rect = plotRect(plotIndex);
  const bed = bedRect(rect.bed);
  const g = state.gardener;
  g.x = rect.x + rect.w / 2 - 48;
  g.y = Math.min(bed.y + BED_H + 18, 642);
  g.tx = g.x;
  g.ty = g.y;
  g.facing = 1;
  g.swing = swing;
  g.moving = false;
}

function order(nameIdx, crop, count, reward) {
  const n = NEIGHBOURS[nameIdx];
  return { name: n.name, pin: n.pin, crop, count, reward };
}

function stageGarden(state) {
  state.season = 1;
  state.day = 9;
  state.year = 1;
  state.hour = 10.2;
  state.weather = 'sun';
  state.coins = 86;
  state.tool = 'can';
  state.selectedSeed = 'tomato';
  state.bedsOpen = [true, true, true, true];
  const rows = [
    ['tomato', 6, 2], ['tomato', 6.5, 2], ['strawberry', 5, 1], ['strawberry', 3.2, 2], ['carrot', 2.6, 1], ['radish', 0.6, 2],
    ['wheat', 3, 1], ['wheat', 1.9, 2], ['lettuce', 3, 2], ['carrot', 1.0, 1], ['radish', 0.1, 2], ['snowpea', 2.4, 1],
    ['pumpkin', 4.5, 2], ['tomato', 1.4, 1], ['strawberry', 0.1, 2], ['lettuce', 1.8, 2], ['wheat', 0.7, 1], ['carrot', 4, 2],
    ['snowpea', 4, 1], ['pumpkin', 1.8, 2], ['radish', 2, 2], ['tomato', 3.6, 1], ['lettuce', 0.8, 2], ['wheat', 3, 1],
  ];
  rows.forEach(([crop, growth, moisture], i) => setPlot(state, i, crop, growth, moisture));
  Object.assign(state.seeds, { radish: 4, lettuce: 2, wheat: 5, carrot: 3, snowpea: 2, strawberry: 1, tomato: 3, pumpkin: 2 });
  Object.assign(state.basket, { tomato: 3, strawberry: 2, carrot: 4 });
  state.orders = [order(0, 'tomato', 3, 187), order(2, 'carrot', 3, 67)];
  state.tallies = { harvested: 23, earned: 412, ordersFilled: 5 };
  state.toast = 'Summer is generous — tomatoes and strawberries love it.';
  state.animTime = 3.7;
  placeGardener(state, 8);
  return { screen: SCREEN_PLAY, tooltipIndex: -1, pouring: false, mouseIn: false, mouseX: 0, mouseY: 0 };
}

function stageWatering(state, particles) {
  state.season = 0;
  state.day = 4;
  state.year = 1;
  state.hour = 9.1;
  state.weather = 'cloud';
  state.coins = 47;
  state.tool = 'can';
  state.selectedSeed = 'carrot';
  state.bedsOpen = [true, true, false, false];
  setPlot(state, 0, 'carrot', 1.0, 1);
  setPlot(state, 1, 'radish', 1.3, 2);
  setPlot(state, 2, 'lettuce', 0.7, 1);
  setPlot(state, 3, 'wheat', 0.1, 2);
  setPlot(state, 4, null, 0, 0);
  setPlot(state, 5, 'carrot', 0.1, 1);
  setPlot(state, 6, 'radish', 2, 1);
  setPlot(state, 7, 'lettuce', 1.8, 2);
  setPlot(state, 8, null, 0, 1, true);
  setPlot(state, 9, 'wheat', 0.8, 1);
  setPlot(state, 10, null, 0, 0);
  setPlot(state, 11, 'snowpea', 0.1, 2);
  Object.assign(state.seeds, { radish: 2, lettuce: 3, wheat: 2, carrot: 1, snowpea: 0, strawberry: 0, tomato: 0, pumpkin: 0 });
  Object.assign(state.basket, { radish: 1 });
  state.orders = [order(3, 'lettuce', 3, 82), order(1, 'radish', 2, 38)];
  state.tallies = { harvested: 4, earned: 31, ordersFilled: 1 };
  state.toast = 'Watering the Carrot — the dry soil drinks it in.';
  state.animTime = 2.3;
  placeGardener(state, 0, 0.45);
  const rect = plotRect(0);
  const g = state.gardener;
  g.x -= 14;
  g.tx = g.x;
  particles.droplets(g.x + 30, g.y - 44, rect.x + rect.w / 2 - 8, rect.y + rect.h - 18, 30);
  state.hover = 0;
  return { screen: SCREEN_PLAY, tooltipIndex: 0, pouring: true, mouseIn: false, mouseX: 0, mouseY: 0 };
}

function stageHarvest(state, particles) {
  state.season = 1;
  state.day = 12;
  state.year = 1;
  state.hour = 15.4;
  state.weather = 'sun';
  state.coins = 132;
  state.tool = 'basket';
  state.selectedSeed = 'strawberry';
  state.bedsOpen = [true, true, true, true];
  const rows = [
    ['tomato', 6, 2], ['tomato', 6, 2], ['tomato', 6.4, 1], ['strawberry', 5, 2], ['strawberry', 5.2, 1], ['carrot', 4, 2],
    ['wheat', 3, 1], ['wheat', 3, 2], ['lettuce', 3, 2], ['tomato', 3.8, 1], ['radish', 2, 2], ['snowpea', 2.2, 1],
    ['pumpkin', 4.6, 2], ['carrot', 4, 1], ['carrot', 4.2, 2], ['strawberry', 2.9, 2], ['wheat', 0.8, 1], ['tomato', 1.5, 2],
    ['snowpea', 4, 2], ['lettuce', 1.9, 1], ['radish', 0.7, 2], ['pumpkin', 1.7, 1], ['wheat', 3, 2], ['carrot', 2.5, 1],
  ];
  rows.forEach(([crop, growth, moisture], i) => setPlot(state, i, crop, growth, moisture));
  Object.assign(state.seeds, { radish: 3, lettuce: 4, wheat: 2, carrot: 2, snowpea: 3, strawberry: 2, tomato: 4, pumpkin: 1 });
  Object.assign(state.basket, { tomato: 4, carrot: 2, wheat: 3 });
  state.orders = [order(4, 'tomato', 3, 187), order(5, 'strawberry', 2, 144)];
  state.tallies = { harvested: 41, earned: 768, ordersFilled: 9 };
  state.toast = 'Sold 1 Tomato for 39 coins. Theo\u2019s order is ready too.';
  state.animTime = 5.1;
  placeGardener(state, 1, 0.5);
  const rect = plotRect(1);
  particles.spawn('sparkle', rect.x + rect.w / 2, rect.y + 34, 14, 44);
  particles.floater('+39 coins', rect.x + rect.w / 2 + 10, rect.y + 16, '#b8860b');
  particles.floaters[0].life = 0.35;
  particles.floaters[0].y -= 9;
  return { screen: SCREEN_PLAY, tooltipIndex: -1, pouring: false, mouseIn: false, mouseX: 0, mouseY: 0 };
}

function stageAutumn(state) {
  state.season = 2;
  state.day = 6;
  state.year = 1;
  state.hour = 11.3;
  state.weather = 'cloud';
  state.coins = 74;
  state.tool = 'pouch';
  state.selectedSeed = 'snowpea';
  state.bedsOpen = [true, true, true, true];
  const rows = [
    ['pumpkin', 8, 2], ['pumpkin', 8.4, 1], ['carrot', 4, 2], ['snowpea', 2.4, 1], ['wheat', 3, 2], ['lettuce', 1.8, 1],
    ['carrot', 2.7, 2], ['pumpkin', 4.4, 2], ['radish', 2, 1], ['snowpea', 0.9, 2], ['wheat', 1.9, 1], ['tomato', 3.5, 2],
    ['snowpea', 4, 2], ['carrot', 1.1, 1], ['pumpkin', 0.1, 2], ['lettuce', 3, 2], ['wheat', 3, 1], ['radish', 1.2, 2],
    ['pumpkin', 8, 2], ['snowpea', 2.6, 1], ['carrot', 4, 2], [null, 0, 1], ['wheat', 0.7, 2], ['lettuce', 0.1, 1],
  ];
  rows.forEach(([crop, growth, moisture], i) => setPlot(state, i, crop, growth, moisture, i === 21));
  Object.assign(state.seeds, { radish: 2, lettuce: 1, wheat: 4, carrot: 3, snowpea: 5, strawberry: 0, tomato: 1, pumpkin: 2 });
  Object.assign(state.basket, { pumpkin: 1, carrot: 3 });
  state.orders = [order(1, 'pumpkin', 2, 218), order(0, 'carrot', 3, 101)];
  state.tallies = { harvested: 57, earned: 1104, ordersFilled: 13 };
  state.toast = 'Autumn gold — pumpkins are at their best. Snowpeas next.';
  state.animTime = 4.4;
  placeGardener(state, 15, 0.4);
  void CROPS;
  return { screen: SCREEN_PLAY, tooltipIndex: -1, pouring: false, mouseIn: false, mouseX: 0, mouseY: 0 };
}

export function stageShot(name, state, particles) {
  if (name === 'watering') return stageWatering(state, particles);
  if (name === 'harvest') return stageHarvest(state, particles);
  if (name === 'autumn') return stageAutumn(state);
  return stageGarden(state);
}
