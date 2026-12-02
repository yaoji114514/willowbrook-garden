// Every drawing in the garden, all canvas paths: crops at four growth stages,
// the four tools, the gardener, coins, season and weather icons, and the scenery
// (fence, apple tree, rain barrel, scarecrow, bed frames, locked-bed signs).

import { CROPS, PALETTE } from './config.js';

function circle(ctx, x, y, r, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function ellipse(ctx, x, y, rx, ry, fill, rot = 0) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  ctx.fill();
}

function leaf(ctx, x, y, len, angle, fill) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(len * 0.5, -len * 0.32, len, 0);
  ctx.quadraticCurveTo(len * 0.5, len * 0.32, 0, 0);
  ctx.fill();
  ctx.restore();
}

function stem(ctx, x, yBase, height, sway, color = '#4e7d46', width = 3) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x, yBase);
  ctx.quadraticCurveTo(x + sway * 0.4, yBase - height * 0.6, x + sway, yBase - height);
  ctx.stroke();
  return { x: x + sway, y: yBase - height };
}

function leafyTop(ctx, x, y, size, color, sway) {
  leaf(ctx, x, y, size, -2.5 + sway * 0.02, color);
  leaf(ctx, x, y, size * 0.9, -0.7 + sway * 0.02, color);
  leaf(ctx, x, y - size * 0.25, size * 0.8, -1.6, color);
}

function drawSeedStage(ctx, crop, x, yBase, sway) {
  ellipse(ctx, x, yBase - 3, 17, 6, 'rgba(46,32,18,0.35)');
  ellipse(ctx, x, yBase - 5, 13, 5, '#7a5a38');
  circle(ctx, x - 6, yBase - 7, 2.2, '#f3e2b3');
  circle(ctx, x + 1, yBase - 8, 2.2, '#f3e2b3');
  circle(ctx, x + 7, yBase - 6, 2.2, '#f3e2b3');
  ctx.strokeStyle = '#8a6544';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + 14, yBase);
  ctx.lineTo(x + 14, yBase - 16);
  ctx.stroke();
  ctx.fillStyle = crop.color;
  ctx.fillRect(x + 14, yBase - 22, 11, 8);
  ctx.strokeStyle = 'rgba(46,42,35,0.4)';
  ctx.lineWidth = 1;
  ctx.strokeRect(x + 14, yBase - 22, 11, 8);
  void sway;
}

function drawSproutStage(ctx, crop, x, yBase, sway) {
  const top = stem(ctx, x, yBase, 19, sway, '#4e7d46', 3.4);
  leaf(ctx, top.x, top.y, 14, -2.6, crop.leaf);
  leaf(ctx, top.x, top.y, 14, -0.55, crop.leaf);
  leaf(ctx, top.x, top.y + 4, 10, -1.55, crop.leaf);
}

function drawYoungStage(ctx, cropId, crop, x, yBase, sway) {
  if (cropId === 'wheat') {
    for (const dx of [-9, 0, 9]) {
      const top = stem(ctx, x + dx, yBase, 34, sway + dx * 0.1, '#7fa653', 2.5);
      leaf(ctx, top.x, top.y + 8, 12, -2.4, '#8fb45e');
      leaf(ctx, top.x, top.y + 8, 12, -0.7, '#8fb45e');
    }
    return;
  }
  if (cropId === 'snowpea' || cropId === 'tomato') {
    ctx.strokeStyle = '#8a6544';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(x - 11, yBase);
    ctx.lineTo(x - 7, yBase - 40);
    ctx.moveTo(x + 11, yBase);
    ctx.lineTo(x + 7, yBase - 40);
    ctx.moveTo(x - 10, yBase - 22);
    ctx.lineTo(x + 10, yBase - 22);
    ctx.stroke();
    leafyTop(ctx, x, yBase - 26, 15, crop.leaf, sway);
    leafyTop(ctx, x - 6, yBase - 12, 12, crop.leaf, sway);
    return;
  }
  if (cropId === 'lettuce') {
    for (let i = 0; i < 5; i += 1) {
      const a = -Math.PI * (0.15 + i * 0.17);
      ellipse(ctx, x + Math.cos(a) * 13, yBase - 8 + Math.sin(a) * 5, 11, 7, i % 2 ? '#8fc96a' : crop.leaf, a * 0.4);
    }
    circle(ctx, x, yBase - 9, 8, '#b7e08a');
    return;
  }
  const top = stem(ctx, x, yBase, 32, sway, '#4e7d46', 3.4);
  leafyTop(ctx, top.x, top.y + 6, 19, crop.leaf, sway);
  leaf(ctx, x, yBase - 13, 16, -2.7, crop.leaf);
  leaf(ctx, x, yBase - 13, 16, -0.45, crop.leaf);
  leaf(ctx, x, yBase - 5, 13, -2.95, crop.leaf);
  leaf(ctx, x, yBase - 5, 13, -0.2, crop.leaf);
}

