import { renderBraceletScene, renderPairInfinityScene } from './crystalRenderer';

// =========================================================================
// Unified Vogue / 观夏 (To Summer) Zero-QR 3:4 Editorial Card Exporter
// Shares the EXACT SAME Canvas 2D mineral engine as the live UI!
// Supports:
// 1. Personal DIY Bracelet Card (with custom recipe, lighting, personal name & hand-drawn NFC seal!)
// 2. Dual Pair ∞ Interlocking Wallpaper Card (with 15 curated duo themes & gift message!)
// =========================================================================

function wrapText(ctx, text, maxW) {
  const chars = String(text || '').split('');
  const lines = [];
  let line = '';
  for (let i = 0; i < chars.length; i += 1) {
    const test = line + chars[i];
    if (ctx.measureText(test).width > maxW && line) {
      lines.push(line);
      line = chars[i];
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function drawSignatureWatermark(ctx, strokes, cx, cy, boxSize) {
  if (!strokes || strokes.length === 0) return;
  ctx.save();
  ctx.translate(cx - boxSize / 2, cy - boxSize / 2);
  ctx.strokeStyle = 'rgba(232, 206, 158, 0.85)';
  ctx.lineWidth = 2.6;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  strokes.forEach((pts) => {
    if (pts.length < 2) return;
    ctx.beginPath();
    ctx.moveTo(pts[0].x * boxSize, pts[0].y * boxSize);
    for (let i = 1; i < pts.length - 1; i += 1) {
      const xc = ((pts[i].x + pts[i + 1].x) / 2) * boxSize;
      const yc = ((pts[i].y + pts[i + 1].y) / 2) * boxSize;
      ctx.quadraticCurveTo(pts[i].x * boxSize, pts[i].y * boxSize, xc, yc);
    }
    const last = pts[pts.length - 1];
    ctx.lineTo(last.x * boxSize, last.y * boxSize);
    ctx.stroke();
  });
  ctx.restore();
}

// 1. Personal Bespoke Bracelet Editorial Card (3:4)
export function renderPersonalEditorialCard({
  diag,
  sku,
  recipe,
  lightingId = 'mist',
  customName = '',
  signatureStrokes = [],
  nfcWhisper = '',
}) {
  const W = 750;
  const H = 1000;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  // Deep velvet luxury background
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, sku.colorDeep);
  bg.addColorStop(0.55, '#0C0B0D');
  bg.addColorStop(1, '#141218');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Hairline editorial border
  ctx.strokeStyle = 'rgba(201, 174, 130, 0.26)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(32, 32, W - 64, H - 64);

  // Masthead
  ctx.textAlign = 'center';
  ctx.fillStyle = '#C9AE82';
  ctx.font = '600 16px Georgia, serif';
  ctx.fillText('L U M E  ·  灵 屿 矿 石 实 验 室', W / 2, 82);

  if (diag?.pillars) {
    ctx.fillStyle = 'rgba(242, 237, 228, 0.46)';
    ctx.font = '500 15px ui-monospace, monospace';
    ctx.fillText(
      `${diag.pillars.year} · ${diag.pillars.month} · ${diag.pillars.day}   |   ${recipe.label}`,
      W / 2,
      116
    );
  }

  // Render EXACT user-designed bracelet via unified 2.5D mineral Canvas engine
  const stageSize = 460;
  const off = document.createElement('canvas');
  off.width = stageSize;
  off.height = stageSize;
  const octx = off.getContext('2d');
  renderBraceletScene(octx, stageSize, stageSize, {
    beads: recipe.layout,
    rotation: 0,
    lightingId,
    focusBottom: false,
    accentHex: sku.colorHex,
    centerSub: 'LUME · BESPOKE',
    centerTitle: `补「${sku.element}」之韵`,
    clearBg: true,
  });
  ctx.drawImage(off, (W - stageSize) / 2, 138);

  // Personal Custom Name or Product Title
  const displayTitle = customName.trim() ? `「${customName.trim()}」` : sku.name;
  ctx.fillStyle = '#F2EDE4';
  ctx.font = '700 42px "Songti SC", "STSong", Georgia, serif';
  ctx.fillText(displayTitle, W / 2, 646);

  ctx.fillStyle = '#C9AE82';
  ctx.font = '600 15px Georgia, serif';
  ctx.fillText(
    customName.trim() ? `${sku.shortName} · ${recipe.label} · ${sku.en}` : sku.en,
    W / 2,
    684
  );

  // Editorial Story / Intuition Reveal Box
  ctx.fillStyle = 'rgba(255, 255, 255, 0.035)';
  ctx.fillRect(68, 720, W - 136, 152);
  ctx.strokeStyle = 'rgba(201, 174, 130, 0.22)';
  ctx.strokeRect(68, 720, W - 136, 152);

  const storyText = nfcWhisper || diag?.revealHeadline || sku.tagline;
  ctx.fillStyle = '#EFE8DC';
  ctx.font = '500 22px -apple-system, "PingFang SC", sans-serif';
  const lines = wrapText(ctx, storyText, signatureStrokes.length > 0 ? W - 270 : W - 190);
  const textX = signatureStrokes.length > 0 ? 104 : W / 2;
  ctx.textAlign = signatureStrokes.length > 0 ? 'left' : 'center';
  lines.slice(0, 3).forEach((ln, idx) => {
    ctx.fillText(ln, textX, 774 + idx * 36);
  });

  // Hand-drawn golden NFC signature stamp on right side if user created one!
  if (signatureStrokes.length > 0) {
    drawSignatureWatermark(ctx, signatureStrokes, W - 138, 796, 94);
  }

  // Zero-QR Minimal Luxury Footer
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(201, 174, 130, 0.65)';
  ctx.font = '500 15px -apple-system, "PingFang SC", sans-serif';
  ctx.fillText('选一颗心动的，串成自己的 · 内置 NFC 数字护身符', W / 2, 922);

  return canvas.toDataURL('image/png');
}

// 2. Dual Pair ∞ Interlocking Wallpaper Card (3:4)
export function renderPairEditorialCard({
  pairResult,
  leftBeads,
  rightBeads,
  receiverName = '我',
}) {
  const W = 750;
  const H = 1000;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, pairResult.receiverSku.colorDeep);
  bg.addColorStop(0.5, '#0C0B0D');
  bg.addColorStop(1, pairResult.senderSku.colorDeep);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  ctx.strokeStyle = 'rgba(201, 174, 130, 0.28)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(32, 32, W - 64, H - 64);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#C9AE82';
  ctx.font = '600 16px Georgia, serif';
  ctx.fillText('L U M E  ·  双 生 盲 选 对 串', W / 2, 86);

  ctx.fillStyle = '#F2EDE4';
  ctx.font = '600 28px "Songti SC", "STSong", Georgia, serif';
  ctx.fillText(`${pairResult.fromName}   ×   ${receiverName}`, W / 2, 146);

  // Render exact ∞ interlocking bracelets
  const offW = 640;
  const offH = 380;
  const off = document.createElement('canvas');
  off.width = offW;
  off.height = offH;
  const octx = off.getContext('2d');
  renderPairInfinityScene(octx, offW, offH, {
    leftBeads,
    rightBeads,
    progress: 1,
    lightingId: 'moonlight',
    leftColor: pairResult.receiverSku.colorHex,
    rightColor: pairResult.senderSku.colorHex,
    clearBg: true,
  });
  ctx.drawImage(off, (W - offW) / 2, 185);

  // Duo Poetic Title
  ctx.fillStyle = '#F2EDE4';
  ctx.font = '700 46px "Songti SC", "STSong", Georgia, serif';
  ctx.fillText(pairResult.theme.title, W / 2, 624);

  ctx.fillStyle = '#C9AE82';
  ctx.font = '600 15px Georgia, serif';
  ctx.fillText(
    `${pairResult.receiverSku.shortName}  ×  ${pairResult.senderSku.shortName}   ·   ${pairResult.theme.en}`,
    W / 2,
    664
  );

  // Relation Verdict + Gift Whisper
  ctx.fillStyle = 'rgba(255, 255, 255, 0.04)';
  ctx.fillRect(68, 704, W - 136, 174);
  ctx.strokeStyle = 'rgba(201, 174, 130, 0.22)';
  ctx.strokeRect(68, 704, W - 136, 174);

  ctx.fillStyle = '#C9AE82';
  ctx.font = '500 18px -apple-system, "PingFang SC", sans-serif';
  ctx.fillText(`“${pairResult.giftMessage}”`, W / 2, 754);

  ctx.fillStyle = '#EFE8DC';
  ctx.font = '500 20px -apple-system, "PingFang SC", sans-serif';
  const lines = wrapText(ctx, pairResult.relationNote, W - 196);
  lines.slice(0, 2).forEach((ln, i) => {
    ctx.fillText(ln, W / 2, 808 + i * 34);
  });

  ctx.fillStyle = 'rgba(201, 174, 130, 0.65)';
  ctx.font = '500 15px -apple-system, "PingFang SC", sans-serif';
  ctx.fillText('我替你选了一颗光，你也替我留了一颗光 · LUME 灵屿', W / 2, 926);

  return canvas.toDataURL('image/png');
}
