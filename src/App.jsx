import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Volume2,
  VolumeX,
  RotateCcw,
  Send,
  Users,
  Download,
  Copy,
  Check,
  Sparkles,
  Flame,
  BarChart3,
  Settings,
  ArrowLeft,
  X,
  Compass,
} from 'lucide-react';
import CoinPhysicsCanvas from './components/CoinPhysicsCanvas';
import TrafficStudio from './components/TrafficStudio';
import AnalyticsBoard from './components/AnalyticsBoard';
import {
  QUESTION_PRESETS,
  TRIGRAMS,
  resolveHexagram,
  askMasterFollowup,
  encodeHalfHex,
  decodeHalfHex,
} from './utils/ichingEngine';
import { renderHexTalismanCard } from './utils/talismanExporter';
import { getLlmConfig, saveLlmConfig } from './utils/aiEngine';
import { getTelemetry, resetTelemetry, trackEvent } from './utils/telemetry';
import {
  isSoundEnabled,
  setSoundEnabled,
  playTap,
  playHexagramIgnite,
  playCoinClink,
} from './utils/soundFx';

function readInitialUrl() {
  const params = new URLSearchParams(window.location.search);
  const isAdmin = params.get('admin') === '1';
  const invitedHalf = decodeHalfHex(params.get('g')); // { q, n, u: [b0,b1,b2] }
  return { isAdmin, invitedHalf };
}

// Smooth live typewriter hook for Master's opening verdict
function useTypewriter(fullText, active) {
  const [shown, setShown] = useState('');
  useEffect(() => {
    if (!active || !fullText) {
      setShown('');
      return undefined;
    }
    let idx = 0;
    setShown('');
    const timer = setInterval(() => {
      idx += 2;
      setShown(fullText.slice(0, idx));
      if (idx >= fullText.length) clearInterval(timer);
    }, 26);
    return () => clearInterval(timer);
  }, [fullText, active]);
  return shown;
}

