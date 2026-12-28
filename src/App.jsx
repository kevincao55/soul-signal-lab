import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Volume2,
  VolumeX,
  Users,
  Sparkles,
  Download,
  Copy,
  Check,
  Send,
  Lock,
  RotateCcw,
  X,
  ArrowLeft,
  Flame,
  BarChart3,
  Settings,
} from 'lucide-react';
import CosmicDustCanvas from './components/CosmicDustCanvas';
import OracleCard3D from './components/OracleCard3D';
import TrafficStudio from './components/TrafficStudio';
import AnalyticsBoard from './components/AnalyticsBoard';
import {
  computeBaziProfile,
  computeSynergy,
  askBaziOracle,
  encodeBirthPayload,
  decodeBirthPayload,
} from './utils/baziEngine';
import { renderOracleWallpaper } from './utils/oracleWallpaper';
import { getLlmConfig, saveLlmConfig } from './utils/aiEngine';
import { getTelemetry, resetTelemetry, trackEvent } from './utils/telemetry';
import {
  isSoundEnabled,
  setSoundEnabled,
  playTap,
  playTick,
  playChargePulse,
  playSupernovaReveal,
} from './utils/soundFx';

const YEARS = Array.from({ length: 50 }, (_, i) => 1962 + i);
const MONTHS = Array.from({ length: 12 }, (_, i) => i + 1);
const DAYS = Array.from({ length: 31 }, (_, i) => i + 1);

function readInitialParams() {
  const params = new URLSearchParams(window.location.search);
  const isAdmin = params.get('admin') === '1';
  const invitedPartner = decodeBirthPayload(params.get('b'));
  return { isAdmin, invitedPartner };
}

