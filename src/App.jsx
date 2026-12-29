import React, { useEffect, useMemo, useState } from 'react';
import {
  Volume2,
  VolumeX,
  RotateCcw,
  X,
  Download,
  Check,
  Copy,
  ExternalLink,
  ClipboardList,
  Sparkles,
} from 'lucide-react';
import MiningReveal from './components/MiningReveal';
import BeadWorkshop from './components/BeadWorkshop';
import { CoopInviteModal, CoopReceiverStage } from './components/CoopLastBead';
import CreationReplayModal from './components/CreationReplayModal';
import AdminConsole from './components/AdminConsole';
import {
  BEAD_CATALOG,
  createInitialBeads,
  calculateDesignQuote,
  detectHiddenTheme,
  generateProductionBom,
} from './data/materialCatalog';
import {
  decodePayload,
  getStoreConfig,
  saveLead,
} from './utils/crystalEngine';
import { renderWorkshopShareCard } from './utils/jewelryCanvas';
import { getTelemetry, resetTelemetry, trackEvent } from './utils/telemetry';
import {
  isSoundEnabled,
  setSoundEnabled,
  playGlassTap,
  playCrystalReveal,
} from './utils/soundFx';

function readInitialRoute() {
  const params = new URLSearchParams(window.location.search);
  const isAdmin = params.get('admin') === '1';
  const isNfc = params.get('nfc') === '1';
  const coopData = decodePayload(params.get('coop'));

  let nfcData = null;
  if (isNfc) {
    const rawBeads = (params.get('beads') || '').split(',').filter((id) => BEAD_CATALOG[id]);
    const beads =
      rawBeads.length >= 12
        ? rawBeads.map((id, idx) => ({ beadId: id, locked: idx === 0, source: 'nfc' }))
        : createInitialBeads('labradorite_10', 15);
    nfcData = {
      ownerName: params.get('name') || '小桃',
      whisper: params.get('w') || '下一次碰到我，记得先站在自己这一边。',
      design: {
        wristCm: Number(params.get('wrist')) || 15,
        beads,
        heroUpgraded: params.get('up') === '1',
        charmId: params.get('charm') || 'bow',
        spacerId: params.get('spacer') || 'filigree',
        boxId: 'standard',
        engraving: params.get('eng') || 'LUME',
        customName: params.get('title') || '我的第一件作品',
      },
    };
  }

  return { isAdmin, nfcData, coopData };
}

