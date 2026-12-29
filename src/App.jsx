import React, { useEffect, useMemo, useState } from 'react';
import {
  Volume2,
  VolumeX,
  Sparkles,
  Smartphone,
  ShoppingBag,
  Users,
  Share2,
  Download,
  Copy,
  Check,
  Send,
  RotateCcw,
  ShieldCheck,
  X,
  ExternalLink,
} from 'lucide-react';
import CrystalVisual from './components/CrystalVisual';
import AdminConsole from './components/AdminConsole';
import {
  GOALS,
  CRYSTAL_SKUS,
  diagnoseCrystalMatch,
  computePairCrystal,
  getTodayNfcReading,
  askNfcCompanion,
  getStoreConfig,
  saveLead,
  encodePayload,
  decodePayload,
} from './utils/crystalEngine';
import { renderCrystalEditorialCard } from './utils/editorialExporter';
import { getTelemetry, resetTelemetry, trackEvent } from './utils/telemetry';
import {
  isSoundEnabled,
  setSoundEnabled,
  playGlassTap,
  playNfcWake,
  playCrystalReveal,
} from './utils/soundFx';

const YEARS = Array.from({ length: 42 }, (_, i) => 1969 + i);
const MONTHS = Array.from({ length: 12 }, (_, i) => i + 1);
const DAYS = Array.from({ length: 31 }, (_, i) => i + 1);
const WRIST_SIZES = ['14cm (偏细)', '15cm (标准女款)', '16cm (微松)', '17cm (男款/宽松)'];

function readInitialRoute() {
  const params = new URLSearchParams(window.location.search);
  const isAdmin = params.get('admin') === '1';
  const isNfc = params.get('nfc') === '1';
  const nfcData = isNfc
    ? {
        el: params.get('el') || '水',
        code: params.get('code') || 'NO.0842',
        name: params.get('name') || '有缘人',
      }
    : null;
  const pairInvite = decodePayload(params.get('pair')); // { el, n }
  return { isAdmin, nfcData, pairInvite };
}

