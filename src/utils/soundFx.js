// Realistic Synthesized Bronze Coin Physics Audio + Oriental Temple Harmonics
let audioCtx = null;
let soundEnabled = true;

function getCtx() {
  if (!soundEnabled || typeof window === 'undefined') return null;
  if (!audioCtx) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (Ctx) audioCtx = new Ctx();
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function setSoundEnabled(enabled) {
  soundEnabled = enabled;
}

export function isSoundEnabled() {
  return soundEnabled;
}

export function playTap() {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(680, now);
  osc.frequency.exponentialRampToValueAtTime(380, now + 0.035);
  gain.gain.setValueAtTime(0.04, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.045);
}

// Whoosh toss launch sound when flicking coins upward
export function playTossLaunch() {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(190, now);
  osc.frequency.exponentialRampToValueAtTime(420, now + 0.14);
  gain.gain.setValueAtTime(0.06, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.17);
}

// Authentic metallic bronze coin clink on stone altar (inharmonic metal partials!)
export function playCoinClink(intensity = 1, pitchOffset = 0) {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  const vol = Math.max(0.015, Math.min(0.09, intensity * 0.075));
  // Ancient bronze coin metallic overtone ratios
  const base = 2480 + pitchOffset * 260;
  const partials = [
    { f: base, g: 1.0, d: 0.22 },
    { f: base * 1.47, g: 0.65, d: 0.16 },
    { f: base * 2.13, g: 0.42, d: 0.11 },
    { f: base * 3.04, g: 0.25, d: 0.07 },
  ];

  partials.forEach((p) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(p.f, now);
    gain.gain.setValueAtTime(vol * p.g, now);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + p.d);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + p.d + 0.02);
  });
}

// Deep bronze gong + pentatonic shimmer when complete 64-Hexagram ignites!
export function playHexagramIgnite() {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;

  const gong = ctx.createOscillator();
  const gongG = ctx.createGain();
  gong.type = 'sine';
  gong.frequency.setValueAtTime(130.81, now);
  gong.frequency.exponentialRampToValueAtTime(65.41, now + 0.9);
  gongG.gain.setValueAtTime(0.16, now);
  gongG.gain.exponentialRampToValueAtTime(0.001, now + 1.05);
  gong.connect(gongG);
  gongG.connect(ctx.destination);
  gong.start(now);
  gong.stop(now + 1.1);

  [261.63, 329.63, 392.0, 523.25, 659.25].forEach((freq, idx) => {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'triangle';
    const t0 = now + idx * 0.055;
    osc.frequency.setValueAtTime(freq, t0);
    g.gain.setValueAtTime(0.001, t0);
    g.gain.linearRampToValueAtTime(0.05, t0 + 0.03);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.95);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + 1.0);
  });
}