export default function App() {
  const initial = useMemo(() => readInitialUrl(), []);
  const [adminMode, setAdminMode] = useState(initial.isAdmin);
  const [adminTab, setAdminTab] = useState('traffic');
  const [telemetry, setTelemetry] = useState(() => getTelemetry());
  const [llmCfg, setLlmCfg] = useState(() => getLlmConfig());
  const [savedCfg, setSavedCfg] = useState(false);

  // Stage: 'altar' (physical 3-toss coin throw) -> 'reading' (live interactive master)
  const [stage, setStage] = useState('altar');
  const [muted, setMuted] = useState(!isSoundEnabled());
  const [question, setQuestion] = useState(
    initial.invitedHalf?.q || QUESTION_PRESETS[0].label.replace(/^[^\s]+\s/, '')
  );

  // Live coin toss progress (3 tosses -> 6 lines, or 3 tosses to complete invited half!)
  const [tossHistory, setTossHistory] = useState([]); // array of { heads, bits: [bA, bB] or bit }
  const [whisper, setWhisper] = useState(
    initial.invitedHalf
      ? `好友「${initial.invitedHalf.n || 'TA'}」已掷出上卦，轮到你亲手抛掷 3 次补完下半卦`
      : '心中默念所问之事，向上划动或轻触三枚铜钱起卦'
  );
  const [igniting, setIgniting] = useState(false);

  // Resolved 64-Hexagram & Live Interactive Stream
  const [hex, setHex] = useState(null);
  const [chatFeed, setChatFeed] = useState([]);
  const [usedProbes, setUsedProbes] = useState({});
  const [activeDayIdx, setActiveDayIdx] = useState(1);
  const [chatInput, setChatInput] = useState('');
  const [asking, setAsking] = useState(false);

  // Sheets: 'joint' (send upper trigram link) | 'talisman' (zero-QR poster) | 'yesno' (1-coin quick oracle)
  const [activeSheet, setActiveSheet] = useState(null);
  const [talismanUrl, setTalismanUrl] = useState('');
  const [myNick, setMyNick] = useState('');
  const [copiedId, setCopiedId] = useState('');
  const [yesNoState, setYesNoState] = useState({ flipping: false, result: null });

  const coinCanvasRef = useRef(null);
  const chatEndRef = useRef(null);

  const typedVerdict = useTypewriter(hex ? `「${hex.fullTitle}」：${hex.verdict}` : '', stage === 'reading');

  useEffect(() => {
    const t = trackEvent('A', 'views', initial.invitedHalf ? 'joint_hex_invite' : 'altar_open');
    setTelemetry(t);
  }, []);

  const toggleSound = () => {
    const next = !muted;
    setMuted(next);
    setSoundEnabled(!next);
    if (!next) playTap();
  };

  // Called the exact millisecond all 3 bronze coins settle on the stone altar!
  const handleTossComplete = useCallback(
    ({ heads, coins }) => {
      setTossHistory((prev) => {
        if (prev.length >= 3) return prev;
        const stepNo = prev.length + 1;
        // Authentic I-Ching line polarity from 3 coins:
        // 3 heads (9 老阳) -> yang(1), moving; 2 heads (7 少阳) -> yang(1)
        // 1 head (8 少阴) -> yin(0); 0 heads (6 老阴) -> yin(0), moving
        const primaryYang = heads >= 2 ? 1 : 0;
        const secondaryYang = coins[0] !== coins[2] ? (coins[1] ? 1 : 0) : primaryYang;
        const isMoving = heads === 3 || heads === 0;

        const nextList = [
          ...prev,
          { stepNo, heads, primaryYang, secondaryYang, isMoving },
        ];

        const tStep = trackEvent('A', 'starts', `toss_${stepNo}_heads_${heads}`);
        setTelemetry(tStep);

        if (stepNo === 1) {
          setWhisper(
            isMoving
              ? `第一掷 · ${heads === 3 ? '三阳开泰（老阳动爻）' : '三阴聚气（老阴动爻）'}！气场极强，继续第二掷`
              : `第一掷 · ${primaryYang ? '阳爻破晓' : '阴爻静敛'}，心意已显，再抛一次`
          );
        } else if (stepNo === 2) {
          setWhisper(
            isMoving
              ? '第二掷 · 暗处动变已现！关键转折就在最后一掷，稳心抛下'
              : '第二掷 · 中爻落定，乾坤已现大半，最后一掷揭晓全卦'
          );
        } else if (stepNo === 3) {
          // ALL 3 TOSSES DONE -> IGNITE COMPLETE 64-HEXAGRAM!
          setWhisper('三掷礼成 · 正在聚火成卦...');
          setIgniting(true);

          let upperBits;
          let lowerBits;
          if (initial.invitedHalf?.u?.length === 3) {
            upperBits = initial.invitedHalf.u;
            lowerBits = nextList.map((t) => t.primaryYang);
          } else {
            lowerBits = [nextList[0].primaryYang, nextList[0].secondaryYang, nextList[1].primaryYang];
            upperBits = [nextList[1].secondaryYang, nextList[2].primaryYang, nextList[2].secondaryYang];
          }

          const movingTossIdx = nextList.findIndex((t) => t.isMoving);
          const movingLineIdx = movingTossIdx >= 0 ? movingTossIdx * 2 : (heads + stepNo) % 6;
          const resolved = resolveHexagram(upperBits, lowerBits, question, movingLineIdx);

          setTimeout(() => {
            playHexagramIgnite();
            setHex(resolved);
            setUsedProbes({});
            setChatFeed([]);
            setStage('reading');
            setIgniting(false);
            const tDone = trackEvent('A', 'completes', `hex_${resolved.no}_${resolved.fullTitle}`);
            setTelemetry(tDone);
          }, 560);
        }

        return nextList;
      });
    },
    [initial.invitedHalf, question]
  );

  // Build live visual lines on altar while tossing
  const altarLines = useMemo(() => {
    if (initial.invitedHalf?.u?.length === 3) {
      // Show friend's Upper Trigram lit + 3 lower slots filling in
      const lower = [0, 1, 2].map((i) =>
        tossHistory[i] ? { yang: tossHistory[i].primaryYang === 1, lit: true, moving: tossHistory[i].isMoving } : { lit: false }
      );
      const upper = initial.invitedHalf.u.map((b) => ({ yang: b === 1, lit: true, fromFriend: true }));
      return [...lower, ...upper]; // bottom 0..5 top
    }
    const slots = [];
    for (let i = 0; i < 3; i += 1) {
      const t = tossHistory[i];
      if (t) {
        slots.push({ yang: t.primaryYang === 1, lit: true, moving: t.isMoving });
        slots.push({ yang: t.secondaryYang === 1, lit: true, moving: false });
      } else {
        slots.push({ lit: false });
        slots.push({ lit: false });
      }
    }
    return slots;
  }, [tossHistory, initial.invitedHalf]);

  const handleResetAltar = () => {
    playTap();
    setStage('altar');
    setTossHistory([]);
    setHex(null);
    setChatFeed([]);
    setUsedProbes({});
    setWhisper('心念归零，向上划动或轻触三枚铜钱重新起卦');
  };

  // Interactive Mind-Reading Probes!
  const triggerProbe = (probeId) => {
    if (!hex || usedProbes[probeId]) return;
    playTap();
    setUsedProbes((p) => ({ ...p, [probeId]: true }));
    const t = trackEvent('B', 'aiFollowups', `probe_${probeId}`);
    setTelemetry(t);

    if (probeId === 'blindspot') {
      setChatFeed((prev) => [
        ...prev,
        { role: 'user', text: '🗡️ 别客气，直接戳穿我最大的盲区' },
        { role: 'ai', text: hex.probes.blindspot },
      ]);
    } else if (probeId === 'timeline') {
      setChatFeed((prev) => [
        ...prev,
        { role: 'user', text: '⏳ 未来 90 天，精确的转折窗口在哪？' },
        { role: 'timeline', items: hex.probes.timeline90 },
      ]);
    } else if (probeId === 'move') {
      setChatFeed((prev) => [
        ...prev,
        { role: 'user', text: '⚡ 给我一句现在就能落地的破局狠招' },
        { role: 'ai', text: hex.probes.move },
      ]);
    }

    setTimeout(() => {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }, 80);
  };

  const handleSendChat = async () => {
    const q = chatInput.trim();
    if (!q || asking || !hex) return;
    playTap();
    setChatInput('');
    setChatFeed((prev) => [...prev, { role: 'user', text: q }]);
    setAsking(true);
    const t = trackEvent('B', 'aiFollowups', q.slice(0, 18));
    setTelemetry(t);

    const reply = await askMasterFollowup(q, hex);
    setAsking(false);
    setChatFeed((prev) => [...prev, { role: 'ai', text: reply }]);
    setTimeout(() => {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }, 60);
  };

  // Zeigarnik Viral Relay: "我已掷出上卦，缺你亲手摇 3 次补完下半卦！"
  const handleCopyJointLink = () => {
    if (!hex) return;
    playTap();
    const url = new URL(window.location.href);
    url.searchParams.delete('admin');
    url.searchParams.set(
      'g',
      encodeHalfHex({
        q: hex.question,
        n: myNick.trim() || '你的好友',
        u: hex.upperBits,
      })
    );
    const text = `我刚起了一卦问「${hex.question}」，上卦【${hex.upperTri.name}】已定，但缺你亲手抛 3 次铜钱补完下半卦才能开结果👇\n${url.toString()}`;
    navigator.clipboard?.writeText(text);
    setCopiedId('joint');
    setTimeout(() => setCopiedId(''), 2200);
    const t = trackEvent('A', 'shareClicks', 'copy_half_hex_relay');
    setTelemetry(t);
  };

  const handleOpenTalisman = () => {
    if (!hex) return;
    playTap();
    setTalismanUrl(renderHexTalismanCard(hex, Boolean(initial.invitedHalf), initial.invitedHalf?.n));
    setActiveSheet('talisman');
    const t = trackEvent('A', 'shareClicks', 'export_talisman');
    setTelemetry(t);
  };

  // 1-Coin Instant Yes/No Decider ("决断钱")
  const handleFlipYesNo = () => {
    if (yesNoState.flipping) return;
    playCoinClink(0.95, 0);
    setYesNoState({ flipping: true, result: null });
    setTimeout(() => {
      playCoinClink(0.65, 1);
      const isYes = Math.random() >= 0.45;
      setYesNoState({
        flipping: false,
        result: isYes
          ? {
              side: '阳 · 字面',
              verdict: '可为 · 放手去做',
              sub: '阳面朝上，天机顺行。你心里其实早就在等这个“行”字，别再拖延。',
              isYes: true,
            }
          : {
              side: '阴 · 纹面',
              verdict: '缓行 · 先守底牌',
              sub: '阴面朝上，时机未熟。此刻按兵不动、观察 48 小时，反而占尽先机。',
              isYes: false,
            },
      });
    }, 680);
  };

  // ================= ADMIN CONSOLE (?admin=1) =================
  if (adminMode) {
    const cleanUrl = new URL(window.location.href);
    cleanUrl.searchParams.delete('admin');
    cleanUrl.searchParams.delete('g');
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
              <ArrowLeft size={14} /> 返回问天机
            </button>
            <strong>问天机 · 运营与 DeepSeek API 后台</strong>
          </div>
          <nav className="admin-nav">
            <button
              type="button"
              className={`adm-tab ${adminTab === 'traffic' ? 'adm-tab-on' : ''}`}
              onClick={() => setAdminTab('traffic')}
            >
              <Flame size={14} /> 爆款流量打法
            </button>
            <button
              type="button"
              className={`adm-tab ${adminTab === 'stats' ? 'adm-tab-on' : ''}`}
              onClick={() => setAdminTab('stats')}
            >
              <BarChart3 size={14} /> 数据漏斗
            </button>
            <button
              type="button"
              className={`adm-tab ${adminTab === 'config' ? 'adm-tab-on' : ''}`}
              onClick={() => setAdminTab('config')}
            >
              <Settings size={14} /> DeepSeek API
            </button>
          </nav>
        </header>
        <main className="admin-main">
          {adminTab === 'traffic' && <TrafficStudio />}
          {adminTab === 'stats' && (
            <AnalyticsBoard data={telemetry} onReset={() => setTelemetry(resetTelemetry())} />
          )}
          {adminTab === 'config' && (
            <div className="config-panel">
              <h3>接入实时大模型 API（可选，支持 DeepSeek / OpenAI）</h3>
              <p className="cfg-note">
                内置完整 64 卦周易算法与智能解卦；填入 API Key 后，主理人实时追问将调用真实大模型紧扣你亲手摇出的卦象深度解答。
              </p>
              <div className="cfg-form">
                <label>API Base URL</label>
                <input
                  type="text"
                  value={llmCfg.baseUrl}
                  onChange={(e) => setLlmCfg({ ...llmCfg, baseUrl: e.target.value })}
                />
                <label>Model</label>
                <input
                  type="text"
                  value={llmCfg.model}
                  onChange={(e) => setLlmCfg({ ...llmCfg, model: e.target.value })}
                />
                <label>API Key（仅保存在当前浏览器）</label>
                <input
                  type="password"
                  value={llmCfg.apiKey}
                  onChange={(e) => setLlmCfg({ ...llmCfg, apiKey: e.target.value })}
                  placeholder="sk-..."
                />
              </div>
              <button
                type="button"
                className="adm-save-btn"
                onClick={() => {
                  saveLlmConfig(llmCfg);
                  setSavedCfg(true);
                  setTimeout(() => setSavedCfg(false), 1800);
                }}
              >
                {savedCfg ? '✓ 已保存' : '保存配置'}
              </button>
            </div>
          )}
        </main>
      </div>
    );
  }

  // ================= PURE INTERACTIVE C-END STAGE =================
  return (
    <div className="altar-root">
      <div className={`ignite-flash ${igniting ? 'flash-on' : ''}`} />

      <div className="altar-frame">
        {/* Minimal Floating Header */}
        <header className="altar-topbar">
          <div className="altar-brand">
            <span className="brand-seal">卦</span>
            <span>问天机</span>
          </div>
          <div className="altar-top-actions">
            {stage === 'reading' && (
              <button type="button" className="top-pill-btn" onClick={handleResetAltar}>
                <RotateCcw size={13} /> 重摇一卦
              </button>
            )}
            <button
              type="button"
              className="top-circle-btn"
              onClick={toggleSound}
              aria-label="声音开关"
            >
              {muted ? <VolumeX size={15} /> : <Volume2 size={15} />}
            </button>
          </div>
        </header>

        {/* ============================================================
            ACT 1: PHYSICAL BRONZE COIN TOSS ALTAR (0s Direct Play!)
            ============================================================ */}
        {stage === 'altar' && (
          <main className="altar-stage">
            {/* Invited Joint Hexagram Banner */}
            {initial.invitedHalf && (
              <div className="joint-invite-pill">
                ✦ 「{initial.invitedHalf.n || '好友'}」已掷出上卦【
                {TRIGRAMS[
                  (initial.invitedHalf.u[0] ? 1 : 0) +
                    (initial.invitedHalf.u[1] ? 2 : 0) +
                    (initial.invitedHalf.u[2] ? 4 : 0)
                ]?.name || '乾'}
                】· 请你补完下半卦
              </div>
            )}

            {/* Question Input + 1-Tap Incense Chips */}
            <div className="question-dock">
              <input
                type="text"
                className="question-input"
                maxLength={28}
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="输入你此刻最纠结的一个问题..."
              />
              <div className="q-chips">
                {QUESTION_PRESETS.map((p) => {
                  const clean = p.label.replace(/^[^\s]+\s/, '');
                  return (
                    <button
                      key={p.id}
                      type="button"
                      className={question === clean ? 'q-on' : ''}
                      onClick={() => {
                        playTap();
                        setQuestion(clean);
                      }}
                    >
                      {p.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Live Burning 6-Line Hexagram Rack (Builds Line-by-Line!) */}
            <div className="hex-rack">
              {[5, 4, 3, 2, 1, 0].map((lineIdx) => {
                const slot = altarLines[lineIdx];
                return (
                  <div
                    key={lineIdx}
                    className={`hex-line-row ${slot?.lit ? 'line-lit' : ''} ${
                      slot?.moving ? 'line-moving' : ''
                    } ${slot?.fromFriend ? 'line-friend' : ''}`}
                  >
                    {!slot?.lit ? (
                      <span className="line-ghost" />
                    ) : slot.yang ? (
                      <span className="line-yang" />
                    ) : (
                      <span className="line-yin">
                        <i />
                        <i />
                      </span>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Master's Live Whisper between Coin Throws */}
            <div className="master-whisper" key={whisper}>
              {whisper}
            </div>

            {/* CENTERPIECE: 60fps Physical Square-Hole Bronze Coin Canvas */}
            <CoinPhysicsCanvas
              ref={coinCanvasRef}
              onTossComplete={handleTossComplete}
              disabled={tossHistory.length >= 3 || igniting}
              tossCount={tossHistory.length}
            />

            {/* Tactile Toss Trigger */}
            <div className="altar-footer">
              <button
                type="button"
                className="toss-trigger-btn"
                disabled={tossHistory.length >= 3 || igniting}
                onClick={() => coinCanvasRef.current?.toss()}
              >
                <Compass size={17} />
                {tossHistory.length >= 3
                  ? '六爻已成 · 正在启卦...'
                  : `轻触或向上划抛铜钱（第 ${tossHistory.length + 1} / 3 掷）`}
              </button>
              <div className="altar-hint">真实《周易》六十四卦物理摇卦 · 开声聆听古钱清鸣</div>
            </div>
          </main>
        )}

        {/* ============================================================
            ACT 2: MOLTEN-GOLD HEXAGRAM + LIVE INTERACTIVE MASTER
            ============================================================ */}
        {stage === 'reading' && hex && (
          <main className="reading-stage">
            {/* Compact Iconic Hexagram Hero Plaque */}
            <section className="hex-plaque">
              <div className="plaque-left">
                <div className="plaque-bars">
                  {[5, 4, 3, 2, 1, 0].map((i) => {
                    const ln = hex.lines[i];
                    return (
                      <div
                        key={i}
                        className={`pbar-row ${ln.moving ? 'pbar-moving' : ''}`}
                      >
                        {ln.yang ? (
                          <span className="pbar-yang" />
                        ) : (
                          <span className="pbar-yin">
                            <i />
                            <i />
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
                <span className="plaque-tri-sub">
                  上{hex.upperTri.name}下{hex.lowerTri.name}
                </span>
              </div>

              <div className="plaque-mid">
                <div className="plaque-no">
                  {initial.invitedHalf
                    ? `你 × ${initial.invitedHalf.n || 'TA'} 合卦 · 第 ${hex.no} 卦`
                    : `周易第 ${hex.no} 卦`}
                </div>
                <h1 className="plaque-title">{hex.fullTitle}</h1>
                <div className="plaque-ancient">「{hex.ancient}」</div>
              </div>

              <div className="plaque-seal">{hex.rank}</div>
            </section>

            {/* Live Typewriter Master Opening Stream */}
            <section className="master-stream">
              <div className="ms-bubble ms-ai ms-opening">
                <div className="ms-role">✦ 天机主理人 · 断语</div>
                <p className="ms-verdict-text">
                  {typedVerdict}
                  {typedVerdict.length < (`「${hex.fullTitle}」：${hex.verdict}`).length && (
                    <span className="type-cursor" />
                  )}
                </p>
              </div>

              {/* 3 Interactive Mind-Reading Probe Cards */}
              <div className="probe-row">
                <button
                  type="button"
                  className={`probe-btn ${usedProbes.blindspot ? 'probe-used' : ''}`}
                  onClick={() => triggerProbe('blindspot')}
                >
                  🗡️ 戳穿我的盲区
                </button>
                <button
                  type="button"
                  className={`probe-btn ${usedProbes.timeline ? 'probe-used' : ''}`}
                  onClick={() => triggerProbe('timeline')}
                >
                  ⏳ 90天转折点
                </button>
                <button
                  type="button"
                  className={`probe-btn ${usedProbes.move ? 'probe-used' : ''}`}
                  onClick={() => triggerProbe('move')}
                >
                  ⚡ 破局狠招
                </button>
              </div>

              {/* Dynamic Interactive Chat & 90-Day Pulse Timeline */}
              {chatFeed.map((item, idx) => {
                if (item.role === 'timeline') {
                  const activeNode = item.items[activeDayIdx] || item.items[1];
                  return (
                    <div key={idx} className="ms-bubble ms-ai ms-timeline-card">
                      <div className="ms-role">⏳ 未来 90 天气运脉搏（点击节点探查）</div>
                      <div className="tl-nodes">
                        {item.items.map((node, ni) => (
                          <button
                            key={ni}
                            type="button"
                            className={`tl-node ${activeDayIdx === ni ? 'tl-on' : ''}`}
                            onClick={() => {
                              playTap();
                              setActiveDayIdx(ni);
                            }}
                          >
                            <div className="tl-bar-wrap">
                              <div className="tl-bar" style={{ height: `${node.energy}%` }} />
                            </div>
                            <span>{node.day}</span>
                          </button>
                        ))}
                      </div>
                      <div className="tl-detail">
                        <strong>
                          {activeNode.day} · {activeNode.phase}（势能 {activeNode.energy}）
                        </strong>
                        <p>{activeNode.note}</p>
                      </div>
                    </div>
                  );
                }

                return (
                  <div
                    key={idx}
                    className={`ms-bubble ${item.role === 'user' ? 'ms-user' : 'ms-ai'}`}
                  >
                    {item.text}
                  </div>
                );
              })}

              {asking && <div className="ms-bubble ms-ai">正在结合动爻推演...</div>}
              <div ref={chatEndRef} />
            </section>

            {/* Live Follow-Up Input Bar */}
            <div className="reading-input-bar">
              <input
                type="text"
                placeholder="继续追问主理人（例：我明天该主动吗？）"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSendChat()}
              />
              <button type="button" onClick={handleSendChat} aria-label="追问">
                <Send size={15} />
              </button>
            </div>

            {/* 3 Viral & Utility Action Pills */}
            <div className="reading-dock">
              <button
                type="button"
                className="rd-btn rd-gold"
                onClick={() => {
                  playTap();
                  setActiveSheet('joint');
                }}
              >
                <Users size={14} /> 让TA补下半卦
              </button>
              <button
                type="button"
                className="rd-btn"
                onClick={() => {
                  playTap();
                  setYesNoState({ flipping: false, result: null });
                  setActiveSheet('yesno');
                }}
              >
                <Sparkles size={14} /> 决断钱
              </button>
              <button type="button" className="rd-btn" onClick={handleOpenTalisman}>
                <Download size={14} /> 存卦签
              </button>
            </div>
          </main>
        )}
      </div>

      {/* ================= SHEET 1: ZEIGARNIK JOINT HEXAGRAM ("你掷上卦 · TA 掷下卦") ================= */}
      {activeSheet === 'joint' && hex && (
        <div className="cel-sheet-backdrop" onClick={() => setActiveSheet(null)}>
          <div className="cel-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="cel-sheet-handle" />
            <div className="cel-sheet-head">
              <span>双人同掷合卦 · 邀 TA 补完下半卦</span>
              <button type="button" className="cel-x" onClick={() => setActiveSheet(null)}>
                <X size={15} />
              </button>
            </div>
            <p className="sheet-copy">
              你刚才已掷出上卦【<b>{hex.upperTri.name} · {hex.upperTri.nature}</b>】。把专属链接发给对象/暧昧对象或合伙人，对方点开后会看到你的半个残卦，必须亲手抛掷 3 次铜钱才能合体揭晓你们的完整六十四卦！
            </p>
            <div className="syn-relay-row" style={{ marginBottom: 12 }}>
              <input
                type="text"
                maxLength={8}
                placeholder="你的称呼（选填，显示在邀请页）"
                value={myNick}
                onChange={(e) => setMyNick(e.target.value)}
              />
            </div>
            <button type="button" className="syn-calc-btn" onClick={handleCopyJointLink}>
              {copiedId === 'joint' ? <Check size={15} /> : <Copy size={15} />}
              {copiedId === 'joint' ? '已复制残卦邀请链，快甩给 TA！' : '复制专属链接 · 让 TA 补完下半卦'}
            </button>
          </div>
        </div>
      )}

      {/* ================= SHEET 2: 1-COIN INSTANT YES/NO DECIDER ================= */}
      {activeSheet === 'yesno' && (
        <div className="cel-sheet-backdrop" onClick={() => setActiveSheet(null)}>
          <div className="cel-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="cel-sheet-handle" />
            <div className="cel-sheet-head">
              <span>一枚决断钱 · 纠结二选一时抛它</span>
              <button type="button" className="cel-x" onClick={() => setActiveSheet(null)}>
                <X size={15} />
              </button>
            </div>
            <div className="yesno-stage">
              <button
                type="button"
                className={`big-decider-coin ${yesNoState.flipping ? 'coin-spin' : ''} ${
                  yesNoState.result ? (yesNoState.result.isYes ? 'coin-yang' : 'coin-yin') : ''
                }`}
                onClick={handleFlipYesNo}
              >
                <span className="coin-hole" />
                <em>{yesNoState.flipping ? '...' : yesNoState.result ? (yesNoState.result.isYes ? '阳' : '阴') : '抛'}</em>
              </button>
              {yesNoState.result ? (
                <div className="yesno-res">
                  <div className="yn-side">{yesNoState.result.side}</div>
                  <h3>{yesNoState.result.verdict}</h3>
                  <p>{yesNoState.result.sub}</p>
                </div>
              ) : (
                <p className="sheet-copy" style={{ textAlign: 'center', margin: '14px 0 0' }}>
                  心中默念一个“做或不做”的决定，轻触铜钱一掷定音
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ================= SHEET 3: ZERO-QR TALISMAN CARD ================= */}
      {activeSheet === 'talisman' && talismanUrl && (
        <div className="cel-sheet-backdrop" onClick={() => setActiveSheet(null)}>
          <div className="cel-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="cel-sheet-handle" />
            <div className="cel-sheet-head">
              <span>无码鎏金卦签（小红书 / 朋友圈直发）</span>
              <button type="button" className="cel-x" onClick={() => setActiveSheet(null)}>
                <X size={15} />
              </button>
            </div>
            <img src={talismanUrl} alt="问天机鎏金卦签" className="cel-wallpaper-img" />
            <a
              href={talismanUrl}
              download={`问天机-${hex?.fullTitle || '卦签'}.png`}
              className="syn-calc-btn"
              style={{ textDecoration: 'none' }}
            >
              <Download size={15} /> 保存高清鎏金卦签
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
