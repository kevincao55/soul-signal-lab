import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Lock,
  Unlock,
  Shuffle,
  Undo2,
  Sparkles,
  Hand,
  Disc,
  Sun,
  Moon,
  Users,
  Play,
  Share2,
  ShoppingBag,
  FlipHorizontal2,
  Eye,
  Check,
} from 'lucide-react';
import {
  BEAD_CATALOG,
  BASE_BEAD_LIST,
  SELECT_BEAD_LIST,
  CHARM_CATALOG,
  SPACER_CATALOG,
  BOX_CATALOG,
  WRIST_SPECS,
  detectHiddenTheme,
  calculateDesignQuote,
  shuffleUnlockedBeads,
  resizeBeadsForWrist,
} from '../data/materialCatalog';
import { diagnoseCrystalMatch, getDaysInMonth } from '../utils/crystalEngine';
import {
  renderWorkshopBracelet,
  renderWristTryOnScene,
  drawCrystalBead,
} from '../utils/jewelryCanvas';
import {
  playBeadSnap,
  playBeadTick,
  playCharmTinkle,
  playGlassTap,
  playShuffleCascade,
} from '../utils/soundFx';

const YEARS = Array.from({ length: 42 }, (_, i) => 1970 + i);
const MONTHS = Array.from({ length: 12 }, (_, i) => i + 1);
const OUTFITS = [
  { id: 'shirt', label: '通勤白衬衫' },
  { id: 'knit', label: '温柔米白针织' },
  { id: 'evening', label: '晚宴小黑裙' },
];
const QUICK_NAMES = ['慢慢来', '今晚不内耗', '偏爱自己', '不回头的夏天', '自有光芒'];

// Crisp mini Canvas icon for each real crystal in the tray
function BeadSwatch({ beadId, size = 40, selected = false }) {
  const ref = useRef(null);
  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    c.width = size * dpr;
    c.height = size * dpr;
    const ctx = c.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, size, size);
    drawCrystalBead(ctx, beadId, size / 2, size / 2, size * 0.36, {
      surface: 'tray',
      selected,
    });
  }, [beadId, size, selected]);
  return <canvas ref={ref} style={{ width: size, height: size, display: 'block' }} />;
}

