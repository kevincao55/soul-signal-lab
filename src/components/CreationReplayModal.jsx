import React, { useEffect, useRef, useState } from 'react';
import { X, RotateCcw, Sparkles, ShoppingBag, Smartphone, Lock } from 'lucide-react';
import { BEAD_CATALOG, CHARM_CATALOG, detectHiddenTheme } from '../data/materialCatalog';
import { renderWorkshopBracelet } from '../utils/jewelryCanvas';
import { playBeadSnap, playCharmTinkle, playNfcWake } from '../utils/soundFx';

// =========================================================================
// ACT 5: 「碰一下，回到它诞生的那天」— NFC Unboxing Creation Timelapse Replay
// Used BOTH as Pre-Purchase Live Preview AND Real Post-Purchase ?nfc=1 Page!
// =========================================================================

export default function CreationReplayModal({
  design,
  ownerName = '你',
  whisper = '下一次碰到我，记得先站在自己这一边。',
  isPostPurchase = false,
  onOrderNow,
  onClose,
}) {
  const canvasRef = useRef(null);
  const [stepLabel, setStepLabel] = useState('正在感应 NFC 作品档案...');
  const [replayCount, setReplayCount] = useState(0);
  const [capsuleNote, setCapsuleNote] = useState(whisper);
  const [finished, setFinished] = useState(false);

  const theme = detectHiddenTheme(design.beads);
  const hero = BEAD_CATALOG[design.beads[0]?.beadId] || BEAD_CATALOG.labradorite_10;
  const charm = CHARM_CATALOG.find((c) => c.id === design.charmId);
  const todayStr = new Date().toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric' });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const sz = 264;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = sz * dpr;
    canvas.height = sz * dpr;
    const ctx = canvas.getContext('2d');

    playNfcWake();
    setFinished(false);

    const total = design.beads.length;
    let shown = 0;
    let rafId = 0;
    let lastTick = performance.now();
    let swingAngle = 0;
    let swingVel = 0;

    setStepLabel(`第一幕：洗去矿尘，发现「${hero.name}」主珠...`);

    const frame = (now) => {
      if (now - lastTick > 165 && shown < total) {
        shown += 1;
        lastTick = now;
        if (shown === 1) {
          playBeadSnap(1320);
          setStepLabel(`第二幕：将 ${total} 颗天然水晶逐一穿入弹力线...`);
        } else if (shown % 3 === 0) {
          playBeadSnap(1040 + shown * 18);
        }
        if (shown === total) {
          if (design.charmId && design.charmId !== 'none') {
            playCharmTinkle();
            swingVel = 0.24;
            setStepLabel(`第三幕：挂上「${charm?.name}」· 作品诞生！`);
          } else {
            setStepLabel('作品诞生完成 · 已封存进你的 NFC 主扣');
          }
          setFinished(true);
        }
      }

      swingVel = (swingVel - 12 * Math.sin(swingAngle) * 0.016) * 0.94;
      swingAngle += swingVel;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      renderWorkshopBracelet(ctx, sz, sz, {
        beads: design.beads,
        visibleCount: shown,
        charmId: shown >= total ? design.charmId : 'none',
        spacerId: shown >= Math.floor(total / 2) ? design.spacerId : 'minimal',
        engraving: design.engraving,
        surface: 'velvet',
        swingAngle,
        pulseSlot: shown - 1,
        pulseAmount: 0.7,
      });

      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(rafId);
  }, [design, replayCount, hero.name, charm?.name]);

  const innerContent = (
    <div className="replay-inner">
      <div className="replay-pill">
        <Smartphone size={13} />
        {isPostPurchase ? 'NFC 作品数字档案 · 已唤醒' : 'NFC 开箱唤醒预览 · 收到实物碰一碰即现'}
      </div>

      <h2 className="replay-title">
        {design.customName?.trim() ? `「${design.customName.trim()}」` : `「${theme.title}」`}
      </h2>
      <div className="replay-step-text">{stepLabel}</div>

      <div className="replay-canvas-frame">
        <canvas ref={canvasRef} style={{ width: 264, height: 264, borderRadius: 24 }} />
      </div>

      <div className="replay-archive-card" style={{ opacity: finished ? 1 : 0.4 }}>
        <div className="rac-meta">
          <span>{todayStr} · {ownerName} 亲手创作</span>
          <b>{design.wristCm}cm · {design.beads.length} 颗天然矿石</b>
        </div>
        <p className="rac-whisper">“{capsuleNote}”</p>
        {!isPostPurchase && (
          <div className="rac-edit-row">
            <Lock size={12} />
            <input
              type="text"
              maxLength={28}
              value={capsuleNote}
              onChange={(e) => setCapsuleNote(e.target.value)}
              placeholder="写一句封存给未来自己的话（收货碰一碰打开）"
            />
          </div>
        )}
      </div>

      <div className="replay-actions">
        <button
          type="button"
          className="studio-secondary-btn"
          onClick={() => setReplayCount((c) => c + 1)}
        >
          <RotateCcw size={14} /> 再看一遍诞生回放
        </button>
        {!isPostPurchase && onOrderNow && (
          <button type="button" className="studio-primary-btn" onClick={onOrderNow}>
            <ShoppingBag size={15} /> 把这段记忆带回家
          </button>
        )}
      </div>
    </div>
  );

  if (isPostPurchase) {
    return <main className="nfc-post-main">{innerContent}</main>;
  }

  return (
    <div className="studio-backdrop" onClick={onClose}>
      <div className="studio-sheet studio-sheet-dark" onClick={(e) => e.stopPropagation()}>
        <div className="sheet-handle" />
        <div className="sheet-head" style={{ color: '#F2EDE4' }}>
          <span>
            <Sparkles size={14} style={{ verticalAlign: -2, marginRight: 5 }} />
            碰一下，回到它诞生的那天
          </span>
          <button type="button" className="sheet-close" onClick={onClose}>
            <X size={15} />
          </button>
        </div>
        {innerContent}
      </div>
    </div>
  );
}
