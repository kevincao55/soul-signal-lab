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

// Crisp jade-stone click for tactile dial scroll
export function playTick(pitch = 780) {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(pitch, now);
  osc.frequency.exponentialRampToValueAtTime(pitch * 0.62, now + 0.032);
  gain.gain.setValueAtTime(0.04, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.038);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.04);
}

export function playTap() {
  playTick(720);
}

// Rising celestial harmonic pulse during hold-to-charge vortex
export function playChargePulse(progress01) {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  const base = 220 + progress01 * 480;
  [base, base * 1.5].forEach((freq, idx) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = idx === 0 ? 'sine' : 'triangle';
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(idx === 0 ? 0.05 : 0.025, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.18);
  });
}

// Golden supernova singing-bowl chord on card reveal (Pentatonic D-major shimmer!)
export function playSupernovaReveal() {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;

  // Deep temple gong/sub-bass impact
  const sub = ctx.createOscillator();
  const subG = ctx.createGain();
  sub.type = 'sine';
  sub.frequency.setValueAtTime(146.83, now);
  sub.frequency.exponentialRampToValueAtTime(73.42, now + 0.55);
  subG.gain.setValueAtTime(0.14, now);
  subG.gain.exponentialRampToValueAtTime(0.001, now + 0.65);
  sub.connect(subG);
  subG.connect(ctx.destination);
  sub.start(now);
  sub.stop(now + 0.68);

  // Shimmering Chinese pentatonic arpeggio (D4, F#4, A4, B4, D5, F#5)
  const notes = [293.66, 369.99, 440, 493.88, 587.33, 739.99];
  notes.forEach((freq, i) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    const t0 = now + i * 0.045;
    osc.frequency.setValueAtTime(freq, t0);
    gain.gain.setValueAtTime(0.001, t0);
    gain.gain.linearRampToValueAtTime(0.055, t0 + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.9);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + 0.95);
  });
}

// Silky 3D card flip chime
export function playCardFlip() {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  [587.33, 880].forEach((freq, i) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    const t0 = now + i * 0.05;
    osc.frequency.setValueAtTime(freq, t0);
    gain.gain.setValueAtTime(0.04, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.25);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + 0.28);
  });
}
