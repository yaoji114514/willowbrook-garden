// The gardening rules: what each tool does to a plot, buying and selling, clearing
// a locked bed, and the night — growth, drying soil, weather, weeds and the calendar.
// Every action returns a result the caller turns into particles, sound and a toast.

import {
  BED_UNLOCK_PRICE, CROPS, DAY_END_HOUR, DAY_START_HOUR, SEASON_DAYS,
  WEATHER_WEIGHTS, WEED_CHANCE,
} from './config.js';
import { bedOf, cropStage, growthRate, isMature, plotIsOpen, sellPriceToday } from './state.js';
import { refillOrders } from './orders.js';

function refuse(reason) {
  return { ok: false, reason };
}

function done(kind, message, extra = {}) {
  return { ok: true, kind, message, ...extra };
}

export function applyTool(state, index) {
  if (!plotIsOpen(state, index)) return refuse('That bed is still overgrown. Clear it from its sign first.');
  const plot = state.plots[index];
  if (state.tool === 'can') return waterPlot(state, plot);
  if (state.tool === 'pouch') return plantSeed(state, plot);
  if (state.tool === 'basket') return harvestPlot(state, plot);
  return hoePlot(state, plot);
}

function waterPlot(state, plot) {
  if (plot.moisture >= 2) return refuse('That soil is already soaked.');
  plot.moisture = 2;
  const what = plot.crop ? CROPS[plot.crop].name : 'the soil';
  return done('water', `Watered ${what}. The soil is dark and wet.`);
}

function plantSeed(state, plot) {
  const cropId = state.selectedSeed;
  const crop = CROPS[cropId];
  if (plot.weeds) return refuse('Weeds are in the way. Hoe this plot first.');
  if (plot.crop) return refuse(`A ${CROPS[plot.crop].name} is already growing here.`);
  if (state.seeds[cropId] <= 0) return refuse(`No ${crop.name} seeds left. Buy some in the Seeds panel.`);
  state.seeds[cropId] -= 1;
  plot.crop = cropId;
  plot.growth = 0;
  return done('plant', `Planted ${crop.name}. Water it and it will sprout.`, { crop: cropId });
}

function harvestPlot(state, plot) {
  if (!plot.crop) return refuse('Nothing to harvest here yet.');
  const crop = CROPS[plot.crop];
  if (!isMature(plot)) {
    const left = Math.max(1, Math.ceil(crop.days - plot.growth));
    return refuse(`${crop.name} is not ripe yet — about ${left} more watered ${left === 1 ? 'day' : 'days'}.`);
  }
  const cropId = plot.crop;
  plot.crop = null;
  plot.growth = 0;
  state.basket[cropId] += 1;
  state.tallies.harvested += 1;
  return done('harvest', `Harvested 1 ${crop.name} into the basket.`, { crop: cropId });
}

function hoePlot(state, plot) {
  if (plot.weeds) {
    plot.weeds = false;
    return done('hoe', 'Hoed the weeds away. This plot is ready to plant.');
  }
  if (plot.crop) {
    const name = CROPS[plot.crop].name;
    plot.crop = null;
    plot.growth = 0;
    return done('hoe', `Dug up the ${name}. The plot is clear.`);
  }
  return refuse('The soil is already clean and ready.');
}

export function buySeed(state, cropId) {
  const crop = CROPS[cropId];
  if (state.coins < crop.seedPrice) return refuse(`A ${crop.name} seed costs ${crop.seedPrice} coins — not enough in the purse.`);
  state.coins -= crop.seedPrice;
  state.seeds[cropId] += 1;
  return done('buy', `Bought 1 ${crop.name} seed for ${crop.seedPrice} coins.`, { crop: cropId });
}

export function sellCrop(state, cropId) {
  if (state.basket[cropId] <= 0) return refuse(`No ${CROPS[cropId].name} in the basket to sell.`);
  const price = sellPriceToday(state, cropId);
  state.basket[cropId] -= 1;
  state.coins += price;
  state.tallies.earned += price;
  return done('sell', `Sold 1 ${CROPS[cropId].name} for ${price} coins.`, { crop: cropId, coins: price });
}