export default function BeadWorkshop({
  design,
  onChangeDesign,
  onOpenCoop,
  onOpenReplay,
  onOpenShareCard,
  onOpenCheckout,
}) {
  const [viewMode, setViewMode] = useState('tray'); // 'tray' | 'wrist'
  const [surface, setSurface] = useState('tray'); // 'tray' (sunlit limestone) | 'velvet' (dark)
  const [outfit, setOutfit] = useState('shirt');
  const [compareBasic, setCompareBasic] = useState(false);

  const [selectedSlot, setSelectedSlot] = useState(1);
  const [symmetry, setSymmetry] = useState(true);
  const [shuffleBudget, setShuffleBudget] = useState(238);
  const [activeTab, setActiveTab] = useState('base'); // 'base' | 'select' | 'charm' | 'bazi' | 'gift'
  const [history, setHistory] = useState([]);
  const [themeBanner, setThemeBanner] = useState(null);

  // Optional in-workshop Five-Elements Birth Assistant (never blocks entry!)
  const [birth, setBirth] = useState({ year: 2000, month: 6, day: 18 });
  const [baziDiag, setBaziDiag] = useState(null);

  const stageCanvasRef = useRef(null);
  const physRef = useRef({
    rotation: 0,
    velocity: 0,
    dragging: false,
    moved: 0,
    lastAngle: 0,
    lastDetent: 0,
    swingAngle: 0,
    swingVel: 0,
    pulseSlot: -1,
    pulseAmount: 0,
    projected: [],
  });

  const theme = useMemo(() => detectHiddenTheme(design.beads), [design.beads]);
  const quote = useMemo(() => calculateDesignQuote(design), [design]);
  const prevThemeKeyRef = useRef(theme.key);

  // Celebrate whenever user discovers a new Oriental Five-Elements Color Combo!
  useEffect(() => {
    if (theme.key !== prevThemeKeyRef.current) {
      prevThemeKeyRef.current = theme.key;
      setThemeBanner(theme);
      const t = setTimeout(() => setThemeBanner(null), 2600);
      return () => clearTimeout(t);
    }
    return undefined;
  }, [theme]);

  // Push undo snapshot before modifying beads
  const updateDesign = (updater) => {
    setHistory((prev) => [design, ...prev].slice(0, 12));
    onChangeDesign(updater);
  };

  const handleUndo = () => {
    if (history.length === 0) return;
    playGlassTap(880);
    const [last, ...rest] = history;
    setHistory(rest);
    onChangeDesign(() => last);
  };

  // Place a loose bead into the exact selected slot (+ symmetric mirror slot if ON!)
  const handlePlaceBead = (beadId) => {
    const n = design.beads.length;
    const target = Math.max(0, Math.min(n - 1, selectedSlot));
    const mirror = target === 0 ? -1 : (n - target) % n;

    updateDesign((prev) => {
      const nextBeads = prev.beads.map((b) => ({ ...b }));
      nextBeads[target] = { beadId, locked: target === 0 ? true : nextBeads[target].locked, source: 'user' };
      if (symmetry && mirror > 0 && mirror !== target && !nextBeads[mirror].locked) {
        nextBeads[mirror] = { beadId, locked: false, source: 'user' };
      }
      return { ...prev, beads: nextBeads };
    });

    physRef.current.pulseSlot = target;
    physRef.current.pulseAmount = 1;
    physRef.current.swingVel += 0.08;
    playBeadSnap(BEAD_CATALOG[beadId]?.tier === 'select' ? 1280 : 1140);

    // Smoothly advance selected slot to next unlocked bead for satisfying rapid stringing!
    const nextIdx = (target + 1) % n;
    setSelectedSlot(nextIdx === 0 ? 1 : nextIdx);
  };

  // Toggle lock on selected bead
  const handleToggleLock = () => {
    const n = design.beads.length;
    const target = Math.max(0, Math.min(n - 1, selectedSlot));
    if (target === 0) return;
    playGlassTap(1060);
    updateDesign((prev) => {
      const nextBeads = prev.beads.map((b, i) => (i === target ? { ...b, locked: !b.locked } : b));
      return { ...prev, beads: nextBeads };
    });
  };

  // Lock Favorites & Shuffle Unlocked Beads ("锁珠重搭" — #1 Replayability Hook!)
  const handleShuffle = (preferElem = null) => {
    playShuffleCascade();
    physRef.current.swingVel += 0.16;
    updateDesign((prev) => ({
      ...prev,
      beads: shuffleUnlockedBeads(prev.beads, shuffleBudget, preferElem),
    }));
  };

  // Wrist size switch -> real bead count recalculation
  const handleWristChange = (cm) => {
    playGlassTap(980);
    updateDesign((prev) => ({
      ...prev,
      wristCm: cm,
      beads: resizeBeadsForWrist(prev.beads, cm),
    }));
  };

  // 60fps Canvas Render Loop (Tray Mode & Wrist Try-On Mode + Live Pendulum Charm Swing!)
  const latestRef = useRef({ design, viewMode, surface, outfit, compareBasic, selectedSlot });
  latestRef.current = { design, viewMode, surface, outfit, compareBasic, selectedSlot };

  useEffect(() => {
    const canvas = stageCanvasRef.current;
    if (!canvas) return undefined;
    const W = 340;
    const H = 290;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    const ctx = canvas.getContext('2d');

    let rafId = 0;
    let prevTs = performance.now();

    const frame = (now) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - prevTs) / 1000));
      prevTs = now;
      const p = physRef.current;
      const st = latestRef.current;

      // Rotational momentum
      if (!p.dragging && Math.abs(p.velocity) > 0.02) {
        p.rotation += p.velocity * dt;
        p.velocity *= Math.exp(-4.5 * dt);
        p.swingVel += p.velocity * 0.006;
      }

      // Damped pendulum gravity physics for dangling S925 charm!
      const gravityAcc = -14 * Math.sin(p.swingAngle);
      p.swingVel = (p.swingVel + gravityAcc * dt) * Math.exp(-2.8 * dt);
      p.swingAngle = Math.max(-0.55, Math.min(0.55, p.swingAngle + p.swingVel));

      // Pulse decay
      if (p.pulseAmount > 0) {
        p.pulseAmount = Math.max(0, p.pulseAmount - dt * 3.4);
      }

      // Bead crossing subtle click
      const step = (Math.PI * 2) / (st.design.beads.length || 16);
      const det = Math.round(p.rotation / step);
      if (det !== p.lastDetent) {
        p.lastDetent = det;
        playBeadTick(Math.abs(p.velocity) + 0.6);
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (st.viewMode === 'wrist') {
        const displayBeads = st.compareBasic
          ? st.design.beads.map((b, idx) =>
              idx === 0 ? { ...b } : { ...b, beadId: BEAD_CATALOG[b.beadId]?.tier === 'select' ? 'clear_8' : b.beadId }
            )
          : st.design.beads;
        renderWristTryOnScene(ctx, W, H, {
          beads: displayBeads,
          charmId: st.compareBasic ? 'none' : st.design.charmId,
          spacerId: st.compareBasic ? 'minimal' : st.design.spacerId,
          engraving: st.design.engraving,
          outfit: st.outfit,
          swingAngle: p.swingAngle,
        });
      } else {
        const res = renderWorkshopBracelet(ctx, W, H, {
          beads: st.design.beads,
          rotation: p.rotation,
          selectedSlot: st.selectedSlot,
          charmId: st.design.charmId,
          spacerId: st.design.spacerId,
          engraving: st.design.engraving,
          surface: st.surface,
          swingAngle: p.swingAngle,
          pulseSlot: p.pulseSlot,
          pulseAmount: p.pulseAmount,
        });
        p.projected = res.projected;
      }

      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(rafId);
  }, []);

  // Pointer interaction on Workshop Canvas (tap exact bead to select, drag to spin & swing charm!)
  const handleCanvasDown = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const lx = ((e.clientX - rect.left) / rect.width) * 340;
    const ly = ((e.clientY - rect.top) / rect.height) * 290;
    const p = physRef.current;
    p.dragging = true;
    p.moved = 0;
    p.velocity = 0;
    p.lastAngle = Math.atan2(ly - 136, lx - 170);
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };

  const handleCanvasMove = (e) => {
    const p = physRef.current;
    if (!p.dragging) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const lx = ((e.clientX - rect.left) / rect.width) * 340;
    const ly = ((e.clientY - rect.top) / rect.height) * 290;
    const nextAng = Math.atan2(ly - 136, lx - 170);
    const delta = Math.atan2(Math.sin(nextAng - p.lastAngle), Math.cos(nextAng - p.lastAngle));
    p.moved += Math.abs(delta) * 100;
    if (viewMode === 'tray') {
      p.rotation += delta;
      p.velocity = Math.max(-10, Math.min(10, delta * 36));
    }
    p.swingVel += delta * 0.45;
    p.lastAngle = nextAng;
  };

  const handleCanvasUp = (e) => {
    const p = physRef.current;
    p.dragging = false;
    if (viewMode === 'tray' && p.moved < 8) {
      const rect = e.currentTarget.getBoundingClientRect();
      const lx = ((e.clientX - rect.left) / rect.width) * 340;
      const ly = ((e.clientY - rect.top) / rect.height) * 290;
      let hit = null;
      let bestD = Infinity;
      p.projected.forEach((b) => {
        const d = Math.hypot(b.x - lx, b.y - ly);
        if (d < 26 && d < bestD) {
          bestD = d;
          hit = b;
        }
      });
      if (hit) {
        playGlassTap(1080);
        setSelectedSlot(hit.idx);
        p.pulseSlot = hit.idx;
        p.pulseAmount = 0.8;
      }
    }
  };

  const selectedBeadSlot = design.beads[selectedSlot] || design.beads[0];
  const selectedBeadInfo = BEAD_CATALOG[selectedBeadSlot?.beadId] || BEAD_CATALOG.clear_8;
  const daysInMonth = getDaysInMonth(birth.year, birth.month);

  return (
    <main className="workshop-main">
      {/* Compact Top Control Bar: Tray <-> Wrist Try-On + Wrist Size */}
      <div className="ws-top-controls">
        <div className="ws-mode-switch">
          <button
            type="button"
            className={viewMode === 'tray' ? 'wm-on' : ''}
            onClick={() => {
              playGlassTap(1020);
              setViewMode('tray');
            }}
          >
            <Disc size={13} /> 珠宝盘串珠
          </button>
          <button
            type="button"
            className={viewMode === 'wrist' ? 'wm-on' : ''}
            onClick={() => {
              playCharmTinkle();
              setViewMode('wrist');
            }}
          >
            <Hand size={13} /> 上手试戴
          </button>
        </div>

        <select
          className="ws-wrist-select"
          value={design.wristCm}
          onChange={(e) => handleWristChange(Number(e.target.value))}
        >
          {WRIST_SPECS.map((w) => (
            <option key={w.cm} value={w.cm}>
              {w.label} ({w.totalBeads}颗)
            </option>
          ))}
        </select>
      </div>

      {/* Main 60fps Interactive Stage (Sunlit Alabaster Tray OR Wrist Try-On!) */}
      <div className="ws-stage-card">
        {/* Live Hidden Five-Elements Theme Discovery Toast */}
        {themeBanner && (
          <div className="theme-unlock-toast">
            <Sparkles size={13} /> 解锁五行配色图鉴 · 「{themeBanner.title}」
          </div>
        )}

        {/* Top-left subtle theme badge */}
        <div className="ws-stage-badge">
          <span>✦ {design.customName?.trim() || theme.title}</span>
          <em>{theme.elements.join('×')}系</em>
        </div>

        {/* Top-right surface / lighting toggle */}
        {viewMode === 'tray' ? (
          <button
            type="button"
            className="ws-surface-btn"
            onClick={() => {
              playGlassTap(960);
              setSurface(surface === 'tray' ? 'velvet' : 'tray');
            }}
          >
            {surface === 'tray' ? <Moon size={12} /> : <Sun size={12} />}
            {surface === 'tray' ? '暗绒光' : '自然盘'}
          </button>
        ) : (
          <button
            type="button"
            className={`ws-surface-btn ${compareBasic ? 'ws-sb-on' : ''}`}
            onPointerDown={() => setCompareBasic(true)}
            onPointerUp={() => setCompareBasic(false)}
            onPointerLeave={() => setCompareBasic(false)}
            onPointerCancel={() => setCompareBasic(false)}
          >
            <Eye size={12} /> 按住对比基础款
          </button>
        )}

        <canvas
          ref={stageCanvasRef}
          className="ws-stage-canvas"
          style={{ width: '100%', height: 'auto', aspectRatio: '340 / 290' }}
          onPointerDown={handleCanvasDown}
          onPointerMove={handleCanvasMove}
          onPointerUp={handleCanvasUp}
          onPointerCancel={handleCanvasUp}
        />

        {/* Contextual Toolbar directly below canvas */}
        {viewMode === 'tray' ? (
          <div className="ws-micro-bar">
            <div className="ws-sel-info">
              <b>#{selectedSlot + 1} {selectedBeadInfo.name}</b>
              <span>{selectedSlot === 0 ? '开矿主珠' : `${selectedBeadInfo.mm}mm`}</span>
            </div>
            <div className="ws-micro-btns">
              <button
                type="button"
                className={selectedBeadSlot?.locked ? 'mb-on' : ''}
                onClick={handleToggleLock}
                disabled={selectedSlot === 0}
                title="锁定后重搭不改变此珠"
              >
                {selectedBeadSlot?.locked ? <Lock size={12} /> : <Unlock size={12} />}
                {selectedBeadSlot?.locked ? '已锁' : '锁珠'}
              </button>
              <button
                type="button"
                className={symmetry ? 'mb-on' : ''}
                onClick={() => {
                  playGlassTap(1000);
                  setSymmetry(!symmetry);
                }}
              >
                <FlipHorizontal2 size={12} /> 对称
              </button>
              <button type="button" onClick={handleUndo} disabled={history.length === 0}>
                <Undo2 size={12} />
              </button>
              <button type="button" className="mb-shuffle" onClick={() => handleShuffle()}>
                <Shuffle size={12} /> 锁珠重搭
              </button>
            </div>
          </div>
        ) : (
          <div className="ws-outfit-bar">
            {OUTFITS.map((o) => (
              <button
                key={o.id}
                type="button"
                className={outfit === o.id ? 'ob-on' : ''}
                onClick={() => {
                  playGlassTap(1020);
                  setOutfit(o.id);
                }}
              >
                {o.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Modular 5-Tab Studio Material Tray */}
      <section className="ws-tray-panel">
        <div className="ws-tabs">
          <button type="button" className={activeTab === 'base' ? 'wt-on' : ''} onClick={() => setActiveTab('base')}>
            基础散珠
          </button>
          <button type="button" className={activeTab === 'select' ? 'wt-on' : ''} onClick={() => setActiveTab('select')}>
            10mm高货
          </button>
          <button type="button" className={activeTab === 'charm' ? 'wt-on' : ''} onClick={() => setActiveTab('charm')}>
            吊坠&隔片
          </button>
          <button type="button" className={activeTab === 'bazi' ? 'wt-on' : ''} onClick={() => setActiveTab('bazi')}>
            五行军师
          </button>
          <button type="button" className={activeTab === 'gift' ? 'wt-on' : ''} onClick={() => setActiveTab('gift')}>
            刻字&礼盒
          </button>
        </div>

        {/* TAB 1: 6 Standard 8mm Beads (Included in ¥168) */}
        {activeTab === 'base' && (
          <div className="ws-tab-body">
            <div className="ws-tab-tip">
              <span>轻点任意散珠直接替换 <b>#{selectedSlot + 1} 号位</b>（基础 6 款天然矿石已包含在 ¥168 内）</span>
            </div>
            <div className="bead-swatch-grid">
              {BASE_BEAD_LIST.map((b) => (
                <button
                  key={b.id}
                  type="button"
                  className={`bead-swatch-btn ${selectedBeadSlot?.beadId === b.id ? 'bs-on' : ''}`}
                  onClick={() => handlePlaceBead(b.id)}
                >
                  <BeadSwatch beadId={b.id} size={42} selected={selectedBeadSlot?.beadId === b.id} />
                  <strong>{b.name}</strong>
                  <em>已含 · {b.element}</em>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* TAB 2: 5 Select 10mm High-Grade Stones + Hero Optical Upgrade */}
        {activeTab === 'select' && (
          <div className="ws-tab-body">
            <button
              type="button"
              className={`hero-upgrade-bar ${design.heroUpgraded ? 'hub-on' : ''}`}
              onClick={() => {
                playCharmTinkle();
                updateDesign((prev) => ({ ...prev, heroUpgraded: !prev.heroUpgraded }));
              }}
            >
              <div>
                <strong>{design.heroUpgraded ? '✓ 已升级 10mm 精选高货强光主珠' : '升级 #1 开矿主珠为 10mm 精选高货晶体'}</strong>
                <span>更高净度与强变彩光学表现 · 实拍一物一图挑选</span>
              </div>
              <b>+¥38</b>
            </button>

            <div className="bead-swatch-grid" style={{ gridTemplateColumns: 'repeat(5, 1fr)' }}>
              {SELECT_BEAD_LIST.map((b) => (
                <button
                  key={b.id}
                  type="button"
                  className={`bead-swatch-btn ${selectedBeadSlot?.beadId === b.id ? 'bs-on' : ''}`}
                  onClick={() => handlePlaceBead(b.id)}
                >
                  <BeadSwatch beadId={b.id} size={40} selected={selectedBeadSlot?.beadId === b.id} />
                  <strong>{b.name}</strong>
                  <em>+¥{b.addPrice}/对</em>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* TAB 3: S925 Dangling Charms & Metal Spacers (Big Visual AOV Lift!) */}
        {activeTab === 'charm' && (
          <div className="ws-tab-body">
            <div className="ws-sub-label">灵动垂坠吊坠（可随手腕晃动，S925 银厚镀浅金）</div>
            <div className="charm-grid">
              {CHARM_CATALOG.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  className={`charm-card-btn ${design.charmId === c.id ? 'cc-on' : ''}`}
                  onClick={() => {
                    playCharmTinkle();
                    physRef.current.swingVel += 0.22;
                    updateDesign((prev) => ({ ...prev, charmId: c.id }));
                  }}
                >
                  <span className="cc-ico">{c.icon}</span>
                  <strong>{c.name}</strong>
                  <em>{c.addPrice > 0 ? `+¥${c.addPrice}` : '已含'}</em>
                </button>
              ))}
            </div>

            {design.charmId === 'tag' && (
              <input
                type="text"
                className="studio-input"
                maxLength={6}
                style={{ marginTop: 8 }}
                placeholder="输入刻字内容（如：K&M / 2026，最多6字符）"
                value={design.engraving}
                onChange={(e) => onChangeDesign((prev) => ({ ...prev, engraving: e.target.value }))}
              />
            )}

            <div className="ws-sub-label" style={{ marginTop: 10 }}>高定金属隔片套装（显著提升轻奢珠宝质感）</div>
            <div className="spacer-grid">
              {SPACER_CATALOG.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  className={`spacer-btn ${design.spacerId === s.id ? 'sb-on' : ''}`}
                  onClick={() => {
                    playCharmTinkle();
                    updateDesign((prev) => ({ ...prev, spacerId: s.id }));
                  }}
                >
                  <strong>{s.name}</strong>
                  <span>{s.addPrice > 0 ? `+¥${s.addPrice}` : '已含'}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* TAB 4: Optional Five-Elements Birth Assistant (Zero Friction!) */}
        {activeTab === 'bazi' && (
          <div className="ws-tab-body">
            <div className="ws-tab-tip">不知道怎么搭颜色？输入公历生日，按东方干支五行帮你一键生成专属配色方案：</div>
            <div className="bazi-inline-row">
              <select
                value={birth.year}
                onChange={(e) => setBirth({ ...birth, year: Number(e.target.value) })}
              >
                {YEARS.map((y) => (
                  <option key={y} value={y}>{y}年</option>
                ))}
              </select>
              <select
                value={birth.month}
                onChange={(e) => setBirth({ ...birth, month: Number(e.target.value) })}
              >
                {MONTHS.map((m) => (
                  <option key={m} value={m}>{m}月</option>
                ))}
              </select>
              <select
                value={Math.min(birth.day, daysInMonth)}
                onChange={(e) => setBirth({ ...birth, day: Number(e.target.value) })}
              >
                {Array.from({ length: daysInMonth }, (_, i) => i + 1).map((d) => (
                  <option key={d} value={d}>{d}日</option>
                ))}
              </select>
              <button
                type="button"
                className="bazi-apply-btn"
                onClick={() => {
                  const res = diagnoseCrystalMatch({ ...birth, goalId: 'calm' });
                  setBaziDiag(res);
                  handleShuffle(res.deficitElem);
                }}
              >
                一键配盘
              </button>
            </div>

            {baziDiag && (
              <div className="bazi-mini-result">
                <div className="bmr-top">
                  <span>{baziDiag.pillars.year} · {baziDiag.pillars.month} · {baziDiag.pillars.day}</span>
                  <b>喜补「{baziDiag.deficitElem}」· 已为你更新配色</b>
                </div>
                <div className="bmr-bars">
                  {baziDiag.elements.map((el) => (
                    <span key={el.name} className={el.name === baziDiag.deficitElem ? 'bmr-def' : ''}>
                      {el.name} {el.pct}%
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="budget-shuffle-row">
              <span>重搭预算上限：</span>
              {[168, 238, 268].map((b) => (
                <button
                  key={b}
                  type="button"
                  className={shuffleBudget === b ? 'bsr-on' : ''}
                  onClick={() => setShuffleBudget(b)}
                >
                  ¥{b}内
                </button>
              ))}
            </div>
          </div>
        )}

        {/* TAB 5: Personal Naming + Gift Box Upgrade */}
        {activeTab === 'gift' && (
          <div className="ws-tab-body">
            <div className="ws-sub-label">给这件作品取一个私人名字（同步刻入 NFC 数字档案）</div>
            <div className="quick-name-chips">
              {QUICK_NAMES.map((nm) => (
                <button
                  key={nm}
                  type="button"
                  className={design.customName === nm ? 'qnc-on' : ''}
                  onClick={() => {
                    playGlassTap(1000);
                    onChangeDesign((prev) => ({ ...prev, customName: prev.customName === nm ? '' : nm }));
                  }}
                >
                  {nm}
                </button>
              ))}
            </div>
            <input
              type="text"
              className="studio-input"
              maxLength={12}
              placeholder="或输入自定义名字（如：我的下一章）"
              value={design.customName}
              onChange={(e) => onChangeDesign((prev) => ({ ...prev, customName: e.target.value }))}
            />

            <div className="ws-sub-label" style={{ marginTop: 10 }}>礼盒包装</div>
            <div className="box-choice-grid">
              {BOX_CATALOG.map((bx) => (
                <button
                  key={bx.id}
                  type="button"
                  className={`box-choice-btn ${design.boxId === bx.id ? 'bc-on' : ''}`}
                  onClick={() => {
                    playGlassTap(1040);
                    updateDesign((prev) => ({ ...prev, boxId: bx.id }));
                  }}
                >
                  <div>
                    <strong>{bx.name}</strong>
                    <span>{bx.desc}</span>
                  </div>
                  <b>{bx.addPrice > 0 ? `+¥${bx.addPrice}` : '已含'}</b>
                </button>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Viral Co-Creation + NFC Creation Replay + Editorial Card Action Strip */}
      <section className="ws-viral-strip">
        <button type="button" className="ws-vbtn ws-vbtn-coop" onClick={onOpenCoop}>
          <Users size={14} /> 留一颗给闺蜜选
        </button>
        <button type="button" className="ws-vbtn" onClick={onOpenReplay}>
          <Play size={14} /> NFC 诞生回放
        </button>
        <button type="button" className="ws-vbtn" onClick={onOpenShareCard}>
          <Share2 size={14} /> 晒图卡
        </button>
      </section>

      {/* Sticky Dynamic Pricing & Smart Bundle Conversion Bar */}
      <div className="ws-buy-dock">
        {quote.bundleSavings > 0 && (
          <div className="bundle-save-ribbon">
            <Check size={12} /> 已自动触发「{quote.tierName}」组合价：单项 ¥{quote.rawTotal}，立省 ¥{quote.bundleSavings}！
          </div>
        )}
        <div className="ws-buy-row">
          <div className="ws-price-box">
            <div className="wp-num">
              <em>¥</em>
              <strong>{quote.finalPrice}</strong>
              {quote.bundleSavings > 0 && <s>¥{quote.rawTotal}</s>}
            </div>
            <span className="wp-sub">{quote.tierName} · {design.wristCm}cm · 东海按图串制</span>
          </div>
          <button type="button" className="ws-buy-cta" onClick={onOpenCheckout}>
            <ShoppingBag size={15} />
            {design.customName?.trim() ? `带走「${design.customName.trim().slice(0, 5)}」` : '定制这一串'}
          </button>
        </div>
      </div>
    </main>
  );
}
