import React, { useEffect, useMemo, useRef, useState } from 'react';
import { X, Copy, Check, Sparkles, Download, ArrowRight, ShoppingBag } from 'lucide-react';
import {
  BEAD_CATALOG,
  SELECT_BEAD_LIST,
  COOP_NOTES,
  detectHiddenTheme,
  calculateDesignQuote,
} from '../data/materialCatalog';
import { encodePayload } from '../utils/crystalEngine';
import {
  renderWorkshopBracelet,
  renderWorkshopShareCard,
  drawCrystalBead,
} from '../utils/jewelryCanvas';
import { playBeadSnap, playGeodeCrack, playGlassTap } from '../utils/soundFx';

// =========================================================================
// ACT 4: 「最后一颗，留给你」— Collaborative Bestie/Partner Co-Creation Loop
// 1. Sender picks 1 empty slot on their EXACT custom bracelet -> shares ?coop=...
// 2. Friend opens with ZERO login/birthday wall, picks 1 of 3 mystery stones,
//    threads it straight into the sender's empty slot & leaves a note!
// =========================================================================

const FRIEND_MYSTERY_STONES = [
  { beadId: 'moonstone_10', label: '月光蓝矿', vibe: '清冷温柔 · 护她睡个好觉' },
  { beadId: 'strawberry_10', label: '星砂粉矿', vibe: '明媚偏爱 · 让她自带光芒' },
  { beadId: 'rutilated_10', label: '暖金钛矿', vibe: '稳住底气 · 祝她顺风顺水' },
];

function MiniCrystal({ beadId, size = 48, selected = false }) {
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
    drawCrystalBead(ctx, beadId, size / 2, size / 2, size * 0.36, { surface: 'tray', selected });
  }, [beadId, size, selected]);
  return <canvas ref={ref} style={{ width: size, height: size, display: 'block' }} />;
}

export function CoopInviteModal({ design, onClose, onInviteCreated }) {
  const [myNick, setMyNick] = useState('');
  const [emptySlot, setEmptySlot] = useState(3);
  const [copied, setCopied] = useState(false);
  const previewRef = useRef(null);

  useEffect(() => {
    const c = previewRef.current;
    if (!c) return;
    const sz = 230;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    c.width = sz * dpr;
    c.height = sz * dpr;
    const ctx = c.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    renderWorkshopBracelet(ctx, sz, sz, {
      beads: design.beads,
      emptyCoopSlot: emptySlot,
      charmId: design.charmId,
      spacerId: design.spacerId,
      engraving: design.engraving,
      surface: 'tray',
    });
  }, [design, emptySlot]);

  const handleCopyInvite = () => {
    playBeadSnap(1220);
    // Compact snapshot of sender's exact bracelet!
    const compactPayload = {
      v: 3,
      from: myNick.trim() || '你的闺蜜',
      emptySlot,
      wristCm: design.wristCm,
      charmId: design.charmId,
      spacerId: design.spacerId,
      engraving: design.engraving,
      customName: design.customName,
      beads: design.beads.map((b) => b.beadId),
    };
    const url = new URL(window.location.href);
    url.searchParams.delete('admin');
    url.searchParams.delete('nfc');
    url.searchParams.delete('pair');
    url.searchParams.set('coop', encodePayload(compactPayload));

    const msg = `我亲手串了一条水晶手链，特意留了第 ${emptySlot + 1} 颗空位给最懂我的人 ✨ 点开替我把最后一颗补上吧👇\n${url.toString()}`;
    navigator.clipboard?.writeText(msg);
    setCopied(true);
    onInviteCreated?.(compactPayload);
    setTimeout(() => setCopied(false), 2600);
  };

  return (
    <div className="studio-backdrop" onClick={onClose}>
      <div className="studio-sheet" onClick={(e) => e.stopPropagation()}>
        <div className="sheet-handle" />
        <div className="sheet-head">
          <span>最后一颗，留给最懂你的人</span>
          <button type="button" className="sheet-close" onClick={onClose}>
            <X size={15} />
          </button>
        </div>

        <p className="sheet-desc">
          在你的作品上留出一个闪光空位发给闺蜜或对象。TA 点开免登录免填表，亲自为你挑一颗高货珠子补上并写一句悄悄话！
        </p>

        <div className="coop-preview-box">
          <canvas ref={previewRef} style={{ width: 220, height: 220, borderRadius: 18 }} />
        </div>

        <div className="coop-slot-picker">
          <span>留出哪一个空位：</span>
          {[2, 3, 4].map((s) => (
            <button
              key={s}
              type="button"
              className={emptySlot === s ? 'csp-on' : ''}
              onClick={() => {
                playGlassTap(1040);
                setEmptySlot(s);
              }}
            >
              #{s + 1} 位
            </button>
          ))}
        </div>

        <input
          type="text"
          className="studio-input"
          maxLength={8}
          placeholder="你的署名（如：小桃，选填）"
          value={myNick}
          onChange={(e) => setMyNick(e.target.value)}
        />

        <button type="button" className="studio-primary-btn" style={{ marginTop: 10 }} onClick={handleCopyInvite}>
          {copied ? <Check size={15} /> : <Copy size={15} />}
          {copied ? '已复制缺口作品邀请，发给 TA 吧' : '生成缺口作品链接 · 发给闺蜜补珠'}
        </button>
      </div>
    </div>
  );
}

