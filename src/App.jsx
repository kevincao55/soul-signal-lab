import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Volume2,
  VolumeX,
  Sparkles,
  Camera,
  Gift,
  ShoppingBag,
  Copy,
  Check,
  Download,
  X,
  ArrowLeft,
  Flame,
  BarChart3,
  Heart,
  Eye,
  Ticket,
} from 'lucide-react';
import GuardianToyArt from './components/GuardianToyArt';
import ConfettiBurst from './components/ConfettiBurst';
import TrafficStudio from './components/TrafficStudio';
import AnalyticsBoard from './components/AnalyticsBoard';
import {
  GUARDIANS,
  LIVE_DANMAKU,
  generateTrayBoxes,
  getCollection,
  addToCollection,
  getTickets,
  saveTickets,
  computeBestieSynergy,
  encodePetShare,
  decodePetShare,
} from './utils/luckboxEngine';
import { renderPolaroidCard } from './utils/polaroidExporter';
import { getTelemetry, resetTelemetry, trackEvent } from './utils/telemetry';
import {
  isSoundEnabled,
  setSoundEnabled,
  playPop,
  playBoxShake,
  playZipTick,
  playBoing,
  playUnboxFanfare,
} from './utils/soundFx';

function readUrlParams() {
  const params = new URLSearchParams(window.location.search);
  const isAdmin = params.get('admin') === '1';
  const friendPet = decodePetShare(params.get('pet')); // { id, n }
  return { isAdmin, friendPet };
}

