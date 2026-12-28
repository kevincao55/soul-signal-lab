import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Play,
  Users,
  Share2,
  Download,
  Copy,
  Check,
  Lock,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  X,
  RotateCcw,
} from 'lucide-react';
import {
  TRACKS,
  CURRENT_YEAR,
  generateKLineSeries,
  compareTwoKLines,
  encodeVsPayload,
} from '../utils/klineEngine';
import { renderKLineShareCard } from '../utils/exportCard';
import { trackEvent } from '../utils/telemetry';
import { playTap, playTick, playStamp } from '../utils/soundFx';
import KLineChartCanvas from './KLineChartCanvas';

// Interaction Psychology Architecture:
// 1. Entry Stage (Hick's Law + Curiosity Gap + Micro-Ritual Ignition):
//    ONE focal point on pure obsidian void — giant tactile Birth Year Dial + Hold/Tap Ignition.
// 2. Result Stage (Single Focal Point + Direct Manipulation + Peak-End Rule):
//    Giant edge-to-edge 60fps K-Line dominates the screen; secondary flows (PK / Share / Playbook)
//    live cleanly inside native spring Bottom Sheets so the main canvas NEVER feels cluttered!

export default function LifeKLine({ vsPartner, onTelemetryChange }) {
  const [stage, setStage] = useState(vsPartner ? 'chart' : 'entry'); // entry | chart
  const [birthYear, setBirthYear] = useState(1998);
  const [track, setTrack] = useState('wealth');
  const [nickname, setNickname] = useState('');

  // Micro-ritual ignition charge (supports both smooth 0.5s hold AND instant tap!)
  const [igniting, setIgniting] = useState(false);
  const [ignitePct, setIgnitePct] = useState(0);
  const igniteTimerRef = useRef(null);

  const data = useMemo(
    () => generateKLineSeries({ birthYear, track, vibe: 'ambitious', nickname }),
    [birthYear, track, nickname]
  );
  const vsData = useMemo(() => compareTwoKLines(data, vsPartner), [data, vsPartner]);

  const currentIdx = useMemo(() => {
    const idx = data.candles.findIndex((c) => c.year === CURRENT_YEAR);
    return idx >= 0 ? idx : 8;
  }, [data]);

  const [selectedIdx, setSelectedIdx] = useState(currentIdx);
  const [replaySignal, setReplaySignal] = useState(0);
  const [isReplaying, setIsReplaying] = useState(false);

  // Native Bottom Sheets (Progressive Disclosure — zero on-screen clutter!)
  const [activeSheet, setActiveSheet] = useState(null); // null | 'share' | 'pk' | 'playbook'
  const [cardUrl, setCardUrl] = useState('');
  const [copiedId, setCopiedId] = useState('');
  const [unlockedPro, setUnlockedPro] = useState(false);

  useEffect(() => {
    setSelectedIdx(currentIdx);
  }, [currentIdx]);

  useEffect(() => {
    const t = trackEvent('A', 'views', vsPartner ? 'kline_vs_entry' : 'kline_entry');
    onTelemetryChange?.(t);
    return () => clearInterval(igniteTimerRef.current);
  }, []);

  const stepYear = (delta) => {
    const next = Math.min(2008, Math.max(1980, birthYear + delta));
    if (next === birthYear) return;
    playTick(760 + (next - 1980) * 14);
    setBirthYear(next);
  };

  const launchChart = () => {
    clearInterval(igniteTimerRef.current);
    setIgniting(false);
    setIgnitePct(100);
    playStamp();
    setStage('chart');
    setReplaySignal(0);
    const t = trackEvent('A', 'completes', `launch_${birthYear}_${track}`);
    onTelemetryChange?.(t);
  };

  const startIgnite = () => {
    if (igniting) return;
    setIgniting(true);
    setIgnitePct(12);
    playTick(600);
    let p = 12;
    clearInterval(igniteTimerRef.current);
    igniteTimerRef.current = setInterval(() => {
      p += 16;
      setIgnitePct(Math.min(100, p));
      playTick(600 + p * 5);
      if (p >= 100) {
        launchChart();
      }
    }, 65);
  };

  // Even a quick click launches cleanly after visual pop so zero friction!
  const endIgnite = () => {
    if (!igniting) return;
    if (ignitePct < 100) {
      launchChart();
    }
  };

  const activeCandle = data.candles[selectedIdx] || data.currentCandle;
  const isUp = activeCandle.isUp;

  const handleOpenShare = () => {
    playStamp();
    setCardUrl(renderKLineShareCard(data, vsData));
    setActiveSheet('share');
    const t = trackEvent('A', 'shareClicks', 'kline_open_card');
    onTelemetryChange?.(t);
  };

  const handleCopyVsLink = () => {
    playTap();
    const url = new URL(window.location.href);
    url.searchParams.delete('admin');
    url.searchParams.set('v', 'kline');
    url.searchParams.set(
      'vs',
      encodeVsPayload({
        name: nickname.trim() || `${String(birthYear).slice(2)}年搭子`,
        birthYear,
        vibe: 'ambitious',
      })
    );
    const text = `我测出 ${data.nextBull.year} 年（${data.nextBull.age}岁）是我的人生主升浪！点开把你的走势叠加到我大盘上，看看咱俩哪年黄金交叉👇\n${url.toString()}`;
    navigator.clipboard?.writeText(text);
    setCopiedId('vs');
    setTimeout(() => setCopiedId(''), 2000);
    const t = trackEvent('A', 'shareClicks', 'kline_copy_vs');
    onTelemetryChange?.(t);
  };

  const handleReplay = () => {
    playTap();
    setIsReplaying(true);
    setReplaySignal((n) => n + 1);
    const t = trackEvent('A', 'shareClicks', 'kline_5s_replay');
    onTelemetryChange?.(t);
  };

  const handleUnlockPro = () => {
    playStamp();
    setUnlockedPro(true);
    const t = trackEvent('A', 'unlocked', 'kline_playbook_unlock');
    onTelemetryChange?.(t);
  };

  // ===================================================
  // STAGE 1: ZERO-CLUTTER PSYCHOLOGICAL ENTRY (1 Focal Point)
  // ===================================================
  if (stage === 'entry') {
    return (
      <div className="zen-entry-stage">
        <div className="zen-hook">
          <div className="zen-kicker">2026 人生大盘终端</div>
          <h1 className="zen-h1">
            你人生最猛的那根大阳线，
            <br />
            <span>还有几年到来？</span>
          </h1>
        </div>

        {/* Center Single Focal Point: Giant Tactile Birth Year Dial */}
        <div className="dial-centerpiece">
          <div className="dial-label">选择你的出生年份</div>
          <div className="dial-row">
            <button type="button" className="dial-arrow" onClick={() => stepYear(-1)} aria-label="减一年">
              <ChevronLeft size={24} />
            </button>
            <div className="dial-year-display">
              <span className="dial-ghost">{birthYear - 1}</span>
              <strong className="dial-active">{birthYear}</strong>
              <span className="dial-ghost">{birthYear + 1}</span>
            </div>
            <button type="button" className="dial-arrow" onClick={() => stepYear(1)} aria-label="加一年">
              <ChevronRight size={24} />
            </button>
          </div>

          <div className="zen-track-pills">
            {TRACKS.map((t) => (
              <button
                key={t.id}
                type="button"
                className={track === t.id ? 'zt-on' : ''}
                onClick={() => {
                  playTap();
                  setTrack(t.id);
                }}
              >
                {t.label.slice(0, 2)}盘
              </button>
            ))}
          </div>
        </div>

        {/* Micro-Ritual Tactile Ignition Button */}
        <div className="zen-bottom-cta">
          <button
            type="button"
            className={`ignite-btn ${igniting ? 'is-igniting' : ''}`}
            onPointerDown={startIgnite}
            onPointerUp={endIgnite}
            onPointerLeave={() => {
              if (igniting && ignitePct < 100) {
                clearInterval(igniteTimerRef.current);
                setIgniting(false);
                setIgnitePct(0);
              }
            }}
          >
            <span className="ignite-fill" style={{ width: `${ignitePct}%` }} />
            <span className="ignite-label">
              <Sparkles size={17} />
              {igniting ? '正在拉取你的人生走势...' : '轻按开启 · 生成我的 K 线大盘'}
            </span>
          </button>
          <div className="zen-sub-hint">不填隐私 · 仅需出生年 · 实时红涨绿跌推演</div>
        </div>
      </div>
    );
  }

  // ===================================================
  // STAGE 2: SINGLE-FOCUS GIANT K-LINE HERO (Fits 1 Screen!)
  // ===================================================
  return (
    <div className={`hero-chart-stage ${isReplaying ? (isUp ? 'ambient-bull' : 'ambient-bear') : ''}`}>
      {/* Minimal Top Meta Line */}
      <div className="hero-meta-row">
        <div className="hero-code-cluster">
          <span className="hero-code">{data.stockCode}</span>
          {vsData ? (
            <span className="hero-vs-pill">⚡ 黄金交叉 {vsData.goldenCrossYear}年</span>
          ) : (
            <span className="hero-track-switch">
              {TRACKS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  className={track === t.id ? 'hts-on' : ''}
                  onClick={() => {
                    playTap();
                    setTrack(t.id);
                    setReplaySignal(0);
                  }}
                >
                  {t.label.slice(0, 2)}
                </button>
              ))}
            </span>
          )}
        </div>
        <button
          type="button"
          className="mini-reset-btn"
          onClick={() => {
            playTap();
            setStage('entry');
          }}
        >
          <RotateCcw size={13} /> {birthYear}年
        </button>
      </div>

      {/* Giant Focus Metric + Live 1-Line Roast (NO box borders!) */}
      <div className="hero-readout">
        <div className="hero-num-row">
          <span className={`hero-big-num ${isUp ? 'txt-bull' : 'txt-bear'}`}>
            {activeCandle.close.toFixed(1)}
          </span>
          <div className="hero-right-meta">
            <span className={`hero-pct-pill ${isUp ? 'pill-bull' : 'pill-bear'}`}>
              {activeCandle.changePct >= 0 ? '+' : ''}
              {activeCandle.changePct.toFixed(1)}% · {activeCandle.trendTag}
            </span>
            <span className="hero-year-sub">
              {activeCandle.year}年 · {activeCandle.age}岁 {activeCandle.isCurrent ? '（今年）' : ''}
            </span>
          </div>
        </div>

        {/* Single razor-sharp 1-line commentary dynamically updated while scrubbing */}
        <p className="hero-live-quote" key={activeCandle.year}>
          {activeCandle.note}
        </p>
      </div>

      {/* CENTERPIECE: Massive 60fps Full-Bleed K-Line Canvas */}
      <div className="hero-canvas-frame">
        <KLineChartCanvas
          candles={data.candles}
          selectedIdx={selectedIdx}
          onSelectIdx={setSelectedIdx}
          vsData={vsData}
          replaySignal={replaySignal}
          onReplayProgress={(_, running) => setIsReplaying(running)}
        />
        <div className="canvas-footer-hint">
          <span>← 左右滑动 K 线探查每一年 →</span>
          <b className="txt-bull">下波主升浪：{data.nextBull.year}年({data.nextBull.age}岁)</b>
        </div>
      </div>

      {/* 3 Minimalist Action Pills */}
      <div className="hero-action-bar">
        <button type="button" className="pill-act pill-act-red" onClick={handleReplay}>
          <Play size={14} /> {isReplaying ? '回放中...' : '5秒录屏'}
        </button>
        <button
          type="button"
          className="pill-act"
          onClick={() => {
            playTap();
            setActiveSheet('pk');
          }}
        >
          <Users size={14} /> 叠加TA
        </button>
        <button type="button" className="pill-act pill-act-white" onClick={handleOpenShare}>
          <Share2 size={14} /> 晒图卡
        </button>
      </div>

      {/* Progressive Disclosure Trigger — Keeps Main Screen Spotless */}
      <button
        type="button"
        className="drawer-peek-trigger"
        onClick={() => {
          playTap();
          setActiveSheet('playbook');
          const t = trackEvent('A', 'paywallClicks', 'open_playbook_sheet');
          onTelemetryChange?.(t);
        }}
      >
        <span>2026 操盘评级：{data.rating} · 查看逐季避坑清单</span>
        <ChevronUp size={15} />
      </button>

      {/* ============ NATIVE BOTTOM SHEETS ============ */}
      {activeSheet === 'share' && cardUrl && (
        <div className="sheet-backdrop" onClick={() => setActiveSheet(null)}>
          <div className="sheet-box" onClick={(e) => e.stopPropagation()}>
            <div className="sheet-handle" />
            <div className="sheet-top">
              <span>无码高级研报卡（小红书 / 朋友圈不限流）</span>
              <button type="button" className="icon-x" onClick={() => setActiveSheet(null)}>
                <X size={15} />
              </button>
            </div>
            <img src={cardUrl} alt="人生K线大盘卡片" className="exported-card-img" />
            <a
              href={cardUrl}
              download={`K线人生-${data.stockCode}.png`}
              className="sheet-primary-btn"
              style={{ textDecoration: 'none' }}
            >
              <Download size={15} /> 保存高清无码图
            </a>
          </div>
        </div>
      )}

      {activeSheet === 'pk' && (
        <div className="sheet-backdrop" onClick={() => setActiveSheet(null)}>
          <div className="sheet-box" onClick={(e) => e.stopPropagation()}>
            <div className="sheet-handle" />
            <div className="sheet-top">
              <span>叠加好友 / 对象走势，测「黄金交叉年」</span>
              <button type="button" className="icon-x" onClick={() => setActiveSheet(null)}>
                <X size={15} />
              </button>
            </div>
            <p className="sheet-desc">
              把你的专属链接发给 TA，对方点开后，TA 的走势会以金色曲线叠加到你的 K 线上，直接看清你们是“天生风险对冲”还是“同频暴涨”。
            </p>
            <input
              type="text"
              className="sheet-input"
              maxLength={8}
              placeholder="填你的代号（选填，显示在盘头）"
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
            />
            <button type="button" className="sheet-primary-btn" onClick={handleCopyVsLink}>
              {copiedId === 'vs' ? <Check size={15} /> : <Copy size={15} />}
              {copiedId === 'vs' ? '已复制叠加链接，快发给 TA' : '一键复制双人叠加链接'}
            </button>
          </div>
        </div>
      )}

      {activeSheet === 'playbook' && (
        <div className="sheet-backdrop" onClick={() => setActiveSheet(null)}>
          <div className="sheet-box" onClick={(e) => e.stopPropagation()}>
            <div className="sheet-handle" />
            <div className="sheet-top">
              <span>2026–2028 逐季抄底 / 避坑清单</span>
              <button type="button" className="icon-x" onClick={() => setActiveSheet(null)}>
                <X size={15} />
              </button>
            </div>
            <div className="sheet-verdict-quote">“{data.headlineVerdict}”</div>
            {unlockedPro ? (
              <ul className="sheet-bullet-list">
                <li>
                  <b>2026 下半年（筑底期）：</b>停止广撒网，把精力锁死在 1 个能直接出作品或现金流的小切口。
                </li>
                <li>
                  <b>{data.nextBull.year} 年（主升浪起爆）：</b>果断放大杠杆，切换高势能圈层，别再用保守心态度过上升期。
                </li>
                <li>
                  <b>风控止损线：</b>凡是熟人口头画饼合伙或反复消耗情绪的人，触及底线立刻清仓止损。
                </li>
              </ul>
            ) : (
              <>
                <div className="blur-preview-box">
                  <p>2026 Q3–Q4 精准筑底动作与时间窗口…</p>
                  <p>{data.nextBull.year} 年主升浪前夜的关键押注点…</p>
                  <p>最容易让你回撤 30% 的人际与决策陷阱…</p>
                </div>
                <button type="button" className="sheet-primary-btn" onClick={handleUnlockPro}>
                  <Lock size={15} /> 免费模拟解锁完整清单（¥9.9 内测体验）
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
