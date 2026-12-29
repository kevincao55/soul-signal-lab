import React, { useEffect, useRef } from 'react';
import { playMetalSlam } from '../utils/soundFx';

// =========================================================================
// Heavy Obsidian-Gold Metal Talisman Coin (John Wick Coin × Eastern Sigil)
// - 60fps brushed metallic specular sheen following finger/mouse tilt
// - Tap/Click slams onto the table with shockwave + heavy metallic CLANG!
// =========================================================================

export default function MetalTokenCanvas({
  size = 228,
  label = '借 运',
  sub = 'JIEYUN · NO.01',
  onSlam,
}) {
  const canvasRef = useRef(null);
  const stateRef = useRef({
    lightX: -0.35,
    lightY: -0.35,
    targetLX: -0.35,
    targetLY: -0.35,
    slamScale: 1,
    shockwave: 0,
    rot: 0,
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    const ctx = canvas.getContext('2d');

    let rafId = 0;
    const frame = () => {
      const st = stateRef.current;
      st.lightX += (st.targetLX - st.lightX) * 0.14;
      st.lightY += (st.targetLY - st.lightY) * 0.14;
      st.slamScale += (1 - st.slamScale) * 0.18;
      st.rot += 0.0025;
      if (st.shockwave > 0) {
        st.shockwave = Math.min(1, st.shockwave + 0.045);
        if (st.shockwave >= 1) st.shockwave = 0;
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, size, size);

      const cx = size / 2;
      const cy = size / 2;
      const r = size * 0.39 * st.slamScale;

      // Ambient dark crimson-gold club table glow
      const glow = ctx.createRadialGradient(cx, cy, r * 0.3, cx, cy, size * 0.5);
      glow.addColorStop(0, 'rgba(229, 193, 123, 0.24)');
      glow.addColorStop(0.55, 'rgba(232, 69, 90, 0.08)');
      glow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, size, size);

      // Slam shockwave ring
      if (st.shockwave > 0) {
        ctx.save();
        ctx.strokeStyle = `rgba(229, 193, 123, ${(1 - st.shockwave) * 0.85})`;
        ctx.lineWidth = 2.4 * (1 - st.shockwave) + 0.6;
        ctx.beginPath();
        ctx.arc(cx, cy, r + st.shockwave * 44, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Heavy cast table shadow
      ctx.save();
      ctx.fillStyle = 'rgba(0, 0, 0, 0.72)';
      ctx.beginPath();
      ctx.ellipse(cx + 4, cy + 12, r * 1.02, r * 0.96, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // 1. Milled Bronze-Gold Outer Coin Edge (with milled ridges!)
      ctx.save();
      const rimGrad = ctx.createLinearGradient(
        cx + st.lightX * r * 1.6,
        cy + st.lightY * r * 1.6,
        cx - st.lightX * r * 1.6,
        cy - st.lightY * r * 1.6
      );
      rimGrad.addColorStop(0, '#FFF5D1');
      rimGrad.addColorStop(0.32, '#E5C17B');
      rimGrad.addColorStop(0.68, '#8E6725');
      rimGrad.addColorStop(1, '#3D290A');
      ctx.fillStyle = rimGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();

      // Milled notched ridges along rim
      ctx.strokeStyle = 'rgba(20, 14, 8, 0.45)';
      ctx.lineWidth = 1.4;
      for (let i = 0; i < 48; i += 1) {
        const a = (i / 48) * Math.PI * 2 + st.rot * 0.3;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * (r - 5), cy + Math.sin(a) * (r - 5));
        ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
        ctx.stroke();
      }

      // 2. Matte Brushed Obsidian Metal Face
      const faceR = r * 0.89;
      const faceGrad = ctx.createRadialGradient(
        cx + st.lightX * faceR * 0.7,
        cy + st.lightY * faceR * 0.7,
        faceR * 0.08,
        cx,
        cy,
        faceR * 1.1
      );
      faceGrad.addColorStop(0, '#2E2A32');
      faceGrad.addColorStop(0.45, '#17151C');
      faceGrad.addColorStop(1, '#09080C');
      ctx.fillStyle = faceGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, faceR, 0, Math.PI * 2);
      ctx.fill();

      // 3. Engraved Octagonal Eastern Compass Sigil Ring
      ctx.strokeStyle = 'rgba(229, 193, 123, 0.52)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(cx, cy, faceR * 0.84, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(229, 193, 123, 0.25)';
      ctx.setLineDash([4, 5]);
      ctx.beginPath();
      ctx.arc(cx, cy, faceR * 0.72, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      // 8 Engraved Trigram / Direction ticks rotating very subtly
      for (let k = 0; k < 8; k += 1) {
        const a = (k / 8) * Math.PI * 2 + st.rot;
        const x1 = cx + Math.cos(a) * faceR * 0.75;
        const y1 = cy + Math.sin(a) * faceR * 0.75;
        const x2 = cx + Math.cos(a) * faceR * 0.84;
        const y2 = cy + Math.sin(a) * faceR * 0.84;
        ctx.strokeStyle = k % 2 === 0 ? '#E5C17B' : 'rgba(232, 69, 90, 0.8)';
        ctx.lineWidth = k % 2 === 0 ? 2 : 1.4;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
      }

      // 4. Center Raised Gold Seal Typography
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#F5DFB0';
      ctx.font = `800 ${Math.round(size * 0.13)}px "Songti SC", "STSong", Georgia, serif`;
      ctx.fillText(label, cx, cy - 4);

      ctx.fillStyle = 'rgba(229, 193, 123, 0.72)';
      ctx.font = `600 ${Math.round(size * 0.044)}px Georgia, monospace`;
      ctx.fillText(sub, cx, cy + size * 0.115);

      // 5. Dynamic Metallic Diagonal Specular Sweep following tilt!
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.clip();
      const sweepX = cx + st.lightX * r * 1.4;
      const sweepY = cy + st.lightY * r * 1.4;
      const sheen = ctx.createLinearGradient(sweepX - 70, sweepY - 70, sweepX + 70, sweepY + 70);
      sheen.addColorStop(0, 'rgba(255, 248, 224, 0)');
      sheen.addColorStop(0.5, 'rgba(255, 248, 224, 0.22)');
      sheen.addColorStop(1, 'rgba(255, 248, 224, 0)');
      ctx.fillStyle = sheen;
      ctx.fillRect(0, 0, size, size);
      ctx.restore();

      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(rafId);
  }, [size, label, sub]);

  const handleMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    stateRef.current.targetLX = Math.max(-1, Math.min(1, nx));
    stateRef.current.targetLY = Math.max(-1, Math.min(1, ny));
  };

  const handleSlam = () => {
    stateRef.current.slamScale = 0.86;
    stateRef.current.shockwave = 0.02;
    playMetalSlam();
    onSlam?.();
  };

  return (
    <canvas
      ref={canvasRef}
      className="metal-token-canvas"
      style={{ width: size, height: size }}
      onPointerMove={handleMove}
      onPointerDown={handleSlam}
    />
  );
}
