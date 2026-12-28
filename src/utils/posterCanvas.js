import QRCode from 'qrcode';

function loadImage(src) {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const chars = text.split('');
  let line = '';
  let currY = y;
  for (let i = 0; i < chars.length; i += 1) {
    const testLine = line + chars[i];
    if (ctx.measureText(testLine).width > maxWidth && i > 0) {
      ctx.fillText(line, x, currY);
      line = chars[i];
      currY += lineHeight;
    } else {
      line = testLine;
    }
  }
  if (line) ctx.fillText(line, x, currY);
  return currY;
}

async function drawQrBox(ctx, url, x, y, size) {
  try {
    const qrDataUrl = await QRCode.toDataURL(url, {
      width: size,
      margin: 1,
      color: { dark: '#18181b', light: '#ffffff' },
    });
    const qrImg = await loadImage(qrDataUrl);
    if (qrImg) {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(x - 6, y - 6, size + 12, size + 12);
      ctx.drawImage(qrImg, x, y, size, size);
    }
  } catch {
    // ignore qr fallback
  }
}

export async function renderVersionAPoster({ score, name, punchline, rarity, shareUrl, nickname }) {
  const canvas = document.createElement('canvas');
  canvas.width = 600;
  canvas.height = 840;
  const ctx = canvas.getContext('2d');

  const bgImg = await loadImage('./images/love-ssr.jpg');
  if (bgImg) {
    ctx.drawImage(bgImg, 0, 0, 600, 840);
    const overlay = ctx.createLinearGradient(0, 0, 0, 840);
    overlay.addColorStop(0, 'rgba(30, 14, 54, 0.72)');
    overlay.addColorStop(0.45, 'rgba(42, 16, 68, 0.22)');
    overlay.addColorStop(0.75, 'rgba(20, 8, 38, 0.86)');
    overlay.addColorStop(1, 'rgba(14, 5, 28, 0.96)');
    ctx.fillStyle = overlay;
    ctx.fillRect(0, 0, 600, 840);
  } else {
    const grad = ctx.createLinearGradient(0, 0, 600, 840);
    grad.addColorStop(0, '#2e1065');
    grad.addColorStop(1, '#140529');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 600, 840);
  }

  // Dreamy rose-gold double frame
  ctx.strokeStyle = 'rgba(251, 207, 232, 0.65)';
  ctx.lineWidth = 2;
  ctx.strokeRect(20, 20, 560, 800);
  ctx.strokeStyle = 'rgba(253, 230, 138, 0.35)';
  ctx.lineWidth = 1;
  ctx.strokeRect(28, 28, 544, 784);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#fde68a';
  ctx.font = 'bold 15px -apple-system, BlinkMacSystemFont, sans-serif';
  ctx.fillText(`✦ 梦幻灵魂图鉴 · 全网仅 ${rarity}% 的稀有共振 ✦`, 300, 70);

  ctx.fillStyle = '#ffffff';
  ctx.font = '900 72px -apple-system, BlinkMacSystemFont, sans-serif';
  ctx.fillText(`${score}%`, 300, 162);

  ctx.fillStyle = '#fbcfe8';
  ctx.font = 'bold 26px -apple-system, BlinkMacSystemFont, sans-serif';
  ctx.fillText(`「${name}」`, 300, 210);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 27px -apple-system, BlinkMacSystemFont, sans-serif';
  wrapText(ctx, `“${punchline}”`, 300, 555, 480, 40);

  // Bottom bar with real scannable QR code
  ctx.fillStyle = 'rgba(255, 255, 255, 0.12)';
  ctx.fillRect(42, 668, 516, 126);

  await drawQrBox(ctx, shareUrl || window.location.href, 434, 684, 94);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#fde68a';
  ctx.font = 'bold 17px -apple-system, BlinkMacSystemFont, sans-serif';
  ctx.fillText(nickname ? `${nickname} 邀请你双人灵魂合测` : '长按扫码 · 测测我们的隐藏契合度', 64, 712);
  ctx.fillStyle = '#f5d0fe';
  ctx.font = '14px -apple-system, BlinkMacSystemFont, sans-serif';
  ctx.fillText('15 秒 3 幕直觉盲选 · 解锁双方合盘报告', 64, 744);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
  ctx.font = '12px -apple-system, BlinkMacSystemFont, sans-serif';
  ctx.fillText('缘分共振实验室 · 现代心理学趣味互动', 64, 774);

  return canvas.toDataURL('image/png');
}

