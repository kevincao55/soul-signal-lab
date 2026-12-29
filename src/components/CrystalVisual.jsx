import React from 'react';

// Luxury High-Jewelry Translucent Crystal Bracelet Renderer
// - 14 natural mineral beads with inner light refraction & specular glass highlights
// - 18K champagne-gold spacer beads
// - Central glowing Titanium-Gold NFC Core Bead with live expanding electromagnetic wake ripples!

export default function CrystalVisual({ sku, nfcRippling = false, size = 246, onTap }) {
  const beadCount = 14;
  const cx = 140;
  const cy = 140;
  const rx = 86;
  const ry = 76;

  // Compute beads sorted from back (top) to front (bottom) for subtle 3D depth
  const beads = Array.from({ length: beadCount }, (_, i) => {
    const angle = (i / beadCount) * Math.PI * 2 - Math.PI / 2;
    const x = cx + Math.cos(angle) * rx;
    const y = cy + Math.sin(angle) * ry;
    const isNfcCore = i === Math.floor(beadCount / 2); // Bottom front centerpiece!
    const isGoldSpacer = i === Math.floor(beadCount / 2) - 1 || i === Math.floor(beadCount / 2) + 1;
    const baseColor = sku.beadColors[i % sku.beadColors.length];
    return { i, angle, x, y, isNfcCore, isGoldSpacer, baseColor };
  }).sort((a, b) => a.y - b.y);

  return (
    <div
      className={`crystal-stage-wrap ${nfcRippling ? 'is-nfc-rippling' : ''}`}
      onClick={onTap}
      role={onTap ? 'button' : undefined}
      tabIndex={onTap ? 0 : undefined}
      style={{ '--gem-glow': sku.colorGlow, '--gem-accent': sku.colorHex }}
    >
      {/* Ambient Perfume-Campaign Spotlight Aura */}
      <div className="crystal-aura-orb" />

      {/* Expanding NFC Electromagnetic Ripples */}
      <div className="nfc-ripple r1" />
      <div className="nfc-ripple r2" />
      <div className="nfc-ripple r3" />

      <svg
        width={size}
        height={size}
        viewBox="0 0 280 280"
        className="crystal-svg"
        aria-label={sku.name}
      >
        <defs>
          <radialGradient id="goldBeadGrad" cx="32%" cy="28%" r="70%">
            <stop offset="0%" stopColor="#FFF7D6" />
            <stop offset="45%" stopColor="#E6B95C" />
            <stop offset="100%" stopColor="#8A5E18" />
          </radialGradient>

          <radialGradient id="nfcCoreGrad" cx="34%" cy="30%" r="72%">
            <stop offset="0%" stopColor="#FFF8E2" />
            <stop offset="38%" stopColor="#E7C278" />
            <stop offset="78%" stopColor="#6D4B19" />
            <stop offset="100%" stopColor="#261907" />
          </radialGradient>

          <radialGradient id="glassSpecular" cx="30%" cy="24%" r="55%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.92" />
            <stop offset="45%" stopColor="#FFFFFF" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </radialGradient>

          <filter id="softGemGlow" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="4" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Subtle silky cord ring */}
        <ellipse
          cx={cx}
          cy={cy}
          rx={rx}
          ry={ry}
          fill="none"
          stroke="rgba(255, 240, 210, 0.25)"
          strokeWidth="2.5"
        />

        {/* Delicate floating center emblem */}
        <text
          x={cx}
          y={cy - 4}
          textAnchor="middle"
          fontSize="11"
          letterSpacing="4"
          fill="rgba(255, 244, 224, 0.45)"
          fontFamily="Georgia, serif"
        >
          LUME · NFC
        </text>
        <text
          x={cx}
          y={cy + 16}
          textAnchor="middle"
          fontSize="13"
          letterSpacing="2"
          fill={sku.colorHex}
          fontFamily='"Songti SC", Georgia, serif'
          fontWeight="700"
        >
          补「{sku.element}」之韵
        </text>

        {/* Natural Mineral Crystal Beads + 18K Spacers + Glowing NFC Core */}
        {beads.map((b) => {
          if (b.isNfcCore) {
            return (
              <g key={b.i} filter="url(#softGemGlow)">
                <circle cx={b.x} cy={b.y} r="23" fill="url(#nfcCoreGrad)" stroke="#FFF2CC" strokeWidth="1.6" />
                <circle cx={b.x} cy={b.y} r="17" fill="none" stroke="rgba(255, 244, 214, 0.48)" strokeWidth="1" strokeDasharray="3 3" />
                <text
                  x={b.x}
                  y={b.y + 4}
                  textAnchor="middle"
                  fontSize="9.5"
                  fontWeight="800"
                  letterSpacing="1"
                  fill="#FFF8E2"
                >
                  NFC
                </text>
                <ellipse cx={b.x - 6} cy={b.y - 8} rx="7" ry="4" fill="rgba(255,255,255,0.65)" transform={`rotate(-25 ${b.x - 6} ${b.y - 8})`} />
              </g>
            );
          }

          if (b.isGoldSpacer) {
            return (
              <g key={b.i}>
                <circle cx={b.x} cy={b.y} r="11.5" fill="url(#goldBeadGrad)" stroke="rgba(255,244,210,0.6)" strokeWidth="1" />
                <circle cx={b.x - 3.5} cy={b.y - 3.5} r="3" fill="rgba(255,255,255,0.75)" />
              </g>
            );
          }

          const depthScale = 0.88 + ((b.y - (cy - ry)) / (ry * 2)) * 0.24;
          const r = 17.5 * depthScale;
          return (
            <g key={b.i}>
              {/* Inner mineral body */}
              <circle
                cx={b.x}
                cy={b.y}
                r={r}
                fill={b.baseColor}
                opacity="0.92"
                stroke="rgba(255, 255, 255, 0.35)"
                strokeWidth="1"
              />
              {/* Internal mineral veil / cotton refraction */}
              <ellipse
                cx={b.x + r * 0.16}
                cy={b.y + r * 0.18}
                rx={r * 0.55}
                ry={r * 0.35}
                fill="#FFFFFF"
                opacity="0.22"
                transform={`rotate(28 ${b.x} ${b.y})`}
              />
              {/* Glassy top-left specular gleam */}
              <circle cx={b.x} cy={b.y} r={r} fill="url(#glassSpecular)" />
              <ellipse
                cx={b.x - r * 0.34}
                cy={b.y - r * 0.36}
                rx={r * 0.26}
                ry={r * 0.14}
                fill="#FFFFFF"
                opacity="0.88"
                transform={`rotate(-35 ${b.x - r * 0.34} ${b.y - r * 0.36})`}
              />
            </g>
          );
        })}
      </svg>
    </div>
  );
}