export default function App() {
  const initial = useMemo(() => readInitialParams(), []);
  const [adminMode, setAdminMode] = useState(initial.isAdmin);
  const [adminTab, setAdminTab] = useState('traffic');
  const [telemetry, setTelemetry] = useState(() => getTelemetry());
  const [llmCfg, setLlmCfg] = useState(() => getLlmConfig());
  const [savedCfg, setSavedCfg] = useState(false);

  // Core C-End State: entry -> reveal
  const [stage, setStage] = useState('entry'); // entry | reveal
  const [birth, setBirth] = useState({ year: 1998, month: 6, day: 18 });
  const [profile, setProfile] = useState(null);
  const [muted, setMuted] = useState(!isSoundEnabled());

  // Vortex Charge Ritual Physics (0..1) + Supernova Burst
  const [charge, setCharge] = useState(0);
  const [charging, setCharging] = useState(false);
  const [flashBurst, setFlashBurst] = useState(false);
  const [burstSignal, setBurstSignal] = useState(0);
  const chargeTimerRef = useRef(null);
  const chargeValRef = useRef(0);

  // Two-Person Synergy ("谁旺谁 · 谁克谁")
  const [partnerBirth, setPartnerBirth] = useState(
    initial.invitedPartner
      ? {
          year: initial.invitedPartner.y || 1997,
          month: initial.invitedPartner.m || 10,
          day: initial.invitedPartner.d || 12,
          name: initial.invitedPartner.n || '邀请你的好友',
        }
      : { year: 1997, month: 10, day: 12, name: 'TA' }
  );
  const [synergy, setSynergy] = useState(null);
  const [myNick, setMyNick] = useState('');
  const [copiedId, setCopiedId] = useState('');

  // AI Oracle 1-on-1 Q&A Sheet
  const [messages, setMessages] = useState([]);
  const [chatInput, setChatInput] = useState('');
  const [freeQLeft, setFreeQLeft] = useState(2);
  const [vipOracle, setVipOracle] = useState(false);
  const [asking, setAsking] = useState(false);

  // Native Spring Bottom Sheets
  const [activeSheet, setActiveSheet] = useState(null); // null | 'synergy' | 'oracle' | 'wallpaper'
  const [wallpaperUrl, setWallpaperUrl] = useState('');

  useEffect(() => {
    const t = trackEvent('A', 'views', initial.invitedPartner ? 'from_synergy_invite' : 'oracle_entry');
    setTelemetry(t);
    return () => clearInterval(chargeTimerRef.current);
  }, []);

  const toggleSound = () => {
    const next = !muted;
    setMuted(next);
    setSoundEnabled(!next);
    if (!next) playTap();
  };

  const triggerReveal = () => {
    clearInterval(chargeTimerRef.current);
    setCharging(false);
    setCharge(0);
    chargeValRef.current = 0;

    const computed = computeBaziProfile(birth.year, birth.month, birth.day, myNick);
    setProfile(computed);

    // If arrived via friend invite (?b=...), auto-compute synergy immediately!
    if (initial.invitedPartner) {
      const pProf = computeBaziProfile(
        initial.invitedPartner.y,
        initial.invitedPartner.m,
        initial.invitedPartner.d,
        initial.invitedPartner.n || '你的好友'
      );
      setSynergy(computeSynergy(computed, pProf));
    } else {
      setSynergy(null);
    }

    setMessages([
      {
        role: 'ai',
        text: `已起盘：${computed.pillars.year}年 ${computed.pillars.month}月 ${computed.pillars.day}日，日主「${computed.dayMaster}${computed.dayElem} · ${computed.nayin}」。你眼下最想问事业搞钱，还是某段关系的去留？`,
      },
    ]);
    setFreeQLeft(2);
    setVipOracle(false);

    // Supernova gold flash & shockwave!
    playSupernovaReveal();
    setBurstSignal((n) => n + 1);
    setFlashBurst(true);
    setTimeout(() => setStage('reveal'), 180);
    setTimeout(() => setFlashBurst(false), 680);

    const t = trackEvent('A', 'completes', `${computed.dayMaster}${computed.dayElem}:${computed.nayin}`);
    setTelemetry(t);
  };

  // Smooth Press-and-Hold Vortex (OR crisp tap auto-completes smoothly in 0.7s!)
  const startVortexCharge = () => {
    if (charging) return;
    setCharging(true);
    chargeValRef.current = 0.08;
    setCharge(0.08);
    playChargePulse(0.1);

    clearInterval(chargeTimerRef.current);
    chargeTimerRef.current = setInterval(() => {
      const next = Math.min(1, chargeValRef.current + 0.085);
      chargeValRef.current = next;
      setCharge(next);
      if (Math.round(next * 100) % 24 < 9) {
        playChargePulse(next);
      }
      if (next >= 1) {
        triggerReveal();
      }
    }, 55);
  };

  const handleComputeSynergy = () => {
    if (!profile) return;
    playSupernovaReveal();
    const pProf = computeBaziProfile(
      partnerBirth.year,
      partnerBirth.month,
      partnerBirth.day,
      partnerBirth.name || 'TA'
    );
    const syn = computeSynergy(profile, pProf);
    setSynergy(syn);
    const t = trackEvent('B', 'completes', `${syn.meLabel}_x_${syn.partnerLabel}`);
    setTelemetry(t);
  };

  const handleCopyInviteLink = () => {
    playTap();
    const url = new URL(window.location.href);
    url.searchParams.delete('admin');
    url.searchParams.set(
      'b',
      encodeBirthPayload({
        y: birth.year,
        m: birth.month,
        d: birth.day,
        n: myNick.trim() || `${profile?.dayMaster || ''}${profile?.dayElem || ''}好友`,
      })
    );
    const text = `我刚测出自己是「${profile?.dayMaster}${profile?.dayElem}命 · ${profile?.title}」，点开输入你的生日，测测咱俩五行到底谁旺谁、谁克谁👇\n${url.toString()}`;
    navigator.clipboard?.writeText(text);
    setCopiedId('invite');
    setTimeout(() => setCopiedId(''), 2000);
    const t = trackEvent('A', 'shareClicks', 'copy_synergy_invite');
    setTelemetry(t);
  };

  const handleOpenWallpaper = () => {
    if (!profile) return;
    playTap();
    setWallpaperUrl(renderOracleWallpaper(profile, synergy));
    setActiveSheet('wallpaper');
    const t = trackEvent('A', 'shareClicks', 'export_foil_wallpaper');
    setTelemetry(t);
  };

  const handleAskOracle = async (presetQ) => {
    const q = (presetQ ?? chatInput).trim();
    if (!q || asking || !profile) return;
    playTap();

    if (!vipOracle && freeQLeft <= 0) {
      const t = trackEvent('B', 'paywallClicks', 'oracle_deep_unlock');
      setTelemetry(t);
      return;
    }

    const t = trackEvent('B', 'aiFollowups', q.slice(0, 18));
    setTelemetry(t);

    setMessages((prev) => [...prev, { role: 'user', text: q }]);
    if (!presetQ) setChatInput('');
    setAsking(true);
    if (!vipOracle) setFreeQLeft((n) => Math.max(0, n - 1));

    const reply = await askBaziOracle(q, profile);
    setMessages((prev) => [...prev, { role: 'ai', text: reply }]);
    setAsking(false);
  };

  // ===================================================
  // HIDDEN OPERATIONS CONSOLE (?admin=1)
  // ===================================================
  if (adminMode) {
    const baseUrl = new URL(window.location.href);
    baseUrl.searchParams.delete('admin');
    baseUrl.searchParams.delete('b');
    return (
      <div className="admin-shell">
        <header className="admin-topbar">
          <div className="admin-brand">
            <button
              type="button"
              className="adm-btn"
              onClick={() => {
                setAdminMode(false);
                window.history.replaceState({}, '', baseUrl.toString());
              }}
            >
              <ArrowLeft size={14} /> 返回观象神谕
            </button>
            <strong>观象神谕 · 运营与大模型控制台</strong>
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
              <BarChart3 size={14} /> 转化漏斗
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
            <AnalyticsBoard
              data={telemetry}
              onReset={() => setTelemetry(resetTelemetry())}
            />
          )}
          {adminTab === 'config' && (
            <div className="config-panel">
              <h3>接入 DeepSeek / OpenAI 实时命理推演（可选）</h3>
              <p className="cfg-note">
                前端已内置 100% 精准万年历干支与五行生克算法；配置 API Key 后，「问 AI 命理师」将结合用户的真实三柱与 2026 流年实时对话。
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
                {savedCfg ? '✓ 已保存' : '保存模型配置'}
              </button>
            </div>
          )}
        </main>
      </div>
    );
  }

  // ===================================================
  // PURE CELESTIAL C-END STAGE
  // ===================================================
  const ringCircumference = 2 * Math.PI * 52;

  return (
    <div className="celestial-root">
      {/* 60fps Living Gold-Dust & Astrolabe Background */}
      <CosmicDustCanvas
        charge={charge}
        burstSignal={burstSignal}
        accentColor={profile?.theme?.accent || '#E8C57B'}
      />

      {/* Golden Supernova Flash Overlay */}
      <div className={`supernova-flash ${flashBurst ? 'flash-active' : ''}`} />

      <div className="celestial-frame">
        {/* Ultra-minimal Floating Header */}
        <header className="cel-topbar">
          <div className="cel-brand">
            <span className="cel-glyph-dot">✦</span>
            <span>观象 · 神谕</span>
          </div>
          <div className="cel-top-right">
            {stage === 'reveal' && (
              <button
                type="button"
                className="cel-icon-pill"
                onClick={() => {
                  playTap();
                  setStage('entry');
                }}
              >
                <RotateCcw size={13} /> 重排
              </button>
            )}
            <button
              type="button"
              className="cel-icon-circle"
              onClick={toggleSound}
              aria-label="音效开关"
            >
              {muted ? <VolumeX size={15} /> : <Volume2 size={15} />}
            </button>
          </div>
        </header>

        {/* ================= ACT 1: LIVING RITUAL ENTRY ================= */}
        {stage === 'entry' && (
          <main className="cel-entry">
            <div className="cel-entry-head">
              {initial.invitedPartner ? (
                <div className="cel-invite-tag">
                  ✦ 好友「{initial.invitedPartner.n || 'TA'}」邀你启封双人五行合盘
                </div>
              ) : (
                <div className="cel-kicker">丙午流年 · 真实干支历法演盘</div>
              )}
              <h1 className="cel-h1">
                天地干支，
                <span>照见本命</span>
              </h1>
              <p className="cel-sub">
                拨定公历生辰，长按星核聚能——启封你的 3D 烫金本命卡与 2026 流年天机
              </p>
            </div>

            {/* Center Minimalist Floating Birth Picker */}
            <div className="cel-picker-dock">
              <div className="cel-picker-col">
                <label htmlFor="sel-year">年</label>
                <select
                  id="sel-year"
                  value={birth.year}
                  onChange={(e) => {
                    playTick(760);
                    setBirth({ ...birth, year: Number(e.target.value) });
                  }}
                >
                  {YEARS.map((y) => (
                    <option key={y} value={y}>
                      {y}
                    </option>
                  ))}
                </select>
              </div>
              <span className="cel-picker-sep">·</span>
              <div className="cel-picker-col">
                <label htmlFor="sel-month">月</label>
                <select
                  id="sel-month"
                  value={birth.month}
                  onChange={(e) => {
                    playTick(840);
                    setBirth({ ...birth, month: Number(e.target.value) });
                  }}
                >
                  {MONTHS.map((m) => (
                    <option key={m} value={m}>
                      {String(m).padStart(2, '0')}
                    </option>
                  ))}
                </select>
              </div>
              <span className="cel-picker-sep">·</span>
              <div className="cel-picker-col">
                <label htmlFor="sel-day">日</label>
                <select
                  id="sel-day"
                  value={birth.day}
                  onChange={(e) => {
                    playTick(920);
                    setBirth({ ...birth, day: Number(e.target.value) });
                  }}
                >
                  {DAYS.map((d) => (
                    <option key={d} value={d}>
                      {String(d).padStart(2, '0')}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Luminous Celestial Core Vortex Trigger */}
            <div className="cel-orb-stage">
              <button
                type="button"
                className={`cel-orb-btn ${charging ? 'orb-charging' : ''}`}
                onPointerDown={startVortexCharge}
                aria-label="点击或长按星核聚能启封"
              >
                <svg className="orb-ring-svg" viewBox="0 0 120 120">
                  <circle className="orb-ring-bg" cx="60" cy="60" r="52" />
                  <circle
                    className="orb-ring-fill"
                    cx="60"
                    cy="60"
                    r="52"
                    strokeDasharray={ringCircumference}
                    strokeDashoffset={ringCircumference * (1 - charge)}
                  />
                </svg>
                <div className="orb-inner">
                  <span className="orb-kanji">{charging ? '聚' : '启'}</span>
                  <span className="orb-hint">
                    {charging ? `${Math.round(charge * 100)}%` : '轻触启封'}
                  </span>
                </div>
              </button>
              <div className="cel-privacy-note">纯本地历法演算 · 不上传任何生辰隐私</div>
            </div>
          </main>
        )}

        {/* ================= ACT 2: 3D HOLOGRAPHIC ORACLE STAGE ================= */}
        {stage === 'reveal' && profile && (
          <main className="cel-reveal">
            {/* If synergy already computed (e.g. from friend invite), show sleek floating pill */}
            {synergy && (
              <button
                type="button"
                className="synergy-ribbon"
                onClick={() => {
                  playTap();
                  setActiveSheet('synergy');
                }}
              >
                <span>✦ {synergy.dynamicTag} · 契合 {synergy.score}%</span>
                <em>查看详批 →</em>
              </button>
            )}

            {/* UNDISPUTED HERO CENTERPIECE: 3D Tiltable & Flippable Gold-Foil Card */}
            <OracleCard3D profile={profile} />

            {/* Clean Minimalist 3-Action Bar below the 3D Art Card */}
            <div className="cel-action-dock">
              <button
                type="button"
                className="cel-act-btn cel-act-gold"
                onClick={() => {
                  playTap();
                  setActiveSheet('synergy');
                }}
              >
                <Users size={15} /> 测谁旺我 / 克我
              </button>
              <button
                type="button"
                className="cel-act-btn"
                onClick={() => {
                  playTap();
                  setActiveSheet('oracle');
                }}
              >
                <Sparkles size={15} /> 问 AI 命理师
              </button>
              <button
                type="button"
                className="cel-act-btn"
                onClick={handleOpenWallpaper}
              >
                <Download size={15} /> 存壁纸
              </button>
            </div>
          </main>
        )}
      </div>

      {/* ================= BOTTOM SHEET 1: TWO-PERSON SYNERGY ("谁旺谁 · 谁克谁") ================= */}
      {activeSheet === 'synergy' && profile && (
        <div className="cel-sheet-backdrop" onClick={() => setActiveSheet(null)}>
          <div className="cel-sheet cel-sheet-tall" onClick={(e) => e.stopPropagation()}>
            <div className="cel-sheet-handle" />
            <div className="cel-sheet-head">
              <span>五行合盘 · 测你们谁旺谁、谁克谁</span>
              <button type="button" className="cel-x" onClick={() => setActiveSheet(null)}>
                <X size={15} />
              </button>
            </div>

            <div className="cel-sheet-scroll">
              {/* Instant Local Partner Input */}
              <div className="syn-input-box">
                <div className="syn-input-title">方式一：直接输入 TA 的公历生日当场起盘</div>
                <div className="syn-date-row">
                  <select
                    value={partnerBirth.year}
                    onChange={(e) => setPartnerBirth({ ...partnerBirth, year: Number(e.target.value) })}
                  >
                    {YEARS.map((y) => (
                      <option key={y} value={y}>{y}年</option>
                    ))}
                  </select>
                  <select
                    value={partnerBirth.month}
                    onChange={(e) => setPartnerBirth({ ...partnerBirth, month: Number(e.target.value) })}
                  >
                    {MONTHS.map((m) => (
                      <option key={m} value={m}>{m}月</option>
                    ))}
                  </select>
                  <select
                    value={partnerBirth.day}
                    onChange={(e) => setPartnerBirth({ ...partnerBirth, day: Number(e.target.value) })}
                  >
                    {DAYS.map((d) => (
                      <option key={d} value={d}>{d}日</option>
                    ))}
                  </select>
                </div>
                <button type="button" className="syn-calc-btn" onClick={handleComputeSynergy}>
                  ✦ 立即推演我（{profile.dayMaster}{profile.dayElem}）与 TA 的五行生克
                </button>
              </div>

              {/* Computed Real Synergy Verdict */}
              {synergy && (
                <div className="syn-result-card">
                  <div className="syn-res-top">
                    <span className="syn-tag">{synergy.dynamicTag}</span>
                    <strong className="syn-score">{synergy.score}%</strong>
                  </div>
                  <h3 className="syn-headline">{synergy.headline}</h3>

                  {/* Power / Nourishment Balance Bar */}
                  <div className="syn-balance">
                    <div className="syn-bal-labels">
                      <span>你（{synergy.meLabel}）主导/输出</span>
                      <span>TA（{synergy.partnerLabel}）主导/影响</span>
                    </div>
                    <div className="syn-bal-track">
                      <div className="syn-bal-fill" style={{ width: `${synergy.powerBalance}%` }} />
                    </div>
                  </div>

                  <p className="syn-verdict">{synergy.verdict}</p>
                  {synergy.bonusNotes.map((bn, idx) => (
                    <div key={idx} className="syn-bonus">✦ {bn}</div>
                  ))}
                </div>
              )}

              {/* Relay Link for Viral WeChat Sharing */}
              <div className="syn-relay-box">
                <div className="syn-input-title">方式二：不知道 TA 生日？发专属链接让 TA 自己填</div>
                <div className="syn-relay-row">
                  <input
                    type="text"
                    maxLength={8}
                    placeholder="你的称呼（选填）"
                    value={myNick}
                    onChange={(e) => setMyNick(e.target.value)}
                  />
                  <button type="button" onClick={handleCopyInviteLink}>
                    {copiedId === 'invite' ? <Check size={14} /> : <Copy size={14} />}
                    {copiedId === 'invite' ? '已复制链接' : '发给TA合测'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================= BOTTOM SHEET 2: AI ORACLE 1-ON-1 ================= */}
      {activeSheet === 'oracle' && profile && (
        <div className="cel-sheet-backdrop" onClick={() => setActiveSheet(null)}>
          <div className="cel-sheet cel-sheet-tall" onClick={(e) => e.stopPropagation()}>
            <div className="cel-sheet-handle" />
            <div className="cel-sheet-head">
              <span>AI 命理师 · 基于「{profile.dayMaster}{profile.dayElem}」实时推演</span>
              <button type="button" className="cel-x" onClick={() => setActiveSheet(null)}>
                <X size={15} />
              </button>
            </div>

            <div className="oracle-chat-list">
              {messages.map((m, idx) => (
                <div key={idx} className={`oc-bubble ${m.role === 'user' ? 'oc-user' : 'oc-ai'}`}>
                  {m.text}
                </div>
              ))}
              {asking && <div className="oc-bubble oc-ai">正在结合你的三柱与丙午流年推演...</div>}
            </div>

            <div className="oc-quick-row">
              <button type="button" onClick={() => handleAskOracle('2026年我最容易在哪个方向搞到钱？')}>
                今年怎么搞钱？
              </button>
              <button type="button" onClick={() => handleAskOracle('这段感情总让我内耗，我该进还是退？')}>
                感情该进还是退？
              </button>
              <button type="button" onClick={() => handleAskOracle('为什么前两年这么累，什么时候转运？')}>
                何时迎来转运？
              </button>
            </div>

            {!vipOracle && freeQLeft <= 0 ? (
              <button
                type="button"
                className="syn-calc-btn"
                onClick={() => {
                  playSupernovaReveal();
                  setVipOracle(true);
                  const t = trackEvent('B', 'unlocked', 'oracle_vip_mock');
                  setTelemetry(t);
                }}
              >
                <Lock size={14} /> 免费模拟解锁无限次深度问卦（¥9.9 内测体验）
              </button>
            ) : (
              <div className="oc-input-row">
                <input
                  type="text"
                  placeholder={`输入你的困惑（剩余免费 ${vipOracle ? '无限' : freeQLeft} 次）...`}
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleAskOracle()}
                />
                <button type="button" onClick={() => handleAskOracle()} aria-label="发送">
                  <Send size={15} />
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ================= BOTTOM SHEET 3: ZERO-QR WALLPAPER EXPORT ================= */}
      {activeSheet === 'wallpaper' && wallpaperUrl && (
        <div className="cel-sheet-backdrop" onClick={() => setActiveSheet(null)}>
          <div className="cel-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="cel-sheet-handle" />
            <div className="cel-sheet-head">
              <span>无码本命流光壁纸（可直接发小红书 / 朋友圈）</span>
              <button type="button" className="cel-x" onClick={() => setActiveSheet(null)}>
                <X size={15} />
              </button>
            </div>
            <img src={wallpaperUrl} alt="东方干支本命流光卡" className="cel-wallpaper-img" />
            <a
              href={wallpaperUrl}
              download={`观象神谕-${profile?.dayMaster}${profile?.dayElem}命.png`}
              className="syn-calc-btn"
              style={{ textDecoration: 'none' }}
            >
              <Download size={15} /> 保存高清无码本命卡
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
