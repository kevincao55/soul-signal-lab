import React, { useEffect, useMemo, useRef, useState } from 'react';
import { X, Copy, Check, Sparkles, Download, ShoppingBag, ArrowRight } from 'lucide-react';
import { BRACELET_RECIPES, GIFT_MESSAGES } from '../data/braceletRecipes';
import { CRYSTAL_SKUS, computePairExperience, encodePayload } from '../utils/crystalEngine';
import { renderPairInfinityScene } from '../utils/crystalRenderer';
import { renderPairEditorialCard } from '../utils/editorialExporter';
import LooseBeadPreview from './LooseBeadPreview';
import { playBeadSnap, playCrystalReveal, playGlassTap } from '../utils/soundFx';

const ELEMENTS_ORDER = [
  { el: '水', beadId: 'aqua', name: '月海', feel: '安静清冽' },
  { el: '火', beadId: 'rose', name: '星玫', feel: '温柔微醺' },
  { el: '土', beadId: 'citrine', name: '鎏金', feel: '笃定暖光' },
  { el: '木', beadId: 'phantom', name: '森屿', feel: '松弛生机' },
  { el: '金', beadId: 'obsidian', name: '曜夜', feel: '清醒独立' },
];

// =========================================================================
// 1. SENDER SHEET: Pick a crystal FOR your bestie/partner -> Sealed Gift Link
// =========================================================================
export function PairInviteSheet({ myElement, myRecipeId, onClose, onCreated }) {
  const [giftEl, setGiftEl] = useState(myElement === '水' ? '木' : '水');
  const [msgId, setMsgId] = useState(GIFT_MESSAGES[0].id);
  const [myNick, setMyNick] = useState('');
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    playBeadSnap(1180);
    const url = new URL(window.location.href);
    url.searchParams.delete('admin');
    url.searchParams.delete('nfc');
    const payload = {
      v: 2,
      from: myNick.trim() || '你的闺蜜',
      self: myElement,
      gift: giftEl,
      msgId,
      recipeId: myRecipeId,
    };
    url.searchParams.set('pair', encodePayload(payload));

    const text = `我偷偷给你选了一颗代表你的水晶 ✨ 你也替我盲选一颗，点开一起揭晓我们的双生对串（定制一对立减 ¥40）👇\n${url.toString()}`;
    navigator.clipboard?.writeText(text);
    setCopied(true);
    onCreated?.(payload);
    setTimeout(() => setCopied(false), 2600);
  };

  return (
    <div className="lume-sheet-backdrop" onClick={onClose}>
      <div className="lume-sheet lume-sheet-tall" onClick={(e) => e.stopPropagation()}>
        <div className="lume-sheet-handle" />
        <div className="lume-sheet-head">
          <span>双生盲选 · 你眼中的她更像哪一种光？</span>
          <button type="button" className="lume-x" onClick={onClose}>
            <X size={15} />
          </button>
        </div>

        <p className="lume-sheet-desc">
          先偷偷替闺蜜或对象选一颗水晶并留一句话。她打开时看不到你的选择，也要先替你盲选一颗，才能一起揭晓你们的双生 ∞ 对串（两串真实立减 ¥40）。
        </p>

        <div className="blind-pick-grid">
          {ELEMENTS_ORDER.map((item) => (
            <button
              key={item.el}
              type="button"
              className={`blind-bead-btn ${giftEl === item.el ? 'bb-on' : ''}`}
              onClick={() => {
                playGlassTap(1040);
                setGiftEl(item.el);
              }}
            >
              <LooseBeadPreview beadId={item.beadId} size={46} highlight={giftEl === item.el} />
              <strong>{item.name}</strong>
              <span>{item.feel}</span>
            </button>
          ))}
        </div>

        <div className="nfc-whisper-block" style={{ marginTop: 10 }}>
          <label>附上一句拆开时才能看见的话</label>
          <div className="whisper-chips">
            {GIFT_MESSAGES.map((m) => (
              <button
                key={m.id}
                type="button"
                className={msgId === m.id ? 'wc-on' : ''}
                onClick={() => {
                  playGlassTap(960);
                  setMsgId(m.id);
                }}
              >
                {m.text}
              </button>
            ))}
          </div>
        </div>

        <input
          type="text"
          className="lume-input"
          maxLength={8}
          placeholder="署名（如：小桃，选填）"
          value={myNick}
          onChange={(e) => setMyNick(e.target.value)}
        />

        <button type="button" className="lume-gold-cta" style={{ marginTop: 10 }} onClick={handleCopy}>
          {copied ? <Check size={15} /> : <Copy size={15} />}
          {copied ? '已复制盲选礼函链接，快发给 TA 吧' : '封存这颗水晶 · 复制盲选链接'}
        </button>
      </div>
    </div>
  );
}