export default function App() {
  const initial = useMemo(() => readInitialRoute(), []);
  const [adminMode, setAdminMode] = useState(initial.isAdmin);
  const [nfcSession, setNfcSession] = useState(initial.nfcData); // non-null -> Post-Purchase NFC Sanctuary!
  const [telemetry, setTelemetry] = useState(() => getTelemetry());
  const [muted, setMuted] = useState(!isSoundEnabled());
  const storeCfg = useMemo(() => getStoreConfig(), [adminMode]);

  // Pre-Purchase Paid Traffic Funnel State
  const [stage, setStage] = useState('entry'); // entry | scanning | result
  const [birth, setBirth] = useState({ year: 2000, month: 6, day: 18 });
  const [goalId, setGoalId] = useState('wealth');
  const [diag, setDiag] = useState(null);
  const [nfcRippling, setNfcRippling] = useState(false);
  const [nfcToast, setNfcToast] = useState(false);

  // Conversion & Viral Sheets
  const [activeSheet, setActiveSheet] = useState(null); // null | 'order' | 'nfc_demo' | 'editorial' | 'pair'
  const [editorialImg, setEditorialImg] = useState('');
  const [wristSize, setWristSize] = useState(WRIST_SIZES[1]);
  const [contactInput, setContactInput] = useState('');
  const [orderSubmitted, setOrderSubmitted] = useState(false);
  const [myNick, setMyNick] = useState('');
  const [copiedId, setCopiedId] = useState('');

  // Post-Purchase NFC Sanctuary AI Companion Chat
  const [nfcMsgs, setNfcMsgs] = useState([]);
  const [nfcInput, setNfcInput] = useState('');
  const [nfcSending, setNfcSending] = useState(false);

  const previewSku = useMemo(() => {
    const g = GOALS.find((x) => x.id === goalId) || GOALS[0];
    return CRYSTAL_SKUS[g.preferredElem] || CRYSTAL_SKUS.水;
  }, [goalId]);

  const pairData = useMemo(() => {
    if (!diag || !initial.pairInvite) return null;
    return computePairCrystal(diag, initial.pairInvite);
  }, [diag, initial.pairInvite]);

  useEffect(() => {
    const t = trackEvent(
      'A',
      'views',
      initial.nfcData
        ? `nfc_wake_${initial.nfcData.code}`
        : initial.pairInvite
        ? 'pair_crystal_invite'
        : 'ad_landing_open'
    );
    setTelemetry(t);

    if (initial.nfcData) {
      playNfcWake();
      setNfcRippling(true);
      setTimeout(() => setNfcRippling(false), 1600);
    }
  }, [initial.nfcData, initial.pairInvite]);

  const toggleSound = () => {
    const next = !muted;
    setMuted(next);
    setSoundEnabled(!next);
    if (!next) playGlassTap(960);
  };

  // Run 30s Real Ganzhi -> Crystal Match Diagnosis
  const handleDiagnose = () => {
    playGlassTap(1040);
    setStage('scanning');
    setOrderSubmitted(false);
    const tStart = trackEvent('A', 'starts', `goal_${goalId}_${birth.year}`);
    setTelemetry(tStart);

    const res = diagnoseCrystalMatch({ ...birth, goalId });
    setTimeout(() => {
      playCrystalReveal();
      setDiag(res);
      setStage('result');
      const tDone = trackEvent('A', 'completes', `sku_${res.sku.skuId}_${res.sku.element}`);
      setTelemetry(tDone);
    }, 1050);
  };

  // KILLER CONVERSION DEMO: Let prospect feel the physical NFC Tap BEFORE buying!
  const handleSimulateNfcTap = () => {
    if (!diag) return;
    playNfcWake();
    setNfcRippling(true);
    setNfcToast(true);
    const t = trackEvent('A', 'shareClicks', `sim_nfc_${diag.sku.skuId}`);
    setTelemetry(t);

    setTimeout(() => setNfcRippling(false), 1300);
    setTimeout(() => {
      setNfcToast(false);
      setNfcMsgs([
        {
          role: 'ai',
          text: `NFC 芯片感应成功（${diag.serialNo}）。我是你手腕上的「${diag.sku.name.split(' · ')[0]}」数字守护灵——每天轻碰一下手机，就能领取今日磁场指引、随时向我倾诉心事。`,
        },
      ]);
      setActiveSheet('nfc_demo');
    }, 850);
  };

  const handleOpenEditorial = () => {
    if (!diag) return;
    playGlassTap(1080);
    setEditorialImg(renderCrystalEditorialCard(diag, pairData));
    setActiveSheet('editorial');
    const t = trackEvent('A', 'shareClicks', 'export_editorial_card');
    setTelemetry(t);
  };

  const handleCopyPairLink = () => {
    if (!diag) return;
    playGlassTap(1020);
    const url = new URL(window.location.href);
    url.searchParams.delete('admin');
    url.searchParams.delete('nfc');
    url.searchParams.set(
      'pair',
      encodePayload({
        el: diag.sku.element,
        n: myNick.trim() || '你的闺蜜',
      })
    );
    const txt = `我刚用东方五行测出自己喜补「${diag.sku.element}」，匹配到一条手机一碰会说话的【${diag.sku.name}】✨ 点开测测你缺哪一行，咱俩配一对磁场对串立减 ¥40👇\n${url.toString()}`;
    navigator.clipboard?.writeText(txt);
    setCopiedId('pair');
    setTimeout(() => setCopiedId(''), 2200);
    const t = trackEvent('A', 'shareClicks', 'copy_pair_bracelet_link');
    setTelemetry(t);
  };

  const handleSubmitOrderLead = () => {
    if (!diag) return;
    playCrystalReveal();
    saveLead({
      skuId: diag.sku.skuId,
      skuName: diag.sku.name,
      price: diag.sku.price - 20,
      wristSize,
      contact: contactInput.trim() || '点击直购意向',
      serialNo: diag.serialNo,
      birth: `${birth.year}-${birth.month}-${birth.day}`,
    });
    setOrderSubmitted(true);
    const t = trackEvent('B', 'unlocked', `lead_${diag.sku.skuId}`);
    setTelemetry(t);
  };

  const handleSendNfcChat = async (activeSku, ownerName, preset) => {
    const q = (preset ?? nfcInput).trim();
    if (!q || nfcSending) return;
    playGlassTap(920);
    if (!preset) setNfcInput('');
    setNfcMsgs((prev) => [...prev, { role: 'user', text: q }]);
    setNfcSending(true);
    const reply = await askNfcCompanion(q, activeSku, ownerName);
    setNfcSending(false);
    setNfcMsgs((prev) => [...prev, { role: 'ai', text: reply }]);
  };

  // =========================================================================
  // ADMIN WAR ROOM (?admin=1)
  // =========================================================================
  if (adminMode) {
    return (
      <AdminConsole
        telemetry={telemetry}
        onResetTelemetry={() => setTelemetry(resetTelemetry())}
        onExit={() => {
          setAdminMode(false);
          const url = new URL(window.location.href);
          url.searchParams.delete('admin');
          window.history.replaceState({}, '', url.toString());
        }}
        onPreviewNfc={(preview) => {
          setAdminMode(false);
          setNfcSession(preview);
          playNfcWake();
          setNfcRippling(true);
          setTimeout(() => setNfcRippling(false), 1400);
        }}
      />
    );
  }

  // =========================================================================
  // MODE B: POST-PURCHASE REAL NFC CHIP SANCTUARY (?nfc=1&el=...&code=...&name=...)
  // =========================================================================
  if (nfcSession) {
    const sku = CRYSTAL_SKUS[nfcSession.el] || CRYSTAL_SKUS.水;
    const today = getTodayNfcReading(sku, nfcSession.name);

    return (
      <div className="lume-root" style={{ '--aura-deep': sku.colorDeep, '--gem-accent': sku.colorHex }}>
        <div className="lume-frame">
          <header className="lume-topbar">
            <div className="lume-brand">
              <span className="lume-dot" /> LUME · NFC 数字护身符
            </div>
            <div className="lume-top-right">
              <button
                type="button"
                className="lume-mini-btn"
                onClick={() => {
                  setNfcSession(null);
                  const u = new URL(window.location.href);
                  u.searchParams.delete('nfc');
                  window.history.replaceState({}, '', u.toString());
                }}
              >
                去定制同款
              </button>
              <button type="button" className="lume-circle-btn" onClick={toggleSound}>
                {muted ? <VolumeX size={14} /> : <Volume2 size={14} />}
              </button>
            </div>
          </header>

          <main className="nfc-sanctuary">
            <div className="nfc-verified-pill">
              <Smartphone size={13} /> NFC 智核已唤醒 · {nfcSession.code} · 专属绑定 {nfcSession.name}
            </div>

            <CrystalVisual
              sku={sku}
              nfcRippling={nfcRippling}
              size={224}
              onTap={() => {
                playNfcWake();
                setNfcRippling(true);
                setTimeout(() => setNfcRippling(false), 1200);
              }}
            />

            <div className="nfc-daily-card">
              <div className="nd-top">
                <span>{today.dateStr} · 今日矿石磁场</span>
                <strong>充盈度 {today.energyPct}%</strong>
              </div>
              <h2>{sku.name}</h2>
              <p className="nd-buff">“{today.buff}”</p>
            </div>

            {/* 24h AI Emotional Sanctuary inside NFC Page */}
            <div className="nfc-chat-card">
              <div className="nc-head">✦ 专属矿石守护灵 · 随时轻碰倾诉</div>
              <div className="nc-stream">
                {nfcMsgs.length === 0 ? (
                  <div className="nc-bubble nc-ai">{today.whisper}</div>
                ) : (
                  nfcMsgs.map((m, i) => (
                    <div key={i} className={`nc-bubble ${m.role === 'user' ? 'nc-user' : 'nc-ai'}`}>
                      {m.text}
                    </div>
                  ))
                )}
                {nfcSending && <div className="nc-bubble nc-ai">正在感应你的频率...</div>}
              </div>
              <div className="nc-quick">
                <button type="button" onClick={() => handleSendNfcChat(sku, nfcSession.name, '今天有点焦虑内耗，稳稳我')}>
                  今天有点焦虑
                </button>
                <button type="button" onClick={() => handleSendNfcChat(sku, nfcSession.name, '给我一个今天的搞钱/好运小动作')}>
                  今日好运小动作
                </button>
              </div>
              <div className="nc-input-row">
                <input
                  type="text"
                  placeholder="对着手串说出你此刻的心事..."
                  value={nfcInput}
                  onChange={(e) => setNfcInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSendNfcChat(sku, nfcSession.name)}
                />
                <button type="button" onClick={() => handleSendNfcChat(sku, nfcSession.name)}>
                  <Send size={14} />
                </button>
              </div>
            </div>
          </main>
        </div>
      </div>
    );
  }

  // =========================================================================
  // MODE A: SEXY HIGH-CONVERSION D2C PAID-TRAFFIC LANDING & FUNNEL
  // =========================================================================
  const activeAuraSku = stage === 'result' && diag ? diag.sku : previewSku;

  return (
    <div
      className="lume-root"
      style={{ '--aura-deep': activeAuraSku.colorDeep, '--gem-accent': activeAuraSku.colorHex }}
    >
      {/* iOS-Style Floating NFC Wake Notification Toast */}
      {nfcToast && diag && (
        <div className="ios-nfc-toast">
          <div className="ios-nfc-icon">
            <Smartphone size={18} />
          </div>
          <div>
            <strong>NFC 智核感应成功 · {diag.serialNo}</strong>
            <span>正在唤醒「{diag.sku.name.split(' · ')[0]}」数字护身符...</span>
          </div>
        </div>
      )}

      <div className="lume-frame">
        {/* Whisper-Quiet Luxury Topbar */}
        <header className="lume-topbar">
          <div className="lume-brand">
            <span className="lume-dot" /> LUME · 灵屿
          </div>
          <div className="lume-top-right">
            {stage === 'result' && (
              <button
                type="button"
                className="lume-mini-btn"
                onClick={() => {
                  playGlassTap(880);
                  setStage('entry');
                }}
              >
                <RotateCcw size={12} /> 重测
              </button>
            )}
            <button type="button" className="lume-circle-btn" onClick={toggleSound} aria-label="声音">
              {muted ? <VolumeX size={14} /> : <Volume2 size={14} />}
            </button>
          </div>
        </header>

        {/* ================= SCREEN 1: SEXY 3-SECOND EDITORIAL HOOK ================= */}
        {stage === 'entry' && (
          <main className="entry-editorial">
            {initial.pairInvite && (
              <div className="pair-invite-ribbon">
                ✦ {initial.pairInvite.n || '闺蜜'} 测出喜补「{initial.pairInvite.el}」· 测测你的，配一对磁场对串立减 ¥40
              </div>
            )}

            <div className="ed-head">
              <div className="ed-kicker">东方五行高定 · 内置 NFC 智核天然水晶</div>
              <h1 className="ed-h1">
                别再盲买水晶了，
                <br />
                <span>测出真正补你磁场的那一串</span>
              </h1>
            </div>

            {/* Centerpiece Sexy Luminous Crystal Bracelet Preview */}
            <CrystalVisual
              sku={previewSku}
              size={224}
              onTap={() => {
                playNfcWake();
                setNfcRippling(true);
                setTimeout(() => setNfcRippling(false), 900);
              }}
              nfcRippling={nfcRippling}
            />

            {/* Ultra-Low-Friction Inline Conversion Input (Maximizes Ad Completion Rate!) */}
            <div className="ed-funnel-dock">
              <div className="ed-birth-row">
                <span className="ed-label">公历生辰</span>
                <div className="ed-selects">
                  <select
                    value={birth.year}
                    onChange={(e) => {
                      playGlassTap(920);
                      setBirth({ ...birth, year: Number(e.target.value) });
                    }}
                  >
                    {YEARS.map((y) => (
                      <option key={y} value={y}>{y}年</option>
                    ))}
                  </select>
                  <select
                    value={birth.month}
                    onChange={(e) => {
                      playGlassTap(980);
                      setBirth({ ...birth, month: Number(e.target.value) });
                    }}
                  >
                    {MONTHS.map((m) => (
                      <option key={m} value={m}>{m}月</option>
                    ))}
                  </select>
                  <select
                    value={birth.day}
                    onChange={(e) => {
                      playGlassTap(1040);
                      setBirth({ ...birth, day: Number(e.target.value) });
                    }}
                  >
                    {DAYS.map((d) => (
                      <option key={d} value={d}>{d}日</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="ed-goals">
                {GOALS.map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    className={goalId === g.id ? 'ed-goal-on' : ''}
                    onClick={() => {
                      playGlassTap(1020);
                      setGoalId(g.id);
                    }}
                  >
                    <strong>{g.label}</strong>
                    <span>{g.sub}</span>
                  </button>
                ))}
              </div>

              <button type="button" className="lume-gold-cta" onClick={handleDiagnose}>
                <Sparkles size={16} /> 30 秒匹配我的本命 NFC 水晶
              </button>
              <div className="ed-trust-note">已有 42,819 位女生完成定制 · 东海天然矿石 · 手机一碰唤醒 AI</div>
            </div>
          </main>
        )}

        {/* ================= SCREEN 2: 1.05s LUXURY REFRACTION SCAN ================= */}
        {stage === 'scanning' && (
          <main className="scan-stage">
            <CrystalVisual sku={previewSku} nfcRippling size={236} />
            <div className="scan-caption">正在演算干支五行缺口与矿石频段...</div>
            <p className="scan-sub">纯本地天文干支演算 · 正在为你锁定专属定制编号</p>
          </main>
        )}

        {/* ================= SCREEN 3: HIGH-DESIRE PRODUCT MATCH & CONVERSION ================= */}
        {stage === 'result' && diag && (
          <main className="result-editorial">
            {/* Real Ganzhi Diagnosis Badge */}
            <div className="res-meta-strip">
              <span>
                {diag.pillars.year} · {diag.pillars.month} · {diag.pillars.day}
              </span>
              <b>日主{diag.dayMaster}{diag.dayElem} · 喜补「{diag.deficitElem}」</b>
            </div>

            {/* Hero Bracelet + Clickable "Simulate Phone Tap NFC" Magic! */}
            <div className="res-hero-stage">
              <CrystalVisual
                sku={diag.sku}
                nfcRippling={nfcRippling}
                size={236}
                onTap={handleSimulateNfcTap}
              />
              <button type="button" className="nfc-sim-pill" onClick={handleSimulateNfcTap}>
                <Smartphone size={14} /> 点此模拟「手机轻碰手串」体验 NFC 黑科技 →
              </button>
            </div>

            {/* Product Editorial Title & Mineral Story */}
            <section className="res-product-card">
              <div className="rp-top">
                <span className="rp-serial">专属编号 {diag.serialNo}</span>
                <span className="rp-match">磁场契合 {diag.matchScore}%</span>
              </div>
              <h1 className="rp-name">{diag.sku.name}</h1>
              <div className="rp-en">{diag.sku.en}</div>
              <p className="rp-desc">{diag.sku.auraDesc}</p>

              {/* Minimal Five-Element Bar */}
              <div className="rp-el-bars">
                {diag.elements.map((el) => (
                  <div
                    key={el.name}
                    className={`rp-el-item ${el.name === diag.deficitElem ? 'el-deficit' : ''}`}
                  >
                    <span>{el.name}</span>
                    <b>{el.pct}%</b>
                  </div>
                ))}
              </div>

              <div className="rp-specs">
                <ShieldCheck size={14} />
                <span>{diag.sku.stones}</span>
              </div>
            </section>

            {/* Dual Bestie Pair Card (if arrived via ?pair=...) */}
            {pairData && (
              <section className="pair-match-card">
                <div className="pm-top">
                  <span>✦ {pairData.title}</span>
                  <b>契合 {pairData.score}%</b>
                </div>
                <p>{pairData.verdict}</p>
                <div className="pm-price">
                  双人磁场对串组合价：<strong>¥{pairData.bundlePrice}</strong>（立省 ¥40）
                </div>
              </section>
            )}

            {/* Viral Propagation Strip (Bestie Pair + Vogue Editorial Card) */}
            <div className="viral-luxury-row">
              <button
                type="button"
                className="vl-btn"
                onClick={() => {
                  playGlassTap(980);
                  setActiveSheet('pair');
                }}
              >
                <Users size={14} /> 邀闺蜜配对串 (减¥40)
              </button>
              <button type="button" className="vl-btn" onClick={handleOpenEditorial}>
                <Share2 size={14} /> 存无码杂志晒图卡
              </button>
            </div>

            {/* Sticky High-Conversion Commercial Purchase Bar */}
            <div className="buy-sticky-bar">
              <div className="buy-price-col">
                <div className="bp-now">
                  <em>¥</em>
                  <strong>{diag.sku.price - 20}</strong>
                  <s>¥{diag.sku.origPrice}</s>
                </div>
                <span className="bp-sub">首发立减¥20 · 含定制NFC写入 · 包邮</span>
              </div>
              <button
                type="button"
                className="buy-cta-btn"
                onClick={() => {
                  playGlassTap(1100);
                  setActiveSheet('order');
                  const t = trackEvent('B', 'paywallClicks', `click_buy_${diag.sku.skuId}`);
                  setTelemetry(t);
                }}
              >
                <ShoppingBag size={15} /> 立即定制
              </button>
            </div>
          </main>
        )}
      </div>

      {/* ================= SHEET 1: LIVE SIMULATED NFC SANCTUARY PREVIEW ================= */}
      {activeSheet === 'nfc_demo' && diag && (
        <div className="lume-sheet-backdrop" onClick={() => setActiveSheet(null)}>
          <div className="lume-sheet lume-sheet-tall" onClick={(e) => e.stopPropagation()}>
            <div className="lume-sheet-handle" />
            <div className="lume-sheet-head">
              <span>📱 实机效果预览 · 手机轻碰手串即刻唤醒</span>
              <button type="button" className="lume-x" onClick={() => setActiveSheet(null)}>
                <X size={15} />
              </button>
            </div>

            <div className="nfc-demo-banner">
              <strong>这就是你收到手串后的每天体验：</strong>
              <span>无需下载 App，iPhone / 安卓顶部轻碰鎏金主珠，0.5 秒弹出专属数字护身符与 AI 陪伴。</span>
            </div>

            <div className="nc-stream" style={{ maxHeight: '34dvh' }}>
              {nfcMsgs.map((m, i) => (
                <div key={i} className={`nc-bubble ${m.role === 'user' ? 'nc-user' : 'nc-ai'}`}>
                  {m.text}
                </div>
              ))}
              {nfcSending && <div className="nc-bubble nc-ai">正在感应你的频率...</div>}
            </div>

            <div className="nc-quick">
              <button
                type="button"
                onClick={() => handleSendNfcChat(diag.sku, '主人', '今天工作有点内耗，给我一句稳心指引')}
              >
                试问：今天有点内耗
              </button>
              <button
                type="button"
                onClick={() => handleSendNfcChat(diag.sku, '主人', '帮我看看今天怎么接好运')}
              >
                试问：今日好运指引
              </button>
            </div>

            <button
              type="button"
              className="lume-gold-cta"
              style={{ marginTop: 10 }}
              onClick={() => {
                setActiveSheet('order');
                const t = trackEvent('B', 'paywallClicks', `buy_after_nfc_demo_${diag.sku.skuId}`);
                setTelemetry(t);
              }}
            >
              <ShoppingBag size={15} /> 体验太绝了 · 立即定制我的 {diag.serialNo}
            </button>
          </div>
        </div>
      )}

      {/* ================= SHEET 2: DIRECT ORDER / EARLY-BIRD LEAD CAPTURE ================= */}
      {activeSheet === 'order' && diag && (
        <div className="lume-sheet-backdrop" onClick={() => setActiveSheet(null)}>
          <div className="lume-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="lume-sheet-handle" />
            <div className="lume-sheet-head">
              <span>定制你的专属 NFC 矿石手串</span>
              <button type="button" className="lume-x" onClick={() => setActiveSheet(null)}>
                <X size={15} />
              </button>
            </div>

            <div className="order-summary-row">
              <div>
                <strong>{diag.sku.name}</strong>
                <span>专属写入编号：{diag.serialNo} · {storeCfg.couponText}</span>
              </div>
              <div className="order-sum-price">¥{diag.sku.price - 20}</div>
            </div>

            <div className="order-field">
              <label>选择手腕净围（手工按尺寸串制）</label>
              <div className="wrist-grid">
                {WRIST_SIZES.map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    className={wristSize === sz ? 'wr-on' : ''}
                    onClick={() => setWristSize(sz)}
                  >
                    {sz}
                  </button>
                ))}
              </div>
            </div>

            {orderSubmitted ? (
              <div className="order-done-box">
                <strong>✦ 已为你锁定专属编号 {diag.serialNo} 与 ¥20 首发立减！</strong>
                <p>
                  添加主理人企业微信 <b>{storeCfg.wechatId}</b>（发送编号 <b>{diag.serialNo}</b>），确认实拍矿石成色后顺丰发货。
                </p>
                <button
                  type="button"
                  className="lume-gold-cta"
                  onClick={() => {
                    navigator.clipboard?.writeText(storeCfg.wechatId);
                    setCopiedId('wx');
                    setTimeout(() => setCopiedId(''), 2000);
                  }}
                >
                  {copiedId === 'wx' ? <Check size={15} /> : <Copy size={15} />}
                  {copiedId === 'wx' ? '已复制微信号' : `复制主理人微信：${storeCfg.wechatId}`}
                </button>
              </div>
            ) : (
              <>
                {storeCfg.shopUrl ? (
                  <a
                    href={storeCfg.shopUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="lume-gold-cta"
                    style={{ textDecoration: 'none', marginBottom: 10 }}
                    onClick={handleSubmitOrderLead}
                  >
                    <ExternalLink size={15} /> 前往官方店铺下单（¥{diag.sku.price - 20}）
                  </a>
                ) : null}

                <div className="order-field">
                  <label>留微信号 / 手机号（领取定制编号 + 实拍选珠视频）</label>
                  <input
                    type="text"
                    className="lume-input"
                    placeholder="输入你的微信号或手机号"
                    value={contactInput}
                    onChange={(e) => setContactInput(e.target.value)}
                  />
                </div>
                <button type="button" className="lume-gold-cta" onClick={handleSubmitOrderLead}>
                  锁定 {diag.serialNo} 与 ¥20 首发优惠
                </button>
              </>
            )}
          </div>
        </div>
      )}

      {/* ================= SHEET 3: BESTIE / COUPLE PAIR BRACELET VIRAL LINK ================= */}
      {activeSheet === 'pair' && diag && (
        <div className="lume-sheet-backdrop" onClick={() => setActiveSheet(null)}>
          <div className="lume-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="lume-sheet-handle" />
            <div className="lume-sheet-head">
              <span>邀闺蜜 / 对象配「双人磁场对串」（立减 ¥40）</span>
              <button type="button" className="lume-x" onClick={() => setActiveSheet(null)}>
                <X size={15} />
              </button>
            </div>
            <p className="lume-sheet-desc">
              你测出命盘喜补「<b>{diag.sku.element}</b>」。把专属测试链接发给闺蜜或对象，对方测完后会自动解锁你们的「双人磁场互补报告」与两串立减 ¥40 专属礼遇！
            </p>
            <input
              type="text"
              className="lume-input"
              maxLength={8}
              placeholder="填你的昵称（选填，显示在邀请页）"
              value={myNick}
              onChange={(e) => setMyNick(e.target.value)}
            />
            <button type="button" className="lume-gold-cta" style={{ marginTop: 10 }} onClick={handleCopyPairLink}>
              {copiedId === 'pair' ? <Check size={15} /> : <Copy size={15} />}
              {copiedId === 'pair' ? '已复制对串邀请链接，发给 TA 吧' : '一键复制双人磁场邀请链接'}
            </button>
          </div>
        </div>
      )}

      {/* ================= SHEET 4: ZERO-QR VOGUE / 观夏 EDITORIAL CARD ================= */}
      {activeSheet === 'editorial' && editorialImg && (
        <div className="lume-sheet-backdrop" onClick={() => setActiveSheet(null)}>
          <div className="lume-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="lume-sheet-handle" />
            <div className="lume-sheet-head">
              <span>无码高奢杂志晒图卡（小红书 / 朋友圈直发）</span>
              <button type="button" className="lume-x" onClick={() => setActiveSheet(null)}>
                <X size={15} />
              </button>
            </div>
            <img src={editorialImg} alt="LUME本命水晶杂志卡" className="editorial-img" />
            <a
              href={editorialImg}
              download={`LUME-${diag?.sku.name || '本命水晶'}.png`}
              className="lume-gold-cta"
              style={{ textDecoration: 'none' }}
            >
              <Download size={15} /> 保存高清杂志卡（无二维码）
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
