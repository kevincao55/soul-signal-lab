// Luxury Crystalline ASMR Audio Engine + Safe Haptic Feedback
// Includes: Mining Gravel Scratch, Water Rinse Droplet, Geode Crack Reveal,
// Elastic Cord Bead Threading Clink, Metal Charm Tinkle, Shuffle Cascade & NFC Chime.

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

export function triggerHaptic(pattern = 12) {
  try {
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate(pattern);
    }
  } catch {
    // ignore unsupported browsers
  }
}

// ASMR mineral dust brushing sound during wet-wash excavation
let lastScratchAt = 0;
export function playScratchGrain(progress = 0) {
  const ctx = getCtx();
  if (!ctx) return;
  const nowMs = performance.now();
  if (nowMs - lastScratchAt < 48) return;
  lastScratchAt = nowMs;

  const now = ctx.currentTime;
  const bufferSize = Math.floor(ctx.sampleRate * 0.032);
  const buf = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < bufferSize; i += 1) {
    data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
  }

  const noise = ctx.createBufferSource();
  noise.buffer = buf;

  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(1600 + progress * 1800, now);
  filter.Q.setValueAtTime(2.6, now);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.035, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.032);

  noise.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  noise.start(now);

  // Subtle crystalline water droplet ping as stone becomes cleaner!
  if (progress > 0.25 && Math.random() < 0.45) {
    const osc = ctx.createOscillator();
    const g2 = ctx.createGain();
    osc.type = 'sine';
    const freq = 980 + progress * 720 + Math.random() * 240;
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(freq * 1.32, now + 0.055);
    g2.gain.setValueAtTime(0.02, now);
    g2.gain.exponentialRampToValueAtTime(0.0008, now + 0.065);
    osc.connect(g2);
    g2.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.07);
  }
}

// Dramatic crystalline crack & shimmer when the geode breaks open!
export function playGeodeCrack() {
  triggerHaptic([18, 30, 28]);
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  [587.33, 880, 1174.66, 1760, 2349.32].forEach((freq, i) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = i < 2 ? 'triangle' : 'sine';
    const t0 = now + i * 0.045;
    osc.frequency.setValueAtTime(freq, t0);
    gain.gain.setValueAtTime(0.001, t0);
    gain.gain.linearRampToValueAtTime(0.052 - i * 0.006, t0 + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0008, t0 + 0.72);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + 0.76);
  });
}

// Crisp glass-on-glass bead click when threading onto elastic cord or placing a bead
export function playBeadSnap(pitch = 1180) {
  triggerHaptic(10);
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  [pitch, pitch * 1.498].forEach((freq, idx) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    const t0 = now + idx * 0.022;
    osc.frequency.setValueAtTime(freq, t0);
    osc.frequency.exponentialRampToValueAtTime(freq * 1.05, t0 + 0.08);
    gain.gain.setValueAtTime(0.001, t0);
    gain.gain.linearRampToValueAtTime(idx === 0 ? 0.048 : 0.024, t0 + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.0008, t0 + 0.14);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + 0.16);
  });
}

// Delicate silver charm tinkle when attaching or swinging a charm
export function playCharmTinkle() {
  triggerHaptic(8);
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  [2093, 2637, 3135.96].forEach((freq, idx) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    const t0 = now + idx * 0.032;
    osc.frequency.setValueAtTime(freq, t0);
    gain.gain.setValueAtTime(0.001, t0);
    gain.gain.linearRampToValueAtTime(0.026, t0 + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0006, t0 + 0.28);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + 0.3);
  });
}

// Cascading glass beads sound when user clicks "锁珠重搭" (Lock & Shuffle!)
export function playShuffleCascade() {
  triggerHaptic([10, 20, 10]);
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  [987.77, 1174.66, 1318.51, 1567.98, 1760].forEach((freq, idx) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    const t0 = now + idx * 0.038;
    osc.frequency.setValueAtTime(freq, t0);
    gain.gain.setValueAtTime(0.001, t0);
    gain.gain.linearRampToValueAtTime(0.032, t0 + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0008, t0 + 0.12);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + 0.14);
  });
}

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
  const vol = Math.min(0.034, 0.014 + clamped * 0.005);
  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(vol, now + 0.003);
  gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.034);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.04);
}

export function playGlassTap(pitch = 1020) {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(pitch, now);
  osc.frequency.exponentialRampToValueAtTime(pitch * 1.14, now + 0.042);
  gain.gain.setValueAtTime(0.028, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.072);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.08);
}

export function playNfcWake() {
  triggerHaptic([14, 24, 18]);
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
    gain.gain.linearRampToValueAtTime(0.052, t0 + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.42);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + 0.46);
  });
}

export function playCrystalReveal() {
  triggerHaptic([15, 25, 20]);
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
    gain.gain.linearRampToValueAtTime(0.04, t0 + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.7);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + 0.74);
  });
}

export function playGoldSeal() {
  playGeodeCrack();
}
