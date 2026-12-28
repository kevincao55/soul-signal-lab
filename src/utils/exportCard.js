// 2026 Platform-Safe, Zero-QR High-Fashion Share Card Renderer
// Designed to NEVER get shadowbanned on Xiaohongshu / Douyin while maximizing screenshot pride.

function wrapLines(ctx, text, maxWidth) {
  const chars = text.split('');
  const lines = [];
  let line = '';
  for (let i = 0; i < chars.length; i += 1) {
    const test = line + chars[i];
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = chars[i];
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function roundRectPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function renderKLineShareCard(data, vsData = null) {
  const W = 720;
  const H = 960;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  // Deep Bloomberg obsidian background
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#0C0E14');
  bg.addColorStop(1, '#06070A');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Subtle ambient glow based on 2026 tone
  const glowColor = data.ratingTone === 'bear' ? 'rgba(0, 208, 132, 0.14)' : 'rgba(255, 69, 87, 0.16)';
  const rad = ctx.createRadialGradient(560, 140, 20, 560, 140, 340);
  rad.addColorStop(0, glowColor);
  rad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = rad;
  ctx.fillRect(0, 0, W, H);

  // Outer crisp border
  ctx.strokeStyle = 'rgba(255,255,255,0.08)';
  ctx.lineWidth = 2;
  roundRectPath(ctx, 24, 24, W - 48, H - 48, 28);
  ctx.stroke();

  // Top Header: Stock ticker style
  ctx.fillStyle = 'rgba(255,255,255,0.45)';
  ctx.font = '600 18px -apple-system, BlinkMacSystemFont, sans-serif';
  ctx.fillText('K-FATE TERMINAL · 2026 实时走势研报', 54, 78);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 42px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
  ctx.fillText(data.displayName, 54, 134);

  // Stock code pill
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  roundRectPath(ctx, 54, 152, 160, 36, 10);
  ctx.fill();
  ctx.fillStyle = '#94A3B8';
  ctx.font = '700 19px ui-monospace, SFMono-Regular, monospace';
  ctx.fillText(data.stockCode, 72, 177);

  // Current 2026 big price on top-right
  const cur = data.currentCandle;
  const isUp = cur.isUp;
  ctx.textAlign = 'right';
  ctx.fillStyle = isUp ? '#FF4557' : '#00D084';
  ctx.font = '800 54px ui-monospace, SFMono-Regular, monospace';
  ctx.fillText(cur.close.toFixed(1), W - 54, 134);

  ctx.font = '700 22px ui-monospace, SFMono-Regular, monospace';
  ctx.fillText(
    `${cur.changePct >= 0 ? '+' : ''}${cur.changePct.toFixed(1)}% · ${cur.trendTag}`,
    W - 54,
    174
  );
  ctx.textAlign = 'left';

  // Rating Banner
  ctx.fillStyle = isUp ? 'rgba(255, 69, 87, 0.14)' : 'rgba(0, 208, 132, 0.14)';
  roundRectPath(ctx, 54, 212, W - 108, 52, 14);
  ctx.fill();
  ctx.strokeStyle = isUp ? 'rgba(255, 69, 87, 0.35)' : 'rgba(0, 208, 132, 0.35)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = isUp ? '#FF8A95' : '#5EEAD4';
  ctx.font = '700 22px -apple-system, "PingFang SC", sans-serif';
  ctx.fillText(`2026 操盘评级：${data.rating}`, 76, 246);

  // Embedded K-Line Chart Box
  const cx = 54;
  const cy = 290;
  const cw = W - 108;
  const ch = 310;
  ctx.fillStyle = 'rgba(255,255,255,0.025)';
  roundRectPath(ctx, cx, cy, cw, ch, 18);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.06)';
  ctx.stroke();

  // Gridlines
  ctx.strokeStyle = 'rgba(255,255,255,0.05)';
  ctx.lineWidth = 1;
  for (let g = 1; g <= 4; g += 1) {
    const gy = cy + (ch / 5) * g;
    ctx.beginPath();
    ctx.moveTo(cx + 12, gy);
    ctx.lineTo(cx + cw - 12, gy);
    ctx.stroke();
  }

  const candles = data.candles;
  const padX = 24;
  const padTop = 30;
  const padBot = 36;
  const plotW = cw - padX * 2;
  const plotH = ch - padTop - padBot;
  const stepX = plotW / candles.length;
  const mapY = (val) => cy + padTop + ((100 - val) / 100) * plotH;

  // Draw candles
  candles.forEach((c, i) => {
    const x = cx + padX + i * stepX + stepX / 2;
    const color = c.isUp ? '#FF4557' : '#00D084';

    if (c.isCurrent) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
      ctx.fillRect(x - stepX * 0.45, cy + 10, stepX * 0.9, ch - 20);
    }

    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, mapY(c.high));
    ctx.lineTo(x, mapY(c.low));
    ctx.stroke();

    const yOpen = mapY(c.open);
    const yClose = mapY(c.close);
    const bodyTop = Math.min(yOpen, yClose);
    const bodyH = Math.max(4, Math.abs(yClose - yOpen));
    const bodyW = Math.max(6, stepX * 0.56);
    ctx.fillStyle = color;
    ctx.fillRect(x - bodyW / 2, bodyTop, bodyW, bodyH);

    if (i % 5 === 0 || c.isCurrent) {
      ctx.fillStyle = c.isCurrent ? '#FBBF24' : 'rgba(255,255,255,0.4)';
      ctx.font = '600 13px ui-monospace, monospace';
      ctx.textAlign = 'center';
      ctx.fillText(c.isCurrent ? '2026' : `${c.age}岁`, x, cy + ch - 12);
    }
  });
  ctx.textAlign = 'left';

  // Optional partner overlay line
  if (vsData) {
    ctx.strokeStyle = '#FBBF24';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    let started = false;
    candles.forEach((c, i) => {
      const pc = vsData.partnerByYear.get(c.year);
      if (!pc) return;
      const x = cx + padX + i * stepX + stepX / 2;
      const y = mapY(pc.close);
      if (!started) {
        ctx.moveTo(x, y);
        started = true;
      } else {
        ctx.lineTo(x, y);
      }
    });
    ctx.stroke();
  }

  // Headline Verdict Quote
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 28px -apple-system, "PingFang SC", sans-serif';
  const vLines = wrapLines(ctx, `“${data.headlineVerdict}”`, W - 116);
  vLines.slice(0, 3).forEach((ln, i) => {
    ctx.fillText(ln, 56, 658 + i * 40);
  });

  // 3 Key Metric Boxes
  const metrics = vsData
    ? [
        { k: '黄金交叉年', v: `${vsData.goldenCrossYear}年`, c: '#FBBF24' },
        { k: '走势同频度', v: `${vsData.syncPct}%`, c: '#FF4557' },
        { k: '风险对冲率', v: `${vsData.hedgePct}%`, c: '#00D084' },
      ]
    : [
        { k: '下一个主升浪', v: `${data.nextBull.year}年 (${data.nextBull.age}岁)`, c: '#FF4557' },
        { k: '人生最高点', v: `${Math.round(data.peakCandle.high)}点 (${data.peakCandle.age}岁)`, c: '#FBBF24' },
        { k: '2026 状态', v: data.currentCandle.trendTag, c: isUp ? '#FF8A95' : '#00D084' },
      ];

  const boxW = (W - 108 - 24) / 3;
  metrics.forEach((m, i) => {
    const bx = 54 + i * (boxW + 12);
    const by = 786;
    ctx.fillStyle = 'rgba(255,255,255,0.04)';
    roundRectPath(ctx, bx, by, boxW, 88, 14);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.48)';
    ctx.font = '600 15px -apple-system, "PingFang SC", sans-serif';
    ctx.fillText(m.k, bx + 16, by + 30);
    ctx.fillStyle = m.c;
    ctx.font = '800 21px -apple-system, "PingFang SC", sans-serif';
    ctx.fillText(m.v, bx + 16, by + 64);
  });

  // Zero-QR clean organic search watermark footer (Xiaohongshu / Douyin friendly!)
  ctx.fillStyle = 'rgba(255,255,255,0.34)';
  ctx.font = '600 16px -apple-system, "PingFang SC", sans-serif';
  ctx.fillText('K-FATE LAB · 仅供现代心理与娱乐自嘲参考', 54, 916);
  ctx.textAlign = 'right';
  ctx.fillStyle = 'rgba(255,255,255,0.6)';
  ctx.fillText('搜「K线人生」测同款大盘 →', W - 54, 916);

  return canvas.toDataURL('image/png');
}