function drawMatureStage(ctx, cropId, crop, x, yBase, sway, time) {
  const bob = Math.sin(time * 2 + x * 0.05) * 1.2;
  if (cropId === 'radish') {
    leafyTop(ctx, x, yBase - 16, 17, crop.leaf, sway);
    ellipse(ctx, x, yBase - 6, 11, 9, crop.color);
    ctx.fillStyle = '#f6e7e7';
    ctx.beginPath();
    ctx.moveTo(x - 3, yBase + 1);
    ctx.lineTo(x + 3, yBase + 1);
    ctx.lineTo(x, yBase + 7);
    ctx.fill();
    return;
  }
  if (cropId === 'lettuce') {
    for (let i = 0; i < 7; i += 1) {
      const a = -Math.PI * (0.08 + i * 0.14);
      ellipse(ctx, x + Math.cos(a) * 16, yBase - 10 + Math.sin(a) * 6, 13, 8, i % 2 ? '#8fc96a' : crop.leaf, a * 0.4);
    }
    circle(ctx, x, yBase - 12 + bob * 0.3, 10, '#cdeea4');
    circle(ctx, x, yBase - 14 + bob * 0.3, 6, '#e6f7c8');
    return;
  }
  if (cropId === 'wheat') {
    for (const dx of [-11, 0, 11]) {
      const top = stem(ctx, x + dx, yBase, 42, sway + dx * 0.12, '#b89a44', 2.5);
      for (let g = 0; g < 4; g += 1) {
        ellipse(ctx, top.x - 3, top.y + g * 4, 3.4, 5, crop.color, -0.5);
        ellipse(ctx, top.x + 3, top.y + g * 4, 3.4, 5, '#d9b23e', 0.5);
      }
    }
    return;
  }
  if (cropId === 'carrot') {
    for (const dx of [-8, 0, 8]) {
      stem(ctx, x + dx, yBase - 6, 24, sway + dx * 0.2, '#4e8a4a', 2);
      leaf(ctx, x + dx, yBase - 30, 9, -1.9, crop.leaf);
      leaf(ctx, x + dx, yBase - 30, 9, -1.2, crop.leaf);
    }
    ellipse(ctx, x, yBase - 5, 12, 7, crop.color);
    ctx.fillStyle = '#d96f12';
    ctx.fillRect(x - 8, yBase - 9, 16, 3);
    return;
  }
  if (cropId === 'snowpea') {
    ctx.strokeStyle = '#8a6544';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(x - 12, yBase);
    ctx.lineTo(x - 8, yBase - 48);
    ctx.moveTo(x + 12, yBase);
    ctx.lineTo(x + 8, yBase - 48);
    ctx.moveTo(x - 11, yBase - 26);
    ctx.lineTo(x + 11, yBase - 26);
    ctx.stroke();
    leafyTop(ctx, x, yBase - 34, 16, crop.leaf, sway);
    leafyTop(ctx, x - 6, yBase - 16, 12, crop.leaf, sway);
    for (const [px, py] of [[-9, -34], [8, -28], [0, -18]]) {
      ellipse(ctx, x + px, yBase + py + bob * 0.4, 3.4, 8, crop.color, 0.25);
      circle(ctx, x + px, yBase + py - 2, 1.6, '#dff2c8');
    }
    return;
  }
  if (cropId === 'strawberry') {
    leafyTop(ctx, x, yBase - 14, 19, crop.leaf, sway);
    leaf(ctx, x - 4, yBase - 4, 15, -2.9, crop.leaf);
    leaf(ctx, x + 4, yBase - 4, 15, -0.25, crop.leaf);
    for (const [px, py] of [[-12, -8], [11, -12], [0, -5]]) {
      ctx.fillStyle = crop.color;
      ctx.beginPath();
      ctx.moveTo(x + px - 5, yBase + py - 4);
      ctx.quadraticCurveTo(x + px, yBase + py + 7, x + px + 5, yBase + py - 4);
      ctx.quadraticCurveTo(x + px, yBase + py - 8, x + px - 5, yBase + py - 4);
      ctx.fill();
      circle(ctx, x + px - 1.5, yBase + py - 1, 1, '#ffd9de');
    }
    for (let i = 0; i < 5; i += 1) circle(ctx, x + 8 + Math.cos(i * 1.256) * 3.4, yBase - 22 + Math.sin(i * 1.256) * 3.4, 2.4, '#ffffff');
    circle(ctx, x + 8, yBase - 22, 2, '#f2c14e');
    return;
  }
  if (cropId === 'tomato') {
    ctx.strokeStyle = '#8a6544';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x, yBase);
    ctx.lineTo(x, yBase - 52);
    ctx.moveTo(x - 13, yBase - 30);
    ctx.lineTo(x + 13, yBase - 30);
    ctx.stroke();
    leafyTop(ctx, x, yBase - 38, 18, crop.leaf, sway);
    leafyTop(ctx, x - 5, yBase - 18, 13, crop.leaf, sway);
    for (const [px, py, r] of [[-11, -24, 7], [10, -32, 6.5], [2, -12, 6]]) {
      circle(ctx, x + px, yBase + py + bob * 0.4, r, crop.color);
      circle(ctx, x + px - 2, yBase + py - 2 + bob * 0.4, r * 0.32, '#ff8a7a');
      leaf(ctx, x + px, yBase + py - r + bob * 0.4, 7, -1.5, '#3f7d43');
    }
    return;
  }
  // pumpkin
  leaf(ctx, x - 10, yBase - 6, 22, -2.8, crop.leaf);
  leaf(ctx, x + 10, yBase - 6, 22, -0.35, crop.leaf);
  leaf(ctx, x, yBase - 16, 18, -1.6, crop.leaf);
  ellipse(ctx, x, yBase - 12 + bob * 0.2, 21, 15, crop.color);
  ctx.strokeStyle = '#d97a10';
  ctx.lineWidth = 2;
  for (const k of [-0.55, 0, 0.55]) {
    ctx.beginPath();
    ctx.ellipse(x, yBase - 12 + bob * 0.2, 21 * Math.abs(Math.cos(k * 1.4)) * 0.72 + 4, 15, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.strokeStyle = '#4e7d46';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(x, yBase - 26 + bob * 0.2);
  ctx.quadraticCurveTo(x + 3, yBase - 31 + bob * 0.2, x + 7, yBase - 30 + bob * 0.2);
  ctx.stroke();
}

/** Draw one crop at a growth stage (0 seed .. 3 mature), rooted at (x, yBase). */
export function drawCrop(ctx, cropId, stage, x, yBase, time, scale = 1) {
  const crop = CROPS[cropId];
  const sway = Math.sin(time * 1.4 + x * 0.11) * 2.2;
  ctx.save();
  ctx.translate(x, yBase);
  ctx.scale(scale, scale);
  ctx.translate(-x, -yBase);
  if (stage === 0) drawSeedStage(ctx, crop, x, yBase, sway);
  else if (stage === 1) drawSproutStage(ctx, crop, x, yBase, sway);
  else if (stage === 2) drawYoungStage(ctx, cropId, crop, x, yBase, sway);
  else drawMatureStage(ctx, cropId, crop, x, yBase, sway, time);
  ctx.restore();
}

/** A small mature portrait for seed cards, harvest rows and order cards. */
export function drawCropPortrait(ctx, cropId, x, y, size) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, size / 2, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = '#eef6df';
  ctx.fillRect(x - size / 2, y - size / 2, size, size);
  drawCrop(ctx, cropId, 3, x, y + size * 0.42, 1.7, size / 58);
  ctx.restore();
  ctx.strokeStyle = 'rgba(46,42,35,0.25)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(x, y, size / 2, 0, Math.PI * 2);
  ctx.stroke();
}

