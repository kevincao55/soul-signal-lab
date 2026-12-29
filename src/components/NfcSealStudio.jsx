import React, { useEffect, useRef, useState } from 'react';
import { X, RotateCcw, Sparkles, Eye, Check, ShoppingBag } from 'lucide-react';
import { NFC_WHISPERS } from '../data/braceletRecipes';
import { simplifyStroke, strokesToSvgPath } from '../utils/crystalEngine';
import { playGlassTap, playGoldSeal, playNfcWake } from '../utils/soundFx';

// =========================================================================
// Reusable Animated Stroke-by-Stroke Golden Signature Replay (SVG stroke-dashoffset)
// Used in both Pre-Purchase Preview & Post-Purchase ?nfc=1 Sanctuary!
// =========================================================================
export function SignatureReplaySvg({ strokes = [], size = 156, replayKey = 0 }) {
  const pathRef = useRef(null);
  const pathD = strokesToSvgPath(strokes, size);

  useEffect(() => {
    const el = pathRef.current;
    if (!el || !pathD) return;
    try {
      const len = el.getTotalLength();
      el.style.transition = 'none';
      el.style.strokeDasharray = `${len}`;
      el.style.strokeDashoffset = `${len}`;
      // Force layout reflow so animation replays crisply
      el.getBoundingClientRect();
      el.style.transition = 'stroke-dashoffset 1.35s cubic-bezier(0.22, 1, 0.36, 1)';
      el.style.strokeDashoffset = '0';
    } catch {
      // ignore fallback
    }
  }, [pathD, replayKey]);

  if (!pathD) {
    return (
      <div className="sig-fallback-emblem" style={{ width: size, height: size }}>
        <span>✧</span>
      </div>
    );
  }

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="sig-replay-svg">
      <defs>
        <linearGradient id="goldInkGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFF5D6" />
          <stop offset="50%" stopColor="#DEC085" />
          <stop offset="100%" stopColor="#A98242" />
        </linearGradient>
        <filter id="goldInkGlow" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="2.5" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <path
        ref={pathRef}
        d={pathD}
        fill="none"
        stroke="url(#goldInkGrad)"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        filter="url(#goldInkGlow)"
      />
    </svg>
  );
}

