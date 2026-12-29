import { BEAD_TYPES, LIGHTING_MODES } from '../data/braceletRecipes';

// =========================================================================
// Unified 60fps Procedural Natural Mineral Canvas 2D Jewelry Renderer
// Used by: Entry Exploration, DIY Atelier, Dual Pair ∞ Reveal,
// Post-Purchase NFC Sanctuary, and High-Res Editorial Export Card!
// =========================================================================

const spriteCache = new Map();

function seededRand(seed) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

// Generate & cache a rich procedural natural mineral texture sprite (128x128)
// Gives every crystal real mineral depth (ice cracks, rutile needles, phantom layers, cat's-eye sheen)
function getBeadSprite(beadId, variant = 0) {
  const key = `${beadId}_${variant % 3}`;
  if (spriteCache.has(key)) return spriteCache.get(key);

  const info = BEAD_TYPES[beadId] || BEAD_TYPES.aqua;
  const sz = 128;
  const cx = sz / 2;
  const cy = sz / 2;
  const r = 56;
  const canvas = document.createElement('canvas');
  canvas.width = sz;
  canvas.height = sz;
  const ctx = canvas.getContext('2d');
  const rng = seededRand(beadId.split('').reduce((a, c) => a + c.charCodeAt(0) * 31, 7) + variant * 97);

  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.clip();

  // 1. Base translucent mineral gradient (fixed top-left studio light source)
  const baseGrad = ctx.createRadialGradient(cx - r * 0.34, cy - r * 0.34, r * 0.08, cx, cy, r * 1.08);
  baseGrad.addColorStop(0, info.light);
  baseGrad.addColorStop(0.42, info.base);
  baseGrad.addColorStop(0.86, info.deep);
  baseGrad.addColorStop(1, '#09090D');
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, sz, sz);

  // 2. Authentic internal mineral structures
  if (info.mineralType === 'aqua') {
    // Delicate natural ice-cracks & translucent water mist
    for (let i = 0; i < 4; i += 1) {
      const gx = cx + (rng() - 0.5) * r * 0.9;
      const gy = cy + (rng() - 0.5) * r * 0.9;
      const veil = ctx.createRadialGradient(gx, gy, 2, gx, gy, 26 + rng() * 18);
      veil.addColorStop(0, 'rgba(235, 252, 255, 0.34)');
      veil.addColorStop(1, 'rgba(235, 252, 255, 0)');
      ctx.fillStyle = veil;
      ctx.fillRect(0, 0, sz, sz);
    }
    ctx.strokeStyle = 'rgba(240, 252, 255, 0.32)';
    ctx.lineWidth = 1.2;
    for (let i = 0; i < 3; i += 1) {
      const x1 = cx + (rng() - 0.5) * r * 1.2;
      const y1 = cy + (rng() - 0.5) * r * 1.2;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.quadraticCurveTo(cx + (rng() - 0.5) * 20, cy + (rng() - 0.5) * 20, x1 + (rng() - 0.5) * 44, y1 + (rng() - 0.5) * 44);
      ctx.stroke();
    }
  } else if (info.mineralType === 'moon') {
    // Ethereal blue adularescence glow inside milky moonstone
    const flash = ctx.createRadialGradient(cx + r * 0.14, cy + r * 0.12, 3, cx + r * 0.12, cy + r * 0.12, r * 0.72);
    flash.addColorStop(0, 'rgba(130, 212, 255, 0.62)');
    flash.addColorStop(0.5, 'rgba(165, 224, 255, 0.22)');
    flash.addColorStop(1, 'rgba(165, 224, 255, 0)');
    ctx.fillStyle = flash;
    ctx.fillRect(0, 0, sz, sz);
  } else if (info.mineralType === 'rose' || info.mineralType === 'strawberry') {
    // Soft silky cloud veil
    for (let i = 0; i < 5; i += 1) {
      const gx = cx + (rng() - 0.5) * r * 0.85;
      const gy = cy + (rng() - 0.5) * r * 0.85;
      const cloud = ctx.createRadialGradient(gx, gy, 2, gx, gy, 28);
      cloud.addColorStop(0, 'rgba(255, 240, 246, 0.28)');
      cloud.addColorStop(1, 'rgba(255, 240, 246, 0)');
      ctx.fillStyle = cloud;
      ctx.fillRect(0, 0, sz, sz);
    }
    if (info.mineralType === 'strawberry') {
      // Fine golden-crimson mica sparkles
      for (let i = 0; i < 24; i += 1) {
        const px = cx + (rng() - 0.5) * r * 1.4;
        const py = cy + (rng() - 0.5) * r * 1.4;
        ctx.fillStyle = i % 3 === 0 ? 'rgba(255, 224, 152, 0.72)' : 'rgba(196, 48, 92, 0.52)';
        ctx.beginPath();
        ctx.arc(px, py, 1.1 + rng() * 1.4, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (info.mineralType === 'rutilated' || info.mineralType === 'citrine') {
    // Honey warmth + fine golden rutile needles
    const warmCore = ctx.createRadialGradient(cx + 8, cy + 12, 4, cx + 8, cy + 12, r * 0.8);
    warmCore.addColorStop(0, 'rgba(255, 232, 148, 0.36)');
    warmCore.addColorStop(1, 'rgba(255, 232, 148, 0)');
    ctx.fillStyle = warmCore;
    ctx.fillRect(0, 0, sz, sz);

    const needleCount = info.mineralType === 'rutilated' ? 14 : 4;
    const baseAngle = -0.55 + (variant - 1) * 0.25;
    for (let i = 0; i < needleCount; i += 1) {
      const a = baseAngle + (rng() - 0.5) * 0.35;
      const ox = cx + (rng() - 0.5) * r * 0.9;
      const oy = cy + (rng() - 0.5) * r * 0.9;
      const len = 24 + rng() * 34;
      ctx.strokeStyle = info.vein;
      ctx.globalAlpha = 0.45 + rng() * 0.4;
      ctx.lineWidth = 0.8 + rng() * 1.1;
      ctx.beginPath();
      ctx.moveTo(ox - Math.cos(a) * len * 0.5, oy - Math.sin(a) * len * 0.5);
      ctx.lineTo(ox + Math.cos(a) * len * 0.5, oy + Math.sin(a) * len * 0.5);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  } else if (info.mineralType === 'phantom') {
    // Layered emerald moss/mountain phantom inclusions in lower half
    ctx.fillStyle = 'rgba(18, 72, 46, 0.52)';
    ctx.beginPath();
    ctx.moveTo(cx - r, cy + r * 0.18);
    ctx.quadraticCurveTo(cx - r * 0.25, cy - r * 0.16, cx + r * 0.15, cy + r * 0.12);
    ctx.quadraticCurveTo(cx + r * 0.55, cy - r * 0.08, cx + r, cy + r * 0.28);
    ctx.lineTo(cx + r, cy + r);
    ctx.lineTo(cx - r, cy + r);
    ctx.closePath();
    ctx.fill();

    for (let i = 0; i < 16; i += 1) {
      ctx.fillStyle = 'rgba(130, 232, 178, 0.26)';
      ctx.beginPath();
      ctx.arc(cx + (rng() - 0.5) * r * 1.2, cy + r * 0.15 + rng() * r * 0.7, 2 + rng() * 4, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (info.mineralType === 'obsidian') {
    // Sleek silver cat's-eye sheen band across dark mirror obsidian
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-0.42);
    const eye = ctx.createLinearGradient(-r, 0, r, 0);
    eye.addColorStop(0, 'rgba(220, 232, 248, 0)');
    eye.addColorStop(0.42, 'rgba(215, 228, 245, 0.14)');
    eye.addColorStop(0.5, 'rgba(245, 250, 255, 0.55)');
    eye.addColorStop(0.58, 'rgba(215, 228, 245, 0.14)');
    eye.addColorStop(1, 'rgba(220, 232, 248, 0)');
    ctx.fillStyle = eye;
    ctx.fillRect(-r, -r, r * 2, r * 2);
    ctx.restore();
  } else if (info.mineralType === 'clear') {
    // Crisp prism refraction caustics inside clear quartz
    const caustic = ctx.createRadialGradient(cx + r * 0.22, cy + r * 0.25, 2, cx + r * 0.22, cy + r * 0.25, r * 0.55);
    caustic.addColorStop(0, 'rgba(255, 255, 255, 0.72)');
    caustic.addColorStop(0.6, 'rgba(215, 230, 248, 0.2)');
    caustic.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = caustic;
    ctx.fillRect(0, 0, sz, sz);
  } else if (info.mineralType === 'nfc') {
    // Signature engraved champagne-gold NFC core ring
    ctx.strokeStyle = 'rgba(255, 244, 212, 0.55)';
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 4]);
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.7, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = 'rgba(255, 248, 226, 0.92)';
    ctx.font = '700 18px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('NFC', cx, cy + 1);
  }

  // 3. Bottom translucent bounce-light refraction (gives gemstones real jewel volume!)
  if (info.mineralType !== 'gold' && info.mineralType !== 'nfc' && info.mineralType !== 'obsidian') {
    const bounce = ctx.createRadialGradient(cx + r * 0.26, cy + r * 0.38, 2, cx + r * 0.22, cy + r * 0.34, r * 0.58);
    bounce.addColorStop(0, info.light);
    bounce.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.globalAlpha = 0.42;
    ctx.fillStyle = bounce;
    ctx.fillRect(0, 0, sz, sz);
    ctx.globalAlpha = 1;
  }

  // 4. Subtle Fresnel rim light
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.32)';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(cx, cy, r - 1, 0, Math.PI * 2);
  ctx.stroke();

  ctx.restore();
  spriteCache.set(key, canvas);
  return canvas;
}

// Compute 2.5D elliptical projection for a bead at slot index
export function projectBead(index, count, rotation, cx, cy, rx, ry) {
  const angle = (index / count) * Math.PI * 2 - Math.PI / 2 + rotation;
  const depth = (Math.sin(angle) + 1) / 2; // 0 = top/back, 1 = bottom/front
  return {
    index,
    angle,
    depth,
    x: cx + Math.cos(angle) * rx,
    y: cy + Math.sin(angle) * ry,
    scale: 0.82 + depth * 0.34,
  };
}

// Draw a single glossy mineral bead with fixed studio top-left specular gleam
export function drawSingleBead(ctx, beadId, x, y, radius, opts = {}) {
  const {
    variant = 0,
    lightingId = 'mist',
    highlight = false,
    dimmed = false,
    litGlow = false,
    editableRing = false,
    nudgeScale = 1,
  } = opts;
  const lighting = LIGHTING_MODES.find((l) => l.id === lightingId) || LIGHTING_MODES[0];
  const info = BEAD_TYPES[beadId] || BEAD_TYPES.aqua;
  const r = radius * nudgeScale;
  const sprite = getBeadSprite(beadId, variant);

  ctx.save();
  if (dimmed) ctx.globalAlpha = 0.32;

  // Soft contact shadow underneath bead
  ctx.save();
  ctx.fillStyle = 'rgba(0, 0, 0, 0.48)';
  ctx.beginPath();
  ctx.ellipse(x + r * 0.14, y + r * 0.28, r * 0.96, r * 0.78, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Optional aura glow (focused bead, lit ritual bead, or NFC core)
  if (highlight || litGlow || beadId === 'nfc') {
    const glowR = r * (highlight ? 1.85 : 1.55);
    const glow = ctx.createRadialGradient(x, y, r * 0.35, x, y, glowR);
    glow.addColorStop(0, beadId === 'nfc' ? 'rgba(220, 186, 120, 0.42)' : `${info.light}55`);
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(x, y, glowR, 0, Math.PI * 2);
    ctx.fill();
  }

  // Draw cached procedural mineral sprite
  ctx.drawImage(sprite, x - r * 1.14, y - r * 1.14, r * 2.28, r * 2.28);

  // Fixed studio top-left specular highlight (does NOT rotate with bead -> feels truly 3D!)
  ctx.save();
  ctx.translate(x - r * 0.34, y - r * 0.36);
  ctx.rotate(-0.58);
  ctx.fillStyle = lighting.specTint;
  ctx.globalAlpha = dimmed ? 0.25 : 0.78;
  ctx.beginPath();
  ctx.ellipse(0, 0, r * 0.28, r * 0.14, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Secondary tiny pinpoint catchlight
  ctx.fillStyle = lighting.specTint;
  ctx.globalAlpha = dimmed ? 0.2 : 0.9;
  ctx.beginPath();
  ctx.arc(x - r * 0.12, y - r * 0.54, r * 0.06, 0, Math.PI * 2);
  ctx.fill();

  // Delicate champagne-gold halo when bead is in focus or editable drop target
  if (highlight || editableRing) {
    ctx.globalAlpha = highlight ? 0.9 : 0.6;
    ctx.strokeStyle = highlight ? '#F2DFB6' : 'rgba(201, 174, 130, 0.75)';
    ctx.lineWidth = highlight ? 1.6 : 1.1;
    if (editableRing && !highlight) ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.arc(x, y, r + 3.2, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  ctx.restore();
}

// =========================================================================
// MAIN UNIFIED BRACELET SCENE RENDERER
// =========================================================================
export function renderBraceletScene(ctx, width, height, opts = {}) {
  const {
    beads = [],
    rotation = 0,
    lightingId = 'mist',
    focusBottom = true,
    editableSlots = [],
    showEditableRings = false,
    dragBeadId = null,
    dragPos = null, // { x, y } in logical canvas coords
    snapFlash = 0, // 0..1 brief spring pulse on bead drop
    nfcRipple = 0, // 0..1 expanding golden ring
    litIndices = null, // Set of lit indices (Daily Ritual)
    centerTitle = '',
    centerSub = '',
    accentHex = '#C9AE82',
    clearBg = true,
  } = opts;

  if (clearBg) ctx.clearRect(0, 0, width, height);

  const cx = width / 2;
  const cy = height / 2;
  const minSide = Math.min(width, height);
  const rx = minSide * 0.345;
  const ry = minSide * 0.295;
  const baseRadius = minSide * 0.068;
  const lighting = LIGHTING_MODES.find((l) => l.id === lightingId) || LIGHTING_MODES[0];

  // 1. Subtle studio velvet spotlight
  const spot = ctx.createRadialGradient(cx, cy, minSide * 0.04, cx, cy, minSide * 0.48);
  spot.addColorStop(0, lighting.ambient);
  spot.addColorStop(0.55, `${accentHex}16`);
  spot.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = spot;
  ctx.fillRect(0, 0, width, height);

  // 2. NFC expanding champagne ripple (when awakened)
  if (nfcRipple > 0 && nfcRipple < 1) {
    for (let k = 0; k < 2; k += 1) {
      const p = Math.min(1, Math.max(0, nfcRipple - k * 0.18));
      if (p > 0) {
        ctx.save();
        ctx.strokeStyle = `rgba(222, 194, 140, ${(1 - p) * 0.65})`;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.ellipse(cx, cy, rx * (0.45 + p * 0.85), ry * (0.45 + p * 0.85), 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    }
  }

  // 3. Delicate braided silk cord behind beads
  ctx.save();
  ctx.strokeStyle = 'rgba(224, 206, 174, 0.24)';
  ctx.lineWidth = Math.max(1.8, minSide * 0.008);
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // 4. Center whisper typography
  if (centerTitle || centerSub) {
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    if (centerSub) {
      ctx.fillStyle = 'rgba(201, 174, 130, 0.56)';
      ctx.font = `600 ${Math.round(minSide * 0.036)}px Georgia, serif`;
      ctx.fillText(centerSub, cx, cy - minSide * 0.04);
    }
    if (centerTitle) {
      ctx.fillStyle = 'rgba(242, 237, 228, 0.92)';
      ctx.font = `600 ${Math.round(minSide * 0.055)}px "Songti SC", "STSong", Georgia, serif`;
      ctx.fillText(centerTitle, cx, cy + minSide * 0.03);
    }
    ctx.restore();
  }

  // 5. Project all beads and determine bottom focus bead & drag-hover bead
  const count = beads.length || 14;
  const projected = beads.map((beadId, i) => {
    const p = projectBead(i, count, rotation, cx, cy, rx, ry);
    return { ...p, beadId };
  });

  let focusedIdx = -1;
  if (focusBottom && projected.length > 0) {
    let bestY = -Infinity;
    projected.forEach((p) => {
      if (p.y > bestY) {
        bestY = p.y;
        focusedIdx = p.index;
      }
    });
  }

  // Determine if loose bead drag is hovering near the bracelet
  let magnetSlot = -1;
  if (dragBeadId && dragPos) {
    let bestDist = Infinity;
    projected.forEach((p) => {
      if (editableSlots.includes(p.index)) {
        const d = Math.hypot(p.x - dragPos.x, p.y - dragPos.y);
        if (d < bestDist && d < minSide * 0.24) {
          bestDist = d;
          magnetSlot = p.index;
        }
      }
    });
  }

  // Sort back-to-front by Y for authentic 2.5D overlap
  const sorted = [...projected].sort((a, b) => a.y - b.y);

  sorted.forEach((p) => {
    const isGold = p.beadId === 'gold';
    const isNfc = p.beadId === 'nfc';
    const isEditable = editableSlots.includes(p.index);
    const isFocus = focusBottom && p.index === focusedIdx;
    const isLit = litIndices ? litIndices.has(p.index) : false;

    let r = baseRadius * p.scale;
    if (isGold) r *= 0.64;
    if (isNfc) r *= 1.18;

    // Subtle spring nudge when a bead snaps into place or during drag hover
    let nudge = 1;
    if (snapFlash > 0 && isEditable) {
      nudge = 1 + Math.sin(snapFlash * Math.PI) * 0.14;
    }
    if (isFocus && !dragBeadId) {
      nudge *= 1.07;
    }

    const effectiveBead = magnetSlot !== -1 && isEditable ? dragBeadId : p.beadId;

    drawSingleBead(ctx, effectiveBead, p.x, p.y, r, {
      variant: p.index,
      lightingId,
      highlight: isFocus || (magnetSlot !== -1 && isEditable),
      editableRing: showEditableRings && isEditable,
      litGlow: isLit,
      nudgeScale: nudge,
    });
  });

  // 6. Floating dragged bead lifted slightly above fingertip
  if (dragBeadId && dragPos) {
    drawSingleBead(ctx, dragBeadId, dragPos.x, dragPos.y - 26, baseRadius * 1.32, {
      variant: 1,
      lightingId,
      highlight: true,
    });
  }

  return { focusedIdx, projected };
}

// =========================================================================
// PLAY 03: DUAL INTERLOCKING ∞ (INFINITY) BRACELETS CINEMATIC RENDERER
// progress: 0 -> 1 over 2.6 seconds
// =========================================================================
export function renderPairInfinityScene(ctx, width, height, opts = {}) {
  const {
    leftBeads = [],
    rightBeads = [],
    progress = 1,
    lightingId = 'moonlight',
    leftColor = '#73CBE6',
    rightColor = '#63CE9B',
    clearBg = true,
  } = opts;

  if (clearBg) ctx.clearRect(0, 0, width, height);

  const cx = width / 2;
  const cy = height / 2;
  const minSide = Math.min(width, height);
  const loopRx = width * 0.215;
  const loopRy = height * 0.285;
  const beadR = minSide * 0.048;

  // Dual velvet aura glow
  const gLeft = ctx.createRadialGradient(cx - loopRx * 0.8, cy, 4, cx - loopRx * 0.8, cy, minSide * 0.52);
  gLeft.addColorStop(0, `${leftColor}30`);
  gLeft.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = gLeft;
  ctx.fillRect(0, 0, width, height);

  const gRight = ctx.createRadialGradient(cx + loopRx * 0.8, cy, 4, cx + loopRx * 0.8, cy, minSide * 0.52);
  gRight.addColorStop(0, `${rightColor}30`);
  gRight.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = gRight;
  ctx.fillRect(0, 0, width, height);

  // Stage A (0..0.32): Two hero crystals approach each other from left & right
  if (progress < 0.32) {
    const t = progress / 0.32;
    const ease = 1 - Math.pow(1 - t, 3);
    const offset = (1 - ease) * (width * 0.28) + beadR * 1.1;
    drawSingleBead(ctx, leftBeads[0] || 'aqua', cx - offset, cy, beadR * 1.65, { lightingId, highlight: true });
    drawSingleBead(ctx, rightBeads[0] || 'phantom', cx + offset, cy, beadR * 1.65, { lightingId, highlight: true });
    if (t > 0.7) {
      const spark = (t - 0.7) / 0.3;
      ctx.save();
      ctx.strokeStyle = `rgba(240, 214, 160, ${spark * 0.9})`;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(cx, cy - spark * height * 0.26);
      ctx.lineTo(cx, cy + spark * height * 0.26);
      ctx.stroke();
      ctx.restore();
    }
    return;
  }

  // Stage B (0.32..1.0): Both crystals unfold into full bracelets & interlock into ∞
  const unfold = Math.min(1, (progress - 0.32) / 0.55);
  const easeUnfold = 1 - Math.pow(1 - unfold, 3);
  const interlock = Math.min(1, Math.max(0, (progress - 0.55) / 0.45));
  const easeInterlock = 1 - Math.pow(1 - interlock, 3);

  // Center distance narrows slightly to interlock neatly into ∞
  const centerShift = loopRx * (1.18 - easeInterlock * 0.34);
  const curRx = loopRx * (0.2 + easeUnfold * 0.8);
  const curRy = loopRy * (0.2 + easeUnfold * 0.8);

  const leftCx = cx - centerShift;
  const rightCx = cx + centerShift;

  // Fine gold silk cords
  ctx.save();
  ctx.strokeStyle = `rgba(215, 190, 146, ${0.28 * easeUnfold})`;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.ellipse(leftCx, cy, curRx, curRy, -0.08, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(rightCx, cy, curRx, curRy, 0.08, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // Gather beads from both loops and interleave depth cleanly so they truly interlock!
  const allBeads = [];
  const count = 14;
  for (let i = 0; i < count; i += 1) {
    const aL = (i / count) * Math.PI * 2 - Math.PI / 2;
    const xL = leftCx + Math.cos(aL) * curRx;
    const yL = cy + Math.sin(aL) * curRy;
    // Left bracelet passes OVER on top intersection, UNDER on bottom intersection -> true ∞ weave!
    const zL = Math.sin(aL) + (xL > cx - curRx * 0.25 && yL < cy ? 1.2 : 0);
    allBeads.push({ beadId: leftBeads[i] || 'aqua', x: xL, y: yL, z: zL, variant: i });

    const aR = (i / count) * Math.PI * 2 - Math.PI / 2;
    const xR = rightCx + Math.cos(aR) * curRx;
    const yR = cy + Math.sin(aR) * curRy;
    const zR = Math.sin(aR) + (xR < cx + curRx * 0.25 && yR > cy ? 1.2 : 0);
    allBeads.push({ beadId: rightBeads[i] || 'phantom', x: xR, y: yR, z: zR, variant: i + 3 });
  }

  allBeads.sort((a, b) => a.z - b.z);
  allBeads.forEach((b) => {
    const isGold = b.beadId === 'gold';
    const isNfc = b.beadId === 'nfc';
    let r = beadR * (0.86 + ((b.y - (cy - curRy)) / (curRy * 2 + 1)) * 0.24);
    if (isGold) r *= 0.65;
    if (isNfc) r *= 1.12;
    drawSingleBead(ctx, b.beadId, b.x, b.y, r, { variant: b.variant, lightingId });
  });

  // Subtle champagne-gold gleam passing through the ∞ crossing point at climax
  if (interlock > 0.35) {
    const gleamAlpha = Math.sin(((interlock - 0.35) / 0.65) * Math.PI) * 0.85;
    ctx.save();
    const beam = ctx.createRadialGradient(cx, cy, 1, cx, cy, minSide * 0.16);
    beam.addColorStop(0, `rgba(255, 244, 214, ${gleamAlpha})`);
    beam.addColorStop(1, 'rgba(255, 244, 214, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.arc(cx, cy, minSide * 0.16, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}
