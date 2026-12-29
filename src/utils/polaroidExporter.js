// Y2K Tactile Instant Polaroid Card Exporter (Zero QR — Made for Xiaohongshu / Bestie Groups!)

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

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function renderPolaroidCard({ guardian, luckScore, friendGuardian = null, friendName = '', synergy = null }) {
  const W = 720;
  const H = 960;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  // Soft pastel cream Y2K backdrop
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#FFF4F8');
  bg.addColorStop(0.5, '#F3EEFF');
  bg.addColorStop(1, '#ECFEFF');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Cute decorative stickers
  ctx.fillStyle = 'rgba(255, 93, 143, 0.14)';
  ctx.beginPath();
  ctx.arc(84, 92, 64, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(139, 92, 246, 0.14)';
  ctx.beginPath();
  ctx.arc(640, 840, 80, 0, Math.PI * 2);
  ctx.fill();

  // Physical White Polaroid Frame with soft drop shadow
  ctx.save();
  ctx.shadowColor = 'rgba(60, 40, 90, 0.16)';
  ctx.shadowBlur = 36;
  ctx.shadowOffsetY = 16;
  ctx.fillStyle = '#FFFFFF';
  roundRect(ctx, 48, 52, W - 96, H - 104, 34);
  ctx.fill();
  ctx.restore();

  // Inner Pastel Photo Window
  const px = 82;
  const py = 90;
  const pw = W - 164;
  const ph = 490;
  const pGrad = ctx.createLinearGradient(px, py, px + pw, py + ph);
  if (guardian.isSecret) {
    pGrad.addColorStop(0, '#FFF5D6');
    pGrad.addColorStop(0.5, '#FDE7FF');
    pGrad.addColorStop(1, '#DFF4FF');
  } else {
    pGrad.addColorStop(0, '#FFEBF3');
    pGrad.addColorStop(1, '#E8EEFF');
  }
  ctx.fillStyle = pGrad;
  roundRect(ctx, px, py, pw, ph, 24);
  ctx.fill();

  // Top Rarity Pill inside photo
  ctx.fillStyle = guardian.isSecret ? '#F59E0B' : guardian.accent;
  roundRect(ctx, px + 24, py + 24, 210, 40, 20);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 18px -apple-system, "PingFang SC", sans-serif';
  ctx.fillText(`✦ ${guardian.rarity} · 概率 ${guardian.rate}`, px + 44, py + 50);

  // Cute emoji/emblem centerpiece inside photo (clean crisp graphic)
  ctx.textAlign = 'center';
  const emojiMap = {
    cat_boba: '🐱🧋',
    jelly_star: '🪼✨',
    bunny_grumpy: '🐰💖',
    dragon_secret: '🐉👑',
  };

  if (friendGuardian && synergy) {
    // Dual Bestie Polaroid!
    ctx.font = '96px sans-serif';
    ctx.fillText(emojiMap[guardian.id] || '✨', W / 2 - 120, py + 255);
    ctx.fillText(emojiMap[friendGuardian.id] || '✨', W / 2 + 120, py + 255);

    ctx.fillStyle = '#FF5D8F';
    ctx.font = '900 32px -apple-system, "PingFang SC", sans-serif';
    ctx.fillText('×', W / 2, py + 245);

    ctx.fillStyle = '#1F1B2E';
    ctx.font = '800 28px -apple-system, "PingFang SC", sans-serif';
    ctx.fillText(`我 (${guardian.name})  &  ${friendName || '闺蜜'} (${friendGuardian.name})`, W / 2, py + 345);

    ctx.fillStyle = '#FF5D8F';
    ctx.font = '900 26px -apple-system, "PingFang SC", sans-serif';
    ctx.fillText(`${synergy.title} · 欧气 ${synergy.score}%`, W / 2, py + 402);
  } else {
    ctx.font = '120px sans-serif';
    ctx.fillText(emojiMap[guardian.id] || '✨', W / 2, py + 255);

    ctx.fillStyle = '#1F1B2E';
    ctx.font = '900 44px -apple-system, "PingFang SC", sans-serif';
    ctx.fillText(guardian.name, W / 2, py + 344);

    ctx.fillStyle = guardian.accent;
    ctx.font = '800 22px -apple-system, "PingFang SC", sans-serif';
    ctx.fillText(`今日欧气值 ${luckScore}%  ·  ${guardian.tag}`, W / 2, py + 394);
  }

  // Polaroid White Chin: Handwritten-feel Quote + Yi/Ji
  ctx.textAlign = 'left';
  ctx.fillStyle = '#1F1B2E';
  ctx.font = '800 26px -apple-system, "PingFang SC", sans-serif';
  const mainLine = synergy ? synergy.quote : guardian.headline;
  const lines = wrapText(ctx, mainLine, W - 180);
  lines.slice(0, 2).forEach((ln, i) => {
    ctx.fillText(ln, 90, 646 + i * 38);
  });

  // Cute pastel Yi / Ji pills
  ctx.fillStyle = '#ECFDF5';
  roundRect(ctx, 90, 728, W - 180, 44, 14);
  ctx.fill();
  ctx.fillStyle = '#059669';
  ctx.font = '700 18px -apple-system, "PingFang SC", sans-serif';
  ctx.fillText(`宜 · ${guardian.yi}`, 110, 757);

  ctx.fillStyle = '#FFF1F2';
  roundRect(ctx, 90, 782, W - 180, 44, 14);
  ctx.fill();
  ctx.fillStyle = '#E11D48';
  ctx.fillText(`忌 · ${guardian.ji}`, 110, 811);

  // Subtle Zero-QR Footer
  ctx.fillStyle = '#9CA3AF';
  ctx.font = '700 16px -apple-system, "PingFang SC", sans-serif';
  ctx.fillText('LUCKBOX · 欧气守护灵盲盒机', 90, 876);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#FF5D8F';
  ctx.fillText('搜「欧气盲盒机」抽同款隐藏 →', W - 90, 876);

  return canvas.toDataURL('image/png');
}
