// Vogue / 观夏 (To Summer) Magazine Editorial 3:4 Zero-QR Share Card Exporter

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

export function renderCrystalEditorialCard(diag, pairData = null) {
  const W = 750;
  const H = 1000;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  const { sku } = diag;

  // Velvet luxury gradient tinted with the user's matched crystal
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, sku.colorDeep);
  bg.addColorStop(0.55, '#0A090D');
  bg.addColorStop(1, '#120F14');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Soft perfume-campaign spotlight behind bracelet
  const spot = ctx.createRadialGradient(W / 2, 365, 24, W / 2, 365, 270);
  spot.addColorStop(0, sku.colorGlow);
  spot.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = spot;
  ctx.fillRect(0, 0, W, H);

  // Crisp editorial hairline frame
  ctx.strokeStyle = 'rgba(232, 206, 158, 0.32)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(30, 30, W - 60, H - 60);

  // Masthead
  ctx.textAlign = 'center';
  ctx.fillStyle = '#E8CE9E';
  ctx.font = '600 17px Georgia, serif';
  ctx.fillText('L U M E  ·  灵 屿 矿 石 实 验 室', W / 2, 82);

  ctx.fillStyle = 'rgba(255, 255, 255, 0.52)';
  ctx.font = '600 16px ui-monospace, monospace';
  ctx.fillText(
    `${diag.pillars.year} · ${diag.pillars.month} · ${diag.pillars.day}   |   ${diag.serialNo}   |   契合度 ${diag.matchScore}%`,
    W / 2,
    118
  );

  // Draw Luminous Crystal Bracelet Ring right on the Canvas!
  const cx = W / 2;
  const cy = 355;
  const rx = 148;
  const ry = 128;
  const count = 14;

  ctx.strokeStyle = 'rgba(255, 242, 214, 0.25)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  ctx.stroke();

  for (let i = 0; i < count; i += 1) {
    const ang = (i / count) * Math.PI * 2 - Math.PI / 2;
    const x = cx + Math.cos(ang) * rx;
    const y = cy + Math.sin(ang) * ry;
    const isNfc = i === 7;
    const r = isNfc ? 34 : 26;

    const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, 2, x, y, r);
    if (isNfc) {
      g.addColorStop(0, '#FFF8E2');
      g.addColorStop(0.5, '#DFB664');
      g.addColorStop(1, '#5A3B10');
    } else {
      g.addColorStop(0, '#FFFFFF');
      g.addColorStop(0.35, sku.beadColors[i % sku.beadColors.length]);
      g.addColorStop(1, sku.colorDeep);
    }
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();

    if (isNfc) {
      ctx.fillStyle = '#FFF8E2';
      ctx.font = '800 13px sans-serif';
      ctx.fillText('NFC', x, y + 5);
    }
  }

  // Center Element Label inside bracelet
  ctx.fillStyle = sku.colorHex;
  ctx.font = '700 44px "Songti SC", "STSong", serif';
  ctx.fillText(`喜补「${sku.element}」`, cx, cy + 12);

  // Editorial Product Headline
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 40px "Songti SC", "STSong", serif';
  ctx.fillText(pairData ? pairData.title : sku.name, W / 2, 576);

  ctx.fillStyle = '#E8CE9E';
  ctx.font = '600 16px Georgia, serif';
  ctx.fillText(sku.en, W / 2, 612);

  // Poetic Aura Verdict Box
  ctx.fillStyle = 'rgba(255, 255, 255, 0.045)';
  ctx.fillRect(64, 650, W - 128, 178);
  ctx.strokeStyle = 'rgba(232, 206, 158, 0.25)';
  ctx.strokeRect(64, 650, W - 128, 178);

  ctx.fillStyle = '#F7EFE2';
  ctx.font = '500 22px -apple-system, "PingFang SC", sans-serif';
  const quote = pairData ? pairData.verdict : sku.auraDesc;
  const lines = wrapText(ctx, quote, W - 180);
  lines.slice(0, 4).forEach((ln, i) => {
    ctx.fillText(ln, W / 2, 704 + i * 36);
  });

  // Zero-QR Elegant Luxury Footer
  ctx.fillStyle = 'rgba(232, 206, 158, 0.72)';
  ctx.font = '600 17px -apple-system, "PingFang SC", sans-serif';
  ctx.fillText('手机一碰手串 · 唤醒你的专属 AI 每日护身符', W / 2, 888);

  ctx.fillStyle = 'rgba(255, 255, 255, 0.38)';
  ctx.font = '500 15px -apple-system, "PingFang SC", sans-serif';
  ctx.fillText('搜「LUME 灵屿」测出你的本命 NFC 矿石手串', W / 2, 932);

  return canvas.toDataURL('image/png');
}
