// Mouse and keyboard: hover tracking for tooltips, plot clicks, widget clicks
// through the UI's regions, and a keyboard plot cursor (arrows/WASD + Enter)
// so the whole garden can be tended without the mouse.

import { BED_COUNT, PLOTS_PER_BED, STAGE_H, STAGE_W, plotRect } from './config.js';

export function createInput(canvas, ui, handlers) {
  const pointer = { x: -100, y: -100, inside: false };

  function toStage(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * STAGE_W,
      y: ((event.clientY - rect.top) / rect.height) * STAGE_H,
    };
  }

  function plotAt(x, y) {
    for (let i = 0; i < BED_COUNT * PLOTS_PER_BED; i += 1) {
      const r = plotRect(i);
      if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return i;
    }
    return -1;
  }

  canvas.addEventListener('mousemove', (event) => {
    const p = toStage(event);
    pointer.x = p.x;
    pointer.y = p.y;
    pointer.inside = true;
    handlers.onHover(plotAt(p.x, p.y));
  });

  canvas.addEventListener('mouseleave', () => {
    pointer.inside = false;
    handlers.onHover(-1);
  });

  canvas.addEventListener('mousedown', (event) => {
    const p = toStage(event);
    pointer.x = p.x;
    pointer.y = p.y;
    handlers.onAnyInput();
    const hit = ui.hit(p.x, p.y);
    if (hit) {
      handlers.onRegion(hit);
      return;
    }
    const plot = plotAt(p.x, p.y);
    if (plot >= 0) handlers.onPlot(plot);
  });

  window.addEventListener('keydown', (event) => {
    handlers.onAnyInput();
    const key = event.key;
    const lower = key.toLowerCase();
    const moves = {
      arrowleft: [-1, 0], a: [-1, 0],
      arrowright: [1, 0], d: [1, 0],
      arrowup: [0, -1], w: [0, -1],
      arrowdown: [0, 1], s: [0, 1],
    };
    if (moves[lower]) {
      event.preventDefault();
      handlers.onCursorMove(moves[lower][0], moves[lower][1]);
    } else if (key === 'Enter' || key === ' ') {
      event.preventDefault();
      handlers.onCursorApply();
    } else if (key >= '1' && key <= '4') {
      handlers.onToolKey(Number(key) - 1);
    } else if (lower === 'q') handlers.onCycleSeed(-1);
    else if (lower === 'e') handlers.onCycleSeed(1);
    else if (lower === 'n') handlers.onSleepKey();
    else if (lower === 'm') handlers.onMuteKey();
    else if (lower === 'h') handlers.onHelpKey();
    else if (lower === 'p' || key === 'Escape') handlers.onPauseKey();
  });

  return { pointer };
}
