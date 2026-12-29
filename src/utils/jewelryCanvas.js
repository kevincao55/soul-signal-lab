import { BEAD_CATALOG, CHARM_CATALOG } from '../data/materialCatalog';

// =========================================================================
// Sunlit Luxury Jewelry Studio Canvas Renderer (Warm Limestone & Midnight Velvet)
// - Translucent colored caustic shadows cast onto tray & skin!
// - Variable 8mm vs 10mm Hero Bead diameters
// - Ornate S925 filigree spacers + subtle engraved gold NFC bead (NO ugly "NFC" letters!)
// - Real swinging S925 dangling charms (Bow, Peace Buckle, Lucky Cat, Engraved Tag)
// - Editorial Wrist Try-On Scene Renderer (White Shirt / Cozy Knit / Evening Velvet)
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

function getCrystalSprite(beadId, variant = 0) {
  const key = `${beadId}_${variant % 4}`;
  if (spriteCache.has(key)) return spriteCache.get(key);

  const info = BEAD_CATALOG[beadId] || BEAD_CATALOG.aqua_8;
  const sz = 160;
  const cx = sz / 2;
  const cy = sz / 2;
  const r = 70;
  const canvas = document.createElement('canvas');
  canvas.width = sz;
  canvas.height = sz;
  const ctx = canvas.getContext('2d');
  const rng = seededRand(beadId.split('').reduce((a, c) => a + c.charCodeAt(0) * 37, 13) + variant * 101);

  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.clip();

  // Translucent mineral body
  const baseGrad = ctx.createRadialGradient(cx - r * 0.34, cy - r * 0.34, r * 0.06, cx, cy, r * 1.08);
  baseGrad.addColorStop(0, info.light);
  baseGrad.addColorStop(0.42, info.base);
  baseGrad.addColorStop(0.86, info.deep);
  baseGrad.addColorStop(1, '#121218');
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, sz, sz);

  // Subtle translucent drill-hole cord refraction line running horizontally through real crystal beads!
  if (info.mineralType !== 'labradorite') {
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(cx - r, cy);
    ctx.lineTo(cx + r, cy);
    ctx.stroke();
  }

  // Authentic mineral optical inclusions
  if (info.mineralType === 'aqua') {
    for (let i = 0; i < 5; i += 1) {
      const gx = cx + (rng() - 0.5) * r * 0.9;
      const gy = cy + (rng() - 0.5) * r * 0.9;
      const veil = ctx.createRadialGradient(gx, gy, 2, gx, gy, 32);
      veil.addColorStop(0, 'rgba(240, 253, 255, 0.42)');
      veil.addColorStop(1, 'rgba(240, 253, 255, 0)');
      ctx.fillStyle = veil;
      ctx.fillRect(0, 0, sz, sz);
    }
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.36)';
    ctx.lineWidth = 1.4;
    for (let i = 0; i < 4; i += 1) {
      const x1 = cx + (rng() - 0.5) * r;
      const y1 = cy + (rng() - 0.5) * r;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.quadraticCurveTo(cx, cy, x1 + (rng() - 0.5) * 54, y1 + (rng() - 0.5) * 54);
      ctx.stroke();
    }
  } else if (info.mineralType === 'moon') {
    const sheen = ctx.createRadialGradient(cx + r * 0.16, cy + r * 0.14, 4, cx + r * 0.14, cy + r * 0.12, r * 0.78);
    sheen.addColorStop(0, 'rgba(116, 206, 255, 0.75)');
    sheen.addColorStop(0.45, 'rgba(162, 224, 255, 0.28)');
    sheen.addColorStop(1, 'rgba(162, 224, 255, 0)');
    ctx.fillStyle = sheen;
    ctx.fillRect(0, 0, sz, sz);
  } else if (info.mineralType === 'labradorite') {
    // Dramatic aurora blue-teal flash inside smoked grey mineral!
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-0.45 + variant * 0.12);
    const aurora = ctx.createLinearGradient(-r, -10, r, 24);
    aurora.addColorStop(0, 'rgba(30, 42, 62, 0)');
    aurora.addColorStop(0.32, 'rgba(72, 185, 255, 0.35)');
    aurora.addColorStop(0.5, 'rgba(145, 232, 255, 0.85)');
    aurora.addColorStop(0.68, 'rgba(84, 226, 214, 0.32)');
    aurora.addColorStop(1, 'rgba(30, 42, 62, 0)');
    ctx.fillStyle = aurora;
    ctx.fillRect(-r, -r, r * 2, r * 2);
    ctx.restore();
  } else if (info.mineralType === 'rose' || info.mineralType === 'strawberry') {
    for (let i = 0; i < 6; i += 1) {
      const gx = cx + (rng() - 0.5) * r * 0.9;
      const gy = cy + (rng() - 0.5) * r * 0.9;
      const cloud = ctx.createRadialGradient(gx, gy, 3, gx, gy, 34);
      cloud.addColorStop(0, 'rgba(255, 242, 247, 0.34)');
      cloud.addColorStop(1, 'rgba(255, 242, 247, 0)');
      ctx.fillStyle = cloud;
      ctx.fillRect(0, 0, sz, sz);
    }
    if (info.mineralType === 'strawberry') {
      for (let i = 0; i < 34; i += 1) {
        const px = cx + (rng() - 0.5) * r * 1.4;
        const py = cy + (rng() - 0.5) * r * 1.4;
        ctx.fillStyle = i % 3 === 0 ? 'rgba(255, 226, 152, 0.86)' : 'rgba(202, 46, 94, 0.58)';
        ctx.beginPath();
        ctx.arc(px, py, 1.3 + rng() * 1.7, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (info.mineralType === 'rutilated' || info.mineralType === 'citrine') {
    const needles = info.mineralType === 'rutilated' ? 18 : 4;
    const baseAngle = -0.52 + (variant - 1) * 0.18;
    for (let i = 0; i < needles; i += 1) {
      const a = baseAngle + (rng() - 0.5) * 0.25;
      const ox = cx + (rng() - 0.5) * r * 0.95;
      const oy = cy + (rng() - 0.5) * r * 0.95;
      const len = 32 + rng() * 44;
      ctx.strokeStyle = info.vein;
      ctx.globalAlpha = 0.52 + rng() * 0.42;
      ctx.lineWidth = 1.1 + rng() * 1.4;
      ctx.beginPath();
      ctx.moveTo(ox - Math.cos(a) * len * 0.5, oy - Math.sin(a) * len * 0.5);
      ctx.lineTo(ox + Math.cos(a) * len * 0.5, oy + Math.sin(a) * len * 0.5);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  } else if (info.mineralType === 'phantom') {
    ctx.fillStyle = 'rgba(18, 76, 48, 0.58)';
    ctx.beginPath();
    ctx.moveTo(cx - r, cy + r * 0.16);
    ctx.quadraticCurveTo(cx - r * 0.25, cy - r * 0.18, cx + r * 0.18, cy + r * 0.12);
    ctx.quadraticCurveTo(cx + r * 0.55, cy - r * 0.08, cx + r, cy + r * 0.26);
    ctx.lineTo(cx + r, cy + r);
    ctx.lineTo(cx - r, cy + r);
    ctx.closePath();
    ctx.fill();
  } else if (info.mineralType === 'clear') {
    const caustic = ctx.createRadialGradient(cx + r * 0.22, cy + r * 0.25, 3, cx + r * 0.22, cy + r * 0.25, r * 0.62);
    caustic.addColorStop(0, 'rgba(255, 255, 255, 0.85)');
    caustic.addColorStop(0.6, 'rgba(220, 236, 252, 0.22)');
    caustic.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = caustic;
    ctx.fillRect(0, 0, sz, sz);
  }

  // Translucent lower internal bounce refraction (the key to making glass/crystal look REAL!)
  const bounce = ctx.createRadialGradient(cx + r * 0.24, cy + r * 0.38, 4, cx + r * 0.22, cy + r * 0.34, r * 0.64);
  bounce.addColorStop(0, info.light);
  bounce.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.globalAlpha = 0.48;
  ctx.fillStyle = bounce;
  ctx.fillRect(0, 0, sz, sz);
  ctx.globalAlpha = 1;

  // Crisp glossy Fresnel rim
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.46)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(cx, cy, r - 1.2, 0, Math.PI * 2);
  ctx.stroke();

  ctx.restore();
  spriteCache.set(key, canvas);
  return canvas;
}

// Draw a realistic translucent crystal bead with colored caustic shadow on tray/skin
export function drawCrystalBead(ctx, beadId, x, y, radius, opts = {}) {
  const {
    variant = 0,
    lightAngle = -0.65,
    selected = false,
    locked = false,
    isFriend = false,
    surface = 'tray', // 'tray' (warm cream limestone) | 'velvet' (dark studio)
    scaleBoost = 1,
  } = opts;
  const info = BEAD_CATALOG[beadId] || BEAD_CATALOG.aqua_8;
  const r = radius * scaleBoost;
  const sprite = getCrystalSprite(beadId, variant);

  ctx.save();

  // 1. Real colored caustic light shadow cast onto warm tray or skin!
  const sx = x + Math.cos(lightAngle + Math.PI) * r * 0.26;
  const sy = y + Math.sin(lightAngle + Math.PI) * r * 0.32 + r * 0.16;

  ctx.fillStyle = surface === 'tray' ? 'rgba(42, 34, 28, 0.22)' : 'rgba(0, 0, 0, 0.56)';
  ctx.beginPath();
  ctx.ellipse(sx, sy, r * 0.96, r * 0.82, 0, 0, Math.PI * 2);
  ctx.fill();

  // Colored crystal light pass-through caustic!
  const caust = ctx.createRadialGradient(sx + r * 0.15, sy + r * 0.1, 1, sx + r * 0.15, sy + r * 0.1, r * 1.15);
  caust.addColorStop(0, info.caustic || 'rgba(200,220,255,0.32)');
  caust.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = caust;
  ctx.beginPath();
  ctx.arc(sx + r * 0.15, sy + r * 0.1, r * 1.15, 0, Math.PI * 2);
  ctx.fill();

  // 2. Cached procedural mineral sprite
  ctx.drawImage(sprite, x - r * 1.14, y - r * 1.14, r * 2.28, r * 2.28);

  // 3. Dynamic window-light specular reflection (shifts subtly with lightAngle!)
  const hx = x + Math.cos(lightAngle) * r * 0.44;
  const hy = y + Math.sin(lightAngle) * r * 0.44;
  ctx.save();
  ctx.translate(hx, hy);
  ctx.rotate(lightAngle + Math.PI / 2);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
  ctx.beginPath();
  ctx.ellipse(0, 0, r * 0.3, r * 0.15, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Pinpoint glass sparkle
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(hx + r * 0.16, hy - r * 0.16, r * 0.065, 0, Math.PI * 2);
  ctx.fill();

  // 4. Selection / Locked / Friend-Gifted subtle indicators
  if (selected) {
    ctx.strokeStyle = surface === 'tray' ? '#B98C47' : '#F3DEB4';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(x, y, r + 4.5, 0, Math.PI * 2);
    ctx.stroke();
  }

  if (locked) {
    ctx.fillStyle = surface === 'tray' ? '#2A231E' : '#F2DFB8';
    ctx.beginPath();
    ctx.arc(x + r * 0.72, y - r * 0.72, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = surface === 'tray' ? '#F8F3EA' : '#181410';
    ctx.font = '700 8px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('锁', x + r * 0.72, y - r * 0.72 + 0.5);
  } else if (isFriend) {
    ctx.fillStyle = '#D96D8C';
    ctx.beginPath();
    ctx.arc(x + r * 0.72, y - r * 0.72, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFF';
    ctx.font = '700 8px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('友', x + r * 0.72, y - r * 0.72 + 0.5);
  }

  ctx.restore();
}

// Draw ornate champagne-gold filigree metal spacer disc between beads
function drawMetalSpacer(ctx, x, y, tangentAngle, scale = 1, style = 'filigree') {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tangentAngle);
  const w = (style === 'starlight' ? 7.5 : 5.5) * scale;
  const h = (style === 'starlight' ? 16 : 19) * scale;

  const grad = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
  grad.addColorStop(0, '#FFF6DA');
  grad.addColorStop(0.45, '#DFBC75');
  grad.addColorStop(0.85, '#926A27');
  grad.addColorStop(1, '#5D4011');

  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.roundRect(-w / 2, -h / 2, w, h, w / 2);
  ctx.fill();

  ctx.strokeStyle = 'rgba(255, 248, 224, 0.7)';
  ctx.lineWidth = 0.8;
  ctx.stroke();
  ctx.restore();
}

// Draw subtle luxury engraved champagne-gold NFC clasp bead (looks like Cartier/Van Cleef, NOT electronics!)
function drawNfcGoldClasp(ctx, x, y, r) {
  ctx.save();
  ctx.fillStyle = 'rgba(30, 24, 18, 0.25)';
  ctx.beginPath();
  ctx.ellipse(x + 2, y + 4, r * 0.95, r * 0.8, 0, 0, Math.PI * 2);
  ctx.fill();

  const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.35, 1, x, y, r);
  g.addColorStop(0, '#FFF9E6');
  g.addColorStop(0.42, '#E5C27A');
  g.addColorStop(0.85, '#9A6F26');
  g.addColorStop(1, '#4C330B');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();

  // Subtle 4-point celestial star engraving
  ctx.strokeStyle = 'rgba(255, 250, 232, 0.72)';
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(x, y - r * 0.48);
  ctx.lineTo(x, y + r * 0.48);
  ctx.moveTo(x - r * 0.48, y);
  ctx.lineTo(x + r * 0.48, y);
  ctx.stroke();
  ctx.restore();
}

// Draw real swinging S925 dangling charm hanging from Hero Bead!
export function drawDanglingCharm(ctx, charmId, anchorX, anchorY, swingAngle = 0, engraving = '', scale = 1) {
  if (!charmId || charmId === 'none') return;
  ctx.save();
  ctx.translate(anchorX, anchorY);
  ctx.rotate(swingAngle);
  ctx.scale(scale, scale);

  // Jump ring connector
  ctx.strokeStyle = '#DFBC75';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 6, 4.5, 0, Math.PI * 2);
  ctx.stroke();

  const metalGrad = ctx.createLinearGradient(-16, 10, 16, 38);
  metalGrad.addColorStop(0, '#FFF9E8');
  metalGrad.addColorStop(0.48, '#E3C380');
  metalGrad.addColorStop(1, '#986F28');

  ctx.shadowColor = 'rgba(30, 22, 16, 0.28)';
  ctx.shadowBlur = 7;
  ctx.shadowOffsetY = 4;

  if (charmId === 'bow') {
    // Delicate S925 ribbon bow charm!
    ctx.strokeStyle = metalGrad;
    ctx.fillStyle = metalGrad;
    ctx.lineWidth = 2.6;
    // Left & right ribbon loops
    ctx.beginPath();
    ctx.ellipse(-10, 18, 9, 5.2, -0.32, 0, Math.PI * 2);
    ctx.ellipse(10, 18, 9, 5.2, 0.32, 0, Math.PI * 2);
    ctx.stroke();
    // Ribbon tails
    ctx.beginPath();
    ctx.moveTo(-2, 20);
    ctx.quadraticCurveTo(-7, 29, -11, 35);
    ctx.moveTo(2, 20);
    ctx.quadraticCurveTo(7, 29, 11, 35);
    ctx.stroke();
    // Center knot
    ctx.beginPath();
    ctx.arc(0, 18, 3.6, 0, Math.PI * 2);
    ctx.fill();
  } else if (charmId === 'peace') {
    // Translucent Moonstone Peace Buckle with gold rim
    const jade = ctx.createRadialGradient(-4, 20, 2, 0, 24, 14);
    jade.addColorStop(0, '#FFFFFF');
    jade.addColorStop(0.55, '#D7ECF8');
    jade.addColorStop(1, '#7CA2BE');
    ctx.fillStyle = jade;
    ctx.beginPath();
    ctx.arc(0, 24, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = metalGrad;
    ctx.lineWidth = 2.4;
    ctx.stroke();
    // Center cutout hole
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(0, 24, 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalCompositeOperation = 'source-over';
    ctx.strokeStyle = metalGrad;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(0, 24, 4.2, 0, Math.PI * 2);
    ctx.stroke();
  } else if (charmId === 'cat') {
    // Sculpted gold Lucky Cat silhouette charm
    ctx.fillStyle = metalGrad;
    ctx.beginPath();
    ctx.arc(0, 25, 11, 0, Math.PI * 2);
    ctx.fill();
    // Cute cat ears
    ctx.beginPath();
    ctx.moveTo(-9, 19);
    ctx.lineTo(-10, 11);
    ctx.lineTo(-3, 15);
    ctx.moveTo(9, 19);
    ctx.lineTo(10, 11);
    ctx.lineTo(3, 15);
    ctx.fill();
    // Delicate eyes & smile
    ctx.strokeStyle = '#5C3F12';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(-3.5, 24, 1.6, Math.PI, 0);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(3.5, 24, 1.6, Math.PI, 0);
    ctx.stroke();
    // Tiny red lucky bell dot
    ctx.fillStyle = '#D9546A';
    ctx.beginPath();
    ctx.arc(0, 32, 2.2, 0, Math.PI * 2);
    ctx.fill();
  } else if (charmId === 'tag') {
    // Mirror-polished engraved oval silver-gilt tag!
    ctx.fillStyle = metalGrad;
    ctx.beginPath();
    ctx.roundRect(-16, 12, 32, 19, 9);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.6)';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.shadowColor = 'transparent';
    ctx.fillStyle = '#4A310B';
    ctx.font = '700 8.5px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText((engraving || 'LUME').slice(0, 6), 0, 22);
  }

  ctx.restore();
}

// =========================================================================
// MAIN WORKSHOP TRAY RENDERER (Editable 15–18 Independent Bead Bracelet)
// =========================================================================
export function renderWorkshopBracelet(ctx, width, height, opts = {}) {
  const {
    beads = [],
    rotation = 0,
    selectedSlot = -1,
    emptyCoopSlot = -1, // glowing empty slot for Play 04 ("最后一颗留给你")!
    charmId = 'none',
    spacerId = 'minimal',
    engraving = '',
    surface = 'tray', // 'tray' (sunlit limestone) | 'velvet' (dark)
    swingAngle = 0,
    pulseSlot = -1,
    pulseAmount = 0,
    lightAngle = -0.68,
    visibleCount = 999, // used for NFC timelapse replay (beads snapping in one by one!)
    clearBg = true,
  } = opts;

  if (clearBg) ctx.clearRect(0, 0, width, height);

  const cx = width / 2;
  const cy = height * 0.47;
  const minSide = Math.min(width, height);
  const rx = minSide * 0.34;
  const ry = minSide * 0.31;

  // 1. Luxury studio tray surface (Sunlit Cream Alabaster Tray vs Midnight Velvet!)
  if (surface === 'tray') {
    const trayBg = ctx.createRadialGradient(cx - 30, cy - 30, 20, cx, cy, minSide * 0.56);
    trayBg.addColorStop(0, '#FCF8F2');
    trayBg.addColorStop(0.62, '#EFE6DA');
    trayBg.addColorStop(1, '#DFD3C3');
    ctx.fillStyle = trayBg;
    ctx.fillRect(0, 0, width, height);

    // Subtle sculpted circular ceramic jewelry dish bevel
    ctx.save();
    ctx.strokeStyle = 'rgba(182, 162, 138, 0.35)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(cx, cy, minSide * 0.455, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(cx, cy, minSide * 0.445, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  } else {
    const darkBg = ctx.createRadialGradient(cx, cy, 16, cx, cy, minSide * 0.56);
    darkBg.addColorStop(0, '#1D1A24');
    darkBg.addColorStop(0.65, '#110F16');
    darkBg.addColorStop(1, '#09080C');
    ctx.fillStyle = darkBg;
    ctx.fillRect(0, 0, width, height);
  }

  // 2. Translucent elastic jewelry cord
  ctx.save();
  ctx.strokeStyle = surface === 'tray' ? 'rgba(155, 138, 120, 0.32)' : 'rgba(232, 212, 176, 0.28)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // 3. Project every independent bead slot around the loop (index 0 starts at bottom front PI/2!)
  const count = beads.length || 16;
  const projected = beads.map((slot, idx) => {
    const angle = (idx / count) * Math.PI * 2 + Math.PI / 2 + rotation;
    const x = cx + Math.cos(angle) * rx;
    const y = cy + Math.sin(angle) * ry;
    const info = BEAD_CATALOG[slot.beadId] || BEAD_CATALOG.clear_8;
    const baseR = minSide * (info.mm >= 10 || idx === 0 ? 0.068 : 0.056);
    return {
      idx,
      angle,
      x,
      y,
      r: baseR,
      slot,
      info,
    };
  });

  // Back subtle gold NFC clasp at opposite side of hero bead (between middle back beads)
  const nfcAngle = Math.PI + Math.PI / 2 + rotation;
  const nfcX = cx + Math.cos(nfcAngle) * rx;
  const nfcY = cy + Math.sin(nfcAngle) * ry;

  // Draw optional filigree metal spacers flanking the Hero Bead (idx 0) and side accents
  if (spacerId !== 'minimal' && projected.length >= 6) {
    const spacerAngles = [
      Math.PI / 2 + rotation - (Math.PI / count),
      Math.PI / 2 + rotation + (Math.PI / count),
      Math.PI / 2 + rotation - (Math.PI * 5) / count,
      Math.PI / 2 + rotation + (Math.PI * 5) / count,
    ];
    spacerAngles.forEach((sa) => {
      const sx = cx + Math.cos(sa) * rx;
      const sy = cy + Math.sin(sa) * ry;
      drawMetalSpacer(ctx, sx, sy, sa + Math.PI / 2, minSide / 320, spacerId);
    });
  }

  // Draw NFC gold clasp subtly at the back of the loop
  drawNfcGoldClasp(ctx, nfcX, nfcY, minSide * 0.036);

  // Draw beads back-to-front by Y
  const sorted = [...projected].sort((a, b) => a.y - b.y);
  sorted.forEach((p) => {
    if (p.idx >= visibleCount) return;

    // Empty glowing co-creation slot ("最后一颗，留给你")
    if (p.idx === emptyCoopSlot) {
      ctx.save();
      ctx.strokeStyle = '#C99A4E';
      ctx.fillStyle = 'rgba(201, 154, 78, 0.14)';
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r * 1.05, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = '#B8873B';
      ctx.font = '700 13px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('?', p.x, p.y + 1);
      ctx.restore();
      return;
    }

    const boost = p.idx === pulseSlot ? 1 + Math.sin(pulseAmount * Math.PI) * 0.18 : 1;
    drawCrystalBead(ctx, p.slot.beadId, p.x, p.y, p.r, {
      variant: p.idx,
      lightAngle,
      selected: p.idx === selectedSlot,
      locked: p.slot.locked,
      isFriend: p.slot.source === 'friend',
      surface,
      scaleBoost: boost,
    });
  });

  // Draw dangling S925 charm hanging naturally below Hero Bead (idx 0)!
  const heroP = projected[0];
  if (heroP && visibleCount >= 1 && charmId && charmId !== 'none') {
    drawDanglingCharm(
      ctx,
      charmId,
      heroP.x,
      heroP.y + heroP.r * 0.85,
      swingAngle,
      engraving,
      minSide / 310
    );
  }

  return { projected };
}

// =========================================================================
// EDITORIAL WRIST TRY-ON SCENE RENDERER (Top Conversion Lever!)
// Renders the user's EXACT custom bracelet draped naturally on a sunlit wrist!
// =========================================================================
export function renderWristTryOnScene(ctx, width, height, opts = {}) {
  const {
    beads = [],
    charmId = 'none',
    engraving = '',
    spacerId = 'minimal',
    outfit = 'shirt', // 'shirt' (通勤白衬衫) | 'knit' (温柔米白针织) | 'evening' (晚宴黑绒)
    swingAngle = 0,
  } = opts;

  ctx.clearRect(0, 0, width, height);

  // 1. Editorial sunlit lifestyle background
  const bg = ctx.createLinearGradient(0, 0, width, height);
  if (outfit === 'evening') {
    bg.addColorStop(0, '#1B1722');
    bg.addColorStop(1, '#0F0D13');
  } else if (outfit === 'knit') {
    bg.addColorStop(0, '#F5ECE2');
    bg.addColorStop(1, '#E3D5C5');
  } else {
    bg.addColorStop(0, '#F7F5F2');
    bg.addColorStop(1, '#E5DFD7');
  }
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // Soft sunlit window diagonal beam across the frame
  ctx.save();
  const beam = ctx.createLinearGradient(0, 0, width * 0.8, height * 0.9);
  beam.addColorStop(0, outfit === 'evening' ? 'rgba(255,244,220,0.06)' : 'rgba(255,255,255,0.48)');
  beam.addColorStop(0.5, 'rgba(255,255,255,0)');
  ctx.fillStyle = beam;
  ctx.fillRect(0, 0, width, height);
  ctx.restore();

  // 2. Sculpted realistic warm skin forearm & delicate wrist silhouette (diagonal luxury photo angle!)
  const cx = width * 0.5;
  const cy = height * 0.52;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-0.14);

  // Sleeve cuff on the left side
  const cuffGrad = ctx.createLinearGradient(-width * 0.55, -60, -width * 0.16, 70);
  if (outfit === 'evening') {
    cuffGrad.addColorStop(0, '#1C1B21');
    cuffGrad.addColorStop(1, '#2D2936');
  } else if (outfit === 'knit') {
    cuffGrad.addColorStop(0, '#F2E7D9');
    cuffGrad.addColorStop(1, '#DFCBB4');
  } else {
    cuffGrad.addColorStop(0, '#FFFFFF');
    cuffGrad.addColorStop(1, '#ECEAE6');
  }

  // Soft drop shadow of arm on surface
  ctx.fillStyle = outfit === 'evening' ? 'rgba(0,0,0,0.48)' : 'rgba(72, 52, 38, 0.14)';
  ctx.beginPath();
  ctx.roundRect(-width * 0.55, -42, width * 1.1, 108, 48);
  ctx.fill();

  // Realistic sunlit fair-warm skin gradient on forearm + wrist + back of hand
  const skinGrad = ctx.createLinearGradient(0, -52, 0, 56);
  skinGrad.addColorStop(0, '#F9E4D4');
  skinGrad.addColorStop(0.45, '#F2D0BA');
  skinGrad.addColorStop(0.85, '#DFAF95');
  skinGrad.addColorStop(1, '#C59077');

  ctx.fillStyle = skinGrad;
  ctx.beginPath();
  ctx.moveTo(-width * 0.52, -46);
  ctx.quadraticCurveTo(-width * 0.08, -42, width * 0.06, -38); // slim wrist bone dip
  ctx.quadraticCurveTo(width * 0.28, -46, width * 0.52, -36); // back of hand
  ctx.lineTo(width * 0.52, 46);
  ctx.quadraticCurveTo(width * 0.26, 52, width * 0.06, 42);
  ctx.quadraticCurveTo(-width * 0.1, 46, -width * 0.52, 52);
  ctx.closePath();
  ctx.fill();

  // Subtle wrist highlight sheen
  const skinSheen = ctx.createRadialGradient(width * 0.02, -16, 4, width * 0.02, -12, 86);
  skinSheen.addColorStop(0, 'rgba(255, 250, 245, 0.42)');
  skinSheen.addColorStop(1, 'rgba(255, 250, 245, 0)');
  ctx.fillStyle = skinSheen;
  ctx.fillRect(-width * 0.4, -50, width * 0.8, 100);

  // Stylish sleeve cuff overlapping left forearm
  ctx.fillStyle = cuffGrad;
  ctx.beginPath();
  ctx.roundRect(-width * 0.56, -54, width * 0.42, 112, [0, 14, 14, 0]);
  ctx.fill();
  ctx.strokeStyle = outfit === 'evening' ? 'rgba(255,255,255,0.08)' : 'rgba(180,165,150,0.35)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // 3. Drape the FRONT 8 beads + Hero Stone + Dangling Charm realistically across the wrist!
  const visibleArc = 8;
  const wristX = width * 0.04;
  const arcHalfH = 44;

  // Soft bracelet shadow directly on skin
  ctx.fillStyle = 'rgba(72, 44, 30, 0.22)';
  ctx.beginPath();
  ctx.ellipse(wristX + 5, 2, 14, arcHalfH + 4, 0, 0, Math.PI * 2);
  ctx.fill();

  // Pick centered slice around Hero Bead (index 0)
  const total = beads.length || 16;
  const indices = [];
  for (let k = -3; k <= 4; k += 1) {
    indices.push(((k % total) + total) % total);
  }

  indices.forEach((bIdx, i) => {
    const t = (i / (visibleArc - 1)) * 2 - 1; // -1 (top edge of wrist) .. +1 (bottom edge)
    const y = t * arcHalfH;
    const x = wristX + Math.cos(t * 1.15) * 14 - 4;
    const perspectiveScale = 0.78 + Math.cos(t * 1.1) * 0.28;
    const slot = beads[bIdx];
    const info = BEAD_CATALOG[slot.beadId] || BEAD_CATALOG.clear_8;
    const r = (info.mm >= 10 || bIdx === 0 ? 15.5 : 13) * perspectiveScale;

    if (spacerId !== 'minimal' && (bIdx === 0 || i === 2 || i === 5)) {
      drawMetalSpacer(ctx, x, y - r * 0.9, 0, 0.85 * perspectiveScale, spacerId);
    }

    drawCrystalBead(ctx, slot.beadId, x, y, r, {
      variant: bIdx,
      surface: 'tray',
      lightAngle: -0.75,
    });

    // Hang the dangling S925 charm gracefully off the Hero Bead right on the wrist!
    if (bIdx === 0 && charmId && charmId !== 'none') {
      drawDanglingCharm(ctx, charmId, x + r * 0.75, y + 2, swingAngle - 0.12, engraving, 0.92);
    }
  });

  ctx.restore();

  // Subtle editorial caption corner
  ctx.fillStyle = outfit === 'evening' ? 'rgba(242,232,216,0.55)' : 'rgba(62,50,40,0.48)';
  ctx.font = '500 10.5px -apple-system, "PingFang SC", sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('实景合成试戴示意 · 天然矿石纹理以实拍选珠为准', width - 14, height - 12);
}

// =========================================================================
// UNIFIED HIGH-RES XIAOHONGSHU EDITORIAL SHARE CARD (3:4)
// Shows BOTH the full studio tray bracelet AND the wrist try-on badge + theme!
// =========================================================================
export function renderWorkshopShareCard({
  beads,
  charmId,
  spacerId,
  engraving,
  customName,
  theme,
  quote,
  coCreatorName = '',
  coCreatorNote = '',
}) {
  const W = 750;
  const H = 1000;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  // Warm museum alabaster editorial magazine layout (stands out massively on Xiaohongshu!)
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#FAF6F0');
  bg.addColorStop(1, '#EDE4D7');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  ctx.strokeStyle = 'rgba(176, 146, 102, 0.34)';
  ctx.lineWidth = 2;
  ctx.strokeRect(28, 28, W - 56, H - 56);

  // Header
  ctx.textAlign = 'center';
  ctx.fillStyle = '#9B763C';
  ctx.font = '600 16px Georgia, serif';
  ctx.fillText('L U M E  ·  开 矿 造 物 局', W / 2, 76);

  ctx.fillStyle = '#25201B';
  ctx.font = '700 40px "Songti SC", "STSong", Georgia, serif';
  const title = customName?.trim() ? `「${customName.trim()}」` : `「${theme.title}」`;
  ctx.fillText(title, W / 2, 134);

  ctx.fillStyle = '#85776A';
  ctx.font = '500 16px Georgia, serif';
  ctx.fillText(
    coCreatorName
      ? `由我与 ${coCreatorName} 共同创作 · ${theme.en}`
      : `亲手开矿串制 · ${theme.en} · ${quote.tierName}`,
    W / 2,
    170
  );

  // Render EXACT user-designed bracelet in high-res center
  const stageSz = 490;
  const off = document.createElement('canvas');
  off.width = stageSz;
  off.height = stageSz;
  renderWorkshopBracelet(off.getContext('2d'), stageSz, stageSz, {
    beads,
    charmId,
    spacerId,
    engraving,
    surface: 'tray',
    clearBg: true,
  });
  ctx.save();
  ctx.beginPath();
  ctx.roundRect((W - stageSz) / 2, 196, stageSz, stageSz, 32);
  ctx.clip();
  ctx.drawImage(off, (W - stageSz) / 2, 196);
  ctx.restore();

  // Bottom editorial story & materials card
  ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
  ctx.beginPath();
  ctx.roundRect(62, 718, W - 124, 186, 20);
  ctx.fill();
  ctx.strokeStyle = 'rgba(176, 146, 102, 0.28)';
  ctx.stroke();

  ctx.fillStyle = '#9B763C';
  ctx.font = '600 17px -apple-system, "PingFang SC", sans-serif';
  ctx.fillText(
    coCreatorNote ? `“${coCreatorNote}”` : `✦ 解锁五行隐藏配色 · ${theme.title}`,
    W / 2,
    766
  );

  ctx.fillStyle = '#332C26';
  ctx.font = '500 21px -apple-system, "PingFang SC", sans-serif';
  ctx.fillText(theme.line, W / 2, 814);

  const charm = CHARM_CATALOG.find((c) => c.id === charmId);
  const hero = BEAD_CATALOG[beads[0]?.beadId] || BEAD_CATALOG.labradorite_10;
  ctx.fillStyle = '#85776A';
  ctx.font = '500 16px -apple-system, "PingFang SC", sans-serif';
  ctx.fillText(
    `主珠：${hero.name} 10mm  |  吊坠：${charm?.name || '极简无吊坠'}  |  内置 NFC 诞生回放`,
    W / 2,
    864
  );

  ctx.fillStyle = '#9B763C';
  ctx.font = '600 16px -apple-system, "PingFang SC", sans-serif';
  ctx.fillText('开一颗属于你的原矿，亲手串成实体手链 · LUME 灵屿', W / 2, 944);

  return canvas.toDataURL('image/png');
}
