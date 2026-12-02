// The notice board: two neighbour orders at all times. An order asks for a few
// pieces of one crop — usually one the season favours — and pays above market,
// so it is the short-term reason to plant ahead.

import { CROP_IDS, CROPS, NEIGHBOURS, ORDER_PAY_MULTIPLIER } from './config.js';
import { likesSeason, sellPriceToday } from './state.js';

export function makeOrder(state) {
  const rng = state.rng;
  const favoured = CROP_IDS.filter((id) => likesSeason(id, state.season));
  const crop = rng.chance(0.7) && favoured.length > 0 ? rng.pick(favoured) : rng.pick(CROP_IDS);
  const count = rng.int(2, 4);
  const onBoard = new Set(state.orders.map((o) => o.name));
  const fresh = NEIGHBOURS.filter((n) => !onBoard.has(n.name));
  const neighbour = rng.pick(fresh.length > 0 ? fresh : NEIGHBOURS);
  const reward = Math.round(sellPriceToday(state, crop) * count * ORDER_PAY_MULTIPLIER);
  return { name: neighbour.name, pin: neighbour.pin, crop, count, reward };
}

export function refillOrders(state) {
  while (state.orders.length < 2) state.orders.push(makeOrder(state));
}

export function orderReady(state, order) {
  return state.basket[order.crop] >= order.count;
}

export function deliverOrder(state, index) {
  const order = state.orders[index];
  if (!order || !orderReady(state, order)) return null;
  state.basket[order.crop] -= order.count;
  state.coins += order.reward;
  state.tallies.earned += order.reward;
  state.tallies.ordersFilled += 1;
  state.orders[index] = makeOrder(state);
  return order;
}

export function orderLine(order) {
  return `${order.name} wants ${order.count} ${CROPS[order.crop].name}`;
}