export async function renderVersionBPoster({ winRate, energyTag, yi, ji, punchline, beatPct, shareUrl, nickname }) {
  const canvas = document.createElement('canvas');
  canvas.width = 600;
  canvas.height = 840;
  const ctx = canvas.getContext('2d');

  const bgImg = await loadImage('./images/wealth-ssr.jpg');
  if (bgImg) {
    ctx.drawImage(bgImg, 0, 0, 600, 840);
    const overlay = ctx.createLinearGradient(0, 0, 0, 840);
    overlay.addColorStop(0, 'rgba(12, 11, 10, 0.8)');
    overlay.addColorStop(0.45, 'rgba(14, 13, 12, 0.24)');
    overlay.addColorStop(0.72, 'rgba(10, 10, 10, 0.88)');
    overlay.addColorStop(1, 'rgba(7, 7, 8, 0.98)');
    ctx.fillStyle = overlay;
    ctx.fillRect(0, 0, 600, 840);
  } else {
    ctx.fillStyle = '#0c0b0a';
    ctx.fillRect(0, 0, 600, 840);
  }

  // Neo-Chinese gold border
  ctx.strokeStyle = 'rgba(217, 179, 108, 0.78)';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(20, 20, 560, 800);
  ctx.strokeStyle = 'rgba(217, 179, 108, 0.3)';
  ctx.lineWidth = 1;
  ctx.strokeRect(30, 30, 540, 780);

  // Cinnabar red seal stamp (top-right)
  ctx.fillStyle = '#b91c1c';
  ctx.fillRect(496, 54, 48, 48);
  ctx.strokeStyle = '#fca5a5';
  ctx.lineWidth = 1;
  ctx.strokeRect(500, 58, 40, 40);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fef2f2';
  ctx.font = 'bold 16px "Songti SC", "STSong", serif';
  ctx.fillText('上签', 520, 84);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#e5c17d';
  ctx.font = 'bold 15px "Songti SC", "STSong", serif';
  ctx.fillText(`◈ 新中式黑金问策局 · 清醒度超越 ${beatPct}% 同龄人 ◈`, 300, 74);

  ctx.fillStyle = '#fff8e7';
  ctx.font = '900 68px "Songti SC", "STSong", serif';
  ctx.fillText(`${winRate}%`, 300, 162);

  ctx.fillStyle = '#e5c17d';
  ctx.font = 'bold 25px "Songti SC", "STSong", serif';
  ctx.fillText(`「${energyTag}」`, 300, 210);

  ctx.fillStyle = '#fff8e7';
  ctx.font = 'bold 26px "Songti SC", "STSong", serif';
  wrapText(ctx, `“${punchline}”`, 300, 515, 480, 38);

  // Yi / Ji pills
  ctx.fillStyle = 'rgba(22, 163, 74, 0.22)';
  ctx.fillRect(48, 596, 240, 48);
  ctx.fillStyle = '#bbf7d0';
  ctx.font = 'bold 16px sans-serif';
  ctx.fillText(`宜 · ${yi}`, 168, 626);

  ctx.fillStyle = 'rgba(185, 28, 28, 0.28)';
  ctx.fillRect(312, 596, 240, 48);
  ctx.fillStyle = '#fecaca';
  ctx.font = 'bold 16px sans-serif';
  ctx.fillText(`忌 · ${ji}`, 432, 626);

  // Bottom QR strip
  ctx.fillStyle = 'rgba(217, 179, 108, 0.12)';
  ctx.fillRect(42, 668, 516, 126);

  await drawQrBox(ctx, shareUrl || window.location.href, 434, 684, 94);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#e5c17d';
  ctx.font = 'bold 17px "Songti SC", "STSong", serif';
  ctx.fillText(nickname ? `${nickname} 邀你合测搞钱默契` : '长按扫码 · 领取你的今日黑金问策签', 64, 712);
  ctx.fillStyle = '#e2e8f0';
  ctx.font = '14px sans-serif';
  ctx.fillText('15 秒三问定胜率 · 少内耗 · 先闭环', 64, 744);
  ctx.fillStyle = '#94a3b8';
  ctx.font = '12px sans-serif';
  ctx.fillText('问策黑金局 · 个人优势与决策推演', 64, 774);

  return canvas.toDataURL('image/png');
}
