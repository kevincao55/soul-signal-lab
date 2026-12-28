import React, { useEffect, useMemo, useState } from 'react';
import {
  Play,
  Users,
  Download,
  Copy,
  Check,
  Lock,
  Sparkles,
  TrendingUp,
  TrendingDown,
  Minus,
  Plus,
  CheckCircle2,
  X,
} from 'lucide-react';
import {
  TRACKS,
  VIBES,
  CURRENT_YEAR,
  generateKLineSeries,
  compareTwoKLines,
  encodeVsPayload,
} from '../utils/klineEngine';
import { renderKLineShareCard } from '../utils/exportCard';
import { trackEvent } from '../utils/telemetry';
import { playTap, playStamp } from '../utils/soundFx';
import KLineChartCanvas from './KLineChartCanvas';

export default function LifeKLine({ vsPartner, onTelemetryChange }) {
  const [birthYear, setBirthYear] = useState(1998);
  const [track, setTrack] = useState('wealth'); // wealth | life | love
  const [vibe, setVibe] = useState('ambitious');
  const [nickname, setNickname] = useState('');

  const data = useMemo(
    () => generateKLineSeries({ birthYear, track, vibe, nickname }),
    [birthYear, track, vibe, nickname]
  );

  const vsData = useMemo(() => compareTwoKLines(data, vsPartner), [data, vsPartner]);

  const currentIdx = useMemo(() => {
    const idx = data.candles.findIndex((c) => c.year === CURRENT_YEAR);
    return idx >= 0 ? idx : 8;
  }, [data]);

  const [selectedIdx, setSelectedIdx] = useState(currentIdx);
  const [replaySignal, setReplaySignal] = useState(0);
  const [isReplaying, setIsReplaying] = useState(false);

  const [showShareModal, setShowShareModal] = useState(false);
  const [cardUrl, setCardUrl] = useState('');
  const [copiedId, setCopiedId] = useState('');
  const [showPayModal, setShowPayModal] = useState(false);
  const [unlockedPro, setUnlockedPro] = useState(false);

  useEffect(() => {
    setSelectedIdx(currentIdx);
  }, [currentIdx]);

  useEffect(() => {
    const t = trackEvent('A', 'views', vsPartner ? 'kline_vs_invite' : 'kline_open');
    onTelemetryChange?.(t);
  }, []);

  const activeCandle = data.candles[selectedIdx] || data.currentCandle;
  const isUp = activeCandle.isUp;

  const adjustYear = (delta) => {
    playTap();
    setBirthYear((y) => Math.min(2008, Math.max(1980, y + delta)));
    const t = trackEvent('A', 'starts', `year_${birthYear + delta}`);
    onTelemetryChange?.(t);
  };

  const handleTrackChange = (id) => {
    playTap();
    setTrack(id);
    setReplaySignal(0);
    const t = trackEvent('A', 'completes', `track_${id}`);
    onTelemetryChange?.(t);
  };

  const handleVibeChange = (id) => {
    playTap();
    setVibe(id);
    setReplaySignal(0);
  };

  const handleTriggerReplay = () => {
    playTap();
    setIsReplaying(true);
    setReplaySignal((n) => n + 1);
    const t = trackEvent('A', 'shareClicks', 'kline_5s_replay');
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
        vibe,
      })
    );
    const text = `我刚跑出我的人生 K 线大盘（${data.nextBull.year}年主升浪！），点开把你的走势叠加到我图上，看看咱俩哪年“黄金交叉”👇\n${url.toString()}`;
    navigator.clipboard?.writeText(text);
    setCopiedId('vs');
    setTimeout(() => setCopiedId(''), 2200);
    const t = trackEvent('A', 'shareClicks', 'copy_vs_pk_link');
    onTelemetryChange?.(t);
  };

  const handleOpenCard = () => {
    playStamp();
    const url = renderKLineShareCard(data, vsData);
    setCardUrl(url);
    setShowShareModal(true);
    const t = trackEvent('A', 'shareClicks', 'export_zero_qr_kline_card');
    onTelemetryChange?.(t);
  };

  const handlePayClick = () => {
    playTap();
    setShowPayModal(true);
    const t = trackEvent('A', 'paywallClicks', 'kline_monthly_playbook');
    onTelemetryChange?.(t);
  };

  const handleMockUnlock = () => {
    playStamp();
    setUnlockedPro(true);
    setShowPayModal(false);
    const t = trackEvent('A', 'unlocked', 'kline_mock_9.9');
    onTelemetryChange?.(t);
  };

  return (
    <div className={`kline-page ${isReplaying ? (isUp ? 'flash-bull' : 'flash-bear') : ''}`}>
      {/* Partner Overlay Banner if arrived from ?vs=... */}
      {vsData && (
        <div className="vs-banner">
          <div className="vs-banner-top">
            <span className="vs-dot" />
            <strong>已叠加「{vsData.partnerName}」({vsData.partnerBirthYear}) 走势线</strong>
          </div>
          <div className="vs-banner-sub">
            黄金交叉年：<b>{vsData.goldenCrossYear}年</b> · {vsData.relationLabel}
          </div>
        </div>
      )}

      {/* Bloomberg / Apple Stocks Ticker Header */}
      <header className="ticker-header">
        <div className="ticker-left">
          <div className="ticker-code-row">
            <span className="ticker-code">{data.stockCode}</span>
            <span className="ticker-live-dot">LIVE</span>
            {isReplaying && <span className="rec-pill">● 录屏回放中</span>}
          </div>
          <h1 className="ticker-name">{data.displayName}</h1>
        </div>
        <div className="ticker-right">
          <div className={`ticker-price ${isUp ? 'txt-bull' : 'txt-bear'}`}>
            {activeCandle.close.toFixed(1)}
          </div>
          <div className={`ticker-delta ${isUp ? 'pill-bull' : 'pill-bear'}`}>
            {isUp ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
            <span>
              {activeCandle.changePct >= 0 ? '+' : ''}
              {activeCandle.changePct.toFixed(1)}% · {activeCandle.year} ({activeCandle.age}岁)
            </span>
          </div>
        </div>
      </header>

      {/* Instant Inline Control Strip — ZERO separate form page! */}
      <div className="inline-controls">
        <div className="year-stepper">
          <span className="ctrl-k">出生年</span>
          <div className="stepper-box">
            <button type="button" onClick={() => adjustYear(-1)} aria-label="减一年">
              <Minus size={14} />
            </button>
            <strong className="year-val">{birthYear}</strong>
            <button type="button" onClick={() => adjustYear(1)} aria-label="加一年">
              <Plus size={14} />
            </button>
          </div>
        </div>

        <div className="track-segmented">
          {TRACKS.map((t) => (
            <button
              key={t.id}
              type="button"
              className={track === t.id ? 'seg-active' : ''}
              onClick={() => handleTrackChange(t.id)}
            >
              {t.label.slice(0, 4)}
            </button>
          ))}
        </div>
      </div>

      {/* Vibe Chips */}
      <div className="vibe-strip">
        {VIBES.map((v) => (
          <button
            key={v.id}
            type="button"
            className={`vibe-chip ${vibe === v.id ? 'vibe-active' : ''}`}
            onClick={() => handleVibeChange(v.id)}
          >
            {v.label}
          </button>
        ))}
      </div>

      {/* 60fps Interactive Candlestick Canvas */}
      <div className="chart-card">
        <div className="chart-legend">
          <span>
            <i className="leg-dot bull" />红涨主升
          </span>
          <span>
            <i className="leg-dot bear" />绿跌洗盘
          </span>
          <span>
            <i className="leg-line" />MA5 趋势
          </span>
          {vsData && (
            <span className="leg-amber">
              <i className="leg-line amber" />{vsData.partnerName}
            </span>
          )}
        </div>

        <KLineChartCanvas
          candles={data.candles}
          selectedIdx={selectedIdx}
          onSelectIdx={setSelectedIdx}
          vsData={vsData}
          replaySignal={replaySignal}
          onReplayProgress={(_, running) => setIsReplaying(running)}
        />
      </div>

      {/* Live Scrubbing Year Diagnosis Card */}
      <div className={`year-inspector ${isUp ? 'insp-bull' : 'insp-bear'}`}>
        <div className="insp-top">
          <span className="insp-year">
            {activeCandle.year}年 · {activeCandle.age}岁
            {activeCandle.isCurrent && <em className="now-tag">今年</em>}
          </span>
          <span className={`insp-tag ${isUp ? 'txt-bull' : 'txt-bear'}`}>
            {activeCandle.trendTag}
          </span>
        </div>
        <div className="ohlc-row">
          <span>开 {activeCandle.open}</span>
          <span>高 {activeCandle.high}</span>
          <span>低 {activeCandle.low}</span>
          <span>收 {activeCandle.close}</span>
        </div>
        <p className="insp-note">{activeCandle.note}</p>
      </div>

      {/* 2026 Headline Rating Box */}
      <div className="verdict-terminal">
        <div className="vt-badge">2026 实时操盘评级 · {data.rating}</div>
        <div className="vt-headline">“{data.headlineVerdict}”</div>
        <div className="vt-metrics">
          <div>
            <small>下波主升浪</small>
            <strong className="txt-bull">
              {data.nextBull.year}年 ({data.nextBull.age}岁)
            </strong>
          </div>
          <div>
            <small>大盘巅峰点</small>
            <strong className="txt-amber">
              {Math.round(data.peakCandle.high)}点 ({data.peakCandle.age}岁)
            </strong>
          </div>
          <div>
            <small>2026 信号</small>
            <strong>{data.currentCandle.trendTag}</strong>
          </div>
        </div>
      </div>

      {/* 2026 Non-Traditional Viral Action Bar */}
      <div className="viral-actions-grid">
        <button type="button" className="vbtn vbtn-primary" onClick={handleTriggerReplay}>
          <Play size={15} /> {isReplaying ? '正在推演大盘...' : '5秒爆款录屏回放'}
        </button>
        <button type="button" className="vbtn vbtn-accent" onClick={handleOpenCard}>
          <Download size={15} /> 无码高级晒图卡
        </button>
      </div>

      {/* Dual-Player K-Line Overlay PK Strip */}
      <div className="pk-strip">
        <div className="pk-head">
          <Users size={15} />
          <span>叠加好友 / 对象 K 线，测哪一年「黄金交叉」</span>
        </div>
        <div className="pk-row">
          <input
            type="text"
            className="pk-input"
            maxLength={8}
            placeholder="你的代号（选填，显示在盘头）"
            value={nickname}
            onChange={(e) => setNickname(e.target.value)}
          />
          <button type="button" className="pk-btn" onClick={handleCopyVsLink}>
            {copiedId === 'vs' ? <Check size={14} /> : <Copy size={14} />}
            {copiedId === 'vs' ? '已复制叠加链' : '发给TA叠加'}
          </button>
        </div>
      </div>

      {/* Natural Deep Monetization Hook */}
      {unlockedPro ? (
        <div className="pro-unlocked-card">
          <div className="pro-head">
            <span>2026–2028 逐季操盘避坑清单</span>
            <span className="pro-ok">
              <CheckCircle2 size={13} /> 已解锁
            </span>
          </div>
          <ul className="pro-list">
            <li>
              <b>2026 Q3–Q4（筑底期）：</b>停止广撒网，把 80% 精力收拢到 1 个能直接收钱或出代表作的小切口。
            </li>
            <li>
              <b>{data.nextBull.year} 上半年（起爆前夜）：</b>放大杠杆、果断换更高势能的圈层或公开输出内容。
            </li>
            <li>
              <b>回撤避坑铁律：</b>凡是熟人拉你“先白干后分红”或情绪反复拉扯的对象，一律按止损线立刻清仓。
            </li>
          </ul>
        </div>
      ) : (
        <button type="button" className="pro-pay-strip" onClick={handlePayClick}>
          <Lock size={15} />
          <span>解锁 2026–2028 逐季抄底/防踩坑操盘清单（¥9.9 内测）</span>
        </button>
      )}

      {/* Zero-QR Share Card Modal */}
      {showShareModal && cardUrl && (
        <div className="sheet-backdrop" onClick={() => setShowShareModal(false)}>
          <div className="sheet-box" onClick={(e) => e.stopPropagation()}>
            <div className="sheet-top">
              <span>无码高级晒图卡（小红书 / 朋友圈不限流）</span>
              <button type="button" className="icon-x" onClick={() => setShowShareModal(false)}>
                <X size={16} />
              </button>
            </div>
            <img src={cardUrl} alt="人生K线大盘卡片" className="exported-card-img" />
            <div className="sheet-actions">
              <a
                href={cardUrl}
                download={`K线人生-${data.stockCode}.png`}
                className="vbtn vbtn-primary"
                style={{ textDecoration: 'none' }}
              >
                <Download size={15} /> 保存高清卡片（无二维码）
              </a>
              <button type="button" className="vbtn vbtn-ghost" onClick={handleCopyVsLink}>
                <Copy size={14} /> {copiedId === 'vs' ? '已复制叠加PK链接' : '复制叠加链接拉好友PK'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Paywall Intent Modal */}
      {showPayModal && (
        <div className="sheet-backdrop" onClick={() => setShowPayModal(false)}>
          <div className="sheet-box" onClick={(e) => e.stopPropagation()}>
            <div className="sheet-top">
              <span>解锁 2026–2028 深度操盘指南</span>
              <button type="button" className="icon-x" onClick={() => setShowPayModal(false)}>
                <X size={16} />
              </button>
            </div>
            <p className="sheet-desc">
              当前为流量验证期，暂不扣费（后台已统计本次高意向付费点击）。点击下方直接模拟解锁完整清单。
            </p>
            <button type="button" className="vbtn vbtn-primary" style={{ width: '100%' }} onClick={handleMockUnlock}>
              <Sparkles size={15} /> 立即免费体验完整操盘清单
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
