import React, { useEffect, useRef, useState } from 'react';
import { BEAD_TYPES } from '../data/braceletRecipes';
import { renderBraceletScene, drawSingleBead } from '../utils/crystalRenderer';
import { playBeadTick, playBeadSnap, playGlassTap } from '../utils/soundFx';

// =========================================================================
// Tactile 60fps 2.5D Elliptical Crystal Bracelet Stage (盘珠物理引擎)
// - Pointer Events + requestAnimationFrame + physicsRef (0 React re-renders during drag!)
// - Momentum inertia, exponential friction, magnetic bottom focus snap
// - Subtle glass-on-glass bead click sound on every detent crossing
// - 450ms long-press Macro Mineral Loupe (inspect real internal mineral texture!)
// - NFC core tap detection + Ritual full-circle charging support
// =========================================================================

function pointerAngle(x, y, cx, cy, rx, ry) {
  return Math.atan2((y - cy) / ry, (x - cx) / rx);
}

function angleDelta(next, prev) {
  return Math.atan2(Math.sin(next - prev), Math.cos(next - prev));
}

export default function BraceletCanvas({
  beads,
  size = 310,
  lightingId = 'mist',
  accentHex = '#C9AE82',
  centerTitle = '',
  centerSub = '',
  focusBottom = true,
  editableSlots = [],
  showEditableRings = false,
  dragBeadId = null,
  dragClientPos = null, // { clientX, clientY } from external tray drag
  snapPulseKey = 0,
  nfcRippleKey = 0,
  ritualMode = false, // Daily 1-circle charge ritual!
  onFocusChange,
  onFirstTouch,
  onTapNfcCore,
  onRitualComplete,
  onDropTargetCheck, // returns boolean when external drag drops inside stage
}) {
  const canvasRef = useRef(null);
  const loupeCanvasRef = useRef(null);
  const [macroBeadId, setMacroBeadId] = useState(null);

  // All 60fps physics state stays strictly inside ref -> zero React tree thrashing!
  const physRef = useRef({
    rotation: 0,
    velocity: 0,
    dragging: false,
    pointerId: null,
    lastAngle: 0,
    lastTime: 0,
    downX: 0,
    downY: 0,
    movedDist: 0,
    touchedOnce: false,
    lastDetent: 0,
    focusedIdx: -1,
    snapFlash: 0,
    nfcRipple: 0,
    litIndices: new Set(),
    ritualDone: false,
    projected: [],
    longPressTimer: null,
    dragLocalPos: null,
  });

  // Keep latest props accessible inside rAF loop without restarting the loop
  const propsRef = useRef({
    beads,
    lightingId,
    accentHex,
    centerTitle,
    centerSub,
    focusBottom,
    editableSlots,
    showEditableRings,
    dragBeadId,
    ritualMode,
    onFocusChange,
    onFirstTouch,
    onTapNfcCore,
    onRitualComplete,
  });
  propsRef.current = {
    beads,
    lightingId,
    accentHex,
    centerTitle,
    centerSub,
    focusBottom,
    editableSlots,
    showEditableRings,
    dragBeadId,
    ritualMode,
    onFocusChange,
    onFirstTouch,
    onTapNfcCore,
    onRitualComplete,
  };

  // Trigger brief spring pulse when DIY bead swaps in
  useEffect(() => {
    if (snapPulseKey > 0) {
      physRef.current.snapFlash = 1;
    }
  }, [snapPulseKey]);

  // Trigger subtle golden NFC ripple
  useEffect(() => {
    if (nfcRippleKey > 0) {
      physRef.current.nfcRipple = 0.01;
    }
  }, [nfcRippleKey]);

  // Reset ritual progress if ritualMode toggles on
  useEffect(() => {
    if (ritualMode) {
      physRef.current.litIndices = new Set();
      physRef.current.ritualDone = false;
    }
  }, [ritualMode]);

  // Track external loose-bead drag position in local canvas coords
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!dragBeadId || !dragClientPos || !canvas) {
      physRef.current.dragLocalPos = null;
      return;
    }
    const rect = canvas.getBoundingClientRect();
    const lx = dragClientPos.clientX - rect.left;
    const ly = dragClientPos.clientY - rect.top;
    const inside = lx >= -24 && lx <= rect.width + 24 && ly >= -24 && ly <= rect.height + 24;
    physRef.current.dragLocalPos = inside ? { x: lx, y: ly } : null;
    if (onDropTargetCheck) onDropTargetCheck(inside);
  }, [dragBeadId, dragClientPos, onDropTargetCheck]);

  // Render high-detail Macro Loupe preview when long-pressing a crystal
  useEffect(() => {
    if (!macroBeadId || !loupeCanvasRef.current) return;
    const c = loupeCanvasRef.current;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    c.width = 112 * dpr;
    c.height = 112 * dpr;
    const ctx = c.getContext('2d');
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, 112, 112);
    drawSingleBead(ctx, macroBeadId, 56, 56, 42, {
      variant: 1,
      lightingId,
      highlight: true,
    });
  }, [macroBeadId, lightingId]);

  // Main 60fps requestAnimationFrame Physics & Render Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(size * dpr);
    canvas.height = Math.round(size * dpr);
    const ctx = canvas.getContext('2d');

    let rafId = 0;
    let prevTs = performance.now();

    const frame = (now) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - prevTs) / 1000));
      prevTs = now;

      const p = physRef.current;
      const pr = propsRef.current;
      const count = pr.beads.length || 14;
      const step = (Math.PI * 2) / count;

      // 1. Step momentum & magnetic snap when not actively dragging
      if (!p.dragging) {
        if (Math.abs(p.velocity) > 0.22) {
          p.rotation += p.velocity * dt;
          p.velocity *= Math.exp(-4.4 * dt);
        } else {
          // Smoothly magnet-snap nearest bead to bottom center
          const target = Math.round(p.rotation / step) * step;
          const diff = target - p.rotation;
          if (Math.abs(diff) > 0.0015) {
            p.rotation += diff * (1 - Math.exp(-16 * dt));
          } else {
            if (Math.abs(p.velocity) > 0.01) {
              playBeadSnap(1160);
            }
            p.rotation = target;
            p.velocity = 0;
          }
        }
      }

      // 2. Detect bead-crossing detent for crisp glass tick sound
      const currentDetent = Math.round(p.rotation / step);
      if (currentDetent !== p.lastDetent) {
        p.lastDetent = currentDetent;
        playBeadTick(Math.max(0.8, Math.abs(p.velocity)));
      }

      // 3. Decay spring flash & NFC ripple animations
      if (p.snapFlash > 0) {
        p.snapFlash = Math.max(0, p.snapFlash - dt * 2.8);
      }
      if (p.nfcRipple > 0) {
        p.nfcRipple += dt * 1.15;
        if (p.nfcRipple >= 1) p.nfcRipple = 0;
      }

      // 4. Render 2.5D crystal scene
      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const { focusedIdx, projected } = renderBraceletScene(ctx, size, size, {
        beads: pr.beads,
        rotation: p.rotation,
        lightingId: pr.lightingId,
        focusBottom: pr.focusBottom,
        editableSlots: pr.editableSlots,
        showEditableRings: pr.showEditableRings,
        dragBeadId: pr.dragBeadId,
        dragPos: p.dragLocalPos,
        snapFlash: p.snapFlash,
        nfcRipple: p.nfcRipple,
        litIndices: pr.ritualMode ? p.litIndices : null,
        centerTitle: pr.centerTitle,
        centerSub: pr.centerSub,
        accentHex: pr.accentHex,
        clearBg: true,
      });
      ctx.restore();

      p.projected = projected;

      // 5. Notify React ONLY when bottom focused bead actually changes!
      if (focusedIdx !== -1 && focusedIdx !== p.focusedIdx) {
        p.focusedIdx = focusedIdx;
        const beadId = pr.beads[focusedIdx];
        if (pr.onFocusChange) pr.onFocusChange(beadId, focusedIdx);

        // Daily Ritual: each bead spun past the bottom focus lights up!
        if (pr.ritualMode && !p.ritualDone && p.touchedOnce) {
          p.litIndices.add(focusedIdx);
          if (p.litIndices.size >= Math.min(10, count - 2)) {
            p.ritualDone = true;
            p.nfcRipple = 0.01;
            if (pr.onRitualComplete) pr.onRitualComplete();
          }
        }
      }

      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(rafId);
  }, [size]);

  const clearLongPress = () => {
    if (physRef.current.longPressTimer) {
      clearTimeout(physRef.current.longPressTimer);
      physRef.current.longPressTimer = null;
    }
  };

  const findHitBead = (lx, ly) => {
    const list = physRef.current.projected || [];
    let best = null;
    let bestDist = Infinity;
    list.forEach((b) => {
      const d = Math.hypot(b.x - lx, b.y - ly);
      if (d < 28 && d < bestDist) {
        bestDist = d;
        best = b;
      }
    });
    return best;
  };

  const handlePointerDown = (e) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const lx = e.clientX - rect.left;
    const ly = e.clientY - rect.top;
    const cx = rect.width / 2;
    const cy = rect.height / 2;
    const rx = rect.width * 0.345;
    const ry = rect.height * 0.295;

    const p = physRef.current;
    p.dragging = true;
    p.pointerId = e.pointerId;
    p.downX = lx;
    p.downY = ly;
    p.movedDist = 0;
    p.velocity = 0;
    p.lastAngle = pointerAngle(lx, ly, cx, cy, rx, ry);
    p.lastTime = performance.now();

    if (!p.touchedOnce) {
      p.touchedOnce = true;
      if (propsRef.current.onFirstTouch) propsRef.current.onFirstTouch();
    }

    playGlassTap(1060);
    canvas.setPointerCapture?.(e.pointerId);

    // 450ms long-press triggers Macro Mineral Loupe!
    const hit = findHitBead(lx, ly);
    clearLongPress();
    if (hit) {
      p.longPressTimer = setTimeout(() => {
        if (physRef.current.movedDist < 10) {
          setMacroBeadId(hit.beadId);
          playBeadSnap(1340);
        }
      }, 450);
    }
  };

  const handlePointerMove = (e) => {
    const p = physRef.current;
    if (!p.dragging || p.pointerId !== e.pointerId) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const lx = e.clientX - rect.left;
    const ly = e.clientY - rect.top;
    const cx = rect.width / 2;
    const cy = rect.height / 2;
    const rx = rect.width * 0.345;
    const ry = rect.height * 0.295;

    p.movedDist = Math.max(p.movedDist, Math.hypot(lx - p.downX, ly - p.downY));
    if (p.movedDist > 9) {
      clearLongPress();
      if (macroBeadId) setMacroBeadId(null);
    }

    const nextAngle = pointerAngle(lx, ly, cx, cy, rx, ry);
    const delta = angleDelta(nextAngle, p.lastAngle);
    const now = performance.now();
    const dt = Math.max(0.008, (now - p.lastTime) / 1000);

    p.rotation += delta;
    p.velocity = Math.max(-14, Math.min(14, delta / dt));
    p.lastAngle = nextAngle;
    p.lastTime = now;
  };

  const handlePointerUp = (e) => {
    const p = physRef.current;
    if (p.pointerId !== e.pointerId) return;
    clearLongPress();
    p.dragging = false;
    p.pointerId = null;

    if (macroBeadId) {
      setMacroBeadId(null);
      return;
    }

    // Crisp tap (not drag) -> rotate tapped bead smoothly to bottom focus OR wake NFC core!
    if (p.movedDist < 9) {
      const canvas = canvasRef.current;
      if (canvas) {
        const rect = canvas.getBoundingClientRect();
        const hit = findHitBead(e.clientX - rect.left, e.clientY - rect.top);
        if (hit) {
          if (hit.beadId === 'nfc' && propsRef.current.onTapNfcCore) {
            p.nfcRipple = 0.01;
            propsRef.current.onTapNfcCore();
            return;
          }
          // Gently glide tapped bead to the bottom center!
          const diff = angleDelta(Math.PI / 2, hit.angle);
          p.velocity = Math.max(-6, Math.min(6, diff * 4.2));
        }
      }
    }
  };

  const macroInfo = macroBeadId ? BEAD_TYPES[macroBeadId] : null;

  return (
    <div className="bracelet-canvas-shell" style={{ width: size, height: size }}>
      <canvas
        ref={canvasRef}
        className="bracelet-canvas"
        style={{ width: size, height: size }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
      />

      {/* 450ms Long-Press Mineral Macro Loupe */}
      {macroInfo && (
        <div className="bead-loupe-card">
          <canvas ref={loupeCanvasRef} width={112} height={112} className="bead-loupe-canvas" />
          <div className="bead-loupe-info">
            <strong>{macroInfo.name}</strong>
            <span>{macroInfo.en}</span>
            <p>{macroInfo.note}</p>
          </div>
        </div>
      )}
    </div>
  );
}