// =========================================================================
// FRIEND RECEIVER STAGE (?coop=...) — Zero-Form Co-Creation Experience!
// =========================================================================
export function CoopReceiverStage({ coopData, onBuildOwn, onOrderCompleted }) {
  const [chosenIdx, setChosenIdx] = useState(0);
  const [friendName, setFriendName] = useState('');
  const [note, setNote] = useState(COOP_NOTES[0]);
  const [completed, setCompleted] = useState(false);
  const [cardImg, setCardImg] = useState('');
  const canvasRef = useRef(null);

  const chosenStone = FRIEND_MYSTERY_STONES[chosenIdx];

  const mergedBeads = useMemo(() => {
    const raw = (coopData.beads || []).map((id, idx) => ({
      beadId: BEAD_CATALOG[id] ? id : 'clear_8',
      locked: idx === 0,
      source: 'sender',
    }));
    if (completed && raw[coopData.emptySlot]) {
      raw[coopData.emptySlot] = {
        beadId: chosenStone.beadId,
        locked: true,
        source: 'friend',
      };
    }
    return raw;
  }, [coopData, completed, chosenStone]);

  const theme = useMemo(() => detectHiddenTheme(mergedBeads), [mergedBeads]);
  const quote = useMemo(
    () =>
      calculateDesignQuote({
        beads: mergedBeads,
        charmId: coopData.charmId || 'none',
        spacerId: coopData.spacerId || 'minimal',
      }),
    [mergedBeads, coopData]
  );

  useEffect(() => {
    const c = canvasRef.current;
    if (!c) return;
    const sz = 280;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    c.width = sz * dpr;
    c.height = sz * dpr;
    const ctx = c.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    renderWorkshopBracelet(ctx, sz, sz, {
      beads: mergedBeads,
      emptyCoopSlot: completed ? -1 : coopData.emptySlot,
      charmId: coopData.charmId || 'none',
      spacerId: coopData.spacerId || 'minimal',
      engraving: coopData.engraving || '',
      surface: 'tray',
      pulseSlot: completed ? coopData.emptySlot : -1,
      pulseAmount: completed ? 0.65 : 0,
    });
  }, [mergedBeads, completed, coopData]);

  const handleCompleteCoop = () => {
    playGeodeCrack();
    setCompleted(true);
  };

  const handleExportCoopCard = () => {
    playGlassTap(1080);
    setCardImg(
      renderWorkshopShareCard({
        beads: mergedBeads,
        charmId: coopData.charmId || 'none',
        spacerId: coopData.spacerId || 'minimal',
        engraving: coopData.engraving || '',
        customName: coopData.customName || theme.title,
        theme,
        quote,
        coCreatorName: friendName.trim() || '挚友',
        coCreatorNote: note,
      })
    );
  };

  return (
    <main className="coop-receiver-main">
      <div className="studio-kicker">LUME 灵屿 · 共同造物邀请</div>
      <h1 className="studio-h1">
        {completed
          ? `你替 ${coopData.from} 补上了最后一颗光`
          : `${coopData.from} 留了最后一颗空位给你`}
      </h1>
      <p className="studio-sub">
        {completed
          ? `共同解锁配色「${theme.title}」· 这颗珠子将被真实串进她的手链里`
          : '免登录免填表——替她选一颗 10mm 精选主珠穿进空位，并留下一句悄悄话'}
      </p>

      <div className="coop-canvas-wrap">
        <canvas ref={canvasRef} style={{ width: 274, height: 274, borderRadius: 24 }} />
      </div>

      {!completed ? (
        <div className="coop-pick-panel">
          <div className="coop-stone-grid">
            {FRIEND_MYSTERY_STONES.map((st, idx) => (
              <button
                key={st.beadId}
                type="button"
                className={`coop-stone-btn ${chosenIdx === idx ? 'csb-on' : ''}`}
                onClick={() => {
                  playBeadSnap(1160);
                  setChosenIdx(idx);
                }}
              >
                <MiniCrystal beadId={st.beadId} size={46} selected={chosenIdx === idx} />
                <strong>{st.label}</strong>
                <span>{st.vibe}</span>
              </button>
            ))}
          </div>

          <div className="quick-name-chips" style={{ marginTop: 10 }}>
            {COOP_NOTES.map((n) => (
              <button
                key={n}
                type="button"
                className={note === n ? 'qnc-on' : ''}
                onClick={() => {
                  playGlassTap(980);
                  setNote(n);
                }}
              >
                {n}
              </button>
            ))}
          </div>

          <input
            type="text"
            className="studio-input"
            maxLength={8}
            placeholder="你的名字 / 昵称（将一起署名在作品卡上）"
            value={friendName}
            onChange={(e) => setFriendName(e.target.value)}
          />

          <button type="button" className="studio-primary-btn" style={{ marginTop: 10 }} onClick={handleCompleteCoop}>
            <Sparkles size={15} /> 把这颗「{BEAD_CATALOG[chosenStone.beadId]?.name}」穿进她的手链
          </button>
        </div>
      ) : (
        <div className="coop-done-panel">
          <div className="coop-quote-card">
            <strong>“{note}”</strong>
            <span>—— {friendName.trim() || '挚友'} 为 {coopData.from} 亲选 #{coopData.emptySlot + 1} 号珠</span>
          </div>

          <div className="coop-done-btns">
            <button type="button" className="studio-primary-btn" onClick={handleExportCoopCard}>
              <Download size={15} /> 保存双人共同署名作品卡（发回给 TA）
            </button>
            <button
              type="button"
              className="studio-secondary-btn"
              onClick={() => onOrderCompleted(mergedBeads, coopData)}
            >
              <ShoppingBag size={14} /> 直接把这条送给她（¥{quote.finalPrice}）
            </button>
            <button type="button" className="studio-link-btn" onClick={onBuildOwn}>
              我也去开一颗原石，做我自己的手链 <ArrowRight size={13} />
            </button>
          </div>
        </div>
      )}

      {cardImg && (
        <div className="studio-backdrop" onClick={() => setCardImg('')}>
          <div className="studio-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="sheet-handle" />
            <div className="sheet-head">
              <span>双人共创高定作品卡</span>
              <button type="button" className="sheet-close" onClick={() => setCardImg('')}>
                <X size={15} />
              </button>
            </div>
            <img src={cardImg} alt="双人共创作品卡" className="share-card-preview" />
            <a
              href={cardImg}
              download={`LUME-共创-${theme.title}.png`}
              className="studio-primary-btn"
              style={{ textDecoration: 'none', marginTop: 10 }}
            >
              <Download size={15} /> 保存高清作品卡
            </a>
          </div>
        </div>
      )}
    </main>
  );
}
