import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Volume2,
  VolumeX,
  Sparkles,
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
  PenTool,
  Sun,
  Eye,
} from 'lucide-react';
import BraceletCanvas from './components/BraceletCanvas';
import LooseBeadPreview from './components/LooseBeadPreview';
import NfcSealStudio, { SignatureReplaySvg } from './components/NfcSealStudio';
import { PairInviteSheet, PairReceiverStage } from './components/PairBlindExperience';
import AdminConsole from './components/AdminConsole';
import {
  BEAD_TYPES,
  EXPLORATION_BEADS,
  EXPLORATION_ELEMENT_DESCRIPTIONS,
  BRACELET_RECIPES,
  LIGHTING_MODES,
  NAME_PRESETS,
  NFC_WHISPERS,
  DAILY_RITUAL_FOCUSES,
  getRecipeById,
} from './data/braceletRecipes';
import {
  GOALS,
  CRYSTAL_SKUS,
  getDaysInMonth,
  diagnoseCrystalMatch,
  getTodayNfcReading,
  getNfcJournal,
  saveNfcJournalEntry,
  askNfcCompanion,
  getStoreConfig,
  saveLead,
  decodePayload,
  decodeSignatureStrokes,
} from './utils/crystalEngine';
import { renderPersonalEditorialCard } from './utils/editorialExporter';
import { getTelemetry, resetTelemetry, trackEvent } from './utils/telemetry';
import {
  isSoundEnabled,
  setSoundEnabled,
  playGlassTap,
  playBeadSnap,
  playNfcWake,
  playCrystalReveal,
} from './utils/soundFx';

const YEARS = Array.from({ length: 44 }, (_, i) => 1969 + i);
const MONTHS = Array.from({ length: 12 }, (_, i) => i + 1);
const WRIST_SIZES = ['14cm (偏细)', '15cm (标准女款)', '16cm (微松)', '17cm (宽松/男款)'];

function readInitialRoute() {
  const params = new URLSearchParams(window.location.search);
  const isAdmin = params.get('admin') === '1';
  const isNfc = params.get('nfc') === '1';
  const nfcData = isNfc
    ? {
        el: params.get('el') || '水',
        recipeId: params.get('recipe') || '',
        name: params.get('name') || '有缘人',
        title: params.get('title') || '',
        whisper: params.get('w') || NFC_WHISPERS[0],
        strokes: decodeSignatureStrokes(params.get('sig')),
      }
    : null;
  const pairInvite = decodePayload(params.get('pair'));
  return { isAdmin, nfcData, pairInvite };
}

