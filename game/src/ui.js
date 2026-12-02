// Panels and widgets: the top bar with its season calendar, the seed grid, the
// harvest rows, the notice board, the tool hotbar, tooltips and overlay cards.
// Drawing a widget also records its click region, so input.js only hit-tests.

import {
  CROPS, CROP_IDS, DAY_END_HOUR, DAY_START_HOUR, FONT, PALETTE, PANEL,
  SEASON_DAYS, SEASONS, TOOLS, WEATHERS,
} from './config.js';
import { likesSeason, sellPriceToday } from './state.js';
import { orderReady } from './orders.js';
import { drawCoin, drawCropPortrait, drawSeasonIcon, drawTool, drawWeatherIcon } from './art.js';

export function createUI() {
  const regions = [];

  function beginFrame() {
    regions.length = 0;
  }

  function region(x, y, w, h, action, data = null) {
    regions.push({ x, y, w, h, action, data });
  }

  function hit(x, y) {
    for (let i = regions.length - 1; i >= 0; i -= 1) {
      const r = regions[i];
      if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return r;
    }
    return null;
  }

  function text(ctx, str, x, y, size, color = PALETTE.ink, align = 'left', bold = false) {
    ctx.fillStyle = color;
    ctx.font = `${bold ? 'bold ' : ''}${size}px ${FONT}`;
    ctx.textAlign = align;
    ctx.textBaseline = 'middle';
    ctx.fillText(str, x, y);
  }

  function card(ctx, x, y, w, h, fill = PALETTE.cream, radius = 10) {
    ctx.fillStyle = PALETTE.panelShadow;
    ctx.beginPath();
    ctx.roundRect(x + 2, y + 3, w, h, radius);
    ctx.fill();
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, radius);
    ctx.fill();
    ctx.strokeStyle = PALETTE.creamEdge;
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }

  function button(ctx, x, y, w, h, label, action, data, opts = {}) {
    const enabled = opts.enabled !== false;
    ctx.fillStyle = enabled ? (opts.fill ?? '#57a75a') : '#c9c2ae';
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 7);
    ctx.fill();
    ctx.strokeStyle = enabled ? '#3f7d43' : '#a89f83';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    text(ctx, label, x + w / 2, y + h / 2 + 1, opts.size ?? 14, enabled ? '#ffffff' : '#7a7260', 'center', true);
    if (enabled) region(x, y, w, h, action, data);
  }

  function drawTopBar(ctx, state) {
    ctx.fillStyle = '#3f5a3a';
    ctx.fillRect(0, 0, 1280, 68);
    ctx.fillStyle = '#35502f';
    ctx.fillRect(0, 64, 1280, 4);
    // Title
    ctx.save();
    ctx.translate(30, 34);
    ctx.fillStyle = '#7fb069';
    ctx.beginPath();
    ctx.moveTo(0, 8);
    ctx.quadraticCurveTo(2, -8, 14, -12);
    ctx.quadraticCurveTo(13, 2, 0, 8);
    ctx.fill();
    ctx.strokeStyle = '#4c9150';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(0, 8);
    ctx.quadraticCurveTo(6, -2, 13, -11);
    ctx.stroke();
    ctx.restore();
    text(ctx, 'Willowbrook Garden', 54, 35, 24, '#fdf6e3', 'left', true);

    // Calendar card
    const cx = 412;
    const cw = 456;
    card(ctx, cx, 7, cw, 54, '#fdf6e3', 9);
    const season = SEASONS[state.season];
    drawSeasonIcon(ctx, state.season, cx + 30, 34, 34);
    text(ctx, season.name, cx + 54, 25, 23, PALETTE.ink, 'left', true);
    text(ctx, `Day ${state.day} of ${SEASON_DAYS} · Year ${state.year}`, cx + 54, 47, 14, PALETTE.inkSoft);
    // Progress dots
    for (let i = 0; i < SEASON_DAYS; i += 1) {
      ctx.fillStyle = i < state.day - 1 ? '#57a75a' : i === state.day - 1 ? '#e8a13c' : '#ddd2b8';
      ctx.beginPath();
      ctx.arc(cx + 188 + i * 10, 47, 3.4, 0, Math.PI * 2);
      ctx.fill();
    }
    // Weather
    drawWeatherIcon(ctx, state.weather, cx + 340, 27, 26);
    text(ctx, WEATHERS[state.weather].name, cx + 340, 50, 12.5, PALETTE.inkSoft, 'center');
    // Sun arc clock
    const frac = (state.hour - DAY_START_HOUR) / (DAY_END_HOUR - DAY_START_HOUR);
    ctx.strokeStyle = '#d9cbae';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx + 404, 44, 26, Math.PI, 0);
    ctx.stroke();
    const ang = Math.PI - frac * Math.PI;
    const sx = cx + 404 + Math.cos(ang) * 26;
    const sy = 44 - Math.sin(ang) * 26;
    ctx.fillStyle = '#f2c14e';
    ctx.beginPath();
    ctx.arc(sx, sy, 5, 0, Math.PI * 2);
    ctx.fill();
    const hh = Math.floor(state.hour);
    const mm = Math.floor((state.hour - hh) * 60);
    text(ctx, `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`, cx + 404, 52, 13, PALETTE.ink, 'center', true);

    // Coins + buttons
    drawCoin(ctx, 902, 34, 13);
    text(ctx, `${state.coins}`, 922, 35, 22, '#fdf6e3', 'left', true);
    button(ctx, 990, 16, 96, 36, 'Sleep  N', 'sleep', null, { fill: '#5b7fa6' });
    button(ctx, 1096, 16, 76, 36, state.muted ? 'Muted' : 'Sound', 'mute', null, { fill: '#7a6a4f', size: 13 });
    button(ctx, 1182, 16, 76, 36, 'Help  H', 'help', null, { fill: '#7a6a4f', size: 13 });
  }

  function drawSeedCard(ctx, state, cropId, x, y, w, h) {
    const crop = CROPS[cropId];
    const selected = state.selectedSeed === cropId;
    const count = state.seeds[cropId];
    ctx.fillStyle = selected ? '#e6f2d8' : '#fffdf4';
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 8);
    ctx.fill();
    ctx.strokeStyle = selected ? '#57a75a' : '#e0d4b4';
    ctx.lineWidth = selected ? 3 : 1.5;
    ctx.stroke();
    drawCropPortrait(ctx, cropId, x + 24, y + h / 2, 38);
    ctx.font = `bold 15.5px ${FONT}`;
    const nameSize = ctx.measureText(crop.name).width > 64 ? 12.5 : 15.5;
    text(ctx, crop.name, x + 48, y + 15, nameSize, PALETTE.ink, 'left', true);
    ctx.fillStyle = likesSeason(cropId, state.season) ? '#57a75a' : '#c9c2ae';
    ctx.beginPath();
    ctx.arc(x + 52, y + 34, 4.5, 0, Math.PI * 2);
    ctx.fill();
    text(ctx, `×${count} · ${crop.days}d`, x + 62, y + 35, 13, count > 0 ? PALETTE.inkSoft : '#b05548', 'left', count > 0);
    const bw = 50;
    button(ctx, x + w - bw - 6, y + h / 2 - 12, bw, 24, `Buy ${crop.seedPrice}`, 'buy', cropId, { size: 12.5, enabled: state.coins >= crop.seedPrice });
    region(x, y, w - bw - 10, h, 'selectSeed', cropId);
  }

  function drawPanel(ctx, state) {
    card(ctx, PANEL.x, PANEL.y, PANEL.w, PANEL.h, PALETTE.cream, 12);
    const x = PANEL.x + 12;
    const w = PANEL.w - 24;

    text(ctx, 'Seeds', x, 96, 19, PALETTE.ink, 'left', true);
    text(ctx, 'green dot = loves this season', x + w, 97, 11.5, PALETTE.inkSoft, 'right');
    const cardW = (w - 8) / 2;
    CROP_IDS.forEach((cropId, i) => {
      const cxp = x + (i % 2) * (cardW + 8);
      const cyp = 110 + Math.floor(i / 2) * 55;
      drawSeedCard(ctx, state, cropId, cxp, cyp, cardW, 50);
    });

    text(ctx, 'Harvest Basket', x, 342, 19, PALETTE.ink, 'left', true);
    text(ctx, `Picked ${state.tallies.harvested} · Earned ${state.tallies.earned}c`, x + w, 343, 11.5, PALETTE.inkSoft, 'right');
    const held = CROP_IDS.filter((id) => state.basket[id] > 0);
    if (held.length === 0) {
      text(ctx, 'Empty for now — ripe crops sparkle. Pick them with the Basket.', x + 4, 372, 13, PALETTE.inkSoft);
    }
    held.slice(0, 4).forEach((cropId, i) => {
      const ry = 356 + i * 30;
      ctx.fillStyle = '#fffdf4';
      ctx.beginPath();
      ctx.roundRect(x, ry, w, 27, 6);
      ctx.fill();
      ctx.strokeStyle = '#e0d4b4';
      ctx.lineWidth = 1.2;
      ctx.stroke();
      drawCropPortrait(ctx, cropId, x + 16, ry + 13.5, 24);
      text(ctx, CROPS[cropId].name, x + 34, ry + 14, 14, PALETTE.ink, 'left', true);
      text(ctx, `×${state.basket[cropId]}`, x + 150, ry + 14, 14, PALETTE.inkSoft);
      drawCoin(ctx, x + 196, ry + 13.5, 7.5);
      text(ctx, `${sellPriceToday(state, cropId)} each`, x + 208, ry + 14, 13, PALETTE.inkSoft);
      button(ctx, x + w - 62, ry + 2.5, 58, 22, 'Sell', 'sell', cropId, { size: 12.5 });
    });
    const sellAllY = held.length === 0 ? 392 : 362 + Math.min(held.length, 4) * 30;
    button(ctx, x + w - 110, sellAllY, 110, 27, 'Sell All', 'sellAll', null, { size: 13.5, enabled: held.length > 0 });

    text(ctx, 'Notice Board', x, 530, 19, PALETTE.ink, 'left', true);
    text(ctx, `Orders filled: ${state.tallies.ordersFilled}`, x + w, 531, 11.5, PALETTE.inkSoft, 'right');
    state.orders.forEach((order, i) => {
      const oy = 544 + i * 48;
      const ready = orderReady(state, order);
      ctx.fillStyle = ready ? '#eef7e2' : '#fffdf4';
      ctx.beginPath();
      ctx.roundRect(x, oy, w, 43, 7);
      ctx.fill();
      ctx.strokeStyle = ready ? '#57a75a' : '#e0d4b4';
      ctx.lineWidth = ready ? 2.2 : 1.2;
      ctx.stroke();
      ctx.fillStyle = order.pin;
      ctx.beginPath();
      ctx.arc(x + 14, oy + 13, 5.5, 0, Math.PI * 2);
      ctx.fill();
      text(ctx, order.name, x + 26, oy + 13, 14, PALETTE.ink, 'left', true);
      drawCropPortrait(ctx, order.crop, x + 34, oy + 31, 20);
      text(ctx, `${CROPS[order.crop].name} ×${order.count}`, x + 48, oy + 31, 13, PALETTE.inkSoft);
      text(ctx, `have ${Math.min(state.basket[order.crop], order.count)}/${order.count}`, x + 168, oy + 13, 12, ready ? '#3f7d43' : PALETTE.inkSoft, 'left', ready);
      drawCoin(ctx, x + 196, oy + 31, 7.5);
      text(ctx, `${order.reward}`, x + 208, oy + 31, 14, PALETTE.ink, 'left', true);
      button(ctx, x + w - 82, oy + 9, 76, 26, 'Deliver', 'deliver', i, { size: 13, enabled: ready });
    });
  }

  function drawBottomBar(ctx, state) {
    ctx.fillStyle = '#3f5a3a';
    ctx.fillRect(0, 646, 1280, 74);
    ctx.fillStyle = '#35502f';
    ctx.fillRect(0, 646, 1280, 4);
    // Toast
    ctx.font = `15.5px ${FONT}`;
    ctx.fillStyle = '#fdf6e3';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    const words = state.toast.split(' ');
    let line = '';
    let ly = 672;
    for (const word of words) {
      if (ctx.measureText(`${line} ${word}`).width > 390 && line) {
        ctx.fillText(line, 20, ly);
        ly += 19;
        line = word;
      } else {
        line = line ? `${line} ${word}` : word;
      }
    }
    if (line) ctx.fillText(line, 20, ly);
    // Hotbar
    const slotW = 96;
    const gap = 8;
    const totalW = slotW * 4 + gap * 3;
    const startX = (1280 - totalW) / 2;
    TOOLS.forEach((tool, i) => {
      const sx = startX + i * (slotW + gap);
      const selected = state.tool === tool.id;
      const sy = selected ? 650 : 656;
      ctx.fillStyle = selected ? '#fdf6e3' : '#4a6b45';
      ctx.beginPath();
      ctx.roundRect(sx, sy, slotW, 58, 9);
      ctx.fill();
      ctx.strokeStyle = selected ? '#f2c14e' : '#35502f';
      ctx.lineWidth = selected ? 3.5 : 1.5;
      ctx.stroke();
      drawTool(ctx, tool.id, sx + slotW / 2, sy + 24, 36, false);
      text(ctx, tool.name, sx + slotW / 2, sy + 47, 11.5, selected ? PALETTE.ink : '#e8ddc8', 'center', selected);
      text(ctx, tool.key, sx + 10, sy + 11, 11, selected ? '#b05548' : '#cfe0c8', 'center', true);
      region(sx, sy, slotW, 58, 'tool', tool.id);
    });
    text(ctx, 'Click a plot · Arrows + Enter · Q/E seed', 1260, 672, 12.5, '#cfe0c8', 'right');
    text(ctx, 'N sleep · M sound · H help · P pause', 1260, 692, 12.5, '#cfe0c8', 'right');
  }

  function drawTooltip(ctx, tip, px, py) {
    const w = 238;
    const h = 30 + tip.lines.length * 18;
    const x = Math.min(1264 - w, Math.max(16, px - w / 2));
    const y = Math.max(76, py - h - 14);
    card(ctx, x, y, w, h, 'rgba(253,246,227,0.97)', 8);
    text(ctx, tip.title, x + 12, y + 16, 15.5, PALETTE.ink, 'left', true);
    tip.lines.forEach((line, i) => text(ctx, line, x + 12, y + 36 + i * 18, 13, PALETTE.inkSoft));
  }

  function dim(ctx) {
    ctx.fillStyle = 'rgba(30,36,26,0.55)';
    ctx.fillRect(0, 0, 1280, 720);
  }

  function drawTitle(ctx) {
    dim(ctx);
    const x = 340;
    const y = 150;
    const w = 600;
    const h = 400;
    card(ctx, x, y, w, h, '#fdf6e3', 16);
    drawSeasonIcon(ctx, 0, x + w / 2, y + 58, 46);
    text(ctx, 'Willowbrook Garden', x + w / 2, y + 108, 38, PALETTE.ink, 'center', true);
    text(ctx, 'Plant, water, harvest — and mind the seasons.', x + w / 2, y + 140, 17, PALETTE.inkSoft, 'center');
    const lines = [
      'Four beds, eight crops, four seasons of fourteen days.',
      'Watered soil grows crops overnight; rain soaks every bed.',
      'Sell your harvest, fill neighbours\u2019 orders, clear new beds.',
      'Crops that love the season grow faster and sell for more.',
    ];
    lines.forEach((line, i) => text(ctx, line, x + w / 2, y + 182 + i * 26, 15.5, PALETTE.ink, 'center'));
    button(ctx, x + w / 2 - 95, y + 302, 190, 48, 'Start Gardening', 'start', null, { size: 18 });
    text(ctx, 'Mouse or keyboard · Sound on first click', x + w / 2, y + 372, 13, PALETTE.inkSoft, 'center');
  }

  function drawHelp(ctx) {
    dim(ctx);
    const x = 300;
    const y = 110;
    const w = 680;
    const h = 500;
    card(ctx, x, y, w, h, '#fdf6e3', 16);
    text(ctx, 'How to garden', x + w / 2, y + 40, 30, PALETTE.ink, 'center', true);
    const rows = [
      ['1 · Watering Can', 'Click a plot to soak its soil. Wet soil grows crops overnight.'],
      ['2 · Seed Pouch', 'Plants the selected seed. Click a seed card to choose, Buy to restock.'],
      ['3 · Basket', 'Harvests a ripe, sparkling crop into your basket.'],
      ['4 · Hoe', 'Clears weeds, or digs up a crop you no longer want.'],
      ['Seasons', 'Each season lasts 14 days. A green dot marks crops that love it:'],
      ['', 'they grow half again as fast and sell for half again as much.'],
      ['Soil & weather', 'Soil dries one step a night; rain wets every plot. Only damp or'],
      ['', 'wet soil grows. Nothing ever dies — dry crops simply wait.'],
      ['Coins & orders', 'Sell from the basket, or Deliver to neighbours for bonus coins.'],
      ['', 'Clear the overgrown beds from their signs as the purse grows.'],
      ['Keys', 'Arrows/WASD move · Enter applies tool · Q/E seed · N sleep ·'],
      ['', 'M sound · H help · P pause. The day ends at 20:00.'],
    ];
    rows.forEach(([head, body], i) => {
      const ry = y + 86 + i * 30;
      if (head) text(ctx, head, x + 36, ry, 15, '#3f7d43', 'left', true);
      text(ctx, body, x + 196, ry, 14.5, PALETTE.ink);
    });
    button(ctx, x + w / 2 - 70, y + h - 56, 140, 40, 'Back', 'closeOverlay', null, { size: 16 });
  }

  function drawPause(ctx) {
    dim(ctx);
    card(ctx, 440, 250, 400, 220, '#fdf6e3', 16);
    text(ctx, 'Paused', 640, 300, 32, PALETTE.ink, 'center', true);
    text(ctx, 'The garden waits for you.', 640, 336, 15, PALETTE.inkSoft, 'center');
    button(ctx, 545, 366, 190, 44, 'Keep Gardening', 'closeOverlay', null, { size: 16 });
  }

  function drawSleep(ctx, state) {
    dim(ctx);
    const s = state.sleepSummary;
    card(ctx, 390, 230, 500, 260, '#fdf6e3', 16);
    text(ctx, 'Night falls…', 640, 278, 28, PALETTE.ink, 'center', true);
    if (s) {
      text(ctx, s.grew === 1 ? '1 crop grew in the night' : `${s.grew} crops grew in the night`, 640, 322, 17, PALETTE.ink, 'center');
      text(ctx, s.ripeNow > 0 ? `${s.ripeNow} ready to harvest` : 'Nothing ripe yet — keep watering', 640, 350, 17, PALETTE.ink, 'center');
      text(ctx, `${SEASONS[state.season].name} · Day ${state.day} · ${WEATHERS[state.weather].name}`, 640, 386, 16, PALETTE.inkSoft, 'center');
    }
    button(ctx, 545, 420, 190, 44, 'Good Morning', 'closeOverlay', null, { size: 16 });
  }

  return { beginFrame, hit, drawTopBar, drawPanel, drawBottomBar, drawTooltip, drawTitle, drawHelp, drawPause, drawSleep, region };
}