export function renderForensicReceiptCard(result) {
  const W = 720;
  const H = 960;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  // Tactile off-white physical medical/forensic lab receipt look
  ctx.fillStyle = '#F5F4EF';
  ctx.fillRect(0, 0, W, H);

  // Subtle top dark lab strip
  ctx.fillStyle = '#111318';
  ctx.fillRect(0, 0, W, 118);

  ctx.fillStyle = '#C8FF00';
  ctx.font = '800 16px ui-monospace, monospace';
  ctx.fillText(`LAB REPORT NO.${result.caseNo}  ·  AI 毒舌聊天显微镜`, 44, 48);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 34px -apple-system, "PingFang SC", sans-serif';
  ctx.fillText(result.isWorkContext ? '职场画饼 / 含金量检疫单' : '情感聊天 · 法医级解剖单', 44, 94);

  // Tilted Crimson Stamp on Top-Right
  ctx.save();
  ctx.translate(W - 155, 210);
  ctx.rotate(-0.18);
  ctx.strokeStyle = '#E11D48';
  ctx.lineWidth = 5;
  roundRectPath(ctx, -118, -38, 236, 76, 10);
  ctx.stroke();
  ctx.fillStyle = 'rgba(225, 29, 72, 0.08)';
  ctx.fill();
  ctx.fillStyle = '#E11D48';
  ctx.textAlign = 'center';
  ctx.font = '900 22px -apple-system, "PingFang SC", sans-serif';
  ctx.fillText(result.stamp.slice(0, 10), 0, 8);
  ctx.restore();

  ctx.textAlign = 'left';

  // 3 Key Forensic Bars
  const bars = [
    { label: '对方诚意含金量', val: result.sincerity, color: result.sincerity > 55 ? '#10B981' : '#E11D48' },
    { label: result.isWorkContext ? '画饼 / 道德绑架浓度' : '敷衍 / 回避防御指数', val: result.pieIndex, color: '#E11D48' },
    { label: '你的底线守卫分', val: result.selfRespect, color: '#111318' },
  ];

  bars.forEach((b, idx) => {
    const y = 166 + idx * 72;
    ctx.fillStyle = '#3F3F46';
    ctx.font = '700 18px -apple-system, "PingFang SC", sans-serif';
    ctx.fillText(b.label, 44, y);
    ctx.fillStyle = b.color;
    ctx.font = '800 20px ui-monospace, monospace';
    ctx.fillText(`${b.val}%`, 360, y);

    ctx.fillStyle = '#E4E4E0';
    roundRectPath(ctx, 44, y + 14, 380, 14, 7);
    ctx.fill();
    ctx.fillStyle = b.color;
    roundRectPath(ctx, 44, y + 14, Math.max(16, (380 * b.val) / 100), 14, 7);
    ctx.fill();
  });

  // Dashed divider
  ctx.setLineDash([8, 6]);
  ctx.strokeStyle = '#C4C4BC';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(44, 392);
  ctx.lineTo(W - 44, 392);
  ctx.stroke();
  ctx.setLineDash([]);

  // Verdict Quote Box
  ctx.fillStyle = '#111318';
  roundRectPath(ctx, 44, 416, W - 88, 136, 18);
  ctx.fill();
  ctx.fillStyle = '#C8FF00';
  ctx.font = '700 16px -apple-system, "PingFang SC", sans-serif';
  ctx.fillText('⚡ 法医终审毒舌判词', 68, 450);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 24px -apple-system, "PingFang SC", sans-serif';
  const verdictLines = wrapLines(ctx, `“${result.verdict}”`, W - 136);
  verdictLines.slice(0, 2).forEach((ln, i) => {
    ctx.fillText(ln, 68, 492 + i * 36);
  });

  // Top 2 Decoded Highlights
  ctx.fillStyle = '#71717A';
  ctx.font = '700 16px -apple-system, "PingFang SC", sans-serif';
  ctx.fillText('逐句潜台词切片取证', 44, 594);

  const keyLines = result.lines.filter((l) => l.severity === 'danger' || l.severity === 'warn').slice(0, 2);
  const displayLines = keyLines.length ? keyLines : result.lines.slice(0, 2);

  displayLines.forEach((item, idx) => {
    const y = 614 + idx * 124;
    ctx.fillStyle = '#FFFFFF';
    roundRectPath(ctx, 44, y, W - 88, 108, 14);
    ctx.fill();
    ctx.strokeStyle = '#E4E4E0';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = '#18181B';
    ctx.font = '700 18px -apple-system, "PingFang SC", sans-serif';
    const orig = `${item.speaker}：「${item.text.slice(0, 24)}${item.text.length > 24 ? '...' : ''}」`;
    ctx.fillText(orig, 64, y + 36);

    ctx.fillStyle = '#E11D48';
    ctx.font = '700 17px -apple-system, "PingFang SC", sans-serif';
    const decLines = wrapLines(ctx, item.decode, W - 132);
    decLines.slice(0, 2).forEach((dl, di) => {
      ctx.fillText(dl, 64, y + 66 + di * 24);
    });
  });

  // Clean zero-QR receipt footer
  ctx.setLineDash([6, 6]);
  ctx.strokeStyle = '#C4C4BC';
  ctx.beginPath();
  ctx.moveTo(44, 886);
  ctx.lineTo(W - 44, 886);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.fillStyle = '#71717A';
  ctx.font = '600 16px ui-monospace, monospace';
  ctx.fillText('K-FATE FORENSICS · 娱乐与自我清醒参考', 44, 924);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#111318';
  ctx.font = '800 17px -apple-system, "PingFang SC", sans-serif';
  ctx.fillText('搜「毒舌聊天法医」测你的聊天记录 →', W - 44, 924);

  return canvas.toDataURL('image/png');
}
