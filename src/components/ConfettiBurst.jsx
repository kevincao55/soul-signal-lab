import React, { useEffect, useRef } from 'react';

// 60fps Pastel Rainbow Confetti Burst when tearing open a Blind Box!
export default function ConfettiBurst({ signal = 0 }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (signal === 0) return undefined;
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    const w = window.innerWidth;
    const h = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const colors = ['#FF5D8F', '#FBBF24', '#38BDF8', '#A78BFA', '#34D399', '#FB7185'];
    const cx = w / 2;
    const cy = h * 0.44;
    const pieces = Array.from({ length: 78 }, () => {
      const ang = Math.random() * Math.PI * 2;
      const spd = 4 + Math.random() * 11;
      return {
        x: cx,
        y: cy,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 4.5,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.25,
        w: 6 + Math.random() * 6,
        h: 4 + Math.random() * 4,
        color: colors[Math.floor(Math.random() * colors.length)],
        alpha: 1,
      };
    });

    let rafId = 0;
    const tick = () => {
      ctx.clearRect(0, 0, w, h);
      let alive = false;
      pieces.forEach((p) => {
        p.vy += 0.28;
        p.vx *= 0.985;
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vRot;
        p.alpha -= 0.014;
        if (p.alpha > 0.02) {
          alive = true;
          ctx.save();
          ctx.globalAlpha = Math.max(0, p.alpha);
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
          ctx.restore();
        }
      });
      if (alive) rafId = requestAnimationFrame(tick);
      else ctx.clearRect(0, 0, w, h);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [signal]);

  return <canvas ref={canvasRef} className="confetti-canvas" aria-hidden="true" />;
}
