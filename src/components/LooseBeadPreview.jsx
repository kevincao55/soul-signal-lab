import React, { useEffect, useRef } from 'react';
import { drawSingleBead } from '../utils/crystalRenderer';

// Renders a crisp single mineral crystal bead using the exact same Canvas 2D mineral engine
export default function LooseBeadPreview({
  beadId,
  size = 46,
  lightingId = 'mist',
  highlight = false,
  variant = 0,
}) {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(size * dpr);
    canvas.height = Math.round(size * dpr);
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, size, size);
    drawSingleBead(ctx, beadId, size / 2, size / 2, size * 0.36, {
      variant,
      lightingId,
      highlight,
    });
  }, [beadId, size, lightingId, highlight, variant]);

  return (
    <canvas
      ref={ref}
      style={{ width: size, height: size, display: 'block', pointerEvents: 'none' }}
    />
  );
}
