import React, { useEffect, useImperativeHandle, useRef, forwardRef } from 'react';
import { playCoinClink, playTossLaunch } from '../utils/soundFx';

// 60fps Retina 3D-Projected Ancient Square-Hole Bronze Coin Physics Engine
// Supports: direct finger flick/swipe velocity launch OR 1-tap toss,
// realistic gravity, tumbling 3D perspective, soft shadows, stone-altar bounces,
// golden impact sparks, and authentic synthesized bronze clinking sounds!

const CoinPhysicsCanvas = forwardRef(function CoinPhysicsCanvas(
  { onTossComplete, disabled = false, tossCount = 0 },
  ref
) {
  const wrapRef = useRef(null);
  const canvasRef = useRef(null);
  const stateRef = useRef({
    w: 360,
    h: 280,
    tossing: false,
    settledNotified: true,
    dragStart: null,
    coins: [],
    sparks: [],
    embers: [],
    ringPulse: 0,
  });

  const initCoins = (w, h) => {
    const cy = h * 0.54;
    const gap = Math.min(92, w * 0.25);
    const cx = w / 2;
    return [-1, 0, 1].map((slot, i) => ({
      id: i,
      x: cx + slot * gap,
      y: cy + (i === 1 ? -14 : 10),
      targetX: cx + slot * gap,
      targetY: cy + (i === 1 ? -14 : 10),
      z: 0,
      vx: 0,
      vy: 0,
      vz: 0,
      flip: i % 2 === 0 ? 0 : Math.PI, // 0 = Yang (字面/金), PI = Yin (纹面/银)
      vFlip: 0,
      rot: (i - 1) * 0.25,
      vRot: 0,
      isYang: i % 2 === 0,
      bounces: 0,
      settled: true,
    }));
  };

  const launchToss = (flickVx = 0, flickPower = 1) => {
    const st = stateRef.current;
    if (st.tossing || disabled) return;

    playTossLaunch();
    if (navigator.vibrate) {
      try {
        navigator.vibrate(15);
      } catch {
        // ignore unsupported
      }
    }

    st.tossing = true;
    st.settledNotified = false;
    st.ringPulse = 1;

    const cx = st.w / 2;
    const cy = st.h * 0.54;
    const gap = Math.min(92, st.w * 0.25);

    st.coins.forEach((c, i) => {
      const targetYang = Math.random() >= 0.5;
      c.isYang = targetYang;
      c.settled = false;
      c.bounces = 0;
      c.z = 8 + i * 6;
      c.vz = (14.5 + Math.random() * 3.8) * Math.max(0.85, Math.min(1.25, flickPower));
      c.vx = flickVx * 0.14 + (Math.random() - 0.5) * 3.2;
      c.vy = (Math.random() - 0.5) * 2.4;
      c.vFlip = 0.42 + Math.random() * 0.22;
      c.vRot = (Math.random() - 0.5) * 0.22;
      c.targetX = cx + (i - 1) * gap + (Math.random() - 0.5) * 14;
      c.targetY = cy + (i === 1 ? -14 : 12) + (Math.random() - 0.5) * 16;
    });
  };

  useImperativeHandle(ref, () => ({
    toss: () => launchToss(0, 1.05),
  }));

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return undefined;
    const ctx = canvas.getContext('2d');
    const st = stateRef.current;
    let rafId = 0;

    const resize = () => {
      const rect = wrap.getBoundingClientRect();
      const w = Math.max(300, Math.round(rect.width));
      const h = 276;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      st.w = w;
      st.h = h;
      if (!st.coins.length) {
        st.coins = initCoins(w, h);
      }
      if (!st.embers.length) {
        st.embers = Array.from({ length: 34 }, () => ({
          x: Math.random() * w,
          y: Math.random() * h,
          vy: -0.25 - Math.random() * 0.45,
          vx: (Math.random() - 0.5) * 0.25,
          r: 0.8 + Math.random() * 1.6,
          a: 0.15 + Math.random() * 0.45,
        }));
      }
    };
    resize();
    window.addEventListener('resize', resize);

    const spawnSparks = (x, y, power) => {
      const count = Math.round(7 + power * 8);
      for (let i = 0; i < count; i += 1) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 1.2 + Math.random() * 3.6 * power;
        st.sparks.push({
          x,
          y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 0.8,
          life: 1,
          r: 1.2 + Math.random() * 1.8,
        });
      }
    };

    const drawAncientCoin = (c) => {
      const radius = 34 + Math.min(18, c.z * 0.14);
      const cosFlip = Math.cos(c.flip);
      const scaleY = Math.max(0.14, Math.abs(cosFlip));
      const showingYang = c.settled ? c.isYang : cosFlip >= 0;

      // Ground shadow (softens & expands as coin rises)
      const shadowY = c.y + 10 + c.z * 0.22;
      const shadowScale = Math.max(0.55, 1 - c.z * 0.004);
      ctx.save();
      ctx.translate(c.x + c.z * 0.08, shadowY);
      ctx.scale(shadowScale, shadowScale * 0.48);
      const shGrad = ctx.createRadialGradient(0, 0, 4, 0, 0, radius * 1.15);
      shGrad.addColorStop(0, `rgba(0, 0, 0, ${Math.max(0.16, 0.55 - c.z * 0.003)})`);
      shGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = shGrad;
      ctx.beginPath();
      ctx.arc(0, 0, radius * 1.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Coin body lifted by z height
      const drawY = c.y - c.z * 0.85;
      ctx.save();
      ctx.translate(c.x, drawY);
      ctx.rotate(c.rot);
      ctx.scale(1, scaleY);

      // 3D Edge Thickness rim
      if (scaleY < 0.88) {
        ctx.fillStyle = showingYang ? '#8A6220' : '#4C566A';
        ctx.beginPath();
        ctx.arc(0, 4, radius, 0, Math.PI * 2);
        ctx.fill();
      }

      // Metallic Face Gradient (Yang = Molten Gold Bronze; Yin = Cool Antique Silver-Jade)
      const faceGrad = ctx.createRadialGradient(-radius * 0.3, -radius * 0.35, 3, 0, 0, radius);
      if (showingYang) {
        faceGrad.addColorStop(0, '#FFF2C6');
        faceGrad.addColorStop(0.42, '#E5B85B');
        faceGrad.addColorStop(0.82, '#9E6E24');
        faceGrad.addColorStop(1, '#5E3E11');
      } else {
        faceGrad.addColorStop(0, '#E2E8F0');
        faceGrad.addColorStop(0.45, '#8A96AB');
        faceGrad.addColorStop(0.85, '#475063');
        faceGrad.addColorStop(1, '#262C38');
      }

      ctx.fillStyle = faceGrad;
      ctx.beginPath();
      ctx.arc(0, 0, radius, 0, Math.PI * 2);
      ctx.fill();

      // Raised Outer & Inner Bronze Rims
      ctx.strokeStyle = showingYang ? 'rgba(255, 245, 210, 0.72)' : 'rgba(226, 232, 240, 0.5)';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(0, 0, radius - 3, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = showingYang ? 'rgba(84, 52, 12, 0.55)' : 'rgba(20, 24, 34, 0.55)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(0, 0, radius - 7.5, 0, Math.PI * 2);
      ctx.stroke();

      // Engraved Traditional Glyphs (Yang = 天/机/阳/宝; Yin = subtle cloud pattern)
      ctx.fillStyle = showingYang ? 'rgba(66, 38, 6, 0.82)' : 'rgba(24, 30, 42, 0.65)';
      ctx.font = '700 10.5px "Songti SC", "STSong", serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      if (showingYang) {
        ctx.fillText('天', 0, -radius * 0.56);
        ctx.fillText('机', 0, radius * 0.58);
        ctx.fillText('通', -radius * 0.57, 0);
        ctx.fillText('宝', radius * 0.57, 0);
      } else {
        ctx.fillText('阴', 0, -radius * 0.56);
        ctx.fillText('爻', 0, radius * 0.58);
        ctx.fillText('·', -radius * 0.56, 0);
        ctx.fillText('·', radius * 0.56, 0);
      }

      // Authentic Ancient Square Hole (方孔)
      const hole = radius * 0.34;
      ctx.fillStyle = '#0A080C';
      ctx.fillRect(-hole / 2, -hole / 2, hole, hole);
      ctx.strokeStyle = showingYang ? '#F6D98E' : '#CBD5E1';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(-hole / 2 - 1, -hole / 2 - 1, hole + 2, hole + 2);

      ctx.restore();

      // Subtle Yang/Yin status tag underneath when settled after a toss
      if (c.settled && tossCount > 0) {
        ctx.save();
        ctx.font = '700 10.5px "Songti SC", serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = c.isYang ? '#F6D58E' : '#94A3B8';
        ctx.fillText(c.isYang ? '阳' : '阴', c.x, c.y + 46);
        ctx.restore();
      }
    };

    const tick = () => {
      const { w, h } = st;
      ctx.clearRect(0, 0, w, h);

      // Warm candlelight altar glow
      const cx = w / 2;
      const cy = h * 0.52;
      const glow = ctx.createRadialGradient(cx, cy, 12, cx, cy, w * 0.52);
      glow.addColorStop(0, 'rgba(232, 184, 91, 0.13)');
      glow.addColorStop(0.55, 'rgba(130, 52, 28, 0.05)');
      glow.addColorStop(1, 'rgba(10, 8, 12, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, w, h);

      // Etched Bagua Altar Circle on the stone surface
      ctx.save();
      ctx.strokeStyle = `rgba(232, 184, 91, ${0.12 + st.ringPulse * 0.28})`;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.ellipse(cx, cy + 8, Math.min(148, w * 0.41), 86, 0, 0, Math.PI * 2);
      ctx.stroke();

      ctx.setLineDash([3, 7]);
      ctx.strokeStyle = 'rgba(232, 184, 91, 0.09)';
      ctx.beginPath();
      ctx.ellipse(cx, cy + 8, Math.min(116, w * 0.32), 66, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();

      if (st.ringPulse > 0) st.ringPulse *= 0.92;

      // Floating golden incense embers
      st.embers.forEach((em) => {
        em.x += em.vx;
        em.y += em.vy;
        if (em.y < -6) {
          em.y = h + 6;
          em.x = Math.random() * w;
        }
        ctx.fillStyle = `rgba(246, 208, 128, ${em.a})`;
        ctx.beginPath();
        ctx.arc(em.x, em.y, em.r, 0, Math.PI * 2);
        ctx.fill();
      });

      // Update coin rigid-body physics
      let allSettled = true;
      st.coins.forEach((c) => {
        if (!c.settled) {
          allSettled = false;
          c.vz -= 0.88; // Gravity
          c.z += c.vz;

          // Gently guide back within altar bounds
          c.x += c.vx + (c.targetX - c.x) * 0.045;
          c.y += c.vy + (c.targetY - c.y) * 0.045;
          c.vx *= 0.96;
          c.vy *= 0.96;
          c.flip += c.vFlip;
          c.rot += c.vRot;

          // Bounce off stone altar!
          if (c.z <= 0) {
            c.z = 0;
            c.bounces += 1;
            const impact = Math.min(1, Math.abs(c.vz) / 14);
            if (Math.abs(c.vz) > 2.2 && c.bounces <= 3) {
              c.vz = -c.vz * 0.44;
              c.vFlip *= 0.58;
              c.vRot *= 0.6;
              playCoinClink(impact, c.id - 1);
              spawnSparks(c.x, c.y, impact);
            } else {
              // Snap smoothly to landed face (Yang = 0, Yin = PI)
              c.vz = 0;
              c.vx = 0;
              c.vy = 0;
              c.vFlip = 0;
              c.vRot = 0;
              c.flip = c.isYang ? 0 : Math.PI;
              c.settled = true;
              playCoinClink(0.28, c.id);
              spawnSparks(c.x, c.y, 0.35);
            }
          }
        }
      });

      // Notify parent the exact moment all 3 coins settle!
      if (st.tossing && allSettled && !st.settledNotified) {
        st.tossing = false;
        st.settledNotified = true;
        const heads = st.coins.filter((c) => c.isYang).length;
        onTossComplete?.({
          heads,
          coins: st.coins.map((c) => c.isYang),
        });
      }

      // Draw coins sorted by z so higher coins render on top
      [...st.coins].sort((a, b) => a.z - b.z).forEach(drawAncientCoin);

      // Update & draw golden impact sparks
      for (let i = st.sparks.length - 1; i >= 0; i -= 1) {
        const sp = st.sparks[i];
        sp.x += sp.vx;
        sp.y += sp.vy;
        sp.vy += 0.12;
        sp.life -= 0.045;
        if (sp.life <= 0) {
          st.sparks.splice(i, 1);
        } else {
          ctx.fillStyle = `rgba(255, 232, 165, ${sp.life})`;
          ctx.beginPath();
          ctx.arc(sp.x, sp.y, sp.r * sp.life, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [onTossComplete, disabled, tossCount]);

  // Direct finger/mouse flick or tap detection
  const onPointerDown = (e) => {
    stateRef.current.dragStart = { x: e.clientX, y: e.clientY, t: performance.now() };
  };

  const onPointerUp = (e) => {
    const start = stateRef.current.dragStart;
    stateRef.current.dragStart = null;
    if (!start) return;
    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    const dt = Math.max(40, performance.now() - start.t);
    const dist = Math.hypot(dx, dy);

    if (dist > 18) {
      // User flicked/swiped the coins!
      const speed = Math.min(2.2, dist / dt);
      launchToss(dx / 12, 0.9 + speed * 0.28);
    } else {
      // Crisp tap toss
      launchToss(0, 1.0);
    }
  };

  return (
    <div
      ref={wrapRef}
      className="coin-altar-wrap"
      onPointerDown={onPointerDown}
      onPointerUp={onPointerUp}
    >
      <canvas ref={canvasRef} style={{ display: 'block', touchAction: 'none' }} />
    </div>
  );
});

export default CoinPhysicsCanvas;