export default function App() {
  const initial = useMemo(() => readUrlParams(), []);
  const [adminMode, setAdminMode] = useState(initial.isAdmin);
  const [adminTab, setAdminTab] = useState('traffic');
  const [telemetry, setTelemetry] = useState(() => getTelemetry());

  const [muted, setMuted] = useState(!isSoundEnabled());
  const [stage, setStage] = useState('shelf'); // shelf | unbox | pet
  const [boxes, setBoxes] = useState(() => generateTrayBoxes());
  const [selectedBox, setSelectedBox] = useState(null);
  const [collection, setCollection] = useState(() => getCollection());
  const [tickets, setTickets] = useState(() => getTickets());

  // Live Danmaku rotation
  const [danmakuIdx, setDanmakuIdx] = useState(0);

  // Stage 2: Shake & Drag-Zipper state
  const [shaking, setShaking] = useState(false);
  const [clueShown, setClueShown] = useState(false);
  const [excludedName, setExcludedName] = useState('');
  const [zipPct, setZipPct] = useState(0);
  const zipTrackRef = useRef(null);
  const lastZipTickRef = useRef(0);
  const [confettiSignal, setConfettiSignal] = useState(0);

  // Stage 3: Living Interactive Guardian Pet state
  const [activeGuardian, setActiveGuardian] = useState(null);
  const [petMood, setPetMood] = useState('idle'); // idle | poked | happy
  const [luckScore, setLuckScore] = useState(84);
  const [speechText, setSpeechText] = useState('');
  const [pokeCount, setPokeCount] = useState(0);
  const [floatingHearts, setFloatingHearts] = useState([]);

  // Sheets: null | 'polaroid' | 'tickets' | 'merch' | 'gallery'
  const [activeSheet, setActiveSheet] = useState(null);
  const [polaroidUrl, setPolaroidUrl] = useState('');
  const [myNick, setMyNick] = useState('');
  const [copiedId, setCopiedId] = useState('');
  const [merchOrdered, setMerchOrdered] = useState(false);

  const friendGuardian = useMemo(() => {
    if (!initial.friendPet?.id) return null;
    return GUARDIANS.find((g) => g.id === initial.friendPet.id) || null;
  }, [initial.friendPet]);

  const bestieSynergy = useMemo(() => {
    if (!activeGuardian || !friendGuardian) return null;
    return computeBestieSynergy(activeGuardian, friendGuardian);
  }, [activeGuardian, friendGuardian]);

  useEffect(() => {
    const t = trackEvent('A', 'views', friendGuardian ? 'from_bestie_pet' : 'luckbox_open');
    setTelemetry(t);
    const timer = setInterval(() => {
      setDanmakuIdx((i) => (i + 1) % LIVE_DANMAKU.length);
    }, 3400);
    return () => clearInterval(timer);
  }, [friendGuardian]);

  const toggleSound = () => {
    const next = !muted;
    setMuted(next);
    setSoundEnabled(!next);
    if (!next) playPop(700);
  };

  // Pick a blind box from the 6-box Pop Mart shelf
  const handlePickBox = (box) => {
    if (box.opened) return;
    if (tickets <= 0) {
      playPop(420);
      setActiveSheet('tickets');
      const t = trackEvent('B', 'paywallClicks', 'out_of_tickets');
      setTelemetry(t);
      return;
    }
    playPop(680);
    setSelectedBox(box);
    setClueShown(false);
    setExcludedName('');
    setZipPct(0);
    setStage('unbox');
    const t = trackEvent('A', 'starts', `pick_${box.code}`);
    setTelemetry(t);
  };

  // Interactive Shake-to-Guess!
  const handleShakeBox = () => {
    if (shaking) return;
    playBoxShake();
    setShaking(true);
    setClueShown(true);
    setTimeout(() => setShaking(false), 520);
  };

  // Pop Mart "透视排除卡" (eliminates 1 wrong guardian)
  const handleUseHintCard = () => {
    if (!selectedBox || excludedName) return;
    playPop(820);
    const others = GUARDIANS.filter((g) => g.id !== selectedBox.guardian.id);
    const picked = others[Math.floor(Math.random() * others.length)];
    setExcludedName(picked.name);
  };

  // Unbox Completion!
  const completeUnbox = () => {
    if (!selectedBox) return;
    const g = selectedBox.guardian;
    playUnboxFanfare(g.isSecret);
    setConfettiSignal((n) => n + 1);

    const nextTickets = Math.max(0, tickets - 1);
    setTickets(nextTickets);
    saveTickets(nextTickets);

    const nextCol = addToCollection(g.id);
    setCollection(nextCol);

    setBoxes((prev) =>
      prev.map((b) => (b.slot === selectedBox.slot ? { ...b, opened: true } : b))
    );

    setActiveGuardian(g);
    setLuckScore(g.isSecret ? 99 : 82 + Math.floor(Math.random() * 8));
    setSpeechText(g.pokeLines[0]);
    setPetMood('happy');
    setPokeCount(0);
    setMerchOrdered(false);
    setStage('pet');

    setTimeout(() => setPetMood('idle'), 900);
    const t = trackEvent('A', 'completes', `unbox_${g.id}_${g.rarity}`);
    setTelemetry(t);
  };

  // Draggable Zipper Tear Physics!
  const handleZipPointer = (clientX) => {
    const track = zipTrackRef.current;
    if (!track) return;
    const rect = track.getBoundingClientRect();
    const pct = Math.max(0, Math.min(100, ((clientX - rect.left) / rect.width) * 100));
    setZipPct(pct);
    if (Math.abs(pct - lastZipTickRef.current) > 10) {
      lastZipTickRef.current = pct;
      playZipTick(pct / 100);
    }
    if (pct >= 84) {
      completeUnbox();
    }
  };

  const handleQuickZipTap = () => {
    if (zipPct > 15) return;
    let p = 0;
    const iv = setInterval(() => {
      p += 18;
      setZipPct(Math.min(100, p));
      playZipTick(p / 100);
      if (p >= 90) {
        clearInterval(iv);
        completeUnbox();
      }
    }, 45);
  };

  // Interactive Poke / Petting with Q-Elastic Squish + Floating Hearts!
  const handlePokeGuardian = () => {
    if (!activeGuardian) return;
    playBoing();
    const nextCount = pokeCount + 1;
    setPokeCount(nextCount);
    setPetMood('poked');
    setSpeechText(activeGuardian.pokeLines[nextCount % activeGuardian.pokeLines.length]);

    const id = Date.now() + Math.random();
    const emoji = ['💖', '✨', '🍀', '🧋', '⭐'][nextCount % 5];
    const offsetX = (Math.random() - 0.5) * 110;
    setFloatingHearts((prev) => [...prev.slice(-6), { id, emoji, offsetX }]);
    setTimeout(() => {
      setFloatingHearts((prev) => prev.filter((h) => h.id !== id));
    }, 900);
    setTimeout(() => setPetMood('idle'), 360);

    const t = trackEvent('B', 'aiFollowups', `poke_${activeGuardian.id}`);
    setTelemetry(t);
  };

  // Feed Lucky Candy -> Boosts Luck Score up to 99% & Unlocks Halo Crown!
  const handleFeedCandy = () => {
    if (!activeGuardian) return;
    playPop(920);
    setPetMood('happy');
    setLuckScore((s) => {
      const next = Math.min(99, s + 6);
      if (next >= 99) {
        playUnboxFanfare(true);
        setSpeechText('欧气值 99% MAX 啦！已为你戴上今日欧皇光环👑 许个愿吧～');
      } else {
        setSpeechText(`嚼嚼嚼🍬 好吃！今日欧气值飙升到 ${next}% 啦～`);
      }
      return next;
    });
    setTimeout(() => setPetMood('idle'), 650);
  };

  // Open Y2K Polaroid Sheet
  const handleOpenPolaroid = () => {
    if (!activeGuardian) return;
    playPop(780);
    const url = renderPolaroidCard({
      guardian: activeGuardian,
      luckScore,
      friendGuardian,
      friendName: initial.friendPet?.n || '闺蜜',
      synergy: bestieSynergy,
    });
    setPolaroidUrl(url);
    setActiveSheet('polaroid');
    const t = trackEvent('A', 'shareClicks', 'open_polaroid');
    setTelemetry(t);
  };

  // Copy Bestie Polaroid Link (+1 Free Ticket Reward!)
  const handleCopyBestieLink = () => {
    if (!activeGuardian) return;
    playPop(860);
    const url = new URL(window.location.href);
    url.searchParams.delete('admin');
    url.searchParams.set(
      'pet',
      encodePetShare({
        id: activeGuardian.id,
        n: myNick.trim() || '你的闺蜜',
      })
    );
    const text = `我刚拆出「${activeGuardian.name}（${activeGuardian.rarity}）」！点开拆一只你的本命守护灵，跟我合拍双人欧气拍立得👇\n${url.toString()}`;
    navigator.clipboard?.writeText(text);
    setCopiedId('bestie');
    // Reward +1 free blind-box ticket!
    const nextT = tickets + 1;
    setTickets(nextT);
    saveTickets(nextT);
    setTimeout(() => setCopiedId(''), 2200);
    const t = trackEvent('A', 'shareClicks', 'copy_bestie_polaroid_link');
    setTelemetry(t);
  };

  // Reset shelf for new round
  const handleBackToShelf = () => {
    playPop(640);
    if (boxes.every((b) => b.opened)) {
      setBoxes(generateTrayBoxes());
    }
    setStage('shelf');
  };

  // ================= ADMIN CONSOLE (?admin=1) =================
  if (adminMode) {
    const cleanUrl = new URL(window.location.href);
    cleanUrl.searchParams.delete('admin');
    cleanUrl.searchParams.delete('pet');
    return (
      <div className="admin-shell">
        <header className="admin-topbar">
          <div className="admin-brand">
            <button
              type="button"
              className="adm-btn"
              onClick={() => {
                setAdminMode(false);
                window.history.replaceState({}, '', cleanUrl.toString());
              }}
            >
              <ArrowLeft size={14} /> 返回欧气盲盒机
            </button>
            <strong>LUCKBOX · 00后/10后 盲盒增长与变现后台</strong>
          </div>
          <nav className="admin-nav">
            <button
              type="button"
              className={`adm-tab ${adminTab === 'traffic' ? 'adm-tab-on' : ''}`}
              onClick={() => setAdminTab('traffic')}
            >
              <Flame size={14} /> 00后/10后 转化增长策略
            </button>
            <button
              type="button"
              className={`adm-tab ${adminTab === 'stats' ? 'adm-tab-on' : ''}`}
              onClick={() => setAdminTab('stats')}
            >
              <BarChart3 size={14} /> 实时转化漏斗
            </button>
          </nav>
        </header>
        <main className="admin-main">
          {adminTab === 'traffic' && <TrafficStudio />}
          {adminTab === 'stats' && (
            <AnalyticsBoard data={telemetry} onReset={() => setTelemetry(resetTelemetry())} />
          )}
        </main>
      </div>
    );
  }

  // ================= BRIGHT PASTEL POP-MART C-END APP =================
  return (
    <div className="toy-viewport">
      <ConfettiBurst signal={confettiSignal} />

      <div className="toy-frame">
        {/* Cute Top Navigation Bar */}
        <header className="toy-topbar">
          <div className="toy-logo" onClick={handleBackToShelf}>
            <span className="logo-pill">✨ LUCKBOX</span>
          </div>

          <div className="toy-top-right">
            <button
              type="button"
              className="ticket-pill"
              onClick={() => {
                playPop(700);
                setActiveSheet('tickets');
              }}
            >
              <Ticket size={13} /> <span>×{tickets}</span>
            </button>
            <button
              type="button"
              className="gallery-pill"
              onClick={() => {
                playPop(700);
                setActiveSheet('gallery');
              }}
            >
              图鉴 {collection.length}/{GUARDIANS.length}
            </button>
            <button type="button" className="toy-mute-btn" onClick={toggleSound} aria-label="声音">
              {muted ? <VolumeX size={15} /> : <Volume2 size={15} />}
            </button>
          </div>
        </header>

        {/* Live Scrolling Social Proof Danmaku (Pop Mart FOMO!) */}
        <div className="danmaku-bar">
          <span className="danmaku-dot" />
          <span className="danmaku-text" key={danmakuIdx}>
            {LIVE_DANMAKU[danmakuIdx]}
          </span>
        </div>

        {/* ============================================================
            STAGE 1: 6-BOX POP MART BLIND-BOX MACHINE SHELF
            ============================================================ */}
        {stage === 'shelf' && (
          <main className="shelf-stage">
            {friendGuardian ? (
              <div className="bestie-invite-card">
                <GuardianToyArt id={friendGuardian.id} size={56} />
                <div>
                  <div className="bi-title">
                    💖 {initial.friendPet?.n || '闺蜜'} 拆出了【{friendGuardian.name}】！
                  </div>
                  <div className="bi-sub">挑一个盲盒拆出你的守护灵，立刻合拍双人欧气拍立得</div>
                </div>
              </div>
            ) : (
              <div className="shelf-hero-head">
                <div className="shelf-badge">2026 限定盲盒季 · 含 1.8% 极光隐藏款</div>
                <h1>挑一个盲盒，拆出你的本命电子守护灵</h1>
              </div>
            )}

            {/* 2x3 Isometric Tactile Blind Box Grid */}
            <div className="box-grid">
              {boxes.map((box) => (
                <button
                  key={box.slot}
                  type="button"
                  className={`blind-box-tile ${box.opened ? 'box-opened' : ''}`}
                  style={{ '--box-tint': box.tint }}
                  onClick={() => handlePickBox(box)}
                >
                  {box.opened ? (
                    <div className="opened-slot-view">
                      <GuardianToyArt id={box.guardian.id} size={74} />
                      <span className="opened-name">{box.guardian.name}</span>
                    </div>
                  ) : (
                    <>
                      <div className="box-3d-cube">
                        <div className="cube-lid">
                          <span className="cube-ribbon" />
                        </div>
                        <div className="cube-front">
                          <span className="cube-qmark">?</span>
                          <span className="cube-tag">LUCK</span>
                        </div>
                      </div>
                      <span className="box-slot-code">{box.code}</span>
                    </>
                  )}
                </button>
              ))}
            </div>

            {/* Bottom Collector Showcase Preview */}
            <div className="mini-showcase" onClick={() => setActiveSheet('gallery')}>
              <div className="ms-left">
                <strong>本季 3+1 隐藏款图鉴</strong>
                <span>已点亮 {collection.length}/{GUARDIANS.length} · 集齐解锁隐藏彩蛋</span>
              </div>
              <div className="ms-avatars">
                {GUARDIANS.map((g) => (
                  <span
                    key={g.id}
                    className={`ms-av ${collection.includes(g.id) ? 'av-lit' : 'av-locked'}`}
                  >
                    {g.isSecret ? '👑' : g.id === 'cat_boba' ? '🐱' : g.id === 'jelly_star' ? '🪼' : '🐰'}
                  </span>
                ))}
              </div>
            </div>
          </main>
        )}

        {/* ============================================================
            STAGE 2: SHAKE-TO-GUESS + DRAG-ZIPPER TEAR UNBOXING!
            ============================================================ */}
        {stage === 'unbox' && selectedBox && (
          <main className="unbox-stage">
            <div className="unbox-top-row">
              <button
                type="button"
                className="back-pill"
                onClick={() => {
                  playPop(580);
                  setStage('shelf');
                }}
              >
                <ArrowLeft size={14} /> 换一盒
              </button>
              <span className="unbox-code-tag">盲盒 {selectedBox.code} · 未拆封</span>
            </div>

            {/* Center Giant Shakeable 3D Blind Box */}
            <div className="big-box-arena">
              <button
                type="button"
                className={`giant-blind-box ${shaking ? 'box-shaking' : ''}`}
                style={{ '--box-tint': selectedBox.tint }}
                onClick={handleShakeBox}
              >
                <div className="gbox-lid" style={{ transform: `translateY(${-zipPct * 0.28}px) rotate(${-zipPct * 0.08}deg)` }}>
                  <span className="gbox-zip-strip" />
                  <span className="gbox-lid-label">TEAR HERE ✂</span>
                </div>
                <div className="gbox-body">
                  <div className="gbox-sparkle">✦</div>
                  <div className="gbox-q">?</div>
                  <div className="gbox-sub">点我摇一摇听手感</div>
                </div>
              </button>

              {/* Collector Clue Bubble */}
              <div className={`clue-bubble ${clueShown ? 'clue-visible' : ''}`}>
                {clueShown ? (
                  <>
                    <strong>🫨 摇盒手感线索：</strong>
                    <span>{selectedBox.guardian.shakeClue}</span>
                  </>
                ) : (
                  <span>点击盒子「摇一摇」，听听里面藏着哪只守护灵～</span>
                )}
              </div>

              {excludedName && (
                <div className="exclude-pill">
                  🔍 透视卡已排除：这盒里<b>不是「{excludedName}」</b>！
                </div>
              )}
            </div>

            {/* Shake + X-Ray Hint Actions */}
            <div className="unbox-mini-tools">
              <button type="button" className="tool-chip" onClick={handleShakeBox}>
                🫨 摇盒听手感
              </button>
              <button
                type="button"
                className={`tool-chip ${excludedName ? 'tool-used' : ''}`}
                onClick={handleUseHintCard}
              >
                <Eye size={14} /> {excludedName ? '已用透视卡' : '免费透视排除1款'}
              </button>
            </div>

            {/* REAL DRAGGABLE ZIPPER TEAR SLIDER! */}
            <div className="zipper-dock">
              <div
                ref={zipTrackRef}
                className="zipper-track"
                onPointerDown={(e) => {
                  e.currentTarget.setPointerCapture?.(e.pointerId);
                  handleZipPointer(e.clientX);
                }}
                onPointerMove={(e) => {
                  if (e.buttons > 0 || e.pointerType === 'touch') {
                    handleZipPointer(e.clientX);
                  }
                }}
                onClick={handleQuickZipTap}
              >
                <div className="zipper-torn" style={{ width: `${zipPct}%` }} />
                <div className="zipper-prompt">
                  {zipPct > 15 ? '滋啦——正在撕开盲盒！' : '向右滑动拉链撕开盲盒 〉〉〉'}
                </div>
                <div
                  className="zipper-thumb"
                  style={{ left: `calc(${Math.min(86, zipPct)}% + 4px)` }}
                >
                  ✂️
                </div>
              </div>
            </div>
          </main>
        )}

        {/* ============================================================
            STAGE 3: LIVING INTERACTIVE GUARDIAN PET + POLAROID
            ============================================================ */}
        {stage === 'pet' && activeGuardian && (
          <main className="pet-stage">
            {/* Hero Toy Capsule */}
            <section
              className={`pet-capsule ${activeGuardian.isSecret ? 'capsule-secret' : ''}`}
              style={{ background: activeGuardian.themeBg }}
            >
              <div className="capsule-top">
                <span
                  className="rarity-chip"
                  style={{
                    background: activeGuardian.isSecret ? '#F59E0B' : activeGuardian.accent,
                  }}
                >
                  ✦ {activeGuardian.rarity} · {activeGuardian.rate}
                </span>
                <span className="luck-meter-pill">
                  欧气值 <b>{luckScore}%</b> {luckScore >= 99 ? '👑' : '✨'}
                </span>
              </div>

              {/* Speech Bubble from your Living Pet */}
              <div className="pet-speech" key={speechText}>
                {speechText}
              </div>

              {/* Tappable Living 3D-Shaded Guardian with Floating Hearts! */}
              <div className="pet-interactive-zone" onClick={handlePokeGuardian}>
                <GuardianToyArt
                  id={activeGuardian.id}
                  mood={petMood}
                  crowned={luckScore >= 99}
                  size={208}
                />
                {floatingHearts.map((h) => (
                  <span
                    key={h.id}
                    className="float-heart"
                    style={{ left: `calc(50% + ${h.offsetX}px)` }}
                  >
                    {h.emoji}
                  </span>
                ))}
                <div className="poke-hint">👆 狂戳它的小脸蛋 / 肚子吸欧气</div>
              </div>

              <div className="pet-name-block">
                <h2>{activeGuardian.name}</h2>
                <div className="pet-tag-line">{activeGuardian.tag}</div>
              </div>

              {/* Cute Gen-Z Today's Yi / Ji */}
              <div className="pet-yiji-row">
                <div className="py-good">
                  <b>宜</b> {activeGuardian.yi}
                </div>
                <div className="py-bad">
                  <b>忌</b> {activeGuardian.ji}
                </div>
              </div>

              {/* Feed Lucky Candy Button */}
              <button type="button" className="feed-candy-btn" onClick={handleFeedCandy}>
                <Heart size={15} />
                {luckScore >= 99 ? '👑 今日欧气已满格！继续投喂撒花' : '🍬 投喂好运糖（拉满今日欧气光环）'}
              </button>
            </section>

            {/* Dual Bestie Polaroid Synergy Card (when arrived from ?pet=...) */}
            {friendGuardian && bestieSynergy && (
              <div className="dual-polaroid-banner">
                <div className="dp-toys">
                  <GuardianToyArt id={activeGuardian.id} size={74} mood="happy" />
                  <span className="dp-x">💖</span>
                  <GuardianToyArt id={friendGuardian.id} size={74} mood="happy" />
                </div>
                <div className="dp-copy">
                  <strong>
                    {bestieSynergy.title} · 欧气 {bestieSynergy.score}%
                  </strong>
                  <p>{bestieSynergy.quote}</p>
                </div>
              </div>
            )}

            {/* 3 High-Conversion / Viral Action Buttons */}
            <div className="pet-dock">
              <button type="button" className="pbtn pbtn-pink" onClick={handleOpenPolaroid}>
                <Camera size={15} /> 闺蜜贴贴拍立得
              </button>
              <button type="button" className="pbtn pbtn-dark" onClick={handleBackToShelf}>
                <Gift size={15} /> 再拆一盒 ({tickets})
              </button>
            </div>

            {/* Natural Merch / Gu-Zi Conversion Hook (Zero "Superstition" friction!) */}
            <button
              type="button"
              className="merch-strip"
              onClick={() => {
                playPop(780);
                setActiveSheet('merch');
                const t = trackEvent('B', 'paywallClicks', `merch_${activeGuardian.id}`);
                setTelemetry(t);
              }}
            >
              <ShoppingBag size={16} />
              <div className="merch-txt">
                <strong>把「{activeGuardian.name}」做成实体吧唧 / NFC 挂件</strong>
                <span>{activeGuardian.merchName} · 内测早鸟 {activeGuardian.merchPrice}</span>
              </div>
              <em>想要 →</em>
            </button>
          </main>
        )}
      </div>

      {/* ================= SHEET 1: Y2K POLAROID & +1 TICKET BESTIE SHARE ================= */}
      {activeSheet === 'polaroid' && activeGuardian && (
        <div className="toy-sheet-backdrop" onClick={() => setActiveSheet(null)}>
          <div className="toy-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="toy-sheet-handle" />
            <div className="toy-sheet-head">
              <span>📸 你的无码 Y2K 欧气拍立得</span>
              <button type="button" className="toy-x" onClick={() => setActiveSheet(null)}>
                <X size={15} />
              </button>
            </div>
            {polaroidUrl && <img src={polaroidUrl} alt="欧气守护灵拍立得" className="polaroid-preview" />}

            <div className="bestie-share-box">
              <div className="bsb-label">🎁 发给闺蜜/搭子合拍双人拍立得（立刻送你 +1 免费拆盒券！）</div>
              <div className="bsb-row">
                <input
                  type="text"
                  maxLength={8}
                  placeholder="填你的昵称（选填）"
                  value={myNick}
                  onChange={(e) => setMyNick(e.target.value)}
                />
                <button type="button" onClick={handleCopyBestieLink}>
                  {copiedId === 'bestie' ? <Check size={14} /> : <Copy size={14} />}
                  {copiedId === 'bestie' ? '已复制 +1券' : '邀闺蜜贴贴'}
                </button>
              </div>
            </div>

            {polaroidUrl && (
              <a
                href={polaroidUrl}
                download={`欧气守护灵-${activeGuardian.name}.png`}
                className="sheet-pink-btn"
                style={{ textDecoration: 'none' }}
              >
                <Download size={15} /> 保存高清拍立得（无二维码）
              </a>
            )}
          </div>
        </div>
      )}

      {/* ================= SHEET 2: TICKETS / END-BOX PAYWALL ================= */}
      {activeSheet === 'tickets' && (
        <div className="toy-sheet-backdrop" onClick={() => setActiveSheet(null)}>
          <div className="toy-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="toy-sheet-handle" />
            <div className="toy-sheet-head">
              <span>🎟️ 领取拆盒券 · 冲刺 1.8% 隐藏款</span>
              <button type="button" className="toy-x" onClick={() => setActiveSheet(null)}>
                <X size={15} />
              </button>
            </div>
            <p className="toy-sheet-desc">
              当前剩余 <b>{tickets}</b> 张拆盒券。集齐 4 只图鉴（含隐藏款「欧皇极光龙猫」）即可解锁全套拍立得相框！
            </p>
            <div className="ticket-options">
              <button
                type="button"
                className="sheet-pink-btn"
                onClick={() => {
                  playUnboxFanfare(false);
                  const next = tickets + 3;
                  setTickets(next);
                  saveTickets(next);
                  setBoxes(generateTrayBoxes());
                  setActiveSheet(null);
                  const t = trackEvent('B', 'unlocked', 'mock_6.9_3tickets');
                  setTelemetry(t);
                }}
              >
                <Sparkles size={15} /> 模拟 ¥6.9 买 3 连抽盲盒券（内测免费领）
              </button>
              <button
                type="button"
                className="sheet-outline-btn"
                onClick={() => {
                  playPop(820);
                  const next = tickets + 1;
                  setTickets(next);
                  saveTickets(next);
                  setActiveSheet(null);
                }}
              >
                <Copy size={14} /> 转发给闺蜜 · 免费领 1 张拆盒券
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= SHEET 3: PHYSICAL MERCH / GU-ZI INTENT ================= */}
      {activeSheet === 'merch' && activeGuardian && (
        <div className="toy-sheet-backdrop" onClick={() => setActiveSheet(null)}>
          <div className="toy-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="toy-sheet-handle" />
            <div className="toy-sheet-head">
              <span>🛍️ 定制你的实体好运谷子</span>
              <button type="button" className="toy-x" onClick={() => setActiveSheet(null)}>
                <X size={15} />
              </button>
            </div>
            <div className="merch-preview-box">
              <GuardianToyArt id={activeGuardian.id} size={110} mood="happy" />
              <div>
                <strong>{activeGuardian.merchName}</strong>
                <p>内置 NFC 芯片：手机一碰直接唤醒你的「{activeGuardian.name}」领今日欧气 Buff，挂痛包/钥匙扣超绝！</p>
                <div className="merch-price-tag">{activeGuardian.merchPrice} 包邮（限量预售）</div>
              </div>
            </div>
            {merchOrdered ? (
              <div className="merch-ok-banner">✓ 已登记你的早鸟意向（内测阶段暂不扣费，正式开售优先通知）</div>
            ) : (
              <button
                type="button"
                className="sheet-pink-btn"
                onClick={() => {
                  playUnboxFanfare(false);
                  setMerchOrdered(true);
                  const t = trackEvent('B', 'unlocked', `merch_intent_${activeGuardian.id}`);
                  setTelemetry(t);
                }}
              >
                <ShoppingBag size={15} /> 锁定早鸟名额（{activeGuardian.merchPrice} 意向预约）
              </button>
            )}
          </div>
        </div>
      )}

      {/* ================= SHEET 4: COLLECTOR DISPLAY GALLERY ================= */}
      {activeSheet === 'gallery' && (
        <div className="toy-sheet-backdrop" onClick={() => setActiveSheet(null)}>
          <div className="toy-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="toy-sheet-handle" />
            <div className="toy-sheet-head">
              <span>✨ 本季盲盒图鉴柜（{collection.length}/{GUARDIANS.length}）</span>
              <button type="button" className="toy-x" onClick={() => setActiveSheet(null)}>
                <X size={15} />
              </button>
            </div>
            <div className="gallery-grid">
              {GUARDIANS.map((g) => {
                const owned = collection.includes(g.id);
                return (
                  <button
                    key={g.id}
                    type="button"
                    className={`gal-card ${owned ? 'gal-owned' : 'gal-locked'}`}
                    onClick={() => {
                      if (owned) {
                        playPop(760);
                        setActiveGuardian(g);
                        setSpeechText(g.pokeLines[0]);
                        setStage('pet');
                        setActiveSheet(null);
                      }
                    }}
                  >
                    <div className="gal-toy-wrap">
                      <GuardianToyArt id={g.id} size={96} />
                    </div>
                    <span className="gal-rarity">{g.rarity}</span>
                    <strong>{owned ? g.name : g.isSecret ? '??? 隐藏款' : '未拆出'}</strong>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
