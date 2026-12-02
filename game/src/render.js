// Scene composition: sky, grass, fence and tree, the four beds with their plots
// and crops, the gardener with the tool in hand, particles, then the panels and
// overlays — painted in that order every frame from the state it is handed.

import {
  BED_COUNT, BED_UNLOCK_PRICE, GARDEN, PALETTE, PLOTS_PER_BED, SEASONS,
  bedRect, plotRect,
} from './config.js';
import { cropStage, isMature, plotIsOpen } from './state.js';
import { plotTooltip } from './garden.js';
import {
  drawBarrel, drawBedFrame, drawCrop, drawFence, drawGardener, drawLockedSign,
  drawScarecrow, drawTool, drawTree, drawWeeds,
} from './art.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_HELP = 'help';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_SLEEP = 'sleep';

const SOIL = [PALETTE.soilDry, PALETTE.soilDamp, PALETTE.soilWet];

export function createRenderer(canvas, ui, particles) {
  const ctx = canvas.getContext('2d');

  function drawSkyAndGrass(state) {
    const season = SEASONS[state.season];
    const grad = ctx.createLinearGradient(0, 68, 0, 200);
    grad.addColorStop(0, season.sky);
    grad.addColorStop(1, season.skyLow);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 68, 1280, 130);
    ctx.fillStyle = season.grass;
    ctx.fillRect(0, 168, 1280, 552);
    ctx.fillStyle = season.grassDark;
    for (let i = 0; i < 9; i += 1) {
      if (i % 2 === 0) ctx.fillRect(0, 168 + i * 62, 1280, 62);
    }
    ctx.globalAlpha = 0.16;
    ctx.fillStyle = '#ffffff';
    for (let i = 0; i < 26; i += 1) {
      const gx = (i * 173) % 850 + 12;
      const gy = 180 + ((i * 97) % 440);
      ctx.fillRect(gx, gy, 7, 2);
    }
    ctx.globalAlpha = 1;
    particles.drawClouds(ctx, state.weather, state.animTime, { x: 0, y: 70, w: 1280, h: 120 });
    drawFence(ctx, 18, 104, 826);
    drawTree(ctx, 84, 156, state.season, state.animTime);
    drawBarrel(ctx, 846, 140);
    drawScarecrow(ctx, 846, 258, state.animTime);
    // Flower patches by the fence
    const petals = ['#e78fb3', '#f2c14e', '#ffffff', '#d64550'];
    for (let i = 0; i < 12; i += 1) {
      const fx = 150 + i * 52 + ((i * 37) % 13);
      const fy = 138 + ((i * 23) % 8);
      ctx.fillStyle = petals[i % petals.length];
      ctx.beginPath();
      ctx.arc(fx, fy, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f2c14e';
      ctx.beginPath();
      ctx.arc(fx, fy, 1.2, 0, Math.PI * 2);
      ctx.fill();
    }
    // Dirt paths between beds
    ctx.fillStyle = 'rgba(160,120,80,0.5)';
    for (let b = 0; b < BED_COUNT; b += 1) {
      const r = bedRect(b);
      ctx.fillRect(30, r.y + r.h + 4, 800, 20);
    }
  }

  function drawPlot(state, index) {
    const rect = plotRect(index);
    const plot = state.plots[index];
    ctx.fillStyle = SOIL[plot.moisture];
    ctx.beginPath();
    ctx.roundRect(rect.x, rect.y, rect.w, rect.h, 5);
    ctx.fill();
    ctx.strokeStyle = PALETTE.soilLine;
    ctx.lineWidth = 2;
    for (let f = 1; f <= 3; f += 1) {
      ctx.beginPath();
      ctx.moveTo(rect.x + 6, rect.y + (rect.h / 4) * f);
      ctx.lineTo(rect.x + rect.w - 6, rect.y + (rect.h / 4) * f);
      ctx.stroke();
    }
    const cx = rect.x + rect.w / 2;
    const yBase = rect.y + rect.h - 10;
    if (plot.weeds) drawWeeds(ctx, cx, yBase, state.animTime);
    if (plot.crop) {
      drawCrop(ctx, plot.crop, cropStage(plot), cx, yBase, state.animTime, 1.3);
      if (isMature(plot) && Math.sin(state.animTime * 2.2 + index * 1.7) > 0.45) {
        ctx.fillStyle = 'rgba(242,193,78,0.95)';
        const sx = cx + 20;
        const sy = rect.y + 16;
        ctx.save();
        ctx.translate(sx, sy);
        ctx.rotate(state.animTime * 2);
        ctx.fillRect(-6, -1.2, 12, 2.4);
        ctx.fillRect(-1.2, -6, 2.4, 12);
        ctx.restore();
      }
    }
    if (plot.moisture > 0) {
      ctx.fillStyle = plot.moisture === 2 ? '#3f9fd8' : 'rgba(93,185,232,0.75)';
      ctx.beginPath();
      ctx.ellipse(rect.x + rect.w - 9, rect.y + 9, 3.2, 4.6, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    if (index === state.hover || (state.cursorVisible && index === state.cursor)) {
      ctx.strokeStyle = index === state.cursor && state.cursorVisible ? '#f2c14e' : 'rgba(255,255,255,0.9)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(rect.x - 2, rect.y - 2, rect.w + 4, rect.h + 4, 6);
      ctx.stroke();
    }
  }

  function drawBeds(state) {
    for (let bed = 0; bed < BED_COUNT; bed += 1) {
      const rect = bedRect(bed);
      drawBedFrame(ctx, rect, state.season);
      if (!state.bedsOpen[bed]) {
        ctx.fillStyle = '#6e5638';
        ctx.beginPath();
        ctx.roundRect(rect.x + 10, rect.y + 10, rect.w - 20, rect.h - 20, 5);
        ctx.fill();
        for (let slot = 0; slot < PLOTS_PER_BED; slot += 1) {
          const pr = plotRect(bed * PLOTS_PER_BED + slot);
          drawWeeds(ctx, pr.x + pr.w / 2, pr.y + pr.h - 8, state.animTime);
          drawWeeds(ctx, pr.x + pr.w / 3, pr.y + pr.h - 20, state.animTime);
        }
        drawLockedSign(ctx, rect.x + rect.w / 2, rect.y + 44, BED_UNLOCK_PRICE[bed], state.coins >= BED_UNLOCK_PRICE[bed]);
        ui.region(rect.x + rect.w / 2 - 56, rect.y + 8, 112, 40, 'unlock', bed);
        continue;
      }
      for (let slot = 0; slot < PLOTS_PER_BED; slot += 1) drawPlot(state, bed * PLOTS_PER_BED + slot);
    }
  }

  function draw(state, view) {
    ui.beginFrame();
    ctx.clearRect(0, 0, 1280, 720);
    drawSkyAndGrass(state);
    drawBeds(state);
    particles.drawAmbient(ctx, state.season, state.weather, state.animTime, { x: GARDEN.x, y: GARDEN.y, w: GARDEN.w, h: GARDEN.h });
    const g = state.gardener;
    drawGardener(ctx, g.x, g.y, state.tool, g.facing, g.swing, state.animTime, view.pouring);
    particles.drawBursts(ctx);
    particles.drawFloaters(ctx);
    ui.drawTopBar(ctx, state);
    ui.drawPanel(ctx, state);
    ui.drawBottomBar(ctx, state);
    const tipIndex = view.tooltipIndex;
    if (tipIndex >= 0 && view.screen === SCREEN_PLAY) {
      const rect = plotRect(tipIndex);
      ui.drawTooltip(ctx, plotTooltip(state, tipIndex), rect.x + rect.w / 2, rect.y);
    }
    if (view.mouseIn && view.screen === SCREEN_PLAY) {
      drawTool(ctx, state.tool, view.mouseX + 12, view.mouseY + 12, 26, false);
    }
    if (view.screen === SCREEN_TITLE) ui.drawTitle(ctx);
    else if (view.screen === SCREEN_HELP) ui.drawHelp(ctx);
    else if (view.screen === SCREEN_PAUSED) ui.drawPause(ctx);
    else if (view.screen === SCREEN_SLEEP) ui.drawSleep(ctx, state);
  }

  return { draw };
}
