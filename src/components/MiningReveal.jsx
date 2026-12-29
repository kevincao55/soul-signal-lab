import React, { useEffect, useRef, useState } from 'react';
import { Sparkles, Droplets, ArrowRight, Sun } from 'lucide-react';
import { RAW_GEODES, BEAD_CATALOG } from '../data/materialCatalog';
import { drawCrystalBead } from '../utils/jewelryCanvas';
import { playScratchGrain, playGeodeCrack, playBeadSnap, playGlassTap } from '../utils/soundFx';

// =========================================================================
// ACT 1 (0-8s): 过水开矿 — Interactive Finger-Wash Geode Excavation Canvas
// ACT 2 (8-15s): 亲手穿线 — Tactile Elastic Cord Threading with Spring Rebound
// =========================================================================

export default function MiningReveal({ onComplete, onSkipToWorkshop }) {
  const [geodeIdx, setGeodeIdx] = useState(0);
  const [phase, setPhase] = useState('wash'); // 'wash' | 'cracked' | 'threading'
  const [washPct, setWashPct] = useState(0);
  const [lightSweep, setLightSweep] = useState(-0.65);
  const [cordThreaded, setCordThreaded] = useState(false);

  const geode = RAW_GEODES[geodeIdx];
  const heroBead = BEAD_CATALOG[geode.revealsBeadId];

  const displayCanvasRef = useRef(null);
  const maskCanvasRef = useRef(null);
  const washStateRef = useRef({
    rubbing: false,
    grid: new Uint8Array(64), // 8x8 coverage grid for instant fast % tracking
    ripples: [],
    sparks: [],
    cracked: false,
    flashAlpha: 0,
  });

  // Cord threading canvas refs
  const cordCanvasRef = useRef(null);
  const cordPhysRef = useRef({
    dragging: false,
    beadX: 155,
    beadY: 54,
    cordDip: 0,
    cordVel: 0,
    snapped: false,
  });

  const stageSize = 276;

  // Build textured raw rock crust mask whenever geode changes
  const initRockMask = (g) => {
    const mask = document.createElement('canvas');
    mask.width = stageSize;
    mask.height = stageSize;
    const mctx = mask.getContext('2d');
    const cx = stageSize / 2;
    const cy = stageSize / 2;

    // Irregular faceted raw mineral rock silhouette
    mctx.save();
    mctx.beginPath();
    const pts = 14;
    for (let i = 0; i <= pts; i += 1) {
      const a = (i / pts) * Math.PI * 2;
      const wobble = 1 + Math.sin(i * 2.7 + geodeIdx) * 0.08 + Math.cos(i * 4.1) * 0.05;
      const rad = 104 * wobble;
      const px = cx + Math.cos(a) * rad;
      const py = cy + Math.sin(a) * rad * 0.94;
      if (i === 0) mctx.moveTo(px, py);
      else mctx.lineTo(px, py);
    }
    mctx.closePath();
    mctx.clip();

    const rockGrad = mctx.createRadialGradient(cx - 28, cy - 32, 12, cx, cy, 118);
    rockGrad.addColorStop(0, g.crustTop);
    rockGrad.addColorStop(0.55, g.crustMid);
    rockGrad.addColorStop(1, g.crustDark);
    mctx.fillStyle = rockGrad;
    mctx.fillRect(0, 0, stageSize, stageSize);

    // Mineral speckles & tactile stone grain
    for (let i = 0; i < 420; i += 1) {
      const rx = cx + (Math.random() - 0.5) * 220;
      const ry = cy + (Math.random() - 0.5) * 220;
      mctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.09)' : 'rgba(0,0,0,0.22)';
      mctx.fillRect(rx, ry, 2 + Math.random() * 2.5, 2 + Math.random() * 2.5);
    }

    // Subtle glowing mineral vein peeking through a crack (creates instant 0-3s curiosity!)
    mctx.strokeStyle = g.peekColor;
    mctx.lineWidth = 2.6;
    mctx.shadowColor = g.peekColor;
    mctx.shadowBlur = 12;
    mctx.beginPath();
    mctx.moveTo(cx - 32, cy - 18);
    mctx.quadraticCurveTo(cx - 4, cy + 6, cx + 28, cy - 6);
    mctx.stroke();
    mctx.shadowBlur = 0;

    mctx.restore();
    maskCanvasRef.current = mask;
    washStateRef.current = {
      rubbing: false,
      grid: new Uint8Array(64),
      ripples: [],
      sparks: [],
      cracked: false,
      flashAlpha: 0,
    };
    setWashPct(0);
    setPhase('wash');
  };

  useEffect(() => {
    initRockMask(geode);
  }, [geodeIdx]);

  // 60fps Geode Wash & Reveal Canvas Loop
  useEffect(() => {
    if (phase === 'threading') return undefined;
    const canvas = displayCanvasRef.current;
    if (!canvas) return undefined;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = stageSize * dpr;
    canvas.height = stageSize * dpr;
    const ctx = canvas.getContext('2d');

    let rafId = 0;
    const render = (now) => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, stageSize, stageSize);

      const cx = stageSize / 2;
      const cy = stageSize / 2;
      const st = washStateRef.current;

      // Wet slate mineral dish background
      const dish = ctx.createRadialGradient(cx - 24, cy - 24, 16, cx, cy, stageSize * 0.52);
      dish.addColorStop(0, '#F6F1EA');
      dish.addColorStop(0.68, '#E6DDD1');
      dish.addColorStop(1, '#D3C7B8');
      ctx.fillStyle = dish;
      ctx.fillRect(0, 0, stageSize, stageSize);

      // Soft pulsing light aura behind the unearthed gemstone
      const pulse = 0.85 + Math.sin(now * 0.004) * 0.15;
      const aura = ctx.createRadialGradient(cx, cy, 12, cx, cy, 118 * pulse);
      aura.addColorStop(0, `${geode.peekColor}66`);
      aura.addColorStop(0.55, `${geode.peekColor}1A`);
      aura.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = aura;
      ctx.fillRect(0, 0, stageSize, stageSize);

      // Draw the gleaming unearthed 10mm Hero Gemstone underneath!
      drawCrystalBead(ctx, heroBead.id, cx, cy, phase === 'cracked' ? 70 : 66, {
        variant: 1,
        lightAngle: phase === 'cracked' ? lightSweep : -0.65,
        surface: 'tray',
      });

      // Overlay remaining unwashed raw rock crust mask
      if (phase === 'wash' && maskCanvasRef.current) {
        ctx.drawImage(maskCanvasRef.current, 0, 0, stageSize, stageSize);
      }

      // Draw animated water rinse ripples
      st.ripples = st.ripples.filter((rp) => rp.life < 1);
      st.ripples.forEach((rp) => {
        rp.life += 0.035;
        ctx.save();
        ctx.strokeStyle = `rgba(255, 255, 255, ${(1 - rp.life) * 0.72})`;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, 10 + rp.life * 34, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      });

      // Draw sparkling mineral dust / shatter particles
      st.sparks = st.sparks.filter((sp) => sp.life < 1);
      st.sparks.forEach((sp) => {
        sp.life += 0.028;
        sp.x += sp.vx;
        sp.y += sp.vy;
        sp.vy += 0.08;
        ctx.save();
        ctx.globalAlpha = 1 - sp.life;
        ctx.fillStyle = sp.color;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, sp.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      // Crisp crack reveal light burst
      if (st.flashAlpha > 0) {
        st.flashAlpha = Math.max(0, st.flashAlpha - 0.03);
        ctx.fillStyle = `rgba(255, 250, 240, ${st.flashAlpha})`;
        ctx.fillRect(0, 0, stageSize, stageSize);
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, [phase, geode, heroBead, lightSweep]);

  const triggerCrackReveal = () => {
    const st = washStateRef.current;
    if (st.cracked) return;
    st.cracked = true;
    st.flashAlpha = 0.85;
    for (let i = 0; i < 32; i += 1) {
      const ang = (i / 32) * Math.PI * 2 + Math.random() * 0.2;
      const spd = 2.2 + Math.random() * 4.5;
      st.sparks.push({
        x: stageSize / 2,
        y: stageSize / 2,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 1,
        r: 2 + Math.random() * 2.5,
        color: i % 2 === 0 ? geode.peekColor : '#FFF5D6',
        life: 0,
      });
    }
    playGeodeCrack();
    setWashPct(100);
    setPhase('cracked');
  };

  const washAt = (clientX, clientY) => {
    if (phase !== 'wash' || !maskCanvasRef.current || !displayCanvasRef.current) return;
    const rect = displayCanvasRef.current.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * stageSize;
    const y = ((clientY - rect.top) / rect.height) * stageSize;

    const mctx = maskCanvasRef.current.getContext('2d');
    mctx.save();
    mctx.globalCompositeOperation = 'destination-out';
    const brush = mctx.createRadialGradient(x, y, 6, x, y, 28);
    brush.addColorStop(0, 'rgba(0,0,0,1)');
    brush.addColorStop(0.65, 'rgba(0,0,0,0.85)');
    brush.addColorStop(1, 'rgba(0,0,0,0)');
    mctx.fillStyle = brush;
    mctx.beginPath();
    mctx.arc(x, y, 28, 0, Math.PI * 2);
    mctx.fill();
    mctx.restore();

    const st = washStateRef.current;
    if (Math.random() < 0.4) {
      st.ripples.push({ x, y, life: 0 });
    }
    for (let i = 0; i < 2; i += 1) {
      st.sparks.push({
        x,
        y,
        vx: (Math.random() - 0.5) * 2.4,
        vy: (Math.random() - 0.5) * 2.4 - 0.6,
        r: 1.6 + Math.random() * 1.4,
        color: Math.random() > 0.4 ? geode.peekColor : '#FFF',
        life: 0,
      });
    }

    // Track coverage inside central rock bounding box
    const gx = Math.floor(((x - 42) / 192) * 8);
    const gy = Math.floor(((y - 42) / 192) * 8);
    for (let dx = -1; dx <= 1; dx += 1) {
      for (let dy = -1; dy <= 1; dy += 1) {
        const nx = gx + dx;
        const ny = gy + dy;
        if (nx >= 0 && nx < 8 && ny >= 0 && ny < 8) {
          st.grid[ny * 8 + nx] = 1;
        }
      }
    }
    let cleared = 0;
    for (let i = 0; i < 64; i += 1) cleared += st.grid[i];
    const pct = Math.min(100, Math.round((cleared / 42) * 100));
    setWashPct(pct);
    playScratchGrain(pct / 100);

    if (pct >= 58) {
      triggerCrackReveal();
    }
  };

  // =========================================================================
  // ACT 2: Tactile Elastic Cord Threading Physics Loop
  // =========================================================================
  useEffect(() => {
    if (phase !== 'threading' || !cordCanvasRef.current) return undefined;
    const canvas = cordCanvasRef.current;
    const w = 310;
    const h = 210;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    const ctx = canvas.getContext('2d');

    cordPhysRef.current = {
      dragging: false,
      beadX: w / 2,
      beadY: 54,
      cordDip: 0,
      cordVel: 0,
      snapped: false,
    };

    let rafId = 0;
    const loop = () => {
      const cp = cordPhysRef.current;
      // Spring physics for elastic jewelry cord dip & rebound!
      const springForce = -cp.cordDip * 0.16;
      cp.cordVel = (cp.cordVel + springForce) * 0.82;
      cp.cordDip += cp.cordVel;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      const cordY = 142;

      // Studio cream tray backdrop
      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#FAF6F0');
      bg.addColorStop(1, '#ECE2D5');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Elastic translucent jewelry cord curving dynamically with dip
      ctx.save();
      ctx.strokeStyle = 'rgba(150, 128, 102, 0.58)';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(20, cordY);
      ctx.quadraticCurveTo(w / 2, cordY + cp.cordDip, w - 20, cordY);
      ctx.stroke();

      // Flanking starter crystal beads already resting on the cord
      drawCrystalBead(ctx, 'clear_8', 74, cordY + cp.cordDip * 0.25, 16, { surface: 'tray' });
      drawCrystalBead(ctx, 'moon_8', 106, cordY + cp.cordDip * 0.55, 16, { surface: 'tray' });
      drawCrystalBead(ctx, 'moon_8', w - 106, cordY + cp.cordDip * 0.55, 16, { surface: 'tray' });
      drawCrystalBead(ctx, 'clear_8', w - 74, cordY + cp.cordDip * 0.25, 16, { surface: 'tray' });

      // Pulsing golden drop target ring on cord center before snap
      if (!cp.snapped) {
        ctx.strokeStyle = 'rgba(185, 140, 71, 0.72)';
        ctx.lineWidth = 1.6;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.arc(w / 2, cordY, 24, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);

        // Guide arrow
        ctx.fillStyle = '#9E783D';
        ctx.font = '600 11px -apple-system, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('↓ 把刚开出的主珠拖到线上', w / 2, 104);
      }

      // Draw draggable Hero Gemstone
      const bx = cp.snapped ? w / 2 : cp.beadX;
      const by = cp.snapped ? cordY + cp.cordDip * 0.5 : cp.beadY;
      drawCrystalBead(ctx, heroBead.id, bx, by, cp.dragging ? 27 : 24, {
        variant: 1,
        selected: !cp.snapped,
        surface: 'tray',
      });
      ctx.restore();

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [phase, heroBead]);

  const snapBeadOntoCord = () => {
    const cp = cordPhysRef.current;
    if (cp.snapped) return;
    cp.snapped = true;
    cp.dragging = false;
    cp.cordDip = 26;
    cp.cordVel = 4;
    playBeadSnap(1280);
    setCordThreaded(true);
    setTimeout(() => {
      onComplete(heroBead.id, geode.id);
    }, 820);
  };

  return (
    <main className="mining-main">
      {phase !== 'threading' ? (
        <>
          <div className="mining-head">
            <div className="studio-kicker">LUME 灵屿 · 开矿造物局</div>
            <h1 className="studio-h1">
              {phase === 'wash'
                ? '这块原石里，藏着哪一种光？'
                : `你亲手开出了「${heroBead.name}」`}
            </h1>
            <p className="studio-sub">
              {phase === 'wash'
                ? '用指尖过水擦开表面矿尘，第一颗主珠直接穿进你的定制手链'
                : `${geode.opticalGrade} · 基础定制已包含`}
            </p>
          </div>

          {/* 3 Raw Geode Selector Pills (Agency before scratching!) */}
          {phase === 'wash' && (
            <div className="geode-tabs">
              {RAW_GEODES.map((g, idx) => (
                <button
                  key={g.id}
                  type="button"
                  className={geodeIdx === idx ? 'gt-on' : ''}
                  onClick={() => {
                    playGlassTap(1000 + idx * 80);
                    setGeodeIdx(idx);
                  }}
                >
                  <span className="gt-dot" style={{ background: g.peekColor }} />
                  {g.name}
                </button>
              ))}
            </div>
          )}

          {/* Interactive Wet-Wash Geode Excavation Canvas */}
          <div className="geode-canvas-card">
            <canvas
              ref={displayCanvasRef}
              className="geode-canvas"
              style={{ width: stageSize, height: stageSize }}
              onPointerDown={(e) => {
                if (phase !== 'wash') return;
                washStateRef.current.rubbing = true;
                e.currentTarget.setPointerCapture?.(e.pointerId);
                washAt(e.clientX, e.clientY);
              }}
              onPointerMove={(e) => {
                if (phase !== 'wash' || !washStateRef.current.rubbing) return;
                washAt(e.clientX, e.clientY);
              }}
              onPointerUp={() => {
                washStateRef.current.rubbing = false;
              }}
              onPointerCancel={() => {
                washStateRef.current.rubbing = false;
              }}
            />

            {phase === 'wash' && (
              <div className="wash-progress-pill">
                <Droplets size={13} />
                <span>指尖来回擦拭过水 · 已冲开 {washPct}%</span>
              </div>
            )}
          </div>

          {phase === 'wash' ? (
            <div className="mining-footer">
              <div className="geode-clue-text">{geode.clue}</div>
              <div className="mining-btn-row">
                <button type="button" className="studio-primary-btn" onClick={triggerCrackReveal}>
                  <Droplets size={15} /> 一键清水冲开原矿
                </button>
              </div>
              <button type="button" className="studio-link-btn" onClick={onSkipToWorkshop}>
                直接进入自由串珠工坊 →
              </button>
            </div>
          ) : (
            <div className="mining-cracked-footer">
              {/* Interactive Optical Light Sweep Slider! */}
              <div className="light-sweep-box">
                <label>
                  <Sun size={13} /> 拖动自然光束，鉴赏矿石内部晕彩
                </label>
                <input
                  type="range"
                  min="-2.4"
                  max="1.2"
                  step="0.05"
                  value={lightSweep}
                  onChange={(e) => setLightSweep(Number(e.target.value))}
                />
              </div>

              <p className="cracked-story">{geode.story}</p>

              <button
                type="button"
                className="studio-primary-btn"
                onClick={() => {
                  playGlassTap(1140);
                  setPhase('threading');
                }}
              >
                <Sparkles size={15} /> 把这颗主珠亲手穿上线 →
              </button>

              <button
                type="button"
                className="studio-link-btn"
                onClick={() => {
                  playGlassTap(920);
                  setGeodeIdx((geodeIdx + 1) % RAW_GEODES.length);
                }}
              >
                换一块原石再开一次
              </button>
            </div>
          )}
        </>
      ) : (
        /* ACT 2: Tactile Elastic Cord Threading Stage */
        <div className="threading-stage">
          <div className="studio-kicker">STEP 2 · 亲手穿入第一颗主珠</div>
          <h1 className="studio-h1">
            {cordThreaded ? '第一颗已落位 · 正在进入工坊' : `把「${heroBead.name}」穿进弹力线`}
          </h1>
          <p className="studio-sub">向下拖进线头圆圈，或直接轻点落珠开始自由创作</p>

          <div className="cord-canvas-card">
            <canvas
              ref={cordCanvasRef}
              className="cord-canvas"
              style={{ width: 310, height: 210 }}
              onPointerDown={(e) => {
                const cp = cordPhysRef.current;
                if (cp.snapped) return;
                e.currentTarget.setPointerCapture?.(e.pointerId);
                cp.dragging = true;
                playGlassTap(1120);
              }}
              onPointerMove={(e) => {
                const cp = cordPhysRef.current;
                if (!cp.dragging || cp.snapped) return;
                const rect = e.currentTarget.getBoundingClientRect();
                cp.beadX = ((e.clientX - rect.left) / rect.width) * 310;
                cp.beadY = ((e.clientY - rect.top) / rect.height) * 210;
                if (Math.hypot(cp.beadX - 155, cp.beadY - 142) < 42) {
                  snapBeadOntoCord();
                }
              }}
              onPointerUp={() => {
                const cp = cordPhysRef.current;
                if (!cp.snapped) {
                  cp.dragging = false;
                  cp.beadX = 155;
                  cp.beadY = 54;
                }
              }}
            />
          </div>

          <button type="button" className="studio-primary-btn" onClick={snapBeadOntoCord}>
            <ArrowRight size={15} /> 直接穿入弹力线，开始自由串珠
          </button>
        </div>
      )}
    </main>
  );
}