export default function App() {
  const initial = useMemo(() => readInitialRoute(), []);
  const [adminMode, setAdminMode] = useState(initial.isAdmin);
  const [nfcSession, setNfcSession] = useState(initial.nfcData);
  const [coopSession, setCoopSession] = useState(initial.coopData);
  const [telemetry, setTelemetry] = useState(() => getTelemetry());
  const [muted, setMuted] = useState(!isSoundEnabled());
  const storeCfg = useMemo(() => getStoreConfig(), [adminMode]);

  // Core 2-Stage Loop: 'mining' (Act 1+2 过水开矿+弹力线穿珠) -> 'workshop' (Act 3 自由串珠工坊+上手试戴)
  const [stage, setStage] = useState('mining');
  const [design, setDesign] = useState(() => ({
    wristCm: 15,
    beads: createInitialBeads('labradorite_10', 15),
    heroUpgraded: false,
    charmId: 'none',
    spacerId: 'minimal',
    boxId: 'standard',
    engraving: '',
    customName: '',
  }));

  // Active modals
  const [modal, setModal] = useState(null); // null | 'coop_invite' | 'replay' | 'share_card' | 'checkout'
  const [shareImg, setShareImg] = useState('');
  const [contactInput, setContactInput] = useState('');
  const [orderSubmitted, setOrderSubmitted] = useState(false);
  const [showBomPreview, setShowBomPreview] = useState(false);
  const [copiedId, setCopiedId] = useState('');

  useEffect(() => {
    setTelemetry(
      trackEvent(
        'landing_view',
        initial.nfcData ? 'nfc_replay' : initial.coopData ? 'coop_friend_open' : 'mining_entry'
      )
    );
  }, [initial.nfcData, initial.coopData]);

  const toggleSound = () => {
    const next = !muted;
    setMuted(next);
    setSoundEnabled(!next);
    if (!next) playGlassTap(1020);
  };

  const quote = useMemo(() => calculateDesignQuote(design), [design]);
  const theme = useMemo(() => detectHiddenTheme(design.beads), [design.beads]);
  const bom = useMemo(() => generateProductionBom(design), [design]);

  const handleMiningComplete = (heroBeadId, geodeId) => {
    setDesign((prev) => ({
      ...prev,
      beads: createInitialBeads(heroBeadId, prev.wristCm),
    }));
    setStage('workshop');
    setTelemetry(trackEvent('match_reveal', `mined_${geodeId}_${heroBeadId}`));
  };

  const handleOpenShareCard = () => {
    playGlassTap(1080);
    const url = renderWorkshopShareCard({
      beads: design.beads,
      charmId: design.charmId,
      spacerId: design.spacerId,
      engraving: design.engraving,
      customName: design.customName,
      theme,
      quote,
    });
    setShareImg(url);
    setModal('share_card');
    setTelemetry(trackEvent('editorial_exported', theme.title));
  };

  const handleSubmitOrder = () => {
    playCrystalReveal();
    saveLead({
      type: 'custom_workshop',
      summary: `${design.customName?.trim() || theme.title}（${quote.tierName}）`,
      price: quote.finalPrice,
      wristSummary: `${design.wristCm}cm · ${design.beads.length}颗`,
      customName: design.customName?.trim() || theme.title,
      contact: contactInput.trim() || '直购意向',
      bomCount: bom.beadCounts.length,
    });
    setOrderSubmitted(true);
    setTelemetry(trackEvent('lead_submitted', `¥${quote.finalPrice}_${quote.tierName}`));
  };

  // =========================================================================
  // VIEW 1: MERCHANT ADMIN WAR ROOM (?admin=1)
  // =========================================================================
  if (adminMode) {
    return (
      <AdminConsole
        telemetry={telemetry}
        currentDesign={design}
        onResetTelemetry={() => setTelemetry(resetTelemetry())}
        onExit={() => {
          setAdminMode(false);
          const u = new URL(window.location.href);
          u.searchParams.delete('admin');
          window.history.replaceState({}, '', u.toString());
        }}
        onPreviewNfc={(preview) => {
          setAdminMode(false);
          setNfcSession(preview);
        }}
      />
    );
  }

  // =========================================================================
  // VIEW 2: POST-PURCHASE NFC UNBOXING CREATION REPLAY (?nfc=1)
  // =========================================================================
  if (nfcSession) {
    return (
      <div className="studio-root studio-root-dark">
        <div className="studio-frame">
          <header className="studio-topbar studio-topbar-dark">
            <div className="studio-brand">
              <span className="brand-dot" /> LUME · 作品数字档案
            </div>
            <div className="topbar-actions">
              <button
                type="button"
                className="top-pill-btn"
                onClick={() => {
                  setNfcSession(null);
                  const u = new URL(window.location.href);
                  u.searchParams.delete('nfc');
                  window.history.replaceState({}, '', u.toString());
                  setStage('mining');
                }}
              >
                我也去开矿
              </button>
              <button type="button" className="top-icon-btn" onClick={toggleSound}>
                {muted ? <VolumeX size={14} /> : <Volume2 size={14} />}
              </button>
            </div>
          </header>

          <CreationReplayModal
            design={nfcSession.design}
            ownerName={nfcSession.ownerName}
            whisper={nfcSession.whisper}
            isPostPurchase
          />
        </div>
      </div>
    );
  }

  // =========================================================================
  // VIEW 3: ACT 4 FRIEND CO-CREATION RECEIVER (?coop=...)
  // =========================================================================
  if (coopSession) {
    return (
      <div className="studio-root">
        <div className="studio-frame">
          <header className="studio-topbar">
            <div className="studio-brand">
              <span className="brand-dot" /> LUME · 灵屿
            </div>
            <button type="button" className="top-icon-btn" onClick={toggleSound}>
              {muted ? <VolumeX size={14} /> : <Volume2 size={14} />}
            </button>
          </header>

          <CoopReceiverStage
            coopData={coopSession}
            onBuildOwn={() => {
              setCoopSession(null);
              const u = new URL(window.location.href);
              u.searchParams.delete('coop');
              window.history.replaceState({}, '', u.toString());
              setStage('mining');
            }}
            onOrderCompleted={(mergedBeads, meta) => {
              setDesign({
                wristCm: meta.wristCm || 15,
                beads: mergedBeads,
                heroUpgraded: false,
                charmId: meta.charmId || 'none',
                spacerId: meta.spacerId || 'minimal',
                boxId: 'collector',
                engraving: meta.engraving || '',
                customName: meta.customName || '',
              });
              setCoopSession(null);
              setStage('workshop');
              setOrderSubmitted(false);
              setModal('checkout');
            }}
          />
        </div>
      </div>
    );
  }

  // =========================================================================
  // VIEW 4: PRIMARY SUNLIT JEWELRY STUDIO (ACT 1+2 MINING -> ACT 3 WORKSHOP)
  // =========================================================================
  return (
    <div className="studio-root">
      <div className="studio-frame">
        <header className="studio-topbar">
          <div className="studio-brand">
            <span className="brand-dot" /> LUME · 灵屿
          </div>
          <div className="topbar-actions">
            {stage === 'workshop' && (
              <button
                type="button"
                className="top-pill-btn"
                onClick={() => {
                  playGlassTap(920);
                  setStage('mining');
                }}
              >
                <RotateCcw size={12} /> 重新开矿
              </button>
            )}
            <button type="button" className="top-icon-btn" onClick={toggleSound} aria-label="声音">
              {muted ? <VolumeX size={14} /> : <Volume2 size={14} />}
            </button>
          </div>
        </header>

        {stage === 'mining' ? (
          <MiningReveal
            onComplete={handleMiningComplete}
            onSkipToWorkshop={() => {
              playGlassTap(1000);
              setStage('workshop');
            }}
          />
        ) : (
          <BeadWorkshop
            design={design}
            onChangeDesign={(updater) => {
              setDesign((prev) => (typeof updater === 'function' ? updater(prev) : updater));
              setTelemetry(trackEvent('design_change', 'workshop_edit'));
            }}
            onOpenCoop={() => {
              playGlassTap(1040);
              setModal('coop_invite');
            }}
            onOpenReplay={() => {
              playGlassTap(1040);
              setModal('replay');
              setTelemetry(trackEvent('nfc_seal_created', 'preview_replay'));
            }}
            onOpenShareCard={handleOpenShareCard}
            onOpenCheckout={() => {
              playGlassTap(1120);
              setOrderSubmitted(false);
              setShowBomPreview(false);
              setModal('checkout');
              setTelemetry(trackEvent('checkout_open', `¥${quote.finalPrice}`));
            }}
          />
        )}
      </div>

      {/* ACT 4 MODAL: Leave 1 Empty Slot for Bestie */}
      {modal === 'coop_invite' && (
        <CoopInviteModal
          design={design}
          onInviteCreated={() => setTelemetry(trackEvent('pair_invite_created', 'coop_last_bead'))}
          onClose={() => setModal(null)}
        />
      )}

      {/* ACT 5 MODAL: NFC Creation Timelapse Replay */}
      {modal === 'replay' && (
        <CreationReplayModal
          design={design}
          onOrderNow={() => {
            setOrderSubmitted(false);
            setModal('checkout');
          }}
          onClose={() => setModal(null)}
        />
      )}

      {/* HIGH-RES EDITORIAL SHARE CARD MODAL */}
      {modal === 'share_card' && shareImg && (
        <div className="studio-backdrop" onClick={() => setModal(null)}>
          <div className="studio-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="sheet-handle" />
            <div className="sheet-head">
              <span>小红书高定作品卡（无丑二维码）</span>
              <button type="button" className="sheet-close" onClick={() => setModal(null)}>
                <X size={15} />
              </button>
            </div>
            <img src={shareImg} alt="LUME 我的定制水晶手链" className="share-card-preview" />
            <a
              href={shareImg}
              download={`LUME-${design.customName?.trim() || theme.title}.png`}
              className="studio-primary-btn"
              style={{ textDecoration: 'none', marginTop: 10 }}
            >
              <Download size={15} /> 保存高清作品卡
            </a>
          </div>
        </div>
      )}

      {/* TRANSPARENT CHECKOUT + FACTORY CLOCKWISE BOM SHEET */}
      {modal === 'checkout' && (
        <div className="studio-backdrop" onClick={() => setModal(null)}>
          <div className="studio-sheet studio-sheet-tall" onClick={(e) => e.stopPropagation()}>
            <div className="sheet-handle" />
            <div className="sheet-head">
              <span>确认你的专属定制作品</span>
              <button type="button" className="sheet-close" onClick={() => setModal(null)}>
                <X size={15} />
              </button>
            </div>

            <div className="checkout-hero-box">
              <div>
                <strong>{design.customName?.trim() ? `「${design.customName.trim()}」` : `「${theme.title}」`}</strong>
                <span>{quote.tierName} · {design.wristCm}cm ({design.beads.length}颗天然矿石) · 含 NFC 诞生回放</span>
              </div>
              <div className="chb-price">
                <b>¥{quote.finalPrice}</b>
                {quote.bundleSavings > 0 && <em>立省 ¥{quote.bundleSavings}</em>}
              </div>
            </div>

            {/* Transparent Itemized Price Breakdown */}
            <div className="quote-breakdown">
              {quote.items.map((it, i) => (
                <div key={i} className="qb-row">
                  <span>{it.label}</span>
                  <b>¥{it.price}</b>
                </div>
              ))}
              {quote.bundleSavings > 0 && (
                <div className="qb-row qb-save">
                  <span>✦ {quote.tierName}组合优惠</span>
                  <b>-¥{quote.bundleSavings}</b>
                </div>
              )}
            </div>

            {/* Toggleable Factory Production Blueprint Preview (Proves Modular Supply Chain!) */}
            <button
              type="button"
              className="bom-toggle-btn"
              onClick={() => setShowBomPreview(!showBomPreview)}
            >
              <ClipboardList size={14} />
              {showBomPreview ? '收起东海工坊顺时针排珠生产单' : '查看东海工坊 1:1 排珠生产单（所见即所得）'}
            </button>

            {showBomPreview && (
              <div className="bom-preview-card">
                <div className="bom-sec-title">拣料清单（BOM）</div>
                <div className="bom-tags">
                  {bom.beadCounts.map((bc) => (
                    <span key={bc.label}>{bc.label} ×{bc.qty}</span>
                  ))}
                  {bom.hardware.map((hw) => (
                    <span key={hw} className="bom-hw">{hw}</span>
                  ))}
                </div>
                <div className="bom-sec-title" style={{ marginTop: 8 }}>顺时针逐颗串制顺序（#1 为正面主珠）</div>
                <div className="bom-seq">
                  {bom.sequence.map((s) => (
                    <em key={s.pos} className={s.isHero ? 'bs-hero' : ''}>
                      #{s.pos} {s.name}
                    </em>
                  ))}
                </div>
              </div>
            )}

            {orderSubmitted ? (
              <div className="order-success-card">
                <strong>
                  <Sparkles size={14} /> 作品设计快照已锁定！
                </strong>
                <p>
                  添加主理人企业微信 <b>{storeCfg.wechatId}</b>，发送作品名「<b>{design.customName?.trim() || theme.title}</b>」，工坊按顺时针排珠图实拍选珠视频确认后顺丰礼盒发出。
                </p>
                <button
                  type="button"
                  className="studio-primary-btn"
                  onClick={() => {
                    navigator.clipboard?.writeText(storeCfg.wechatId);
                    setCopiedId('wx');
                    setTimeout(() => setCopiedId(''), 2000);
                  }}
                >
                  {copiedId === 'wx' ? <Check size={15} /> : <Copy size={15} />}
                  {copiedId === 'wx' ? '已复制主理人微信号' : `复制主理人微信：${storeCfg.wechatId}`}
                </button>
              </div>
            ) : (
              <>
                {storeCfg.shopUrl && (
                  <a
                    href={storeCfg.shopUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="studio-primary-btn"
                    style={{ textDecoration: 'none', marginBottom: 8 }}
                    onClick={handleSubmitOrder}
                  >
                    <ExternalLink size={15} /> 前往官方店铺支付（¥{quote.finalPrice}）
                  </a>
                )}

                <input
                  type="text"
                  className="studio-input"
                  placeholder="留微信号 / 手机号（获取自然光实拍选珠视频 + 排珠确认）"
                  value={contactInput}
                  onChange={(e) => setContactInput(e.target.value)}
                />
                <button
                  type="button"
                  className="studio-primary-btn"
                  style={{ marginTop: 10 }}
                  onClick={handleSubmitOrder}
                >
                  锁定我的设计方案 · ¥{quote.finalPrice}
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
