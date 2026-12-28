import React, { useEffect, useRef, useState } from 'react';
import {
  ScanLine,
  Copy,
  Check,
  Download,
  Lock,
  CheckCircle2,
  Sparkles,
  RefreshCw,
  X,
  MessageSquareWarning,
} from 'lucide-react';
import { TONE_MODES, VIRAL_PRESETS, analyzeChatForensics } from '../utils/forensicsEngine';
import { renderForensicReceiptCard } from '../utils/exportCard';
import { trackEvent } from '../utils/telemetry';
import { playTap, playScanBeep, playStamp } from '../utils/soundFx';

export default function ChatForensics({ onTelemetryChange }) {
  const [tone, setTone] = useState('roast');
  const [rawChat, setRawChat] = useState(VIRAL_PRESETS[0].chat);
  const [activePresetId, setActivePresetId] = useState(VIRAL_PRESETS[0].id);

  const [scanning, setScanning] = useState(false);
  const [scanStep, setScanStep] = useState(0);
  const [result, setResult] = useState(null);
  const [copiedId, setCopiedId] = useState('');

  const [showReceiptModal, setShowReceiptModal] = useState(false);
  const [receiptImg, setReceiptImg] = useState('');
  const [showPayModal, setShowPayModal] = useState(false);
  const [unlockedPlan, setUnlockedPlan] = useState(false);

  const scanTimerRef = useRef(null);
  const resultAnchorRef = useRef(null);

  useEffect(() => {
    const t = trackEvent('B', 'views', 'forensics_open');
    onTelemetryChange?.(t);
    return () => clearInterval(scanTimerRef.current);
  }, []);

  const runForensicScan = async (chatText = rawChat, mode = tone) => {
    if (!chatText.trim() || scanning) return;
    playTap();
    setScanning(true);
    setScanStep(0);
    setUnlockedPlan(false);

    const tStart = trackEvent('B', 'starts', `scan_${mode}`);
    onTelemetryChange?.(tStart);

    const analysisPromise = analyzeChatForensics(chatText, mode);
    const totalPreviewLines = Math.max(3, Math.min(6, chatText.trim().split(/\n+/).length));
    let step = 0;

    clearInterval(scanTimerRef.current);
    scanTimerRef.current = setInterval(() => {
      step += 1;
      setScanStep(step);
      playScanBeep(step);
      if (step >= totalPreviewLines) {
        clearInterval(scanTimerRef.current);
      }
    }, 210);

    const [analyzed] = await Promise.all([
      analysisPromise,
      new Promise((r) => setTimeout(r, totalPreviewLines * 210 + 180)),
    ]);

    clearInterval(scanTimerRef.current);
    setScanning(false);
    if (analyzed) {
      playStamp();
      setResult(analyzed);
      const tDone = trackEvent('B', 'completes', `${analyzed.stamp}:${analyzed.pieIndex}`);
      onTelemetryChange?.(tDone);
      setTimeout(() => {
        resultAnchorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
    }
  };

  const handleSelectPreset = (preset) => {
    playTap();
    setActivePresetId(preset.id);
    setRawChat(preset.chat);
    runForensicScan(preset.chat, tone);
  };

  const handleCopy = (id, text) => {
    playTap();
    navigator.clipboard?.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(''), 1800);
    const t = trackEvent('B', 'aiFollowups', `copy_reply_${id}`);
    onTelemetryChange?.(t);
  };

  const handleExportReceipt = () => {
    if (!result) return;
    playStamp();
    const img = renderForensicReceiptCard(result);
    setReceiptImg(img);
    setShowReceiptModal(true);
    const t = trackEvent('B', 'shareClicks', 'export_forensic_receipt');
    onTelemetryChange?.(t);
  };

  const handlePayClick = () => {
    playTap();
    setShowPayModal(true);
    const t = trackEvent('B', 'paywallClicks', 'forensics_deep_script');
    onTelemetryChange?.(t);
  };

  const handleMockUnlock = () => {
    playStamp();
    setUnlockedPlan(true);
    setShowPayModal(false);
    const t = trackEvent('B', 'unlocked', 'forensics_mock_9.9');
    onTelemetryChange?.(t);
  };

  const previewLines = rawChat
    .split(/\n+/)
    .map((l) => l.trim())
    .filter(Boolean)
    .slice(0, 6);

  return (
    <div className="forensics-page">
      {/* Header */}
      <header className="for-header">
        <div className="for-kicker">
          <span className="acid-dot" />
          <span>AI 毒舌聊天显微镜 · 真实切片解剖</span>
        </div>
        <h1 className="for-title">
          贴一段聊天记录，
          <span>3 秒测出含金量与含饼量</span>
        </h1>
      </header>

      {/* 1-Tap Viral Real Cases (Instant Hook!) */}
      <div className="preset-scroller">
        {VIRAL_PRESETS.map((p) => (
          <button
            key={p.id}
            type="button"
            className={`preset-pill ${activePresetId === p.id ? 'preset-active' : ''}`}
            onClick={() => handleSelectPreset(p)}
          >
            <span className="preset-badge">{p.badge}</span>
            <span className="preset-sub">{p.title}</span>
          </button>
        ))}
      </div>

      {/* Tone Selector */}
      <div className="tone-row">
        {TONE_MODES.map((m) => (
          <button
            key={m.id}
            type="button"
            className={`tone-btn ${tone === m.id ? 'tone-active' : ''}`}
            onClick={() => {
              playTap();
              setTone(m.id);
              if (result) runForensicScan(rawChat, m.id);
            }}
          >
            {m.label}
          </button>
        ))}
      </div>

      {/* Input / Live Laser Scan Box */}
      <div className={`scanner-box ${scanning ? 'is-scanning' : ''}`}>
        {scanning ? (
          <div className="laser-stage">
            <div className="laser-beam" />
            <div className="laser-status">
              <ScanLine size={14} className="spin-slow" />
              <span>正在逐句显微扫描潜台词与情绪含金量...</span>
            </div>
            <div className="laser-lines">
              {previewLines.map((line, i) => (
                <div
                  key={i}
                  className={`laser-line ${i < scanStep ? 'scanned' : ''}`}
                >
                  <span className="ll-idx">0{i + 1}</span>
                  <span className="ll-txt">{line}</span>
                  {i < scanStep && <span className="ll-mark">已取证</span>}
                </div>
              ))}
            </div>
          </div>
        ) : (
          <>
            <div className="scanner-bar">
              <span>直接粘贴微信/钉钉聊天记录（每行一句，支持“我：/ 对方：”）</span>
              {rawChat && (
                <button
                  type="button"
                  className="clear-mini-btn"
                  onClick={() => {
                    playTap();
                    setRawChat('');
                    setActivePresetId('');
                  }}
                >
                  清空
                </button>
              )}
            </div>
            <textarea
              className="chat-paste-area"
              rows={5}
              value={rawChat}
              onChange={(e) => {
                setRawChat(e.target.value);
                setActivePresetId('');
              }}
              placeholder="例如：&#10;我：周末有空一起看电影吗？&#10;对方：最近好忙，到时候看吧，你早点睡"
            />
            <button
              type="button"
              className="scan-cta-btn"
              onClick={() => runForensicScan(rawChat, tone)}
              disabled={!rawChat.trim()}
            >
              <ScanLine size={17} /> 开始显微扫描 · 生成毒舌检疫单
            </button>
          </>
        )}
      </div>

      {/* Physical Forensic Receipt Output */}
      {result && !scanning && (
        <div ref={resultAnchorRef} className="receipt-section">
          <div className="lab-receipt">
            <div className="receipt-top-strip">
              <span>CASE #{result.caseNo}</span>
              <span>{result.source === 'llm' ? 'LIVE LLM ENGINE' : 'AI 语义显微引擎'}</span>
            </div>

            <div className="receipt-head-row">
              <div>
                <div className="receipt-sub">
                  {result.isWorkContext ? '职场画饼 / 利益检疫单' : '关系含金量 · 法医解剖单'}
                </div>
                <div className="receipt-risk">{result.riskLabel}</div>
              </div>
              <div className="crimson-stamp">{result.stamp}</div>
            </div>

            {/* 3 Animated Forensic Gauges */}
            <div className="receipt-gauges">
              <div className="gauge-item">
                <div className="gauge-meta">
                  <span>对方诚意含金量</span>
                  <strong className={result.sincerity > 55 ? 'g-safe' : 'g-danger'}>
                    {result.sincerity}%
                  </strong>
                </div>
                <div className="gauge-track">
                  <div
                    className={`gauge-fill ${result.sincerity > 55 ? 'bg-safe' : 'bg-danger'}`}
                    style={{ width: `${result.sincerity}%` }}
                  />
                </div>
              </div>

              <div className="gauge-item">
                <div className="gauge-meta">
                  <span>{result.isWorkContext ? '画饼 / 白嫖浓度' : '敷衍 / 回避防御指数'}</span>
                  <strong className="g-danger">{result.pieIndex}%</strong>
                </div>
                <div className="gauge-track">
                  <div className="gauge-fill bg-danger" style={{ width: `${result.pieIndex}%` }} />
                </div>
              </div>

              <div className="gauge-item">
                <div className="gauge-meta">
                  <span>你的底线守卫分</span>
                  <strong>{result.selfRespect}%</strong>
                </div>
                <div className="gauge-track">
                  <div className="gauge-fill bg-ink" style={{ width: `${result.selfRespect}%` }} />
                </div>
              </div>
            </div>

            {/* Dark Verdict Quote Box inside Paper Receipt */}
            <div className="receipt-verdict-box">
              <div className="rv-label">⚡ 法医终审毒舌判词</div>
              <div className="rv-quote">“{result.verdict}”</div>
            </div>

            {/* Line-by-Line Subtext Decoder */}
            <div className="decode-list">
              <div className="decode-heading">
                <MessageSquareWarning size={14} /> 逐句人话翻译机
              </div>
              {result.lines.map((line) => (
                <div key={line.id} className={`decode-row sev-${line.severity}`}>
                  <div className="decode-orig">
                    <span className={`spk-tag ${line.isMe ? 'spk-me' : 'spk-other'}`}>
                      {line.speaker}
                    </span>
                    <span className="orig-txt">{line.text}</span>
                  </div>
                  <div className="decode-subtext">
                    <span className={`sev-pill sev-pill-${line.severity}`}>{line.tag}</span>
                    <span>{line.decode}</span>
                  </div>
                </div>
              ))}
            </div>

            <div className="receipt-perforation" />
            <div className="receipt-actions-in">
              <button type="button" className="receipt-export-btn" onClick={handleExportReceipt}>
                <Download size={15} /> 导出无码检疫单（小红书 / 闺蜜群直发）
              </button>
            </div>
          </div>

          {/* 3 Ready-to-Copy "嘴替反杀回复" */}
          <div className="replies-card">
            <div className="replies-title">
              <span>🎯 3 句「嘴替反杀回复」（点一下直接复制到微信）</span>
            </div>
            <div className="replies-list">
              {result.replies.map((r, idx) => (
                <button
                  key={idx}
                  type="button"
                  className="reply-item"
                  onClick={() => handleCopy(`rep-${idx}`, r.text)}
                >
                  <div className="reply-top">
                    <span className="reply-style">{r.style}</span>
                    <span className="reply-copy-tag">
                      {copiedId === `rep-${idx}` ? (
                        <>
                          <Check size={12} /> 已复制
                        </>
                      ) : (
                        <>
                          <Copy size={12} /> 一键复制
                        </>
                      )}
                    </span>
                  </div>
                  <div className="reply-text">“{r.text}”</div>
                </button>
              ))}
            </div>
          </div>

          {/* High-Intent Deep Paywall Hook */}
          {unlockedPlan ? (
            <div className="pro-unlocked-card">
              <div className="pro-head">
                <span>定制 3 步反杀 / 止损实战剧本</span>
                <span className="pro-ok">
                  <CheckCircle2 size={13} /> 已解锁
                </span>
              </div>
              <ul className="pro-list">
                {result.deepPlan.map((step, idx) => (
                  <li key={idx}>{step}</li>
                ))}
              </ul>
            </div>
          ) : (
            <button type="button" className="pro-pay-strip" onClick={handlePayClick}>
              <Lock size={15} />
              <span>解锁针对这段对话的 3 步反杀/挽回实战剧本（¥9.9 体验）</span>
            </button>
          )}

          <button
            type="button"
            className="rescan-ghost-btn"
            onClick={() => {
              playTap();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          >
            <RefreshCw size={14} /> 换一段聊天记录继续扫
          </button>
        </div>
      )}

      {/* Export Receipt Modal */}
      {showReceiptModal && receiptImg && (
        <div className="sheet-backdrop" onClick={() => setShowReceiptModal(false)}>
          <div className="sheet-box" onClick={(e) => e.stopPropagation()}>
            <div className="sheet-top">
              <span>无码高颜值检疫单（无二维码，发小红书不限流）</span>
              <button type="button" className="icon-x" onClick={() => setShowReceiptModal(false)}>
                <X size={16} />
              </button>
            </div>
            <img src={receiptImg} alt="AI毒舌聊天检疫单" className="exported-card-img" />
            <div className="sheet-actions">
              <a
                href={receiptImg}
                download={`聊天法医检疫单-${result?.caseNo || 'report'}.png`}
                className="vbtn vbtn-primary"
                style={{ textDecoration: 'none' }}
              >
                <Download size={15} /> 保存检疫单图片
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Paywall Intent Modal */}
      {showPayModal && (
        <div className="sheet-backdrop" onClick={() => setShowPayModal(false)}>
          <div className="sheet-box" onClick={(e) => e.stopPropagation()}>
            <div className="sheet-top">
              <span>解锁定制反杀实战剧本</span>
              <button type="button" className="icon-x" onClick={() => setShowPayModal(false)}>
                <X size={16} />
              </button>
            </div>
            <p className="sheet-desc">
              内测阶段支持直接体验（后台已记录此次高意向解锁点击，正式上线后可无缝对接支付或私域交付）。
            </p>
            <button type="button" className="vbtn vbtn-primary" style={{ width: '100%' }} onClick={handleMockUnlock}>
              <Sparkles size={15} /> 立即免费模拟解锁实战剧本
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
