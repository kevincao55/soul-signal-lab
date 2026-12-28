import React, { useEffect, useRef } from 'react';

// Living 60fps Gold-Dust & Celestial Astrolabe Physics Canvas
// - Idle: gentle drifting champagne-gold stardust & rotating sacred astrolabe rings
// - Pointer hover/drag: soft luminous gravity wake
// - Charge (0..1): violent golden vortex pulling all 210 particles into the Celestial Core
// - Burst: radial golden supernova shockwave on oracle card reveal

export default function CosmicDustCanvas({ charge = 0, burstSignal = 0, accentColor = '#E8C57B' }) {
  const canvasRef = useRef(null);
  const chargeRef = useRef(charge);
  const accentRef = useRef(accentColor);
  const burstRingRef = useRef({ active: false, r: 0, alpha: 0 });
  const pointerRef = useRef({ x: -999, y: -999, active: false });
  const particlesRef = useRef([]);

  useEffect(() => {
    chargeRef.current = charge;
  }, [charge]);

  useEffect(() => {
    accentRef.current = accentColor;
  }, [accentColor]);

  // Trigger supernova shockwave + radial particle burst
  useEffect(() => {
    if (burstSignal === 0) return;
    burstRingRef.current = { active: true, r: 18, alpha: 0.95 };
    const cx = window.innerWidth / 2;
    const cy = window.innerHeight * 0.5;
    particlesRef.current.forEach((p) => {
      const ang = Math.atan2(p.y - cy, p.x - cx) + (Math.random() - 0.5) * 0.4;
      const spd = 6 + Math.random() * 14;
      p.vx = Math.cos(ang) * spd;
      p.vy = Math.sin(ang) * spd;
    });
  }, [burstSignal]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    let rafId = 0;
    let w = window.innerWidth;
    let h = window.innerHeight;
    let angle = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    // Seed 200 living gold-dust particles
    const count = 200;
    particlesRef.current = Array.from({ length: count }, (_, i) => ({
      x: Math.random() * w,
      y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.35,
      vy: (Math.random() - 0.5) * 0.35 - 0.12,
      size: 0.7 + Math.random() * 1.9,
      alpha: 0.18 + Math.random() * 0.65,
      twinkle: Math.random() * Math.PI * 2,
      isAccent: i % 5 === 0,
    }));

    const onMove = (e) => {
      const pt = e.touches ? e.touches[0] : e;
      if (!pt) return;
      pointerRef.current = { x: pt.clientX, y: pt.clientY, active: true };
    };
    const onLeave = () => {
      pointerRef.current.active = false;
    };

    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerup', onLeave, { passive: true });

    const frame = () => {
      const ch = chargeRef.current;
      const cx = w / 2;
      const cy = h * 0.46;

      // Soft trail clear during vortex charge for silky motion streaks
      ctx.fillStyle = ch > 0.05 ? 'rgba(8, 6, 12, 0.24)' : 'rgba(8, 6, 12, 0.42)';
      ctx.fillRect(0, 0, w, h);

      // Warm celestial nebula center aura
      const auraR = Math.min(w, h) * (0.48 + ch * 0.18);
      const aura = ctx.createRadialGradient(cx, cy, 8, cx, cy, auraR);
      aura.addColorStop(0, ch > 0.1 ? `rgba(245, 198, 108, ${0.14 + ch * 0.22})` : 'rgba(232, 197, 123, 0.075)');
      aura.addColorStop(0.55, 'rgba(65, 38, 92, 0.04)');
      aura.addColorStop(1, 'rgba(8, 6, 12, 0)');
      ctx.fillStyle = aura;
      ctx.fillRect(0, 0, w, h);

      // Rotating sacred astrolabe rings (subtle gold hairlines)
      angle += 0.002 + ch * 0.048;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(angle);
      const r1 = Math.min(w, 420) * (0.39 - ch * 0.08);
      ctx.strokeStyle = `rgba(232, 197, 123, ${0.09 + ch * 0.25})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(0, 0, r1, 0, Math.PI * 2);
      ctx.stroke();

      // 12 Earthly Branch celestial ticks
      for (let t = 0; t < 12; t += 1) {
        const a = (t / 12) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * (r1 - 5), Math.sin(a) * (r1 - 5));
        ctx.lineTo(Math.cos(a) * (r1 + 5), Math.sin(a) * (r1 + 5));
        ctx.stroke();
      }

      // Counter-rotating inner ring
      ctx.rotate(-angle * 2.3);
      ctx.setLineDash([4, 9]);
      ctx.strokeStyle = `rgba(232, 197, 123, ${0.07 + ch * 0.2})`;
      ctx.beginPath();
      ctx.arc(0, 0, r1 * 0.72, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();

      // Supernova shockwave ring
      const br = burstRingRef.current;
      if (br.active) {
        br.r += 16;
        br.alpha *= 0.91;
        ctx.save();
        ctx.strokeStyle = `rgba(255, 224, 150, ${br.alpha})`;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(cx, cy, br.r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
        if (br.alpha < 0.02) br.active = false;
      }

      // Update & paint living particles
      const ptr = pointerRef.current;
      const list = particlesRef.current;
      for (let i = 0; i < list.length; i += 1) {
        const p = list[i];
        p.twinkle += 0.035;

        if (ch > 0.05) {
          // Spiral vortex pull toward Celestial Core!
          const dx = cx - p.x;
          const dy = cy - p.y;
          const dist = Math.hypot(dx, dy) + 1;
          const pull = (0.45 + ch * 1.6) / Math.max(24, dist * 0.08);
          p.vx += (dx / dist) * pull - (dy / dist) * (0.28 + ch * 0.55);
          p.vy += (dy / dist) * pull + (dx / dist) * (0.28 + ch * 0.55);
          p.vx *= 0.92;
          p.vy *= 0.92;
        } else {
          // Gentle ambient drift + subtle pointer ripple
          if (ptr.active) {
            const dx = ptr.x - p.x;
            const dy = ptr.y - p.y;
            const dist = Math.hypot(dx, dy);
            if (dist < 110 && dist > 6) {
              p.vx += (dx / dist) * 0.06;
              p.vy += (dy / dist) * 0.06;
            }
          }
          p.vx *= 0.965;
          p.vy = p.vy * 0.965 - 0.008;
        }

        p.x += p.vx;
        p.y += p.vy;

        // Soft wrap edges
        if (p.x < -10) p.x = w + 10;
        if (p.x > w + 10) p.x = -10;
        if (p.y < -10) p.y = h + 10;
        if (p.y > h + 10) p.y = -10;

        const twAlpha = p.alpha * (0.55 + 0.45 * Math.sin(p.twinkle));
        ctx.fillStyle = p.isAccent ? accentRef.current : `rgba(246, 214, 146, ${twAlpha})`;
        ctx.globalAlpha = p.isAccent ? twAlpha * 0.85 : 1;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * (1 + ch * 0.55), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onLeave);
    };
  }, []);

  return <canvas ref={canvasRef} className="cosmic-dust-canvas" aria-hidden="true" />;
}