export default function App() {
  const initial = useMemo(() => readInitialRoute(), []);
  const [adminMode, setAdminMode] = useState(initial.isAdmin);
  const [nfcSession, setNfcSession] = useState(initial.nfcData);
  const [pairInvite, setPairInvite] = useState(initial.pairInvite);
  const [telemetry, setTelemetry] = useState(() => getTelemetry());
  const [muted, setMuted] = useState(!isSoundEnabled());
  const storeCfg = useMemo(() => getStoreConfig(), [adminMode]);

  // =========================================================================
  // CORE FLOW: entry (Play 01 灵犀拾珠) -> birth -> atelier (Play 02 一串成诗)
  // =========================================================================
  const [stage, setStage] = useState('entry');
  const [touchedEntry, setTouchedEntry] = useState(false);
  const [focusedEntryBead, setFocusedEntryBead] = useState(EXPLORATION_BEADS[7]); // 'aqua'
  const [intuitionEl, setIntuitionEl] = useState(null);

  // Validated Calendar Birthday State (no Feb 31!)
  const [birth, setBirth] = useState({ year: 2000, month: 6, day: 18 });
  const [goalId, setGoalId] = useState('calm');
  const [diag, setDiag] = useState(null);

  // Play 02 Atelier State (unified `design` state shared by UI, Editorial Card, Checkout & NFC!)
  const [activeElem, setActiveElem] = useState('水');
  const [recipeId, setRecipeId] = useState('water-original');
  const [lightingId, setLightingId] = useState('mist');
  const [customName, setCustomName] = useState('');
  const [holdingOriginal, setHoldingOriginal] = useState(false);
  const [snapPulseKey, setSnapPulseKey] = useState(0);
  const [nfcRippleKey, setNfcRippleKey] = useState(0);

  // Tactile Drag-from-Tray Loose Bead State
  const [dragRecipe, setDragRecipe] = useState(null); // { recipe, beadId }
  const [dragClientPos, setDragClientPos] = useState(null);
  const dropInsideRef = useRef(false);

  // Play 04 Pre-Purchase Hand-Drawn NFC Seal State
  const [signatureStrokes, setSignatureStrokes] = useState([]);
  const [nfcWhisper, setNfcWhisper] = useState(NFC_WHISPERS[0]);

  // Sheets & Checkout (Single OR True Dual Pair!)
  const [activeSheet, setActiveSheet] = useState(null); // null | 'nfc_studio' | 'pair_invite' | 'editorial' | 'checkout'
  const [checkoutPair, setCheckoutPair] = useState(null); // non-null => Dual Pair Checkout!
  const [editorialImg, setEditorialImg] = useState('');
  const [wristSizeA, setWristSizeA] = useState(WRIST_SIZES[1]);
  const [wristSizeB, setWristSizeB] = useState(WRIST_SIZES[1]);
  const [contactInput, setContactInput] = useState('');
  const [orderSubmitted, setOrderSubmitted] = useState(false);
  const [copiedId, setCopiedId] = useState('');

  // Post-Purchase NFC Sanctuary (?nfc=1) State
  const [ritualFocus, setRitualFocus] = useState(DAILY_RITUAL_FOCUSES[1]); // 放松
  const [ritualCompleted, setRitualCompleted] = useState(false);
  const [sanctuaryReplayKey, setSanctuaryReplayKey] = useState(1);
  const [journal, setJournal] = useState(() => getNfcJournal());
  const [nfcMsgs, setNfcMsgs] = useState([]);
  const [nfcInput, setNfcInput] = useState('');
  const [nfcSending, setNfcSending] = useState(false);

  const daysInSelectedMonth = useMemo(
    () => getDaysInMonth(birth.year, birth.month),
    [birth.year, birth.month]
  );
  const validDays = useMemo(
    () => Array.from({ length: daysInSelectedMonth }, (_, i) => i + 1),
    [daysInSelectedMonth]
  );

  // Ensure day never exceeds days in month
  useEffect(() => {
    if (birth.day > daysInSelectedMonth) {
      setBirth((prev) => ({ ...prev, day: daysInSelectedMonth }));
    }
  }, [daysInSelectedMonth, birth.day]);

  useEffect(() => {
    const t = trackEvent(
      'landing_view',
      initial.nfcData ? `nfc_${initial.nfcData.el}` : initial.pairInvite ? 'pair_blind_open' : 'ad_entry'
    );
    setTelemetry(t);
    if (initial.nfcData) {
      playNfcWake();
    }
  }, [initial.nfcData, initial.pairInvite]);

  const toggleSound = () => {
    const next = !muted;
    setMuted(next);
    setSoundEnabled(!next);
    if (!next) playGlassTap(980);
  };

  // Derived active SKU & recipe in Atelier
  const activeSku = CRYSTAL_SKUS[activeElem] || CRYSTAL_SKUS.水;
  const skuRecipes = BRACELET_RECIPES[activeSku.skuId] || BRACELET_RECIPES['LM-WATER-01'];
  const currentRecipe = useMemo(
    () => getRecipeById(activeSku.skuId, recipeId),
    [activeSku.skuId, recipeId]
  );
  const displayedRecipe = holdingOriginal ? skuRecipes[0] : currentRecipe;

  // Focused bead info on Entry screen
  const entryBeadInfo = BEAD_TYPES[focusedEntryBead] || BEAD_TYPES.aqua;
  const entryElement = entryBeadInfo.element || '水';
  const entryElMeta = EXPLORATION_ELEMENT_DESCRIPTIONS[entryElement] || EXPLORATION_ELEMENT_DESCRIPTIONS.水;

  // Confirm intuition bead -> step to Birthday Bridge
  const handleConfirmIntuition = () => {
    playBeadSnap(1160);
    setIntuitionEl(entryElement);
    setStage('birth');
    setTelemetry(trackEvent('intuition_confirm', entryElement));
  };

  // Run honest Ganzhi + Intuition Dual Reveal -> Enter Atelier!
  const handleRevealMatch = () => {
    playCrystalReveal();
    setTelemetry(trackEvent('birth_submit', `${birth.year}-${birth.month}`));
    const res = diagnoseCrystalMatch({
      ...birth,
      goalId,
      intuitionElement: intuitionEl,
    });
    setDiag(res);
    setActiveElem(res.deficitElem);
    const firstRec = (BRACELET_RECIPES[res.sku.skuId] || BRACELET_RECIPES['LM-WATER-01'])[0];
    setRecipeId(firstRec.id);
    setOrderSubmitted(false);
    setStage('atelier');
    setTelemetry(trackEvent('match_reveal', `${res.deficitElem}_${res.intuitionStatus}`));
  };

  // Switch between Birthday SKU and Intuition SKU (when they contrast!)
  const handleSwitchElement = (el) => {
    playBeadSnap(1080);
    setActiveElem(el);
    const s = CRYSTAL_SKUS[el] || CRYSTAL_SKUS.水;
    const firstRec = (BRACELET_RECIPES[s.skuId] || BRACELET_RECIPES['LM-WATER-01'])[0];
    setRecipeId(firstRec.id);
    setSnapPulseKey((k) => k + 1);
    setTelemetry(trackEvent('design_change', `switch_${el}`));
  };

  // Apply recipe via tap or magnetic drop
  const applyRecipe = (rec) => {
    if (rec.id !== recipeId) {
      setRecipeId(rec.id);
      setTelemetry(trackEvent('design_change', rec.id));
    }
    playBeadSnap(1220);
    setSnapPulseKey((k) => k + 1);
  };

  // Pointer drag handlers for Loose Bead Tray -> Magnetic Drop onto Bracelet!
  const handleTrayPointerDown = (e, rec) => {
    e.currentTarget.setPointerCapture?.(e.pointerId);
    playGlassTap(1120);
    dropInsideRef.current = false;
    setDragRecipe({ recipe: rec, beadId: rec.accentBead, startX: e.clientX, startY: e.clientY });
    setDragClientPos({ clientX: e.clientX, clientY: e.clientY });
  };

  const handleTrayPointerMove = (e) => {
    if (!dragRecipe) return;
    setDragClientPos({ clientX: e.clientX, clientY: e.clientY });
  };

  const handleTrayPointerUp = (e, rec) => {
    if (!dragRecipe) return;
    const dist = Math.hypot(e.clientX - dragRecipe.startX, e.clientY - dragRecipe.startY);
    // Apply on EITHER crisp tap (<10px) OR magnetic drop inside bracelet stage!
    if (dist < 10 || dropInsideRef.current) {
      applyRecipe(rec);
    }
    setDragRecipe(null);
    setDragClientPos(null);
    dropInsideRef.current = false;
  };

  // Export unified 3:4 Vogue Editorial Card
  const handleOpenEditorial = () => {
    playGlassTap(1080);
    const dataUrl = renderPersonalEditorialCard({
      diag,
      sku: activeSku,
      recipe: currentRecipe,
      lightingId,
      customName,
      signatureStrokes,
      nfcWhisper: signatureStrokes.length > 0 ? nfcWhisper : '',
    });
    setEditorialImg(dataUrl);
    setActiveSheet('editorial');
    setTelemetry(trackEvent('editorial_exported', currentRecipe.id));
  };

  // Open Checkout (Single OR True Dual Pair!)
  const handleOpenCheckout = (pairPayload = null) => {
    playGlassTap(1100);
    setCheckoutPair(pairPayload);
    setOrderSubmitted(false);
    setActiveSheet('checkout');
    setTelemetry(trackEvent('checkout_open', pairPayload ? 'pair_bundle' : currentRecipe.id));
  };

  // Submit Custom Lead (Single or Dual Pair)
  const handleSubmitOrderLead = () => {
    playCrystalReveal();
    if (checkoutPair) {
      saveLead({
        type: 'pair',
        summary: `${checkoutPair.theme.title}（${checkoutPair.receiverSku.shortName} × ${checkoutPair.senderSku.shortName}）`,
        price: checkoutPair.bundlePrice,
        wristSummary: `手串A ${wristSizeA} / 手串B ${wristSizeB}`,
        customName: checkoutPair.theme.title,
        contact: contactInput.trim() || '直购意向',
      });
    } else {
      saveLead({
        type: 'single',
        summary: `${activeSku.shortName} · ${currentRecipe.label}`,
        price: currentRecipe.price,
        wristSummary: wristSizeA,
        customName: customName.trim() || activeSku.shortName,
        contact: contactInput.trim() || '直购意向',
        hasNfcSeal: signatureStrokes.length > 0,
      });
    }
    setOrderSubmitted(true);
    setTelemetry(trackEvent('lead_submitted', checkoutPair ? 'pair' : currentRecipe.id));
  };

  // Post-Purchase NFC Sanctuary AI Chat
  const handleSendNfcChat = async (sku, ownerName, preset) => {
    const q = (preset ?? nfcInput).trim();
    if (!q || nfcSending) return;
    playGlassTap(940);
    if (!preset) setNfcInput('');
    setNfcMsgs((prev) => [...prev, { role: 'user', text: q }]);
    setNfcSending(true);
    const reply = await askNfcCompanion(q, sku, ownerName);
    setNfcSending(false);
    setNfcMsgs((prev) => [...prev, { role: 'ai', text: reply }]);
  };

  // =========================================================================
  // VIEW 1: ADMIN WAR ROOM (?admin=1)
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
          setRitualCompleted(false);
          setSanctuaryReplayKey((k) => k + 1);
          playNfcWake();
        }}
      />
    );
  }

  // =========================================================================
  // VIEW 2: POST-PURCHASE REAL NFC SANCTUARY (?nfc=1&...)
  // Features: Signature Stroke Replay + Daily 1-Circle Bead Ritual + Journal + AI Companion
  // =========================================================================
  if (nfcSession) {
    const sku = CRYSTAL_SKUS[nfcSession.el] || CRYSTAL_SKUS.水;
    const rec = getRecipeById(sku.skuId, nfcSession.recipeId);
    const today = getTodayNfcReading(sku, nfcSession.name);
    const focusAction = ritualFocus.actions[today.daySeed % ritualFocus.actions.length];

    return (
      <div className="lume-root" style={{ '--aura-deep': sku.colorDeep, '--gem-accent': sku.colorHex }}>
        <div className="lume-frame">
          <header className="lume-topbar">
            <div className="lume-brand">
              <span className="lume-dot" /> LUME · NFC 守护空间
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
                定制同款
              </button>
              <button type="button" className="lume-circle-btn" onClick={toggleSound}>
                {muted ? <VolumeX size={14} /> : <Volume2 size={14} />}
              </button>
            </div>
          </header>

          <main className="nfc-sanctuary">
            <div className="sanctuary-header">
              <div className="sanctuary-date">{today.dateStr} · 专属绑定 {nfcSession.name}</div>
              <h1>{nfcSession.title ? `「${nfcSession.title}」` : sku.shortName}</h1>
              <p className="sanctuary-whisper">“{nfcSession.whisper || today.whisper}”</p>
            </div>

            {/* Hand-drawn signature stroke replay medallion */}
            {nfcSession.strokes && nfcSession.strokes.length > 0 && (
              <div
                className="sanctuary-sig-box"
                onClick={() => {
                  playNfcWake();
                  setSanctuaryReplayKey((k) => k + 1);
                }}
                role="button"
                tabIndex={0}
              >
                <SignatureReplaySvg strokes={nfcSession.strokes} size={108} replayKey={sanctuaryReplayKey} />
                <span>轻点重播你封存的专属印记</span>
              </div>
            )}

            {/* Daily 1-Circle Tactile Bead Ritual */}
            <div className="ritual-focus-bar">
              <span>今日注意力：</span>
              <div className="rf-pills">
                {DAILY_RITUAL_FOCUSES.map((rf) => (
                  <button
                    key={rf.id}
                    type="button"
                    className={ritualFocus.id === rf.id ? 'rf-on' : ''}
                    onClick={() => {
                      playGlassTap(1020);
                      setRitualFocus(rf);
                      setRitualCompleted(false);
                    }}
                  >
                    {rf.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="ritual-stage-wrap">
              <BraceletCanvas
                beads={rec.layout}
                size={270}
                lightingId="moonlight"
                accentHex={sku.colorHex}
                centerSub={ritualCompleted ? `今日 · ${ritualFocus.label}` : '盘满一圈点亮'}
                centerTitle={ritualCompleted ? '已归位' : sku.shortName}
                focusBottom={false}
                ritualMode={!ritualCompleted}
                onRitualComplete={() => {
                  playCrystalReveal();
                  setRitualCompleted(true);
                  const next = saveNfcJournalEntry({
                    dateStr: today.dateStr,
                    focus: ritualFocus.label,
                    action: focusAction,
                  });
                  setJournal(next);
                }}
              />
              {!ritualCompleted && (
                <button
                  type="button"
                  className="ed-skip-link"
                  onClick={() => {
                    playGlassTap(940);
                    setRitualCompleted(true);
                  }}
                >
                  跳过盘珠，直接看今日指引
                </button>
              )}
            </div>

            {ritualCompleted && (
              <div className="nfc-daily-card">
                <div className="nd-top">
                  <span>今日 · {ritualFocus.label}（{ritualFocus.en}）</span>
                  <strong>已收入手串日记</strong>
                </div>
                <p className="nd-buff">{focusAction}</p>
              </div>
            )}

            {/* AI Sanctuary Companion */}
            <div className="nfc-chat-card">
              <div className="nc-head">✦ 专属矿石陪伴 · 随时说一句此刻的想法</div>
              <div className="nc-stream">
                {nfcMsgs.length === 0 ? (
                  <div className="nc-bubble nc-ai">{today.buff}</div>
                ) : (
                  nfcMsgs.map((m, i) => (
                    <div key={i} className={`nc-bubble ${m.role === 'user' ? 'nc-user' : 'nc-ai'}`}>
                      {m.text}
                    </div>
                  ))
                )}
                {nfcSending && <div className="nc-bubble nc-ai">正在安静倾听...</div>}
              </div>
              <div className="nc-quick">
                <button type="button" onClick={() => handleSendNfcChat(sku, nfcSession.name, '今天有点焦虑内耗，稳稳我')}>
                  今天有点内耗
                </button>
                <button type="button" onClick={() => handleSendNfcChat(sku, nfcSession.name, '给我一个今天立刻能做的小决定')}>
                  今日小决定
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

            {journal.length > 0 && (
              <div className="journal-mini-card">
                <div className="jm-head">手串轻记录（最近 {journal.length} 天）</div>
                {journal.slice(0, 3).map((j) => (
                  <div key={j.dateStr} className="jm-row">
                    <span>{j.dateStr} · {j.focus}</span>
                    <em>{j.action}</em>
                  </div>
                ))}
              </div>
            )}
          </main>
        </div>
      </div>
    );
  }

  // =========================================================================
  // VIEW 3: PLAY 03 RECEIVER (?pair=...) — ZERO-FORM BLIND REVEAL!
  // =========================================================================
  if (pairInvite) {
    const deepBg = (CRYSTAL_SKUS[pairInvite.gift || pairInvite.el] || CRYSTAL_SKUS.水).colorDeep;
    return (
      <div className="lume-root" style={{ '--aura-deep': deepBg, '--gem-accent': '#C9AE82' }}>
        <div className="lume-frame">
          <header className="lume-topbar">
            <div className="lume-brand">
              <span className="lume-dot" /> LUME · 灵屿
            </div>
            <button type="button" className="lume-circle-btn" onClick={toggleSound} aria-label="声音">
              {muted ? <VolumeX size={14} /> : <Volume2 size={14} />}
            </button>
          </header>

          <PairReceiverStage
            invite={pairInvite}
            onOpenDualCheckout={(pairRes) => {
              setTelemetry(trackEvent('pair_reveal_completed', pairRes.theme.title));
              handleOpenCheckout(pairRes);
            }}
            onStartOwnTest={() => {
              setPairInvite(null);
              const u = new URL(window.location.href);
              u.searchParams.delete('pair');
              window.history.replaceState({}, '', u.toString());
              setStage('entry');
            }}
          />
        </div>

        {/* True Dual Pair Checkout Sheet */}
        {activeSheet === 'checkout' && checkoutPair && (
          <CheckoutSheet
            checkoutPair={checkoutPair}
            activeSku={activeSku}
            currentRecipe={currentRecipe}
            customName={customName}
            signatureStrokes={signatureStrokes}
            wristSizeA={wristSizeA}
            setWristSizeA={setWristSizeA}
            wristSizeB={wristSizeB}
            setWristSizeB={setWristSizeB}
            contactInput={contactInput}
            setContactInput={setContactInput}
            orderSubmitted={orderSubmitted}
            storeCfg={storeCfg}
            copiedId={copiedId}
            setCopiedId={setCopiedId}
            onSubmit={handleSubmitOrderLead}
            onClose={() => setActiveSheet(null)}
          />
        )}
      </div>
    );
  }

  // =========================================================================
  // VIEW 4: PRIMARY PAID-TRAFFIC LUXURY INTERACTIVE EXPERIENCE
  // =========================================================================
  const rootDeep =
    stage === 'entry'
      ? entryElMeta.deep
      : stage === 'birth'
      ? (EXPLORATION_ELEMENT_DESCRIPTIONS[intuitionEl] || entryElMeta).deep
      : activeSku.colorDeep;

  const rootAccent =
    stage === 'entry'
      ? entryElMeta.color
      : stage === 'birth'
      ? (EXPLORATION_ELEMENT_DESCRIPTIONS[intuitionEl] || entryElMeta).color
      : activeSku.colorHex;

  return (
    <div className="lume-root" style={{ '--aura-deep': rootDeep, '--gem-accent': rootAccent }}>
      <div className="lume-frame">
        {/* Whisper-Quiet Luxury Topbar */}
        <header className="lume-topbar">
          <div className="lume-brand">
            <span className="lume-dot" /> LUME · 灵屿
          </div>
          <div className="lume-top-right">
            {stage !== 'entry' && (
              <button
                type="button"
                className="lume-mini-btn"
                onClick={() => {
                  playGlassTap(880);
                  setStage('entry');
                }}
              >
                <RotateCcw size={12} /> 重选
              </button>
            )}
            <button type="button" className="lume-circle-btn" onClick={toggleSound} aria-label="声音">
              {muted ? <VolumeX size={14} /> : <Volume2 size={14} />}
            </button>
          </div>
        </header>

        {/* ================= STAGE 1: PLAY 01 · 灵犀拾珠 (ZERO-FORM TACTILE SPIN) ================= */}
        {stage === 'entry' && (
          <main className="play1-stage">
            <div className="play1-head">
              <div className="ed-kicker">选一颗心动的，串成自己的</div>
              <h1 className="play1-h1">
                凭第一眼，
                <br />
                你会带走哪一颗？
              </h1>
            </div>

            <div className="play1-bracelet-area">
              <BraceletCanvas
                beads={EXPLORATION_BEADS}
                size={314}
                lightingId="mist"
                accentHex={entryElMeta.color}
                centerSub="LUME · 拾珠"
                centerTitle={touchedEntry ? entryBeadInfo.name : '轻轻拨动它'}
                focusBottom
                onFirstTouch={() => {
                  setTouchedEntry(true);
                  setTelemetry(trackEvent('first_bead_touch', focusedEntryBead));
                }}
                onFocusChange={(beadId) => {
                  if (beadId && beadId !== 'gold' && beadId !== 'nfc') {
                    setFocusedEntryBead(beadId);
                  }
                }}
              />
              <div className="play1-gesture-hint">
                {touchedEntry
                  ? '长按任意一颗水晶，近距离观察天然矿纹'
                  : '指尖沿手串拨动选色 · 此串为五色试光探索款'}
              </div>
            </div>

            <div className="play1-focus-footer">
              <div className="play1-mineral-readout">
                <strong>{entryBeadInfo.name} · {entryElMeta.mineral.split(' · ')[1] || entryBeadInfo.en}</strong>
                <span>{entryElMeta.vibe}</span>
              </div>

              <button type="button" className="lume-gold-cta" onClick={handleConfirmIntuition}>
                就选这一颗「{entryBeadInfo.name}」
              </button>

              <button
                type="button"
                className="ed-skip-link"
                onClick={() => {
                  playGlassTap(940);
                  setIntuitionEl(null);
                  setStage('birth');
                }}
              >
                也可以直接测生日 →
              </button>
            </div>
          </main>
        )}

        {/* ================= STAGE 2: INTUITION × BIRTHDAY BRIDGE ================= */}
        {stage === 'birth' && (
          <main className="birth-stage">
            <div className="birth-hero-bead">
              <LooseBeadPreview
                beadId={intuitionEl ? (CRYSTAL_SKUS[intuitionEl] ? focusedEntryBead : 'aqua') : 'aqua'}
                size={84}
                highlight
              />
            </div>

            <div className="birth-head">
              {intuitionEl ? (
                <>
                  <div className="ed-kicker">直觉已锁定 · {entryBeadInfo.name}</div>
                  <h1 className="play1-h1">
                    你选中了{entryBeadInfo.name}。
                    <br />
                    想知道生日会不会也选它？
                  </h1>
                </>
              ) : (
                <>
                  <div className="ed-kicker">东方干支五行定制</div>
                  <h1 className="play1-h1">
                    输入公历生辰，
                    <br />
                    看看哪一串最契合你
                  </h1>
                </>
              )}
            </div>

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
                    {validDays.map((d) => (
                      <option key={d} value={d}>{d}日</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="birth-wish-label">最近更想把注意力放在：</div>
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

              <button type="button" className="lume-gold-cta" onClick={handleRevealMatch}>
                <Sparkles size={15} /> 揭晓我的本命矿石串
              </button>
              <div className="ed-trust-note">纯本地天文干支演算 · 绝不上传隐私生辰</div>
            </div>
          </main>
        )}

        {/* ================= STAGE 3: PLAY 02 · 一串成诗 (INTERACTIVE DIY ATELIER) ================= */}
        {stage === 'atelier' && diag && (
          <main className="atelier-main">
            {/* Honest Dual Reveal Strip */}
            <section className="reveal-headline-card">
              <div className="rh-top">
                <span>
                  {diag.pillars.year} · {diag.pillars.month} · {diag.pillars.day}
                </span>
                <b>日主{diag.dayMaster}{diag.dayElem} · 补「{activeSku.element}」</b>
              </div>
              <h1 className="rh-title">{diag.revealHeadline}</h1>
              <p className="rh-sub">{diag.revealSub}</p>

              {/* When Intuition !== Birthday, let user seamlessly toggle & compare BOTH! */}
              {diag.altSku && (
                <div className="contrast-toggle-row">
                  <button
                    type="button"
                    className={activeElem === diag.deficitElem ? 'ct-on' : ''}
                    onClick={() => handleSwitchElement(diag.deficitElem)}
                  >
                    生日推荐 · {diag.sku.shortName}
                  </button>
                  <button
                    type="button"
                    className={activeElem === diag.intuitionElement ? 'ct-on' : ''}
                    onClick={() => handleSwitchElement(diag.intuitionElement)}
                  >
                    第一眼直觉 · {diag.altSku.shortName}
                  </button>
                </div>
              )}
            </section>

            {/* Centerpiece 60fps Tactile Bracelet Workbench */}
            <section className="atelier-stage-block">
              <BraceletCanvas
                beads={displayedRecipe.layout}
                size={296}
                lightingId={lightingId}
                accentHex={activeSku.colorHex}
                centerSub={customName.trim() ? activeSku.shortName : 'LUME · BESPOKE'}
                centerTitle={customName.trim() ? `「${customName.trim()}」` : displayedRecipe.label}
                focusBottom={false}
                editableSlots={displayedRecipe.editableSlots}
                showEditableRings={Boolean(dragRecipe)}
                dragBeadId={dragRecipe?.beadId || null}
                dragClientPos={dragClientPos}
                snapPulseKey={snapPulseKey}
                nfcRippleKey={nfcRippleKey}
                onDropTargetCheck={(inside) => {
                  dropInsideRef.current = inside;
                }}
                onTapNfcCore={() => {
                  playNfcWake();
                  setNfcRippleKey((k) => k + 1);
                  setActiveSheet('nfc_studio');
                }}
              />

              {/* Studio Lighting Switcher + Hold-to-Compare Original */}
              <div className="lighting-bar">
                <div className="lighting-pills">
                  <Sun size={12} className="light-ico" />
                  {LIGHTING_MODES.map((lm) => (
                    <button
                      key={lm.id}
                      type="button"
                      className={lightingId === lm.id ? 'lm-on' : ''}
                      onClick={() => {
                        playGlassTap(1050);
                        setLightingId(lm.id);
                      }}
                    >
                      {lm.label}
                    </button>
                  ))}
                </div>

                {currentRecipe.id !== skuRecipes[0].id && (
                  <button
                    type="button"
                    className={`compare-orig-btn ${holdingOriginal ? 'co-active' : ''}`}
                    onPointerDown={() => {
                      playGlassTap(920);
                      setHoldingOriginal(true);
                    }}
                    onPointerUp={() => setHoldingOriginal(false)}
                    onPointerLeave={() => setHoldingOriginal(false)}
                    onPointerCancel={() => setHoldingOriginal(false)}
                  >
                    <Eye size={12} /> 按住看原款
                  </button>
                )}
              </div>
            </section>

            {/* Tactile Magnetic Loose-Bead DIY Tray (3 Curated Deliverable Recipes) */}
            <section className="diy-tray-card">
              <div className="diy-tray-head">
                <strong>试着把一颗散珠拖进手串（或轻点切换）</strong>
                <span>{currentRecipe.subtitle}</span>
              </div>

              <div className="loose-bead-tray">
                {skuRecipes.map((rec) => {
                  const isOn = rec.id === currentRecipe.id;
                  return (
                    <div
                      key={rec.id}
                      className={`loose-bead-slot ${isOn ? 'lbs-on' : ''}`}
                      onPointerDown={(e) => handleTrayPointerDown(e, rec)}
                      onPointerMove={handleTrayPointerMove}
                      onPointerUp={(e) => handleTrayPointerUp(e, rec)}
                      onPointerCancel={() => {
                        setDragRecipe(null);
                        setDragClientPos(null);
                      }}
                      role="button"
                      tabIndex={0}
                    >
                      <LooseBeadPreview
                        beadId={rec.accentBead}
                        size={52}
                        lightingId={lightingId}
                        highlight={isOn}
                      />
                      <b>{rec.label}</b>
                      <em>¥{rec.price}</em>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Personal Bracelet Naming (Play 02 Ownership Hook!) */}
            <section className="naming-card">
              <div className="naming-head">给这一串，取一个只有你知道的名字</div>
              <div className="naming-chips">
                {(NAME_PRESETS[activeSku.element] || NAME_PRESETS.水).map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    className={customName === preset ? 'nc-chip-on' : ''}
                    onClick={() => {
                      playGlassTap(1000);
                      setCustomName(customName === preset ? '' : preset);
                    }}
                  >
                    {preset}
                  </button>
                ))}
              </div>
              <input
                type="text"
                className="lume-input"
                maxLength={12}
                placeholder="或输入你的私人命名（如：不回头的夏天）"
                value={customName}
                onChange={(e) => setCustomName(e.target.value)}
              />
            </section>

            {/* Play 04 (NFC Seal) + Play 03 (Pair Blind) + Vogue Card Strip */}
            <section className="play-actions-grid">
              <button
                type="button"
                className={`play-action-tile ${signatureStrokes.length > 0 ? 'pat-done' : ''}`}
                onClick={() => {
                  playNfcWake();
                  setNfcRippleKey((k) => k + 1);
                  setActiveSheet('nfc_studio');
                }}
              >
                <PenTool size={15} />
                <div>
                  <strong>{signatureStrokes.length > 0 ? '已封存 NFC 印记 ✓' : '封存 NFC 私人印记'}</strong>
                  <span>手绘一笔藏进主珠 · 预览轻碰唤醒</span>
                </div>
              </button>

              <div className="viral-luxury-row">
                <button
                  type="button"
                  className="vl-btn"
                  onClick={() => {
                    playGlassTap(980);
                    setActiveSheet('pair_invite');
                  }}
                >
                  <Users size={14} /> 闺蜜双生盲选 (减¥40)
                </button>
                <button type="button" className="vl-btn" onClick={handleOpenEditorial}>
                  <Share2 size={14} /> 存无码作品卡
                </button>
              </div>
            </section>

            {/* Compact Five-Element Balance & Authentic Mineral Specs */}
            <section className="res-product-card">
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
              <p className="rp-desc">{activeSku.auraDesc}</p>
              <div className="rp-specs">
                <ShieldCheck size={14} />
                <span>{activeSku.stones} · 天然矿石每颗纹理独一无二，发货前可实拍选珠确认。</span>
              </div>
            </section>

            {/* Sticky High-Conversion Single Purchase Bar */}
            <div className="buy-sticky-bar">
              <div className="buy-price-col">
                <div className="bp-now">
                  <em>¥</em>
                  <strong>{currentRecipe.price}</strong>
                  <s>¥{currentRecipe.origPrice}</s>
                </div>
                <span className="bp-sub">
                  {currentRecipe.label} · 含定制 NFC 写入 · 顺丰包邮
                </span>
              </div>
              <button
                type="button"
                className="buy-cta-btn"
                onClick={() => handleOpenCheckout(null)}
              >
                <ShoppingBag size={15} />
                {customName.trim() ? `定制「${customName.trim().slice(0, 5)}」` : '定制这一串'}
              </button>
            </div>
          </main>
        )}
      </div>

      {/* ================= PLAY 04 SHEET: HAND-DRAWN NFC SEAL STUDIO ================= */}
      {activeSheet === 'nfc_studio' && (
        <NfcSealStudio
          sku={activeSku}
          customName={customName}
          initialStrokes={signatureStrokes}
          initialWhisper={nfcWhisper}
          onSaveSeal={(strokes, whisper) => {
            setSignatureStrokes(strokes);
            setNfcWhisper(whisper);
            setTelemetry(trackEvent('nfc_seal_created', activeSku.skuId));
          }}
          onOrderNow={() => handleOpenCheckout(null)}
          onClose={() => setActiveSheet(null)}
        />
      )}

      {/* ================= PLAY 03 SHEET: SENDER BLIND GIFT INVITE ================= */}
      {activeSheet === 'pair_invite' && (
        <PairInviteSheet
          myElement={activeElem}
          myRecipeId={currentRecipe.id}
          onCreated={(p) => setTelemetry(trackEvent('pair_invite_created', `${p.self}_${p.gift}`))}
          onClose={() => setActiveSheet(null)}
        />
      )}

      {/* ================= UNIFIED EDITORIAL SHARE CARD SHEET ================= */}
      {activeSheet === 'editorial' && editorialImg && (
        <div className="lume-sheet-backdrop" onClick={() => setActiveSheet(null)}>
          <div className="lume-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="lume-sheet-handle" />
            <div className="lume-sheet-head">
              <span>无码高奢作品卡（小红书 / 朋友圈直发）</span>
              <button type="button" className="lume-x" onClick={() => setActiveSheet(null)}>
                <X size={15} />
              </button>
            </div>
            <img src={editorialImg} alt="LUME 专属定制手串" className="editorial-preview-img" />
            <a
              href={editorialImg}
              download={`LUME-${customName.trim() || activeSku.shortName}.png`}
              className="lume-gold-cta"
              style={{ textDecoration: 'none', marginTop: 10 }}
            >
              <Download size={15} /> 保存高清无码作品卡
            </a>
          </div>
        </div>
      )}

      {/* ================= CHECKOUT SHEET (SINGLE OR TRUE DUAL PAIR) ================= */}
      {activeSheet === 'checkout' && (
        <CheckoutSheet
          checkoutPair={checkoutPair}
          activeSku={activeSku}
          currentRecipe={currentRecipe}
          customName={customName}
          signatureStrokes={signatureStrokes}
          wristSizeA={wristSizeA}
          setWristSizeA={setWristSizeA}
          wristSizeB={wristSizeB}
          setWristSizeB={setWristSizeB}
          contactInput={contactInput}
          setContactInput={setContactInput}
          orderSubmitted={orderSubmitted}
          storeCfg={storeCfg}
          copiedId={copiedId}
          setCopiedId={setCopiedId}
          onSubmit={handleSubmitOrderLead}
          onClose={() => setActiveSheet(null)}
        />
      )}
    </div>
  );
}

// =========================================================================
// Unified Checkout Sheet: Clean Single Order + True Dual Pair Bundle Order
// =========================================================================
function CheckoutSheet({
  checkoutPair,
  activeSku,
  currentRecipe,
  customName,
  signatureStrokes,
  wristSizeA,
  setWristSizeA,
  wristSizeB,
  setWristSizeB,
  contactInput,
  setContactInput,
  orderSubmitted,
  storeCfg,
  copiedId,
  setCopiedId,
  onSubmit,
  onClose,
}) {
  const isPair = Boolean(checkoutPair);
  const finalPrice = isPair ? checkoutPair.bundlePrice : currentRecipe.price;
  const titleText = isPair
    ? `双生对串 · ${checkoutPair.theme.title}`
    : customName.trim()
    ? `「${customName.trim()}」· ${activeSku.shortName}`
    : `${activeSku.shortName} · ${currentRecipe.label}`;

  return (
    <div className="lume-sheet-backdrop" onClick={onClose}>
      <div className="lume-sheet lume-sheet-tall" onClick={(e) => e.stopPropagation()}>
        <div className="lume-sheet-handle" />
        <div className="lume-sheet-head">
          <span>{isPair ? '定制你们的双生磁场对串' : '确认你的定制手串方案'}</span>
          <button type="button" className="lume-x" onClick={onClose}>
            <X size={15} />
          </button>
        </div>

        <div className="order-summary-row">
          <div>
            <strong>{titleText}</strong>
            <span>
              {isPair
                ? `${checkoutPair.receiverSku.shortName} + ${checkoutPair.senderSku.shortName}（已立减 ¥40）`
                : `${currentRecipe.label}${signatureStrokes.length > 0 ? ' · 已封存手绘 NFC 印记' : ' · 含定制 NFC 写入'}`}
            </span>
          </div>
          <div className="order-sum-price">¥{finalPrice}</div>
        </div>

        <div className="order-field">
          <label>{isPair ? `第一串腕围（${checkoutPair.receiverSku.shortName}）` : '选择手腕净围（按手围手工串制）'}</label>
          <div className="wrist-grid">
            {WRIST_SIZES.map((sz) => (
              <button
                key={sz}
                type="button"
                className={wristSizeA === sz ? 'wr-on' : ''}
                onClick={() => setWristSizeA(sz)}
              >
                {sz}
              </button>
            ))}
          </div>
        </div>

        {isPair && (
          <div className="order-field">
            <label>第二串腕围（{checkoutPair.senderSku.shortName}）</label>
            <div className="wrist-grid">
              {WRIST_SIZES.map((sz) => (
                <button
                  key={sz}
                  type="button"
                  className={wristSizeB === sz ? 'wr-on' : ''}
                  onClick={() => setWristSizeB(sz)}
                >
                  {sz}
                </button>
              ))}
            </div>
          </div>
        )}

        {orderSubmitted ? (
          <div className="order-done-box">
            <strong>✦ 定制方案已登记！</strong>
            <p>
              添加主理人企业微信 <b>{storeCfg.wechatId}</b>，发送你的方案名「<b>{titleText}</b>」，确认天然矿石自然光实拍选珠视频后顺丰礼盒发出。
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
                onClick={onSubmit}
              >
                <ExternalLink size={15} /> 前往官方店铺下单（¥{finalPrice}）
              </a>
            ) : null}

            <div className="order-field">
              <label>留微信号 / 手机号（获取自然光实拍选珠视频 + 专属写入）</label>
              <input
                type="text"
                className="lume-input"
                placeholder="输入你的微信号或手机号"
                value={contactInput}
                onChange={(e) => setContactInput(e.target.value)}
              />
            </div>

            <button type="button" className="lume-gold-cta" onClick={onSubmit}>
              确认定制方案 · ¥{finalPrice}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
