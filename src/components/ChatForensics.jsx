import React, { useEffect, useRef, useState } from 'react';
import {
  ScanLine,
  Copy,
  Check,
  Download,
  Lock,
  ChevronUp,
  RotateCcw,
  X,
  FileSearch,
  Edit3,
} from 'lucide-react';
import { TONE_MODES, VIRAL_PRESETS, analyzeChatForensics } from '../utils/forensicsEngine';
import { renderForensicReceiptCard } from '../utils/exportCard';
import { trackEvent } from '../utils/telemetry';
import { playTap, playScanBeep, playStamp } from '../utils/soundFx';

// Interaction Psychology Architecture:
// 1. Entry Stage (Loss Aversion + Curiosity Gap):
//    ONE focal WeChat message bubble stage with pulsing "含金量 ?%" reticle + 1 magnetic scan CTA.
// 2. Scanning Stage (Labor Illusion):
//    1.3s transparent forensic laser scan with 3 real-time checkpoints builds perceived precision.
// 3. Result Stage (Figure-Ground Contrast + Peak-End Stamp Slam + Progressive Disclosure):
//    ONE iconic ivory physical lab ticket floating in dark void + WeChat-green swipeable reply bubbles.
//    Line-by-line decode, share image, and deep script open cleanly in native Bottom Sheets.

const SHORT_PRESETS = [
  { id: 'crush_cold', label: '💔 暧昧冷暴力' },
  { id: 'boss_pie', label: '💼 老板画大饼' },
  { id: 'fight_avoid', label: '🧊 吵架冷战' },
  { id: 'partner_scam', label: '💰 熟人画饼' },
];