// =========================================================================
// Play 04: 封存此刻 — Hand-Drawn Champagne-Gold NFC Seal Studio
// =========================================================================
export default function NfcSealStudio({
  sku,
  customName,
  initialStrokes = [],
  initialWhisper = NFC_WHISPERS[0],
  onSaveSeal,
  onOrderNow,
  onClose,
}) {
  const canvasRef = useRef(null);
  const drawingRef = useRef({ active: false, current: [] });

  const [strokes, setStrokes] = useState(initialStrokes);
  const [whisper, setWhisper] = useState(initialWhisper || NFC_WHISPERS[0]);
  const [mode, setMode] = useState(initialStrokes.length > 0 ? 'preview' : 'draw'); // draw | preview
  const [replayKey, setReplayKey] = useState(1);
  const [sealedNotice, setSealedNotice] = useState(false);

  const canvasSize = 236;

  // Redraw strokes onto drawing canvas
  const paintCanvas = (allStrokes, activePts = []) => {
    const c = canvasRef.current;
    if (!c) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    if (c.width !== canvasSize * dpr) {
      c.width = canvasSize * dpr;
      c.height = canvasSize * dpr;
    }
    const ctx = c.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, canvasSize, canvasSize);

    // Subtle NFC core target ring guide
    const mid = canvasSize / 2;
    ctx.strokeStyle = 'rgba(201, 174, 130, 0.16)';
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.arc(mid, mid, canvasSize * 0.42, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    const combined = activePts.length > 1 ? [...allStrokes, activePts] : allStrokes;
    ctx.strokeStyle = '#E8CE9E';
    ctx.shadowColor = 'rgba(232, 206, 158, 0.55)';
    ctx.shadowBlur = 7;
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    combined.forEach((pts) => {
      if (pts.length < 2) return;
      ctx.beginPath();
      ctx.moveTo(pts[0].x * canvasSize, pts[0].y * canvasSize);
      for (let i = 1; i < pts.length - 1; i += 1) {
        const xc = ((pts[i].x + pts[i + 1].x) / 2) * canvasSize;
        const yc = ((pts[i].y + pts[i + 1].y) / 2) * canvasSize;
        ctx.quadraticCurveTo(pts[i].x * canvasSize, pts[i].y * canvasSize, xc, yc);
      }
      const last = pts[pts.length - 1];
      ctx.lineTo(last.x * canvasSize, last.y * canvasSize);
      ctx.stroke();
    });
    ctx.shadowBlur = 0;
  };

  useEffect(() => {
    if (mode === 'draw') {
      paintCanvas(strokes);
    }
  }, [mode, strokes]);

  const getNormPt = (e) => {
    const rect = canvasRef.current.getBoundingClientRect();
    return {
      x: Math.max(0.02, Math.min(0.98, (e.clientX - rect.left) / rect.width)),
      y: Math.max(0.02, Math.min(0.98, (e.clientY - rect.top) / rect.height)),
    };
  };

  const handleDown = (e) => {
    if (strokes.length >= 4) return;
    canvasRef.current?.setPointerCapture?.(e.pointerId);
    const pt = getNormPt(e);
    drawingRef.current = { active: true, current: [pt] };
    playGlassTap(1180);
  };

  const handleMove = (e) => {
    if (!drawingRef.current.active) return;
    const pt = getNormPt(e);
    const cur = drawingRef.current.current;
    const prev = cur[cur.length - 1];
    if (Math.hypot(pt.x - prev.x, pt.y - prev.y) > 0.012) {
      cur.push(pt);
      paintCanvas(strokes, cur);
    }
  };

  const handleUp = () => {
    if (!drawingRef.current.active) return;
    const cur = drawingRef.current.current;
    drawingRef.current = { active: false, current: [] };
    if (cur.length >= 2) {
      const simplified = simplifyStroke(cur, 0.015);
      setStrokes((prev) => [...prev.slice(0, 3), simplified]);
    }
  };

  const handleSeal = () => {
    playGoldSeal();
    setSealedNotice(true);
    setMode('preview');
    setReplayKey((k) => k + 1);
    onSaveSeal?.(strokes, whisper);
    setTimeout(() => setSealedNotice(false), 1800);
  };

  const handleReplayWake = () => {
    playNfcWake();
    setReplayKey((k) => k + 1);
  };

  return (
    <div className="lume-sheet-backdrop" onClick={onClose}>
      <div className="lume-sheet lume-sheet-tall" onClick={(e) => e.stopPropagation()}>
        <div className="lume-sheet-handle" />
        <div className="lume-sheet-head">
          <span>封存此刻 · NFC 私人数字印记</span>
          <button type="button" className="lume-x" onClick={onClose}>
            <X size={15} />
          </button>
        </div>

        {mode === 'draw' ? (
          <div className="nfc-studio-body">
            <p className="nfc-studio-sub">
              在金色主珠里，用指尖画下一笔只属于你的印记（首字母、月亮、波浪或一个小符号），收到实物轻碰手机时会沿原笔迹重现。
            </p>

            <div className="sig-pad-wrap">
              <canvas
                ref={canvasRef}
                className="sig-pad-canvas"
                style={{ width: canvasSize, height: canvasSize }}
                onPointerDown={handleDown}
                onPointerMove={handleMove}
                onPointerUp={handleUp}
                onPointerCancel={handleUp}
              />
              {strokes.length === 0 && (
                <div className="sig-pad-placeholder">在这里，画下你的专属一笔</div>
              )}
              {strokes.length > 0 && (
                <button
                  type="button"
                  className="sig-clear-btn"
                  onClick={() => {
                    playGlassTap(840);
                    setStrokes([]);
                  }}
                >
                  <RotateCcw size={12} /> 重画
                </button>
              )}
            </div>

            <div className="nfc-whisper-block">
              <label>留给未来自己的一句话</label>
              <div className="whisper-chips">
                {NFC_WHISPERS.map((w) => (
                  <button
                    key={w}
                    type="button"
                    className={whisper === w ? 'wc-on' : ''}
                    onClick={() => {
                      playGlassTap(980);
                      setWhisper(w);
                    }}
                  >
                    {w}
                  </button>
                ))}
              </div>
              <input
                type="text"
                className="lume-input"
                maxLength={28}
                placeholder="或自己写一句（28字以内）"
                value={whisper}
                onChange={(e) => setWhisper(e.target.value)}
              />
            </div>

            <button
              type="button"
              className="lume-gold-cta"
              disabled={strokes.length === 0}
              onClick={handleSeal}
              style={{ opacity: strokes.length === 0 ? 0.45 : 1 }}
            >
              <Sparkles size={15} /> 封存入我的 NFC 主珠
            </button>
          </div>
        ) : (
          <div className="nfc-preview-stage">
            <div className="nfc-preview-pill">
              {sealedNotice ? <Check size={12} /> : <Eye size={12} />}
              {sealedNotice ? '已封存进你的定制方案' : '唤醒效果预览 · 收货后手机轻碰主珠呈现'}
            </div>

            <div className="nfc-dark-orb" onClick={handleReplayWake} role="button" tabIndex={0}>
              <div className="nfc-orb-ring" />
              <SignatureReplaySvg strokes={strokes} size={148} replayKey={replayKey} />
            </div>

            <div className="nfc-preview-meta">
              <strong>{customName ? `「${customName}」` : sku.shortName}</strong>
              <p>“{whisper}”</p>
            </div>

            <div className="nfc-preview-actions">
              <button
                type="button"
                className="vl-btn"
                onClick={() => {
                  playGlassTap(920);
                  setMode('draw');
                }}
              >
                <RotateCcw size={13} /> 重新绘制
              </button>
              <button type="button" className="vl-btn" onClick={handleReplayWake}>
                <Sparkles size={13} /> 再看一次唤醒
              </button>
            </div>

            <button
              type="button"
              className="lume-gold-cta"
              style={{ marginTop: 10 }}
              onClick={() => {
                onSaveSeal?.(strokes, whisper);
                onOrderNow?.();
              }}
            >
              <ShoppingBag size={15} /> 把这枚印记带到我的手腕上
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
