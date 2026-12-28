import React, { useEffect, useRef, useState } from 'react';
import { playCandleTick, playTick } from '../utils/soundFx';

// Full-bleed minimalist 60fps Retina K-Line Canvas
// Designed around Figure-Ground contrast & Direct Manipulation:
// Zero visual noise, glowing A-share candles (Red=UP, Green=DOWN), 3 spotlight callouts, magnetic scrub crosshair.

export default function KLineChartCanvas({
  candles,
  selectedIdx,
  onSelectIdx,
  vsData = null,
  replaySignal = 0,
  onReplayProgress,
}) {
  const wrapRef = useRef(null);
  const canvasRef = useRef(null);
  const [visibleCount, setVisibleCount] = useState(candles.length);
  const [size, setSize] = useState({ w: 380, h: 318 });
  const lastScrubIdxRef = useRef(selectedIdx);
  const animRef = useRef(null);

  useEffect(() => {
    const updateSize = () => {
      if (!wrapRef.current) return;
      const rect = wrapRef.current.getBoundingClientRect();
      if (rect.width > 0) {
        setSize({ w: Math.round(rect.width), h: 318 });
      }
    };
    updateSize();
    window.addEventListener('resize', updateSize);
    return () => window.removeEventListener('resize', updateSize);
  }, []);

  useEffect(() => {
    if (animRef.current) cancelAnimationFrame(animRef.current);
    const total = candles.length;
    const isSlowReplay = replaySignal > 0;
    const durationMs = isSlowReplay ? 3800 : 880;
    const start = performance.now();
    let lastDrawn = 0;

    const tick = (now) => {
      const t = Math.min(1, (now - start) / durationMs);
      const eased = isSlowReplay ? t : 1 - (1 - t) ** 3;
      const count = Math.max(1, Math.round(eased * total));

      if (count !== lastDrawn) {
        lastDrawn = count;
        setVisibleCount(count);
        const cur = candles[count - 1];
        if (cur) {
          if (isSlowReplay) {
            onSelectIdx(count - 1);
            onReplayProgress?.(cur, count < total);
            playCandleTick(cur.isUp, cur.close / 100);
          } else if (count % 4 === 0) {
            playCandleTick(cur.isUp, cur.close / 100);
          }
        }
      }

      if (t < 1) {
        animRef.current = requestAnimationFrame(tick);
      } else {
        setVisibleCount(total);
        if (isSlowReplay) {
          onReplayProgress?.(candles[total - 1], false);
        }
      }
    };

    animRef.current = requestAnimationFrame(tick);
    return () => {
      if (animRef.current) cancelAnimationFrame(animRef.current);
    };
  }, [candles, replaySignal]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !candles.length) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const { w, h } = size;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    const ctx = canvas.getContext('2d');
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, w, h);

    const padL = 10;
    const padR = 10;
    const padT = 36;
    const padB = 28;
    const volH = 34;
    const plotW = w - padL - padR;
    const plotH = h - padT - padB - volH - 12;
    const stepX = plotW / candles.length;
    const mapX = (i) => padL + i * stepX + stepX / 2;
    const mapY = (val) => padT + ((100 - val) / 100) * plotH;

    // 1. Ultra-subtle minimalist horizontal hairlines (only 3 lines — zero clutter)
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.045)';
    ctx.lineWidth = 1;
    [80, 50, 20].forEach((val) => {
      const y = Math.round(mapY(val)) + 0.5;
      ctx.beginPath();
      ctx.moveTo(padL, y);
      ctx.lineTo(w - padR, y);
      ctx.stroke();
    });

    const drawn = candles.slice(0, visibleCount);
    if (!drawn.length) return;

    // 2. Ambient luminous gradient under MA5 curve
    if (drawn.length > 1) {
      const active = drawn[Math.min(selectedIdx, drawn.length - 1)] || drawn[drawn.length - 1];
      const glowRgb = active.isUp ? '255, 69, 87' : '0, 208, 132';
      const areaGrad = ctx.createLinearGradient(0, padT, 0, padT + plotH);
      areaGrad.addColorStop(0, `rgba(${glowRgb}, 0.16)`);
      areaGrad.addColorStop(1, `rgba(${glowRgb}, 0)`);
      ctx.beginPath();
      drawn.forEach((c, i) => {
        const x = mapX(i);
        const y = mapY(c.ma5);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.lineTo(mapX(drawn.length - 1), padT + plotH);
      ctx.lineTo(mapX(0), padT + plotH);
      ctx.closePath();
      ctx.fillStyle = areaGrad;
      ctx.fill();
    }

    // 3. Subtle volume bars at bottom
    const volBaseY = h - padB;
    drawn.forEach((c, i) => {
      const x = mapX(i);
      const barH = Math.max(3, (c.volume / 115) * volH);
      const bw = Math.max(3, stepX * 0.48);
      const isSelected = i === selectedIdx;
      ctx.fillStyle = c.isUp
        ? isSelected
          ? 'rgba(255, 69, 87, 0.72)'
          : 'rgba(255, 69, 87, 0.18)'
        : isSelected
        ? 'rgba(0, 208, 132, 0.72)'
        : 'rgba(0, 208, 132, 0.18)';
      ctx.fillRect(x - bw / 2, volBaseY - barH, bw, barH);
    });

    // 4. Candlesticks with active spotlight & soft dim on non-selected candles during scrub
    drawn.forEach((c, i) => {
      const x = mapX(i);
      const color = c.isUp ? '#FF4557' : '#00D084';
      const isActive = i === selectedIdx;

      // Wick
      ctx.strokeStyle = color;
      ctx.globalAlpha = isActive ? 1 : 0.85;
      ctx.lineWidth = isActive ? 2.2 : 1.3;
      ctx.beginPath();
      ctx.moveTo(x, mapY(c.high));
      ctx.lineTo(x, mapY(c.low));
      ctx.stroke();

      // Body
      const yO = mapY(c.open);
      const yC = mapY(c.close);
      const top = Math.min(yO, yC);
      const bh = Math.max(3, Math.abs(yC - yO));
      const bw = Math.max(4.5, stepX * 0.58);

      if (isActive) {
        ctx.shadowColor = color;
        ctx.shadowBlur = 16;
      }
      ctx.fillStyle = color;
      ctx.fillRect(x - bw / 2, top, bw, bh);
      ctx.shadowBlur = 0;
      ctx.globalAlpha = 1;
    });

    // 5. Partner PK Overlay Line (if active)
    if (vsData && drawn.length > 1) {
      ctx.save();
      ctx.strokeStyle = '#FBBF24';
      ctx.lineWidth = 2.4;
      ctx.shadowColor = 'rgba(251, 191, 36, 0.5)';
      ctx.shadowBlur = 10;
      ctx.beginPath();
      let started = false;
      drawn.forEach((c, i) => {
        const pc = vsData.partnerByYear.get(c.year);
        if (!pc) return;
        const x = mapX(i);
        const y = mapY(pc.close);
        if (!started) {
          ctx.moveTo(x, y);
          started = true;
        } else {
          ctx.lineTo(x, y);
        }
      });
      ctx.stroke();
      ctx.restore();
    }

    // 6. Floating Spotlight Pills ONLY on max 3 key events (2026 / 黄金坑 / 主升浪)
    drawn.forEach((c, i) => {
      if (!c.eventBadge || c.eventBadge === '👑 巅峰顶') return;
      const x = Math.max(44, Math.min(w - 44, mapX(i)));
      const y = c.isUp ? Math.max(16, mapY(c.high) - 14) : Math.min(padT + plotH - 6, mapY(c.low) + 16);

      ctx.font = '700 10.5px -apple-system, "PingFang SC", sans-serif';
      const tw = ctx.measureText(c.eventBadge).width + 12;
      ctx.fillStyle = c.isCurrent
        ? 'rgba(251, 191, 36, 0.2)'
        : c.isUp
        ? 'rgba(255, 69, 87, 0.22)'
        : 'rgba(0, 208, 132, 0.2)';
      ctx.beginPath();
      ctx.roundRect(x - tw / 2, y - 10, tw, 18, 9);
      ctx.fill();

      ctx.textAlign = 'center';
      ctx.fillStyle = c.isCurrent ? '#FDE68A' : c.isUp ? '#FFA3AC' : '#6EE7B7';
      ctx.fillText(c.eventBadge, x, y + 3);
    });

    // 7. Minimal X-axis labels
    ctx.font = '600 10px ui-monospace, monospace';
    ctx.textAlign = 'center';
    drawn.forEach((c, i) => {
      if (i === 0 || i === drawn.length - 1 || c.isCurrent || i % 7 === 0) {
        ctx.fillStyle = c.isCurrent ? '#FBBF24' : 'rgba(255, 255, 255, 0.3)';
        ctx.fillText(c.isCurrent ? '2026' : `${c.age}岁`, mapX(i), h - 8);
      }
    });

    // 8. Magnetic Crosshair
    if (selectedIdx >= 0 && selectedIdx < drawn.length) {
      const sel = drawn[selectedIdx];
      const sx = Math.round(mapX(selectedIdx)) + 0.5;
      const sy = Math.round(mapY(sel.close)) + 0.5;

      ctx.save();
      ctx.setLineDash([3, 3]);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.34)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(sx, padT - 12);
      ctx.lineTo(sx, volBaseY);
      ctx.stroke();
      ctx.restore();

      // Glowing beacon ring
      ctx.fillStyle = sel.isUp ? 'rgba(255, 69, 87, 0.28)' : 'rgba(0, 208, 132, 0.28)';
      ctx.beginPath();
      ctx.arc(sx, sy, 9, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = sel.isUp ? '#FF4557' : '#00D084';
      ctx.beginPath();
      ctx.arc(sx, sy, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }
  }, [candles, visibleCount, selectedIdx, size, vsData]);

  const handlePointer = (clientX) => {
    if (!canvasRef.current || !candles.length) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const padL = 10;
    const padR = 10;
    const plotW = rect.width - padL - padR;
    const relX = Math.max(0, Math.min(plotW, clientX - rect.left - padL));
    const idx = Math.min(candles.length - 1, Math.max(0, Math.floor((relX / plotW) * candles.length)));
    if (idx !== lastScrubIdxRef.current) {
      lastScrubIdxRef.current = idx;
      onSelectIdx(idx);
      playTick(740 + (candles[idx].close / 100) * 360);
    }
  };

  return (
    <div
      ref={wrapRef}
      className="kline-hero-canvas"
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture?.(e.pointerId);
        handlePointer(e.clientX);
      }}
      onPointerMove={(e) => {
        if (e.buttons > 0 || e.pointerType === 'touch') {
          handlePointer(e.clientX);
        }
      }}
    >
      <canvas
        ref={canvasRef}
        style={{ width: size.w, height: size.h, display: 'block', touchAction: 'none' }}
      />
    </div>
  );
}