// =========================================================================
// 2. RECEIVER STAGE: Zero-Form Blind Reveal + 2.6s ∞ Interlocking Bracelets!
// =========================================================================
export function PairReceiverStage({ invite, onOpenDualCheckout, onStartOwnTest }) {
  const [pickedForSender, setPickedForSender] = useState('木');
  const [revealed, setRevealed] = useState(false);
  const [animProgress, setAnimProgress] = useState(0);
  const [cardImg, setCardImg] = useState('');
  const canvasRef = useRef(null);

  const pairResult = useMemo(() => {
    if (!revealed) return null;
    return computePairExperience(invite, pickedForSender);
  }, [revealed, invite, pickedForSender]);

  const leftBeads = useMemo(() => {
    if (!pairResult) return [];
    return (BRACELET_RECIPES[pairResult.receiverSku.skuId] || BRACELET_RECIPES['LM-WATER-01'])[0].layout;
  }, [pairResult]);

  const rightBeads = useMemo(() => {
    if (!pairResult) return [];
    return (BRACELET_RECIPES[pairResult.senderSku.skuId] || BRACELET_RECIPES['LM-WOOD-04'])[0].layout;
  }, [pairResult]);

  // 2.6s cinematic ∞ interlocking Canvas animation upon reveal
  useEffect(() => {
    if (!revealed || !pairResult || !canvasRef.current) return undefined;
    const canvas = canvasRef.current;
    const w = 360;
    const h = 216;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    const ctx = canvas.getContext('2d');

    let rafId = 0;
    const startTs = performance.now();
    const duration = 2600;

    const tick = (now) => {
      const p = Math.min(1, (now - startTs) / duration);
      setAnimProgress(p);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      renderPairInfinityScene(ctx, w, h, {
        leftBeads,
        rightBeads,
        progress: p,
        lightingId: 'moonlight',
        leftColor: pairResult.receiverSku.colorHex,
        rightColor: pairResult.senderSku.colorHex,
        clearBg: true,
      });
      if (p < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [revealed, pairResult, leftBeads, rightBeads]);

  const handleReveal = () => {
    playCrystalReveal();
    setRevealed(true);
  };

  const handleSavePairCard = () => {
    if (!pairResult) return;
    playGlassTap(1080);
    setCardImg(
      renderPairEditorialCard({
        pairResult,
        leftBeads,
        rightBeads,
        receiverName: '我',
      })
    );
  };

  if (!revealed) {
    return (
      <main className="pair-receiver-main">
        <div className="pr-kicker">双生盲选礼函</div>
        <h1 className="pr-title">
          {invite.from || '闺蜜'} 给你留了一颗水晶
        </h1>
        <p className="pr-sub">在拆开之前，先凭直觉替她选一颗——你们眼中的彼此会一起揭晓。</p>

        <div className="sealed-orb-wrap">
          <div className="sealed-orb">
            <span>✧</span>
            <em>尚未揭晓</em>
          </div>
        </div>

        <div className="pr-pick-label">你眼中的 {invite.from || '她'}，更像哪一颗？</div>
        <div className="blind-pick-grid">
          {ELEMENTS_ORDER.map((item) => (
            <button
              key={item.el}
              type="button"
              className={`blind-bead-btn ${pickedForSender === item.el ? 'bb-on' : ''}`}
              onClick={() => {
                playBeadSnap(1060);
                setPickedForSender(item.el);
              }}
            >
              <LooseBeadPreview beadId={item.beadId} size={46} highlight={pickedForSender === item.el} />
              <strong>{item.name}</strong>
              <span>{item.feel}</span>
            </button>
          ))}
        </div>

        <button type="button" className="lume-gold-cta" onClick={handleReveal}>
          <Sparkles size={15} /> 双人同步揭晓
        </button>

        <button type="button" className="ed-skip-link" onClick={onStartOwnTest}>
          或者先去测我自己的本命色 →
        </button>
      </main>
    );
  }

  return (
    <main className="pair-revealed-main">
      <div className="pr-kicker">
        {pairResult.fromName} × 我 · {pairResult.theme.en}
      </div>
      <h1 className="pr-duo-title">{pairResult.theme.title}</h1>

      <div className="infinity-canvas-wrap">
        <canvas ref={canvasRef} style={{ width: 360, height: 216, maxWidth: '100%' }} />
      </div>

      <div className="pr-verdict-card" style={{ opacity: animProgress > 0.72 ? 1 : 0.25 }}>
        <div className="prv-quote">「{pairResult.giftMessage}」</div>
        <div className="prv-pair-names">
          她为你选了 <b>{pairResult.receiverSku.shortName}</b> · 你为她选了 <b>{pairResult.senderSku.shortName}</b>
        </div>
        <p>{pairResult.relationNote}</p>
      </div>

      <div className="viral-luxury-row">
        <button type="button" className="vl-btn" onClick={handleSavePairCard}>
          <Download size={14} /> 保存双生 ∞ 壁纸卡
        </button>
        <button type="button" className="vl-btn" onClick={onStartOwnTest}>
          测我的生日色 <ArrowRight size={13} />
        </button>
      </div>

      <div className="buy-sticky-bar">
        <div className="buy-price-col">
          <div className="bp-now">
            <em>¥</em>
            <strong>{pairResult.bundlePrice}</strong>
            <s>¥{pairResult.origBundlePrice}</s>
          </div>
          <span className="bp-sub">双人磁场对串 · 实打实立减 ¥40 · 分别定制腕围</span>
        </div>
        <button
          type="button"
          className="buy-cta-btn"
          onClick={() => onOpenDualCheckout?.(pairResult)}
        >
          <ShoppingBag size={15} /> 定制这一对
        </button>
      </div>

      {cardImg && (
        <div className="lume-sheet-backdrop" onClick={() => setCardImg('')}>
          <div className="lume-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="lume-sheet-handle" />
            <div className="lume-sheet-head">
              <span>双生 ∞ 杂志壁纸卡（长按或点击保存）</span>
              <button type="button" className="lume-x" onClick={() => setCardImg('')}>
                <X size={15} />
              </button>
            </div>
            <img src={cardImg} alt="LUME 双生对串" className="editorial-preview-img" />
            <a
              href={cardImg}
              download={`LUME-${pairResult.theme.title}.png`}
              className="lume-gold-cta"
              style={{ textDecoration: 'none', marginTop: 10 }}
            >
              <Download size={15} /> 保存高清双生卡
            </a>
          </div>
        </div>
      )}
    </main>
  );
}