export function sellAll(state) {
  let coins = 0;
  let pieces = 0;
  for (const id of Object.keys(state.basket)) {
    if (state.basket[id] > 0) {
      coins += state.basket[id] * sellPriceToday(state, id);
      pieces += state.basket[id];
      state.basket[id] = 0;
    }
  }
  if (pieces === 0) return refuse('The basket is empty — nothing to sell.');
  state.coins += coins;
  state.tallies.earned += coins;
  return done('sell', `Sold ${pieces} pieces for ${coins} coins.`, { coins });
}

export function unlockBed(state, bed) {
  if (state.bedsOpen[bed]) return refuse('That bed is already cleared.');
  const price = BED_UNLOCK_PRICE[bed];
  if (state.coins < price) return refuse(`Clearing this bed costs ${price} coins — the purse holds ${state.coins}.`);
  state.coins -= price;
  state.bedsOpen[bed] = true;
  for (let slot = 0; slot < 6; slot += 1) {
    const plot = state.plots[bed * 6 + slot];
    plot.weeds = false;
    plot.crop = null;
    plot.growth = 0;
    plot.moisture = 1;
  }
  return done('unlock', `Cleared a new bed for ${price} coins. Six fresh plots!`, { bed });
}

export function rollWeather(state) {
  state.weather = state.rng.weighted(WEATHER_WEIGHTS[state.season]);
  return state.weather;
}

/** One night passes: rain soaks the soil, watered crops grow, soil dries a step,
 *  weeds creep in, the calendar turns and the notice board refills. */
export function endDay(state) {
  const rng = state.rng;
  let grew = 0;
  let becameRipe = 0;
  if (state.weather === 'rain') {
    for (const plot of state.plots) plot.moisture = 2;
  }
  for (let i = 0; i < state.plots.length; i += 1) {
    const plot = state.plots[i];
    if (!plotIsOpen(state, i)) continue;
    if (plot.crop && plot.moisture >= 1) {
      const wasRipe = isMature(plot);
      plot.growth += growthRate(state, plot.crop);
      grew += 1;
      if (!wasRipe && isMature(plot)) becameRipe += 1;
    }
    if (plot.moisture > 0) plot.moisture -= 1;
    if (!plot.crop && !plot.weeds && rng.chance(WEED_CHANCE)) plot.weeds = true;
  }
  state.day += 1;
  if (state.day > SEASON_DAYS) {
    state.day = 1;
    state.season += 1;
    if (state.season > 3) {
      state.season = 0;
      state.year += 1;
    }
  }
  state.hour = DAY_START_HOUR;
  rollWeather(state);
  refillOrders(state);
  const ripeNow = state.plots.filter((p) => isMature(p)).length;
  return { grew, becameRipe, ripeNow };
}

export function dayIsOver(state) {
  return state.hour >= DAY_END_HOUR;
}

export function plotTooltip(state, index) {
  if (!plotIsOpen(state, index)) {
    const bed = bedOf(index);
    return { title: 'Overgrown bed', lines: [`Clear it for ${BED_UNLOCK_PRICE[bed]} coins`, 'Click the wooden sign'] };
  }
  const plot = state.plots[index];
  const moisture = ['dry', 'damp', 'wet'][plot.moisture];
  if (plot.weeds) return { title: 'Weeds', lines: [`Soil: ${moisture}`, 'Click with the Hoe to clear'] };
  if (!plot.crop) {
    const action = state.tool === 'pouch'
      ? `Click to plant ${CROPS[state.selectedSeed].name}`
      : state.tool === 'can'
        ? (plot.moisture >= 2 ? 'Soil is soaked and ready' : 'Click to water the soil')
        : 'Select the Seed Pouch to plant';
    return { title: 'Empty plot', lines: [`Soil: ${moisture}`, action] };
  }
  const crop = CROPS[plot.crop];
  const stage = ['Seed', 'Sprout', 'Young', 'Mature'][cropStage(plot)];
  const dayCount = Math.min(crop.days, Math.floor(plot.growth) + 1);
  let action;
  if (state.tool === 'can') action = plot.moisture >= 2 ? 'Soil is soaked — growing tonight' : 'Click to water';
  else if (state.tool === 'basket') action = isMature(plot) ? 'Click to harvest' : 'Not ripe yet';
  else if (state.tool === 'hoe') action = 'Click to dig up this crop';
  else action = isMature(plot) ? 'Ripe — harvest with the Basket' : 'Already growing here';
  return { title: `${crop.name} — ${stage}`, lines: [`Day ${dayCount} of ${crop.days} · Soil: ${moisture}`, action] };
}