export function drawWeeds(ctx, x, yBase, time) {
  const sway = Math.sin(time * 1.8 + x) * 1.5;
  for (const dx of [-10, -3, 5, 11]) {
    ctx.strokeStyle = '#6d8f4e';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(x + dx, yBase);
    ctx.quadraticCurveTo(x + dx + sway, yBase - 10, x + dx + sway * 1.6, yBase - 16 - Math.abs(dx));
    ctx.stroke();
  }
  circle(ctx, x + 6, yBase - 12, 2.4, '#c9a0c8');
}

export function drawCoin(ctx, x, y, r) {
  circle(ctx, x, y, r, PALETTE.gold);
  ctx.strokeStyle = PALETTE.goldEdge;
  ctx.lineWidth = Math.max(1.5, r * 0.18);
  ctx.beginPath();
  ctx.arc(x, y, r - 1, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = PALETTE.goldEdge;
  ctx.font = `bold ${Math.round(r * 1.15)}px ${'"Segoe UI", sans-serif'}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('c', x, y + 1);
}

export function drawTool(ctx, toolId, x, y, size, pouring = false) {
  ctx.save();
  ctx.translate(x, y);
  const s = size / 36;
  ctx.scale(s, s);
  if (toolId === 'can') {
    ctx.fillStyle = PALETTE.teal;
    ctx.beginPath();
    ctx.roundRect(-11, -6, 22, 16, 4);
    ctx.fill();
    ctx.fillStyle = PALETTE.tealDark;
    ctx.fillRect(-11, -6, 22, 4);
    ctx.strokeStyle = PALETTE.tealDark;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, -8, 8, Math.PI, 0);
    ctx.stroke();
    ctx.fillStyle = PALETTE.teal;
    ctx.beginPath();
    ctx.moveTo(-11, -2);
    ctx.lineTo(-20, -10);
    ctx.lineTo(-17, -13);
    ctx.lineTo(-9, -6);
    ctx.fill();
    ellipse(ctx, -19, -12, 4, 2.6, PALETTE.tealDark, -0.6);
    if (pouring) {
      ctx.fillStyle = '#5db9e8';
      for (const [dx, dy] of [[-24, -6], [-26, 0], [-23, 5], [-27, 8]]) circle(ctx, dx, dy, 1.8, '#5db9e8');
    }
  } else if (toolId === 'pouch') {
    ctx.fillStyle = '#a97c50';
    ctx.beginPath();
    ctx.moveTo(-7, -8);
    ctx.quadraticCurveTo(-14, 2, -10, 11);
    ctx.quadraticCurveTo(0, 16, 10, 11);
    ctx.quadraticCurveTo(14, 2, 7, -8);
    ctx.fill();
    ctx.fillStyle = '#8a6544';
    ctx.fillRect(-8, -11, 16, 5);
    ctx.strokeStyle = '#6e4f30';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-8, -8);
    ctx.lineTo(8, -8);
    ctx.stroke();
    circle(ctx, -4, 2, 2.2, '#f3e2b3');
    circle(ctx, 3, 5, 2.2, '#f3e2b3');
    circle(ctx, 1, -1, 2, '#e8c34a');
  } else if (toolId === 'basket') {
    ctx.strokeStyle = '#8a6544';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, -4, 11, Math.PI, 0);
    ctx.stroke();
    ctx.fillStyle = '#b98a5a';
    ctx.beginPath();
    ctx.moveTo(-14, -4);
    ctx.lineTo(14, -4);
    ctx.lineTo(10, 12);
    ctx.lineTo(-10, 12);
    ctx.fill();
    ctx.strokeStyle = '#8a6544';
    ctx.lineWidth = 1.6;
    for (const yy of [1, 6]) {
      ctx.beginPath();
      ctx.moveTo(-13 + (yy + 4) * 0.25, yy);
      ctx.lineTo(13 - (yy + 4) * 0.25, yy);
      ctx.stroke();
    }
    circle(ctx, -6, -6, 4, '#d93636');
    circle(ctx, 3, -7, 4, '#ef7d1a');
    leaf(ctx, 3, -10, 7, -1.4, '#4e9a51');
  } else {
    ctx.strokeStyle = '#a97c50';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(8, -14);
    ctx.lineTo(-6, 8);
    ctx.stroke();
    ctx.fillStyle = '#9aa5ad';
    ctx.beginPath();
    ctx.moveTo(-6, 6);
    ctx.lineTo(-14, 10);
    ctx.lineTo(-12, 15);
    ctx.lineTo(-3, 11);
    ctx.fill();
  }
  ctx.restore();
}

/** The gardener: straw hat, overalls, the selected tool held in both hands. */
export function drawGardener(ctx, x, yFeet, toolId, facing, swing, time, pouring) {
  const bob = Math.sin(time * 3.2) * 1.1;
  const y = yFeet + bob * 0.3;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facing * 1.14, 1.14);
  ellipse(ctx, 0, 1, 15, 3.5, 'rgba(46,42,35,0.25)');
  ctx.fillStyle = '#5b4a35';
  ctx.fillRect(-8, -6, 6, 6);
  ctx.fillRect(2, -6, 6, 6);
  ctx.fillStyle = '#3f6d9e';
  ctx.fillRect(-8, -24, 16, 19);
  ctx.fillRect(-8, -24, 4, 10);
  ctx.fillRect(4, -24, 4, 10);
  ctx.fillStyle = '#e8b04b';
  ctx.fillRect(-9, -34, 18, 11);
  ctx.fillStyle = '#3f6d9e';
  ctx.fillRect(-7, -33, 14, 9);
  circle(ctx, -3.5, -28, 1.6, '#f2c14e');
  circle(ctx, 3.5, -28, 1.6, '#f2c14e');
  circle(ctx, 0, -40, 7.5, '#f2c49b');
  ctx.fillStyle = '#e8c34a';
  ctx.beginPath();
  ctx.ellipse(0, -46, 13, 3.4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(0, -48, 7.5, 4.5, 0, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#d64550';
  ctx.fillRect(-7.5, -48.5, 15, 2.2);
  circle(ctx, 3, -40, 1.1, '#2e2a23');
  const swingAngle = swing > 0 ? Math.sin(swing * Math.PI) * -0.5 : 0;
  ctx.strokeStyle = '#e8b04b';
  ctx.lineWidth = 4.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(7, -31);
  ctx.lineTo(15, -22 + swingAngle * 8);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-7, -31);
  ctx.lineTo(11, -19 + swingAngle * 8);
  ctx.stroke();
  circle(ctx, 15, -22 + swingAngle * 8, 2.6, '#f2c49b');
  ctx.save();
  ctx.translate(19, -20 + swingAngle * 9);
  ctx.rotate(swingAngle * 0.7 + (pouring ? -0.35 : 0));
  drawTool(ctx, toolId, 0, 0, 30, pouring);
  ctx.restore();
  ctx.restore();
}

export function drawSeasonIcon(ctx, season, x, y, size) {
  ctx.save();
  ctx.translate(x, y);
  const s = size / 24;
  ctx.scale(s, s);
  if (season === 0) {
    for (let i = 0; i < 5; i += 1) {
      const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
      circle(ctx, Math.cos(a) * 6, Math.sin(a) * 6, 4.4, '#e78fb3');
    }
    circle(ctx, 0, 0, 3.4, '#f2c14e');
  } else if (season === 1) {
    circle(ctx, 0, 0, 6, '#f2c14e');
    ctx.strokeStyle = '#e8a13c';
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 8, Math.sin(a) * 8);
      ctx.lineTo(Math.cos(a) * 11.5, Math.sin(a) * 11.5);
      ctx.stroke();
    }
  } else if (season === 2) {
    leaf(ctx, -8, 6, 17, -0.9, '#e07a3f');
    leaf(ctx, -8, 6, 13, -0.25, '#e8a13c');
  } else {
    ctx.strokeStyle = '#7fa8c9';
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    for (let i = 0; i < 6; i += 1) {
      const a = (i / 6) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a) * 10, Math.sin(a) * 10);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 6, Math.sin(a) * 6);
      ctx.lineTo(Math.cos(a + 0.6) * 8.5, Math.sin(a + 0.6) * 8.5);
      ctx.stroke();
    }
  }
  ctx.restore();
}

export function drawWeatherIcon(ctx, weather, x, y, size) {
  ctx.save();
  ctx.translate(x, y);
  const s = size / 24;
  ctx.scale(s, s);
  if (weather === 'sun') {
    drawSeasonIcon(ctx, 1, 0, 0, 24);
  } else if (weather === 'cloud') {
    circle(ctx, -5, 2, 6, '#b9c6d4');
    circle(ctx, 3, -2, 7.5, '#ccd8e4');
    circle(ctx, 8, 3, 5.5, '#b9c6d4');
    ctx.fillStyle = '#ccd8e4';
    ctx.fillRect(-10, 0, 22, 7);
  } else if (weather === 'rain') {
    circle(ctx, -4, -3, 6, '#aebfd2');
    circle(ctx, 4, -5, 7, '#c2d2e2');
    ctx.fillStyle = '#c2d2e2';
    ctx.fillRect(-10, -5, 21, 6);
    ctx.strokeStyle = '#5db9e8';
    ctx.lineWidth = 2.2;
    ctx.lineCap = 'round';
    for (const dx of [-7, 0, 7]) {
      ctx.beginPath();
      ctx.moveTo(dx, 3);
      ctx.lineTo(dx - 2, 9);
      ctx.stroke();
    }
  } else {
    drawSeasonIcon(ctx, 3, 0, 0, 24);
  }
  ctx.restore();
}

export function drawFence(ctx, x, y, w) {
  ctx.fillStyle = '#e8ddc8';
  const step = 26;
  for (let px = x; px < x + w; px += step) {
    ctx.beginPath();
    ctx.moveTo(px, y + 34);
    ctx.lineTo(px, y + 8);
    ctx.lineTo(px + 7, y);
    ctx.lineTo(px + 14, y + 8);
    ctx.lineTo(px + 14, y + 34);
    ctx.fill();
  }
  ctx.fillStyle = '#d9cbae';
  ctx.fillRect(x, y + 12, w, 5);
  ctx.fillRect(x, y + 26, w, 5);
}

export function drawTree(ctx, x, yBase, season, time) {
  ctx.fillStyle = '#7c5334';
  ctx.beginPath();
  ctx.moveTo(x - 6, yBase);
  ctx.quadraticCurveTo(x - 3, yBase - 34, x - 12, yBase - 48);
  ctx.lineTo(x - 6, yBase - 50);
  ctx.quadraticCurveTo(x, yBase - 38, x + 5, yBase - 52);
  ctx.lineTo(x + 11, yBase - 48);
  ctx.quadraticCurveTo(x + 4, yBase - 30, x + 6, yBase);
  ctx.fill();
  const sway = Math.sin(time * 0.9) * 1.5;
  const greens = ['#6a9a57', '#4c9150', '#a9832f', '#8fa58f'];
  const main = greens[season];
  circle(ctx, x + sway, yBase - 58, 25, main);
  circle(ctx, x - 20 + sway, yBase - 46, 17, main);
  circle(ctx, x + 20 + sway, yBase - 46, 17, main);
  circle(ctx, x - 8 + sway, yBase - 53, 15, season === 3 ? '#a9bda9' : '#7fb069');
  if (season === 0) {
    for (const [dx, dy] of [[-15, -62], [7, -70], [18, -52], [-3, -46]]) circle(ctx, x + dx + sway, yBase + dy, 3.4, '#f4b8cd');
  } else if (season === 1 || season === 2) {
    for (const [dx, dy] of [[-13, -55], [8, -64], [17, -44], [-2, -40]]) circle(ctx, x + dx + sway, yBase + dy, 3.6, '#d64550');
  } else {
    ellipse(ctx, x + sway, yBase - 80, 19, 5.5, '#ffffff');
    ellipse(ctx, x - 19 + sway, yBase - 61, 12, 4.5, '#ffffff');
  }
}

export function drawBarrel(ctx, x, y) {
  ctx.fillStyle = '#8a6544';
  ctx.beginPath();
  ctx.roundRect(x - 13, y - 24, 26, 26, 4);
  ctx.fill();
  ctx.fillStyle = '#5db9e8';
  ctx.beginPath();
  ctx.ellipse(x, y - 24, 12, 3.6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#6e4f30';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x - 13, y - 14);
  ctx.lineTo(x + 13, y - 14);
  ctx.moveTo(x - 13, y - 5);
  ctx.lineTo(x + 13, y - 5);
  ctx.stroke();
}

export function drawScarecrow(ctx, x, yBase, time) {
  const sway = Math.sin(time * 1.1) * 0.04;
  ctx.save();
  ctx.translate(x, yBase);
  ctx.rotate(sway);
  ctx.strokeStyle = '#7c5334';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, -52);
  ctx.moveTo(-16, -40);
  ctx.lineTo(16, -40);
  ctx.stroke();
  ctx.fillStyle = '#b5563c';
  ctx.fillRect(-10, -48, 20, 20);
  ctx.fillRect(-16, -44, 7, 12);
  ctx.fillRect(9, -44, 7, 12);
  circle(ctx, 0, -56, 7, '#e8c98a');
  ctx.fillStyle = '#e8c34a';
  ctx.beginPath();
  ctx.ellipse(0, -61, 11, 3, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#d9b23e';
  ctx.lineWidth = 1.6;
  for (const dx of [-14, 14, -3, 4]) {
    ctx.beginPath();
    ctx.moveTo(dx, -34);
    ctx.lineTo(dx + 2, -26);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawBedFrame(ctx, rect, season) {
  ctx.fillStyle = 'rgba(46,42,35,0.2)';
  ctx.beginPath();
  ctx.roundRect(rect.x + 3, rect.y + 5, rect.w, rect.h, 8);
  ctx.fill();
  ctx.fillStyle = PALETTE.wood;
  ctx.beginPath();
  ctx.roundRect(rect.x, rect.y, rect.w, rect.h, 8);
  ctx.fill();
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(rect.x, rect.y + rect.h - 10, rect.w, 10);
  ctx.fillStyle = '#8a6544';
  ctx.beginPath();
  ctx.roundRect(rect.x + 7, rect.y + 7, rect.w - 14, rect.h - 14, 5);
  ctx.fill();
  if (season === 3) {
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.fillRect(rect.x + 4, rect.y + 1, rect.w - 8, 5);
  }
}

export function drawLockedSign(ctx, x, y, price, affordable) {
  ctx.fillStyle = '#7c5334';
  ctx.fillRect(x - 3, y, 6, 30);
  ctx.fillStyle = '#a97c50';
  ctx.beginPath();
  ctx.roundRect(x - 60, y - 38, 120, 40, 5);
  ctx.fill();
  ctx.strokeStyle = '#7c5334';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = PALETTE.ink;
  ctx.font = `bold 14px ${'"Segoe UI", sans-serif'}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('Clear this bed', x, y - 27);
  drawCoin(ctx, x - 32, y - 10, 7.5);
  ctx.fillStyle = affordable ? '#3f7d43' : '#a33b3b';
  ctx.font = `bold 16px ${'"Segoe UI", sans-serif'}`;
  ctx.textAlign = 'left';
  ctx.fillText(`${price} coins`, x - 21, y - 10);
}
