// Dark-Gold Club Table Soundscape & Haptics for 「借运局 · JIEYUN」
// Heavy Metal Coin Slam, Secret Card Flip, Intel Leak Ping, Heartbeat Countdown,
// Betrayal Strike, Shield Counter-Clang, Auction Gavel & Synchronized Reveal Boom!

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

export function triggerHaptic(pattern = 14) {
  try {
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate(pattern);
    }
  } catch {
    // ignore
  }
}

// Heavy obsidian-gold metal coin slamming onto a wooden bar table!
export function playMetalSlam() {
  triggerHaptic([24, 30, 18]);
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;

  // Low wooden thud
  const thud = ctx.createOscillator();
  const thudGain = ctx.createGain();
  thud.type = 'triangle';
  thud.frequency.setValueAtTime(140, now);
  thud.frequency.exponentialRampToValueAtTime(42, now + 0.14);
  thudGain.gain.setValueAtTime(0.18, now);
  thudGain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
  thud.connect(thudGain);
  thudGain.connect(ctx.destination);
  thud.start(now);
  thud.stop(now + 0.2);

  // Metallic ringing overtones (John Wick gold coin ring!)
  [1640, 2480, 3720].forEach((freq, i) => {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now + 0.01);
    osc.frequency.exponentialRampToValueAtTime(freq * 0.992, now + 0.55);
    g.gain.setValueAtTime(0.045 / (i + 1), now + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0006, now + 0.58);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now + 0.01);
    osc.stop(now + 0.62);
  });
}

// Crisp secret card peek / lock click
export function playCardLock() {
  triggerHaptic(12);
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  [880, 1320].forEach((freq, idx) => {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    const t0 = now + idx * 0.035;
    osc.frequency.setValueAtTime(freq, t0);
    g.gain.setValueAtTime(0.045, t0);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.11);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + 0.12);
  });
}

// Dramatic mid-round Intel Leak radar ping!
export function playIntelPing() {
  triggerHaptic([16, 40, 16]);
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  [1174.66, 880, 1760].forEach((freq, i) => {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'triangle';
    const t0 = now + i * 0.085;
    osc.frequency.setValueAtTime(freq, t0);
    g.gain.setValueAtTime(0.055, t0);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.25);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + 0.28);
  });
}

// Heartbeat tension tick in final 10 seconds
export function playTensionTick(urgent = false) {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(urgent ? 980 : 620, now);
  osc.frequency.exponentialRampToValueAtTime(urgent ? 440 : 320, now + 0.06);
  g.gain.setValueAtTime(urgent ? 0.06 : 0.032, now);
  g.gain.exponentialRampToValueAtTime(0.001, now + 0.075);
  osc.connect(g);
  g.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.08);
}

// Synchronized table detonation boom when reveal triggers!
export function playRevealBoom() {
  triggerHaptic([35, 35, 55]);
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;

  const sub = ctx.createOscillator();
  const subG = ctx.createGain();
  sub.type = 'sawtooth';
  sub.frequency.setValueAtTime(110, now);
  sub.frequency.exponentialRampToValueAtTime(34, now + 0.45);
  subG.gain.setValueAtTime(0.11, now);
  subG.gain.exponentialRampToValueAtTime(0.001, now + 0.5);
  sub.connect(subG);
  subG.connect(ctx.destination);
  sub.start(now);
  sub.stop(now + 0.52);

  [440, 554.37, 659.25, 880].forEach((freq, i) => {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'triangle';
    const t0 = now + 0.06 + i * 0.055;
    osc.frequency.setValueAtTime(freq, t0);
    g.gain.setValueAtTime(0.048, t0);
    g.gain.exponentialRampToValueAtTime(0.0008, t0 + 0.65);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + 0.68);
  });
}

// Shield counter-clang / betrayal hit
export function playShieldCounter() {
  triggerHaptic([18, 25, 22]);
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  [1318.5, 1975.5, 2637].forEach((f, i) => {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(f, now + i * 0.02);
    g.gain.setValueAtTime(0.04, now + i * 0.02);
    g.gain.exponentialRampToValueAtTime(0.0008, now + 0.35);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now + i * 0.02);
    osc.stop(now + 0.38);
  });
}

export function playGlassTap(pitch = 960) {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(pitch, now);
  osc.frequency.exponentialRampToValueAtTime(pitch * 1.12, now + 0.04);
  g.gain.setValueAtTime(0.03, now);
  g.gain.exponentialRampToValueAtTime(0.001, now + 0.065);
  osc.connect(g);
  g.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.075);
}

// Compatibility aliases
export const playCrystalReveal = playRevealBoom;
export const playNfcWake = playMetalSlam;
