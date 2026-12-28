// Museum-Grade 3:4 Zero-QR Oriental Foil Wallpaper & Xiaohongshu Card Exporter

function wrapTextLines(ctx, text, maxW) {
  const chars = text.split('');
  const lines = [];
  let cur = '';
  for (let i = 0; i < chars.length; i += 1) {
    const next = cur + chars[i];
    if (ctx.measureText(next).width > maxW && cur) {
      lines.push(cur);
      cur = chars[i];
    } else {
      cur = next;
    }
  }
  if (cur) lines.push(cur);
  return lines;
}

const ELEMENT_BG_STOPS = {
  木: ['#0E261D', '#07110E', '#133123'],
  火: ['#341014', '#0F0608', '#3F1711'],
  土: ['#2B1E0F', '#0E0B07', '#352411'],
  金: ['#222633', '#0B0D13', '#2D3242'],
  水: ['#0D1C38', '#060A15', '#12274B'],
};

export function renderOracleWallpaper(profile, synergy = null) {
  const W = 750;
  const H = 1000;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  // Deep museum gradient based on user's real Element
  const stops = ELEMENT_BG_STOPS[profile.dayElem] || ELEMENT_BG_STOPS.火;
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, stops[0]);
  bg.addColorStop(0.5, stops[1]);
  bg.addColorStop(1, stops[2]);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Luminous golden aura behind central glyph
  const aura = ctx.createRadialGradient(W / 2, 340, 20, W / 2, 340, 260);
  aura.addColorStop(0, 'rgba(244, 211, 139, 0.24)');
  aura.addColorStop(0.6, 'rgba(232, 197, 123, 0.06)');
  aura.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = aura;
  ctx.fillRect(0, 0, W, H);

  // Stardust sprinkles
  for (let i = 0; i < 65; i += 1) {
    const sx = ((i * 197) % 690) + 30;
    const sy = ((i * 313) % 920) + 40;
    const r = (i % 3) * 0.7 + 0.6;
    ctx.fillStyle = `rgba(246, 214, 146, ${0.2 + (i % 5) * 0.12})`;
    ctx.beginPath();
    ctx.arc(sx, sy, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Double antique gold filigree borders
  ctx.strokeStyle = 'rgba(232, 197, 123, 0.55)';
  ctx.lineWidth = 2;
  ctx.strokeRect(28, 28, W - 56, H - 56);
  ctx.strokeStyle = 'rgba(232, 197, 123, 0.22)';
  ctx.lineWidth = 1;
  ctx.strokeRect(38, 38, W - 76, H - 76);

  // Top Header
  ctx.textAlign = 'center';
  ctx.fillStyle = '#E8C57B';
  ctx.font = '600 18px "Songti SC", "STSong", Georgia, serif';
  ctx.fillText('✦  丙午流年 · 东方干支本命神谕  ✦', W / 2, 86);

  ctx.fillStyle = 'rgba(255, 255, 255, 0.58)';
  ctx.font = '600 18px ui-monospace, monospace';
  ctx.fillText(
    `${profile.pillars.year}年  ·  ${profile.pillars.month}月  ·  ${profile.pillars.day}日  ·  ${profile.nayin}`,
    W / 2,
    124
  );

  // Sacred Celestial Rings around Central Calligraphic Glyph
  const cy = 330;
  ctx.strokeStyle = 'rgba(232, 197, 123, 0.35)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(W / 2, cy, 138, 0, Math.PI * 2);
  ctx.stroke();

  ctx.setLineDash([4, 8]);
  ctx.strokeStyle = 'rgba(232, 197, 123, 0.25)';
  ctx.beginPath();
  ctx.arc(W / 2, cy, 112, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  // Giant Calligraphic Element Glyph
  ctx.fillStyle = '#F8E3B0';
  ctx.font = '700 156px "Songti SC", "STSong", "Noto Serif SC", serif';
  ctx.fillText(profile.dayElem, W / 2, cy + 54);

  // Cinnabar Red Stamp beside Glyph
  ctx.fillStyle = '#B91C1C';
  ctx.fillRect(W / 2 + 78, cy - 86, 46, 118);
  ctx.strokeStyle = 'rgba(255, 215, 160, 0.65)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(W / 2 + 81, cy - 83, 40, 112);
  ctx.fillStyle = '#FFF5E1';
  ctx.font = '700 22px "Songti SC", "STSong", serif';
  [`${profile.dayMaster}`, `${profile.dayElem}`, '命'].forEach((ch, idx) => {
    ctx.fillText(ch, W / 2 + 101, cy - 52 + idx * 32);
  });

  // Archetype Title
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 42px "Songti SC", "STSong", Georgia, serif';
  ctx.fillText(`「${profile.title}」`, W / 2, 542);

  // Soul Quote OR Synergy Headline
  ctx.fillStyle = '#F3D999';
  ctx.font = '600 24px -apple-system, "PingFang SC", sans-serif';
  const mainQuote = synergy ? synergy.headline : `“${profile.soulLine}”`;
  const qLines = wrapTextLines(ctx, mainQuote, W - 130);
  qLines.slice(0, 2).forEach((ln, i) => {
    ctx.fillText(ln, W / 2, 600 + i * 38);
  });

  // 2026 Oracle Box
  ctx.fillStyle = 'rgba(0, 0, 0, 0.34)';
  ctx.fillRect(64, 676, W - 128, 174);
  ctx.strokeStyle = 'rgba(232, 197, 123, 0.28)';
  ctx.lineWidth = 1;
  ctx.strokeRect(64, 676, W - 128, 174);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#E8C57B';
  ctx.font = '700 17px -apple-system, "PingFang SC", sans-serif';
  ctx.fillText(
    synergy ? `✦ 双人五行合盘：${synergy.dynamicTag}（契合度 ${synergy.score}%）` : `✦ 2026 丙午流年批注 · 未来巅峰 ${profile.peakFlow.year}年`,
    90,
    712
  );

  ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
  ctx.font = '500 20px -apple-system, "PingFang SC", sans-serif';
  const bodyTxt = synergy ? synergy.verdict : profile.year2026;
  const bLines = wrapTextLines(ctx, bodyTxt, W - 180);
  bLines.slice(0, 3).forEach((ln, i) => {
    ctx.fillText(ln, 90, 750 + i * 32);
  });

  // Zero-QR Elegant Footer (Xiaohongshu / Moments native aesthetic)
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(232, 197, 123, 0.72)';
  ctx.font = '600 17px "Songti SC", "STSong", serif';
  ctx.fillText(
    `宜 · ${profile.yi}     ｜     忌 · ${profile.ji}     ｜     喜补「${profile.weakElem}」`,
    W / 2,
    900
  );

  ctx.fillStyle = 'rgba(255, 255, 255, 0.36)';
  ctx.font = '500 15px -apple-system, "PingFang SC", sans-serif';
  ctx.fillText('观象神谕 · 东方干支美学实验室（仅供传统文化与自我探索参考）', W / 2, 944);

  return canvas.toDataURL('image/png');
}