export default function ChatForensics({ onTelemetryChange }) {
  const [stage, setStage] = useState('entry'); // entry | scanning | result
  const [tone, setTone] = useState('roast');
  const [activePresetId, setActivePresetId] = useState('crush_cold');
  const [customMode, setCustomMode] = useState(false);
  const [rawChat, setRawChat] = useState(VIRAL_PRESETS[0].chat);

  const [scanTick, setScanTick] = useState(0);
  const [result, setResult] = useState(null);
  const [copiedId, setCopiedId] = useState('');

  // Native Bottom Sheets
  const [activeSheet, setActiveSheet] = useState(null); // null | 'lines' | 'receipt' | 'plan'
  const [receiptImg, setReceiptImg] = useState('');
  const [unlockedPlan, setUnlockedPlan] = useState(false);

  const timerRef = useRef(null);

  useEffect(() => {
    const t = trackEvent('B', 'views', 'forensics_zen_entry');
    onTelemetryChange?.(t);
    return () => clearInterval(timerRef.current);
  }, []);

  const previewBubbles = rawChat
    .split(/\n+/)
    .map((l) => l.trim())
    .filter(Boolean)
    .slice(0, 4)
    .map((line, i) => {
      const m = line.match(/^([^：:]{1,8})[：:]\s*(.+)$/);
      if (m) {
        const isMe = /^(我|本人|me|自己)$/i.test(m[1].trim());
        return { id: i, isMe, speaker: isMe ? '我' : m[1].trim(), text: m[2].trim() };
      }
      return { id: i, isMe: i % 2 === 0, speaker: i % 2 === 0 ? '我' : '对方', text: line };
    });

  const handlePickPreset = (id) => {
    playTap();
    const found = VIRAL_PRESETS.find((p) => p.id === id);
    if (!found) return;
    setCustomMode(false);
    setActivePresetId(id);
    setRawChat(found.chat);
  };

  const runScan = async (chatText = rawChat, nextTone = tone) => {
    if (!chatText.trim()) return;
    playTap();
    setStage('scanning');
    setScanTick(0);
    setUnlockedPlan(false);

    const tStart = trackEvent('B', 'starts', `scan_${nextTone}`);
    onTelemetryChange?.(tStart);

    const analysisPromise = analyzeChatForensics(chatText, nextTone);
    let step = 0;
    clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      step += 1;
      setScanTick(step);
      playScanBeep(step);
      if (step >= 3) clearInterval(timerRef.current);
    }, 380);

    const [analyzed] = await Promise.all([
      analysisPromise,
      new Promise((r) => setTimeout(r, 1280)),
    ]);

    clearInterval(timerRef.current);
    if (analyzed) {
      playStamp();
      setResult(analyzed);
      setStage('result');
      const tDone = trackEvent('B', 'completes', `${analyzed.stamp}:${analyzed.pieIndex}`);
      onTelemetryChange?.(tDone);
    } else {
      setStage('entry');
    }
  };

  const handleCopyReply = (idx, text) => {
    playTap();
    navigator.clipboard?.writeText(text);
    setCopiedId(`r-${idx}`);
    setTimeout(() => setCopiedId(''), 1800);
    const t = trackEvent('B', 'aiFollowups', `copy_reply_${idx}`);
    onTelemetryChange?.(t);
  };

  const handleOpenReceipt = () => {
    if (!result) return;
    playStamp();
    setReceiptImg(renderForensicReceiptCard(result));
    setActiveSheet('receipt');
    const t = trackEvent('B', 'shareClicks', 'export_zero_qr_receipt');
    onTelemetryChange?.(t);
  };

  const handleSwitchTone = (nextTone) => {
    if (nextTone === tone) return;
    setTone(nextTone);
    runScan(rawChat, nextTone);
  };

  // ===================================================
  // STAGE 1: ZERO-CLUTTER SPOTLIGHT ENTRY
  // ===================================================
  if (stage === 'entry') {
    return (
      <div className="zen-entry-stage">
        <div className="zen-hook">
          <div className="zen-kicker acid-kicker">AI 毒舌聊天显微镜</div>
          <h1 className="zen-h1">
            TA 发来的这句话，
            <br />
            <span className="txt-acid">几分真、几分画饼？</span>
          </h1>
        </div>

        {/* Center Single Focal Point: WeChat Spotlight Preview OR Custom Paste */}
        <div className="wechat-spotlight-card">
          <div className="ws-top">
            <span className="ws-status">
              <i className="ws-dot" /> {customMode ? '粘贴你的真实聊天记录' : '真实对话样本 · 可一键切换'}
            </span>
            <span className="ws-radar-pill">含金量 ?%</span>
          </div>

          {customMode ? (
            <textarea
              className="ws-textarea"
              rows={6}
              autoFocus
              value={rawChat}
              onChange={(e) => setRawChat(e.target.value)}
              placeholder="直接粘贴微信/钉钉聊天记录（每行一句）&#10;例如：&#10;我：周末有空一起吃饭吗？&#10;对方：最近好忙，到时候看吧，你早点睡"
            />
          ) : (
            <div className="ws-bubbles">
              {previewBubbles.map((b) => (
                <div key={b.id} className={`ws-row ${b.isMe ? 'ws-me' : 'ws-other'}`}>
                  <div className={`ws-bubble ${b.isMe ? 'bubble-green' : 'bubble-dark'}`}>
                    {b.text}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Minimal Switcher Strip right inside spotlight footer */}
          <div className="ws-presets">
            {SHORT_PRESETS.map((p) => (
              <button
                key={p.id}
                type="button"
                className={!customMode && activePresetId === p.id ? 'wsp-on' : ''}
                onClick={() => handlePickPreset(p.id)}
              >
                {p.label}
              </button>
            ))}
            <button
              type="button"
              className={customMode ? 'wsp-on' : ''}
              onClick={() => {
                playTap();
                setCustomMode(true);
                setRawChat('');
              }}
            >
              <Edit3 size={11} /> 贴我的
            </button>
          </div>
        </div>

        {/* Bottom Single Magnetic CTA */}
        <div className="zen-bottom-cta">
          <button
            type="button"
            className="acid-cta-btn"
            disabled={!rawChat.trim()}
            onClick={() => runScan(rawChat, tone)}
          >
            <ScanLine size={18} /> 扫描 TA 的真实潜台词
          </button>
          <div className="zen-sub-hint">3 秒出纸质法医检疫单 + 3 句直接复制的嘴替反杀回复</div>
        </div>
      </div>
    );
  }

  // ===================================================
  // STAGE 2: 1.3s LABOR ILLUSION LASER SCAN THEATER
  // ===================================================
  if (stage === 'scanning') {
    const checks = [
      '捕捉高频敷衍、回避与画饼关键词',
      '核算双方字数密度与情绪投入差',
      '生成法医毒舌判词与 3 句反杀嘴替',
    ];
    return (
      <div className="scan-theater">
        <div className="scan-radar-box">
          <div className="laser-beam" />
          <div className="scan-radar-title">
            <ScanLine size={16} /> 显微取证扫描中...
          </div>
          <div className="scan-steps-list">
            {checks.map((label, i) => (
              <div key={i} className={`scan-step-item ${scanTick > i ? 'step-done' : ''}`}>
                <span className="step-dot">{scanTick > i ? '✓' : '·'}</span>
                <span>{label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // ===================================================
  // STAGE 3: SINGLE-FOCUS IVORY LAB TICKET + WECHAT REPLIES
  // ===================================================
  if (!result) return null;

  const heroMetricVal = result.isWorkContext ? result.pieIndex : result.sincerity;
  const heroMetricLabel = result.isWorkContext ? '画饼 / 白嫖浓度' : '对方诚意含金量';
  const isDangerMetric = result.isWorkContext ? heroMetricVal >= 60 : heroMetricVal <= 50;

  return (
    <div className="forensics-result-stage">
      {/* Subtle Top Controls: Tone Switch + Re-scan */}
      <div className="hero-meta-row">
        <div className="tone-mini-pills">
          {TONE_MODES.map((m) => (
            <button
              key={m.id}
              type="button"
              className={tone === m.id ? 'tmp-on' : ''}
              onClick={() => handleSwitchTone(m.id)}
            >
              {m.label}
            </button>
          ))}
        </div>
        <button
          type="button"
          className="mini-reset-btn"
          onClick={() => {
            playTap();
            setStage('entry');
          }}
        >
          <RotateCcw size={13} /> 换一段
        </button>
      </div>

      {/* CENTERPIECE: Tactile Ivory Physical Lab Ticket (Museum-Grade Contrast) */}
      <article className="ivory-ticket">
        <div className="ivory-top-bar">
          <span>CASE #{result.caseNo}</span>
          <span>{result.isWorkContext ? '职场检疫单' : '关系检疫单'}</span>
        </div>

        <div className="ivory-hero-body">
          <div className="ivory-score-col">
            <div className="ivory-score-label">{heroMetricLabel}</div>
            <div className={`ivory-big-pct ${isDangerMetric ? 'g-danger' : 'g-safe'}`}>
              {heroMetricVal}
              <span>%</span>
            </div>
          </div>

          <div className="crimson-stamp-v2">{result.stamp}</div>
        </div>

        {/* Crisp 2-Metric Mini Bar */}
        <div className="ivory-mini-stats">
          <div>
            <span>诚意含金量</span>
            <b>{result.sincerity}%</b>
          </div>
          <div>
            <span>{result.isWorkContext ? '画饼指数' : '敷衍回避'}</span>
            <b className="g-danger">{result.pieIndex}%</b>
          </div>
          <div>
            <span>底线守卫</span>
            <b>{result.selfRespect}%</b>
          </div>
        </div>

        {/* High-Impact Verdict Box */}
        <div className="ivory-verdict">
          <small>⚡ 终审毒舌判词</small>
          <p>“{result.verdict}”</p>
        </div>

        <div className="ivory-tear-line" />

        <div className="ivory-foot-actions">
          <button
            type="button"
            className="ivory-btn-outline"
            onClick={() => {
              playTap();
              setActiveSheet('lines');
            }}
          >
            <FileSearch size={14} /> 逐句人话翻译 ({result.lines.length})
          </button>
          <button type="button" className="ivory-btn-solid" onClick={handleOpenReceipt}>
            <Download size={14} /> 存无码检疫单
          </button>
        </div>
      </article>

      {/* Horizontal WeChat-Green "嘴替反杀" Bubble Deck (Direct Actionable Reward!) */}
      <section className="mouthpiece-deck">
        <div className="mp-head">
          <span>🎯 嘴替反杀回复（点一下直接复制到微信）</span>
        </div>
        <div className="mp-scroller">
          {result.replies.map((r, idx) => (
            <button
              key={idx}
              type="button"
              className="mp-card"
              onClick={() => handleCopyReply(idx, r.text)}
            >
              <div className="mp-card-top">
                <span className="mp-style">{r.style.split('（')[0]}</span>
                <span className="mp-copy-pill">
                  {copiedId === `r-${idx}` ? (
                    <>
                      <Check size={11} /> 已复制
                    </>
                  ) : (
                    <>
                      <Copy size={11} /> 复制
                    </>
                  )}
                </span>
              </div>
              <div className="mp-wechat-bubble">“{r.text}”</div>
            </button>
          ))}
        </div>
      </section>

      {/* Progressive Disclosure Trigger for Deep Plan */}
      <button
        type="button"
        className="drawer-peek-trigger"
        onClick={() => {
          playTap();
          setActiveSheet('plan');
          const t = trackEvent('B', 'paywallClicks', 'open_deep_plan_sheet');
          onTelemetryChange?.(t);
        }}
      >
        <span>🔓 查看针对这段对话的 3 步反杀实战剧本</span>
        <ChevronUp size={15} />
      </button>

      {/* ============ NATIVE BOTTOM SHEETS ============ */}
      {activeSheet === 'lines' && (
        <div className="sheet-backdrop" onClick={() => setActiveSheet(null)}>
          <div className="sheet-box sheet-tall" onClick={(e) => e.stopPropagation()}>
            <div className="sheet-handle" />
            <div className="sheet-top">
              <span>逐句潜台词人话翻译（共 {result.lines.length} 句）</span>
              <button type="button" className="icon-x" onClick={() => setActiveSheet(null)}>
                <X size={15} />
              </button>
            </div>
            <div className="sheet-lines-scroll">
              {result.lines.map((line) => (
                <div key={line.id} className="sheet-decode-card">
                  <div className="sd-orig">
                    <span className={`sd-spk ${line.isMe ? 'sd-me' : ''}`}>{line.speaker}</span>
                    <span>{line.text}</span>
                  </div>
                  <div className="sd-trans">
                    <span className={`sd-tag sev-${line.severity}`}>{line.tag}</span>
                    <span>{line.decode}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeSheet === 'receipt' && receiptImg && (
        <div className="sheet-backdrop" onClick={() => setActiveSheet(null)}>
          <div className="sheet-box" onClick={(e) => e.stopPropagation()}>
            <div className="sheet-handle" />
            <div className="sheet-top">
              <span>无码高颜值检疫单（小红书 / 闺蜜群直发）</span>
              <button type="button" className="icon-x" onClick={() => setActiveSheet(null)}>
                <X size={15} />
              </button>
            </div>
            <img src={receiptImg} alt="AI毒舌检疫单" className="exported-card-img" />
            <a
              href={receiptImg}
              download={`毒舌检疫单-${result.caseNo}.png`}
              className="sheet-primary-btn acid-sheet-btn"
              style={{ textDecoration: 'none' }}
            >
              <Download size={15} /> 保存高清检疫单
            </a>
          </div>
        </div>
      )}

      {activeSheet === 'plan' && (
        <div className="sheet-backdrop" onClick={() => setActiveSheet(null)}>
          <div className="sheet-box" onClick={(e) => e.stopPropagation()}>
            <div className="sheet-handle" />
            <div className="sheet-top">
              <span>针对这段对话的 3 步反杀实战剧本</span>
              <button type="button" className="icon-x" onClick={() => setActiveSheet(null)}>
                <X size={15} />
              </button>
            </div>
            {unlockedPlan ? (
              <ul className="sheet-bullet-list">
                {result.deepPlan.map((step, idx) => (
                  <li key={idx}>{step}</li>
                ))}
              </ul>
            ) : (
              <>
                <div className="blur-preview-box">
                  <p>第 1 步：如何立刻止血，让对方意识到继续敷衍会失去你…</p>
                  <p>第 2 步：未来 72 小时最致命的一次反向测试动作…</p>
                  <p>第 3 步：拿回谈判/关系绝对主动权的终局台词…</p>
                </div>
                <button
                  type="button"
                  className="sheet-primary-btn acid-sheet-btn"
                  onClick={() => {
                    playStamp();
                    setUnlockedPlan(true);
                    const t = trackEvent('B', 'unlocked', 'forensics_plan_unlock');
                    onTelemetryChange?.(t);
                  }}
                >
                  <Lock size={15} /> 免费模拟解锁实战剧本（¥9.9 内测体验）
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
