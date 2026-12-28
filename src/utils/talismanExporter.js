// Museum-Grade 3:4 Zero-QR Oriental Black-Gold & Cinnabar Hexagram Talisman Exporter

function wrapText(ctx, text, maxW) {
  const chars = text.split('');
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

export function renderHexTalismanCard(hex, isJoint = false, partnerName = '') {
  const W = 750;
  const H = 1000;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  // Obsidian lacquer background
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#140E0C');
  bg.addColorStop(0.5, '#090708');
  bg.addColorStop(1, '#1A110C');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Subtle warm bronze aura
  const aura = ctx.createRadialGradient(W / 2, 310, 20, W / 2, 310, 280);
  aura.addColorStop(0, 'rgba(229, 184, 91, 0.22)');
  aura.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = aura;
  ctx.fillRect(0, 0, W, H);

  // Double gold borders
  ctx.strokeStyle = 'rgba(229, 184, 91, 0.55)';
  ctx.lineWidth = 2;
  ctx.strokeRect(28, 28, W - 56, H - 56);
  ctx.strokeStyle = 'rgba(229, 184, 91, 0.2)';
  ctx.lineWidth = 1;
  ctx.strokeRect(38, 38, W - 76, H - 76);

  // Header
  ctx.textAlign = 'center';
  ctx.fillStyle = '#E5B85B';
  ctx.font = '700 18px "Songti SC", "STSong", serif';
  ctx.fillText(
    isJoint ? `✦  天机合卦 · 你 × ${partnerName || 'TA'} 同掷六爻  ✦` : `✦  问天机 · 周易第 ${hex.no} 卦  ✦`,
    W / 2,
    84
  );

  // Question asked
  ctx.fillStyle = 'rgba(255, 245, 224, 0.56)';
  ctx.font = '500 19px -apple-system, "PingFang SC", sans-serif';
  ctx.fillText(`所问：${hex.question.slice(0, 24)}`, W / 2, 124);

  // Draw Real 6-Line Hexagram Bars in Molten Gold (Top line 5 -> Bottom line 0)
  const startY = 186;
  const barW = 220;
  const barH = 18;
  const gapY = 34;

  for (let i = 5; i >= 0; i -= 1) {
    const ln = hex.lines[i];
    const y = startY + (5 - i) * gapY;
    const isMoving = ln.moving;
    ctx.fillStyle = isMoving ? '#FF6B4A' : '#F3CF7A';

    if (ln.yang) {
      ctx.fillRect(W / 2 - barW / 2, y, barW, barH);
    } else {
      const segW = (barW - 36) / 2;
      ctx.fillRect(W / 2 - barW / 2, y, segW, barH);
      ctx.fillRect(W / 2 + 18, y, segW, barH);
    }

    if (isMoving) {
      ctx.fillStyle = '#FF6B4A';
      ctx.font = '700 14px "Songti SC", serif';
      ctx.textAlign = 'left';
      ctx.fillText('● 动爻', W / 2 + barW / 2 + 16, y + 14);
      ctx.textAlign = 'center';
    }
  }

  // Cinnabar Rank Seal on right
  ctx.fillStyle = '#B91C1C';
  ctx.fillRect(W - 140, 190, 52, 140);
  ctx.strokeStyle = 'rgba(255, 224, 170, 0.65)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(W - 137, 193, 46, 134);
  ctx.fillStyle = '#FFF5E1';
  ctx.font = '700 22px "Songti SC", serif';
  hex.rank.slice(0, 4).split('').forEach((ch, idx) => {
    ctx.fillText(ch, W - 114, 224 + idx * 30);
  });

  // Giant Hexagram Name
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 58px "Songti SC", "STSong", serif';
  ctx.fillText(`「${hex.fullTitle}」`, W / 2, 476);

  ctx.fillStyle = '#E5B85B';
  ctx.font = '600 22px "Songti SC", serif';
  ctx.fillText(
    `上${hex.upperTri.name}（${hex.upperTri.nature}） · 下${hex.lowerTri.name}（${hex.lowerTri.nature}）  ｜  ${hex.ancient}`,
    W / 2,
    526
  );

  // Modern Razor-Sharp Verdict Box
  ctx.fillStyle = 'rgba(255, 255, 255, 0.04)';
  ctx.fillRect(62, 576, W - 124, 168);
  ctx.strokeStyle = 'rgba(229, 184, 91, 0.35)';
  ctx.lineWidth = 1.2;
  ctx.strokeRect(62, 576, W - 124, 168);

  ctx.fillStyle = '#FFF3D4';
  ctx.font = '700 28px -apple-system, "PingFang SC", sans-serif';
  const vLines = wrapText(ctx, `“${hex.verdict}”`, W - 180);
  vLines.slice(0, 3).forEach((ln, i) => {
    ctx.fillText(ln, W / 2, 636 + i * 44);
  });

  // Action Move
  ctx.fillStyle = 'rgba(255, 245, 224, 0.78)';
  ctx.font = '500 19px -apple-system, "PingFang SC", sans-serif';
  const mLines = wrapText(ctx, hex.probes.move, W - 140);
  mLines.slice(0, 3).forEach((ln, i) => {
    ctx.fillText(ln, W / 2, 792 + i * 32);
  });

  // Zero-QR Elegant Footer
  ctx.fillStyle = 'rgba(229, 184, 91, 0.55)';
  ctx.font = '600 16px "Songti SC", serif';
  ctx.fillText('问天机 · 物理摇卦与易经神谕（仅供传统文化探索）', W / 2, 938);

  return canvas.toDataURL('image/png');
}
