import React, { useRef, useState } from 'react';
import { RotateCw } from 'lucide-react';
import { playCardFlip, playTick } from '../utils/soundFx';

// Interactive 3D Foil Holographic Oracle Card
// - Smooth 3D tilt following pointer/touch drag with live specular gold-foil glare sheen
// - Tap to smoothly flip 180° in 3D between:
//   Front: Art-grade Oriental Foil Oracle (Element glyph, 3 Pillars, Day Master, 1-line soul oracle)
//   Back:  2024–2030 Real Ganzhi Annual Fortune Spline + 2026 丙午流年破局箴言

export default function OracleCard3D({ profile }) {
  const cardRef = useRef(null);
  const [flipped, setFlipped] = useState(false);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 35 });
  const [activeYear, setActiveYear] = useState(2026);
  const dragMovedRef = useRef(false);

  const handlePointerMove = (e) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const py = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
    const ry = (px - 0.5) * 18;
    const rx = (0.5 - py) * 16;
    if (Math.abs(ry) > 3 || Math.abs(rx) > 3) dragMovedRef.current = true;
    setTilt({ rx, ry, gx: Math.round(px * 100), gy: Math.round(py * 100) });
  };

  const handlePointerLeave = () => {
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 35 });
  };

  const handleFlip = () => {
    playCardFlip();
    setFlipped((f) => !f);
  };

  const activeFlow =
    profile.flowYears.find((f) => f.year === activeYear) ||
    profile.flowYears.find((f) => f.isCurrent) ||
    profile.flowYears[2];

  // Build crisp SVG smooth path for 2024–2030 annual flow
  const svgW = 280;
  const svgH = 104;
  const pts = profile.flowYears.map((f, i) => ({
    x: 18 + (i / (profile.flowYears.length - 1)) * (svgW - 36),
    y: svgH - 18 - ((f.score - 42) / 58) * (svgH - 36),
    ...f,
  }));
  const pathD = pts
    .map((p, i) => {
      if (i === 0) return `M ${p.x} ${p.y}`;
      const prev = pts[i - 1];
      const cx = (prev.x + p.x) / 2;
      return `C ${cx} ${prev.y}, ${cx} ${p.y}, ${p.x} ${p.y}`;
    })
    .join(' ');
  const areaD = `${pathD} L ${pts[pts.length - 1].x} ${svgH - 6} L ${pts[0].x} ${svgH - 6} Z`;

  return (
    <div
      ref={cardRef}
      className="oracle-3d-stage"
      onPointerDown={() => {
        dragMovedRef.current = false;
      }}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onPointerUp={handlePointerLeave}
    >
      <div
        className={`oracle-3d-tilt ${flipped ? 'is-flipped' : ''}`}
        style={{
          '--rx': `${tilt.rx}deg`,
          '--ry': `${tilt.ry}deg`,
          '--gx': `${tilt.gx}%`,
          '--gy': `${tilt.gy}%`,
          '--el-accent': profile.theme.accent,
          '--el-glow': profile.theme.glow,
        }}
      >
        {/* ============ FRONT FACE: ART-GRADE FOIL ORACLE ============ */}
        <div
          className="oracle-face oracle-front"
          style={{ background: profile.theme.foil }}
          onClick={handleFlip}
        >
          {/* Live specular metallic gold-foil glare */}
          <div className="foil-glare" />
          <div className="foil-border-outer" />
          <div className="foil-border-inner" />

          {/* Top Header: Year Seal + True 3 Pillars */}
          <div className="of-top">
            <span className="of-seal-pill">丙午流年 · 本命神谕</span>
            <span className="of-pillars">
              {profile.pillars.year} · {profile.pillars.month} · {profile.pillars.day}
            </span>
          </div>

          {/* Hero Centerpiece: Illuminated Embossed Element Emblem */}
          <div className="of-emblem-wrap">
            <div className="of-ring-outer" />
            <div className="of-ring-inner" />
            <div className="of-glyph">{profile.theme.glyph}</div>
            <div className="of-master-stamp">
              <span>{profile.dayMaster}{profile.dayElem}命</span>
              <em>{profile.nayin}</em>
            </div>
          </div>

          {/* Archetype & Soul-Piercing 1-Liner */}
          <div className="of-copy">
            <div className="of-rarity">{profile.theme.en} · 稀缺度 {profile.rarity}%</div>
            <h2 className="of-title">「{profile.title}」</h2>
            <p className="of-soul">“{profile.soulLine}”</p>
          </div>

          {/* Minimalist Five-Element Energy Balance */}
          <div className="of-elements-row">
            {profile.elements.map((el) => (
              <div
                key={el.name}
                className={`of-el-chip ${el.name === profile.weakElem ? 'el-need' : ''}`}
              >
                <span>{el.name}</span>
                <b>{el.pct}%</b>
              </div>
            ))}
          </div>

          <div className="of-flip-cue">
            <RotateCw size={12} /> 倾斜欣赏流光 · 轻触翻转看 2026 流年星轨
          </div>
        </div>

        {/* ============ BACK FACE: 2024–2030 REAL FLOW & 2026 ORACLE ============ */}
        <div
          className="oracle-face oracle-back"
          style={{ background: profile.theme.foil }}
        >
          <div className="foil-glare" />
          <div className="foil-border-outer" />

          <div className="ob-top">
            <div>
              <div className="ob-kicker">真实干支流年 · 2024—2030</div>
              <div className="ob-active-line">
                <strong>
                  {activeFlow.year} {activeFlow.ganzhi}年
                </strong>
                <span className="ob-tag">{activeFlow.tag} · {activeFlow.score}分</span>
              </div>
            </div>
            <button type="button" className="ob-flip-btn" onClick={handleFlip}>
              <RotateCw size={13} /> 正面
            </button>
          </div>

          {/* Interactive 7-Year Ganzhi Spline Chart */}
          <div className="ob-chart-box">
            <svg viewBox={`0 0 ${svgW} ${svgH}`} className="ob-svg">
              <defs>
                <linearGradient id="flowFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#E8C57B" stopOpacity="0.38" />
                  <stop offset="100%" stopColor="#E8C57B" stopOpacity="0.0" />
                </linearGradient>
              </defs>
              <path d={areaD} fill="url(#flowFill)" />
              <path d={pathD} fill="none" stroke="#F4D38B" strokeWidth="2.4" strokeLinecap="round" />
              {pts.map((p) => {
                const isSel = p.year === activeYear;
                return (
                  <g
                    key={p.year}
                    style={{ cursor: 'pointer' }}
                    onClick={(e) => {
                      e.stopPropagation();
                      playTick(700 + p.score * 4);
                      setActiveYear(p.year);
                    }}
                  >
                    <circle cx={p.x} cy={p.y} r={isSel ? 12 : 9} fill="transparent" />
                    <circle
                      cx={p.x}
                      cy={p.y}
                      r={isSel ? 5 : 3.2}
                      fill={p.isCurrent ? '#FF6B57' : isSel ? '#FFF4D2' : '#E8C57B'}
                      stroke={isSel ? '#E8C57B' : 'none'}
                      strokeWidth="2"
                    />
                    <text
                      x={p.x}
                      y={svgH - 2}
                      textAnchor="middle"
                      fontSize="9.5"
                      fill={isSel ? '#FFF4D2' : 'rgba(255,255,255,0.48)'}
                      fontWeight={isSel ? '800' : '600'}
                    >
                      {p.isCurrent ? '今年' : String(p.year).slice(2)}
                    </text>
                  </g>
                );
              })}
            </svg>
            <div className="ob-peak-hint">
              点击年份点探查 · 未来巅峰：<b>{profile.peakFlow.year} {profile.peakFlow.ganzhi}年</b>
            </div>
          </div>

          {/* 2026 Real Ten-God Oracle */}
          <div className="ob-oracle-text">
            <div className="ob-o-label">✦ 2026 丙午流年批注</div>
            <p>{profile.year2026}</p>
          </div>

          {/* 宜 / 忌 + 喜用补运 */}
          <div className="ob-yiji">
            <span className="yiji-good">宜 · {profile.yi}</span>
            <span className="yiji-bad">忌 · {profile.ji}</span>
          </div>

          <div className="ob-lucky">
            命盘喜补「<b>{profile.weakElem}</b>」 · 旺运色：{profile.theme.luckyColor}
          </div>
        </div>
      </div>
    </div>
  );
}
