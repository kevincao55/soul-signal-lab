import React, { useEffect, useRef, useState } from 'react';
import { playCandleTick, playTick } from '../utils/soundFx';

// 60fps Retina-DPI Interactive Financial K-Line Canvas
// Supports: sequential cinematic draw/replay, smooth finger/mouse crosshair scrubbing,
// A-share Red=Up / Green=Down, MA5 spline, volume histogram, and optional Partner PK overlay.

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
  const [size, setSize] = useState({ w: 360, h: 270 });
  const lastScrubIdxRef = useRef(selectedIdx);
  const animRef = useRef(null);

  // Measure responsive container cleanly
  useEffect(() => {
    const updateSize = () => {
      if (!wrapRef.current) return;
      const rect = wrapRef.current.getBoundingClientRect();
      if (rect.width > 0) {
        setSize({ w: Math.round(rect.width), h: 276 });
      }
    };
    updateSize();
    window.addEventListener('resize', updateSize);
    return () => window.removeEventListener('resize', updateSize);
  }, []);

  // Cinematic 60fps sequential draw animation whenever candles or replaySignal changes
  useEffect(() => {
    if (animRef.current) cancelAnimationFrame(animRef.current);
    const total = candles.length;
    const isSlowReplay = replaySignal > 0;
    const durationMs = isSlowReplay ? 3600 : 620;
    const start = performance.now();
    let lastDrawn = 0;

    const tick = (now) => {
      const t = Math.min(1, (now - start) / durationMs);
      // Ease-out cubic for quick mode, smooth linear-ish for dramatic replay
      const eased = isSlowReplay ? t : 1 - (1 - t) ** 3;
      const count = Math.max(1, Math.round(eased * total));

      if (count !== lastDrawn) {
        lastDrawn = count;
        setVisibleCount(count);
        const cur = candles[count - 1];
        if (isSlowReplay && cur) {
          onSelectIdx(count - 1);
          onReplayProgress?.(cur, count < total);
          playCandleTick(cur.isUp, cur.close / 100);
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

  // Paint Retina Canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !candles.length) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const { w, h } = size;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    const ctx = canvas.getContext('2d');
    ctx.scale(dpr, dpr);

    // Clear transparent so dark surface shines
    ctx.clearRect(0, 0, w, h);

    const padL = 10;
    const padR = 38;
    const padT = 24;
    const padB = 26;
    const volH = 38;
    const plotW = w - padL - padR;
    const plotH = h - padT - padB - volH - 8;
    const stepX = plotW / candles.length;
    const mapX = (i) => padL + i * stepX + stepX / 2;
    const mapY = (val) => padT + ((100 - val) / 100) * plotH;

    // 1. Hairline horizontal grid + right Y-axis labels
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.055)';
    ctx.lineWidth = 1;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.34)';
    ctx.font = '600 10px ui-monospace, SFMono-Regular, monospace';
    ctx.textAlign = 'left';
    [85, 65, 45, 25].forEach((val) => {
      const y = Math.round(mapY(val)) + 0.5;
      ctx.beginPath();
      ctx.moveTo(padL, y);
      ctx.lineTo(w - padR + 4, y);
      ctx.stroke();
      ctx.fillText(String(val), w - padR + 8, y + 3);
    });

    const drawn = candles.slice(0, visibleCount);

    // 2. Subtle area fill under MA5 curve
    if (drawn.length > 1) {
      const areaGrad = ctx.createLinearGradient(0, padT, 0, padT + plotH);
      areaGrad.addColorStop(0, 'rgba(255, 69, 87, 0.14)');
      areaGrad.addColorStop(1, 'rgba(255, 69, 87, 0)');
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

    // 3. Volume bars (bottom pane)
    const volBaseY = h - padB;
    drawn.forEach((c, i) => {
      const x = mapX(i);
      const barH = Math.max(3, (c.volume / 115) * volH);
      const bw = Math.max(3, stepX * 0.55);
      ctx.fillStyle = c.isUp ? 'rgba(255, 69, 87, 0.28)' : 'rgba(0, 208, 132, 0.28)';
      ctx.fillRect(x - bw / 2, volBaseY - barH, bw, barH);
    });

    // 4. Current year (2026) subtle vertical spotlight
    const curIdx = drawn.findIndex((c) => c.isCurrent);
    if (curIdx >= 0) {
      const cx = mapX(curIdx);
      ctx.fillStyle = 'rgba(251, 191, 36, 0.08)';
      ctx.fillRect(cx - stepX * 0.55, padT - 6, stepX * 1.1, plotH + volH + 14);
    }

    // 5. Candlesticks (A-share Red=Up, Green=Down)
    drawn.forEach((c, i) => {
      const x = mapX(i);
      const color = c.isUp ? '#FF4557' : '#00D084';
      const isActive = i === selectedIdx;

      // Wick
      ctx.strokeStyle = color;
      ctx.lineWidth = isActive ? 2 : 1.3;
      ctx.beginPath();
      ctx.moveTo(x, mapY(c.high));
      ctx.lineTo(x, mapY(c.low));
      ctx.stroke();

      // Body
      const yO = mapY(c.open);
      const yC = mapY(c.close);
      const top = Math.min(yO, yC);
      const bh = Math.max(2.5, Math.abs(yC - yO));
      const bw = Math.max(4, stepX * 0.62);

      if (isActive) {
        ctx.shadowColor = color;
        ctx.shadowBlur = 10;
      }
      ctx.fillStyle = color;
      ctx.fillRect(x - bw / 2, top, bw, bh);
      ctx.shadowBlur = 0;

      // Key inflection badges (2026 / 主升浪 / 黄金坑)
      if (c.eventBadge) {
        const badgeY = c.isUp ? Math.max(13, mapY(c.high) - 10) : Math.min(padT + plotH - 4, mapY(c.low) + 13);
        ctx.font = '700 9.5px -apple-system, "PingFang SC", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = c.isCurrent ? '#FBBF24' : c.isUp ? '#FF8A95' : '#5EEAD4';
        ctx.fillText(c.eventBadge, x, badgeY);
      }
    });

    // 6. MA5 smooth line
    if (drawn.length > 1) {
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.42)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      drawn.forEach((c, i) => {
        const x = mapX(i);
        const y = mapY(c.ma5);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.stroke();
    }

    // 7. Optional Dual-Player PK Overlay Line (Amber luminous curve)
    if (vsData && drawn.length > 1) {
      ctx.save();
      ctx.strokeStyle = '#FBBF24';
      ctx.lineWidth = 2.2;
      ctx.shadowColor = 'rgba(251, 191, 36, 0.55)';
      ctx.shadowBlur = 8;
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

    // 8. X-axis year/age labels
    ctx.fillStyle = 'rgba(255,255,255,0.38)';
    ctx.font = '600 10px ui-monospace, monospace';
    ctx.textAlign = 'center';
    drawn.forEach((c, i) => {
      if (i % 5 === 0 || c.isCurrent) {
        ctx.fillStyle = c.isCurrent ? '#FBBF24' : 'rgba(255,255,255,0.38)';
        ctx.fillText(c.isCurrent ? '2026' : `${c.age}岁`, mapX(i), h - 8);
      }
    });

    // 9. Interactive Magnetic Crosshair
    if (selectedIdx >= 0 && selectedIdx < drawn.length) {
      const sel = drawn[selectedIdx];
      const sx = Math.round(mapX(selectedIdx)) + 0.5;
      const sy = Math.round(mapY(sel.close)) + 0.5;

      ctx.save();
      ctx.setLineDash([3, 3]);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.38)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(sx, padT);
      ctx.lineTo(sx, volBaseY);
      ctx.moveTo(padL, sy);
      ctx.lineTo(w - padR, sy);
      ctx.stroke();
      ctx.restore();

      // Glowing dot on active close
      ctx.fillStyle = sel.isUp ? '#FF4557' : '#00D084';
      ctx.beginPath();
      ctx.arc(sx, sy, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Right-axis price pill
      ctx.fillStyle = sel.isUp ? '#FF4557' : '#00D084';
      ctx.fillRect(w - padR + 2, sy - 9, 34, 18);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '700 10px ui-monospace, monospace';
      ctx.textAlign = 'center';
      ctx.fillText(sel.close.toFixed(0), w - padR + 19, sy + 3.5);
    }
  }, [candles, visibleCount, selectedIdx, size, vsData]);

  // Smooth touch & pointer scrubbing handler
  const handlePointer = (clientX) => {
    if (!canvasRef.current || !candles.length) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const padL = 10;
    const padR = 38;
    const plotW = rect.width - padL - padR;
    const relX = Math.max(0, Math.min(plotW, clientX - rect.left - padL));
    const idx = Math.min(candles.length - 1, Math.max(0, Math.floor((relX / plotW) * candles.length)));
    if (idx !== lastScrubIdxRef.current) {
      lastScrubIdxRef.current = idx;
      onSelectIdx(idx);
      playTick(760 + (candles[idx].close / 100) * 320);
    }
  };

  return (
    <div
      ref={wrapRef}
      className="kline-canvas-wrap"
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
      <div className="kline-scrub-hint">← 左右滑动 K 线查看每一年批注 →</div>
    </div>
  );
}
