// Procedural WebAudio sound: no audio files. A soft thup for planting, filtered
// noise for watering, a two-note pluck for harvest, a coin ding, a hoe scrape,
// a refusal buzz, a sleep arpeggio, and a quiet pad-and-birdsong ambience.
// The context starts on the first click or key press, as browsers require.

export function createAudio() {
  let ctx = null;
  let master = null;
  let muted = false;
  let ambienceTimer = 0;

  function ensure() {
    if (ctx) {
      if (ctx.state === 'suspended') ctx.resume();
      return true;
    }
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      master = ctx.createGain();
      master.gain.value = 0.5;
      master.connect(ctx.destination);
      return true;
    } catch {
      return false;
    }
  }

  function tone(freq, dur, type = 'sine', gain = 0.2, slideTo = null, delay = 0) {
    if (!ctx || muted) return;
    const t0 = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    g.gain.setValueAtTime(0, t0);
    g.gain.linearRampToValueAtTime(gain, t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(g).connect(master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  function noise(dur, filterFreq, gain = 0.25, delay = 0, sweepTo = null) {
    if (!ctx || muted) return;
    const t0 = ctx.currentTime + delay;
    const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i += 1) data[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(filterFreq, t0);
    if (sweepTo) filter.frequency.exponentialRampToValueAtTime(sweepTo, t0 + dur);
    filter.Q.value = 0.8;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t0);
    g.gain.linearRampToValueAtTime(gain, t0 + 0.02);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    src.connect(filter).connect(g).connect(master);
    src.start(t0);
  }

  const sounds = {
    plant() { tone(180, 0.16, 'sine', 0.3, 70); noise(0.1, 500, 0.12); },
    water() { noise(0.55, 1600, 0.22, 0, 700); noise(0.4, 2600, 0.1, 0.08); },
    harvest() { tone(523, 0.12, 'triangle', 0.22); tone(784, 0.18, 'triangle', 0.22, null, 0.07); },
    coin() { tone(1319, 0.1, 'sine', 0.2); tone(1760, 0.22, 'sine', 0.18, null, 0.06); },
    hoe() { noise(0.22, 900, 0.2, 0, 300); },
    refuse() { tone(140, 0.18, 'square', 0.08, 110); },
    unlock() { tone(392, 0.12, 'triangle', 0.2); tone(523, 0.12, 'triangle', 0.2, null, 0.08); tone(659, 0.2, 'triangle', 0.2, null, 0.16); },
    sleep() { [392, 494, 587, 784].forEach((f, i) => tone(f, 0.3, 'sine', 0.14, null, i * 0.12)); },
    deliver() { tone(659, 0.12, 'triangle', 0.2); tone(880, 0.2, 'triangle', 0.2, null, 0.08); tone(1319, 0.24, 'sine', 0.14, null, 0.16); },
    click() { tone(880, 0.05, 'sine', 0.08); },
  };

  function play(name) {
    if (!ensure()) return;
    if (sounds[name]) sounds[name]();
  }

  function setMuted(value) {
    muted = value;
  }

  /** Slow pad chords with an occasional bird chirp; call once per frame with dt. */
  function ambience(dt) {
    if (!ctx || muted) return;
    ambienceTimer -= dt;
    if (ambienceTimer > 0) return;
    ambienceTimer = 4 + Math.random() * 5;
    const root = [262, 294, 330, 349][Math.floor(Math.random() * 4)];
    tone(root, 3.2, 'sine', 0.035);
    tone(root * 1.5, 3.2, 'sine', 0.025, null, 0.4);
    if (Math.random() < 0.6) {
      const chirp = 2200 + Math.random() * 900;
      tone(chirp, 0.09, 'sine', 0.05, chirp * 1.2, 1.2);
      tone(chirp * 1.1, 0.08, 'sine', 0.04, chirp * 0.9, 1.38);
    }
  }

  return { play, setMuted, ambience, ensure };
}
