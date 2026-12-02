// Particles and floating text: watering droplets, harvest sparkles, soil puffs,
// "+26 coins" floaters, and the ambient drift of petals, leaves, snow and rain.
// Ambient particles are seeded and positioned from the render clock, so a frozen
// screenshot moment always shows the same drift.

export function createParticles(rng) {
  const bursts = [];
  const floaters = [];
  const ambient = [];
  for (let i = 0; i < 46; i += 1) {
    ambient.push({ u: rng.next(), v: rng.next(), size: rng.range(2, 4.6), phase: rng.range(0, Math.PI * 2), speed: rng.range(0.5, 1.3) });
  }

  function spawn(kind, x, y, count, spread = 30) {
    for (let i = 0; i < count; i += 1) {
      const angle = rng.range(-Math.PI, 0);
      const speed = rng.range(30, 95);
      bursts.push({
        kind, x: x + rng.range(-spread / 2, spread / 2), y,
        vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - 30,
        life: 0, maxLife: rng.range(0.5, 1.0), size: rng.range(2, 4.4),
      });
    }
  }

  function droplets(fromX, fromY, toX, toY, count = 16) {
    for (let i = 0; i < count; i += 1) {
      const t = i / count;
      bursts.push({
        kind: 'drop',
        x: fromX + (toX - fromX) * t + rng.range(-8, 8),
        y: fromY + (toY - fromY) * t - Math.sin(t * Math.PI) * 16,
        vx: rng.range(-8, 8), vy: rng.range(60, 130),
        life: rng.range(0, 0.25), maxLife: rng.range(0.5, 0.8), size: rng.range(2.4, 4.0),
      });
    }
  }

  function floater(text, x, y, color = '#3f7d43') {
    floaters.push({ text, x, y, life: 0, maxLife: 1.5, color });
  }

  function update(dt) {
    for (let i = bursts.length - 1; i >= 0; i -= 1) {
      const p = bursts[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        bursts.splice(i, 1);
        continue;
      }
      p.vy += (p.kind === 'drop' ? 320 : 140) * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }
    for (let i = floaters.length - 1; i >= 0; i -= 1) {
      const f = floaters[i];
      f.life += dt;
      f.y -= 26 * dt;
      if (f.life >= f.maxLife) floaters.splice(i, 1);
    }
  }

  function drawBursts(ctx) {
    for (const p of bursts) {
      const fade = 1 - p.life / p.maxLife;
      if (p.kind === 'drop') {
        ctx.fillStyle = `rgba(93,185,232,${0.85 * fade})`;
        ctx.beginPath();
        ctx.ellipse(p.x, p.y, p.size * 0.7, p.size * 1.3, 0, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.kind === 'sparkle') {
        ctx.fillStyle = `rgba(242,193,78,${fade})`;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.life * 4);
        ctx.fillRect(-p.size, -1, p.size * 2, 2);
        ctx.fillRect(-1, -p.size, 2, p.size * 2);
        ctx.restore();
      } else {
        ctx.fillStyle = `rgba(160,120,80,${0.55 * fade})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * (1 + p.life), 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  function drawFloaters(ctx) {
    ctx.font = 'bold 19px "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (const f of floaters) {
      const fade = 1 - f.life / f.maxLife;
      ctx.globalAlpha = Math.min(1, fade * 2);
      ctx.lineWidth = 4;
      ctx.strokeStyle = 'rgba(253,246,227,0.9)';
      ctx.strokeText(f.text, f.x, f.y);
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, f.x, f.y);
      ctx.globalAlpha = 1;
    }
  }

  function drawAmbient(ctx, season, weather, time, rect) {
    if (weather === 'rain') {
      ctx.strokeStyle = 'rgba(120,180,230,0.55)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      for (const p of ambient) {
        const x = rect.x + ((p.u + time * 0.02 * p.speed) % 1) * rect.w;
        const y = rect.y + ((p.v + time * 0.55 * p.speed) % 1) * rect.h;
        ctx.moveTo(x, y);
        ctx.lineTo(x - 3, y + 11);
      }
      ctx.stroke();
      return;
    }
    const kind = weather === 'snow' || season === 3 ? 'snow' : season === 0 ? 'petal' : season === 2 ? 'leaf' : null;
    if (!kind) return;
    for (const p of ambient) {
      const drift = Math.sin(time * p.speed + p.phase) * 14;
      const x = rect.x + ((p.u + time * 0.008 * p.speed) % 1) * rect.w + drift;
      const y = rect.y + ((p.v + time * (kind === 'snow' ? 0.03 : 0.045) * p.speed) % 1) * rect.h;
      if (kind === 'snow') {
        ctx.fillStyle = 'rgba(255,255,255,0.9)';
        ctx.beginPath();
        ctx.arc(x, y, p.size * 0.8, 0, Math.PI * 2);
        ctx.fill();
      } else if (kind === 'petal') {
        ctx.fillStyle = 'rgba(244,184,205,0.85)';
        ctx.beginPath();
        ctx.ellipse(x, y, p.size, p.size * 0.55, p.phase + time * 0.6, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = 'rgba(224,122,63,0.8)';
        ctx.beginPath();
        ctx.ellipse(x, y, p.size * 1.2, p.size * 0.6, p.phase + time * 0.8, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  function drawClouds(ctx, weather, time, rect) {
    if (weather === 'sun') return;
    ctx.fillStyle = weather === 'rain' ? 'rgba(160,175,195,0.5)' : 'rgba(255,255,255,0.55)';
    for (let i = 0; i < 3; i += 1) {
      const cx = rect.x + ((i * 0.37 + time * 0.006) % 1.1) * rect.w - 40;
      const cy = rect.y + 16 + i * 9;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 46, 13, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + 30, cy + 3, 34, 10, 0, 0, Math.PI * 2);
      ctx.ellipse(cx - 32, cy + 4, 30, 9, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  return { spawn, droplets, floater, update, drawBursts, drawFloaters, drawAmbient, drawClouds, bursts, floaters };
}
