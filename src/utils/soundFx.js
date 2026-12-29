// Luxury Crystalline Glass Chime, Tactile Bead-Crossing Click & NFC Seal Audio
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

// Ultra-restrained crystal bead-on-bead tick while spinning (盘珠触感)
export function playBeadTick(speed = 1) {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  const clamped = Math.min(4, Math.max(0.4, Math.abs(speed)));
  const baseFreq = 1320 + clamped * 165 + (Math.random() - 0.5) * 60;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(baseFreq, now);
  osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.78, now + 0.028);

  const vol = Math.min(0.036, 0.014 + clamped * 0.0055);
  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(vol, now + 0.003);
  gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.034);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.04);
}

// Crisp glass settle click when a bead snaps to center focus or drops into DIY slot
export function playBeadSnap(pitch = 1120) {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  [pitch, pitch * 1.498].forEach((freq, idx) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    const t0 = now + idx * 0.018;
    osc.frequency.setValueAtTime(freq, t0);
    osc.frequency.exponentialRampToValueAtTime(freq * 1.04, t0 + 0.09);
    gain.gain.setValueAtTime(0.001, t0);
    gain.gain.linearRampToValueAtTime(idx === 0 ? 0.042 : 0.022, t0 + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0008, t0 + 0.14);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + 0.16);
  });
}

export function playGlassTap(pitch = 980) {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(pitch, now);
  osc.frequency.exponentialRampToValueAtTime(pitch * 1.14, now + 0.045);
  gain.gain.setValueAtTime(0.032, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.075);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.085);
}

// Restrained luxury 2-tone crystalline NFC wake chime
export function playNfcWake() {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  [1046.5, 1567.98].forEach((freq, i) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    const t0 = now + i * 0.095;
    osc.frequency.setValueAtTime(freq, t0);
    gain.gain.setValueAtTime(0.001, t0);
    gain.gain.linearRampToValueAtTime(0.055, t0 + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.42);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + 0.46);
  });
}

// Ethereal crystal refraction chord when dual reveal or infinity pair unlocks
export function playCrystalReveal() {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  [523.25, 659.25, 783.99, 1174.66].forEach((freq, i) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    const t0 = now + i * 0.065;
    osc.frequency.setValueAtTime(freq, t0);
    gain.gain.setValueAtTime(0.001, t0);
    gain.gain.linearRampToValueAtTime(0.042, t0 + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.72);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + 0.76);
  });
}

// Delicate golden shimmer when sealing hand-drawn signature into NFC core
export function playGoldSeal() {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  [880, 1108.73, 1318.51, 1760].forEach((freq, i) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    const t0 = now + i * 0.055;
    osc.frequency.setValueAtTime(freq, t0);
    gain.gain.setValueAtTime(0.001, t0);
    gain.gain.linearRampToValueAtTime(0.032, t0 + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0008, t0 + 0.62);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + 0.65);
  });
}
