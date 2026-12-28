import React, { useEffect, useState } from 'react';
import {
  Sparkles,
  Lock,
  Share2,
  RefreshCw,
  Copy,
  Download,
  Check,
  CheckCircle2,
  ChevronDown,
  Users,
  MessageCircleHeart,
} from 'lucide-react';
import {
  LOVE_SCENES,
  computeLoveResult,
  buildShareUrl,
  getPrivateConfig,
} from '../utils/relayEngine';
import { renderVersionAPoster } from '../utils/posterCanvas';
import { trackEvent } from '../utils/telemetry';
import { playTap, playFlip, playReveal } from '../utils/soundFx';

export default function VersionA({ partnerData, onTelemetryChange }) {
  const [phase, setPhase] = useState('cover'); // cover | quiz | revealing | result
  const [sceneIdx, setSceneIdx] = useState(0);
  const [picks, setPicks] = useState([]);
  const [report, setReport] = useState(null);
  const [nickname, setNickname] = useState('');
  const [unlocked, setUnlocked] = useState(false);
  const [showDetail, setShowDetail] = useState(false);

  const [posterUrl, setPosterUrl] = useState('');
  const [showShareModal, setShowShareModal] = useState(false);
  const [showPayModal, setShowPayModal] = useState(false);
  const [copiedId, setCopiedId] = useState('');
  const privateCfg = getPrivateConfig();

  useEffect(() => {
    const data = trackEvent('A', 'views', partnerData ? 'from_pair_invite' : 'direct');
    onTelemetryChange?.(data);
  }, []);

  const startQuiz = () => {
    playTap();
    setPicks([]);
    setSceneIdx(0);
    setUnlocked(false);
    setShowDetail(false);
    setPhase('quiz');
    const data = trackEvent('A', 'starts', partnerData ? 'pair_quiz' : 'solo_quiz');
    onTelemetryChange?.(data);
  };

  const handlePick = (key) => {
    playTap();
    const nextPicks = [...picks, key];
    setPicks(nextPicks);

    if (sceneIdx + 1 < LOVE_SCENES.length) {
      setSceneIdx(sceneIdx + 1);
    } else {
      playFlip();
      setPhase('revealing');
      const res = computeLoveResult(nextPicks, partnerData);
      setTimeout(() => {
        playReveal();
        setReport(res);
        setPhase('result');
        const data = trackEvent('A', 'completes', `${res.mode}:${res.score}`);
        onTelemetryChange?.(data);
      }, 900);
    }
  };

  const getMyRelayUrl = () =>
    buildShareUrl('love', {
      name: nickname.trim() || '你的好友',
      picks,
    });

  const copyText = (id, text) => {
    playTap();
    navigator.clipboard?.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(''), 2000);
  };

  const handleCopyRelay = () => {
    const data = trackEvent('A', 'shareClicks', 'copy_relay_link');
    onTelemetryChange?.(data);
    const url = getMyRelayUrl();
    copyText(
      'relay',
      `我刚测完「缘分共振实验室」，点开这个链接花 15 秒选 3 张图，解锁咱俩的真实合盘契合度👇\n${url}`
    );
  };

  const handleOpenPoster = async () => {
    playTap();
    const data = trackEvent('A', 'shareClicks', 'generate_qr_poster');
    onTelemetryChange?.(data);
    if (report) {
      const url = await renderVersionAPoster({
        score: report.score,
        name: report.name,
        punchline: report.punchline,
        rarity: report.rarity,
        shareUrl: getMyRelayUrl(),
        nickname: nickname.trim(),
      });
      setPosterUrl(url);
    }
    setShowShareModal(true);
  };

  const handlePayClick = () => {
    playTap();
    const data = trackEvent('A', 'paywallClicks', '9.9_unlock');
    onTelemetryChange?.(data);
    setShowPayModal(true);
  };

  const handleMockUnlock = () => {
    playReveal();
    const data = trackEvent('A', 'unlocked', 'mock_paid_9.9');
    onTelemetryChange?.(data);
    setUnlocked(true);
    setShowPayModal(false);
  };

  const currentScene = LOVE_SCENES[sceneIdx];

  return (
    <div className="anime-shell">
      {phase === 'cover' && (
        <div className="anime-cover">
          <img src="./images/love-ssr.jpg" alt="梦幻星海立绘" className="cover-hero-bg" />
          <div className="anime-cover-scrim" />

          <div className="anime-cover-body">
            {partnerData ? (
              <div className="invite-banner-a">
                <Users size={15} />
                <span>
                  你的好友 <strong>「{partnerData.name || 'TA'}」</strong> 邀你完成双人灵魂合盘
                </span>
              </div>
            ) : (
              <div className="anime-pill">✦ 二次元心灵图鉴 · 15秒直觉盲测</div>
            )}

            <h1 className="anime-title">
              那个让你心绪起伏的人，
              <br />
              <span>此刻心里到底在想什么？</span>
            </h1>
            <p className="anime-subtitle">
              不填生辰、不问隐私。凭直觉走完 3 幕深夜梦境，解锁你们的潜意识共振频率。
            </p>

            <div className="preview-cards-fan">
              <img src="./images/tarot-back.jpg" alt="卡牌1" className="fan-card fan-left" />
              <img src="./images/love-ssr.jpg" alt="卡牌主视觉" className="fan-card fan-center" />
              <img src="./images/tarot-back.jpg" alt="卡牌3" className="fan-card fan-right" />
            </div>

            <button type="button" className="anime-cta-btn" onClick={startQuiz}>
              <Sparkles size={18} />
              {partnerData ? `接受「${partnerData.name || 'TA'}」的邀请 · 开启合盘` : '轻触开启 · 3 幕直觉梦境'}
            </button>

            <div className="anime-foot-note">已有 184,290 对关系完成共振合测 · 现代心理学趣味互动</div>
          </div>
        </div>
      )}

      {phase === 'quiz' && currentScene && (
        <div className="anime-quiz">
          <div className="quiz-progress-row">
            <span className="quiz-act-label">{currentScene.act}</span>
            <span className="quiz-step-num">0{sceneIdx + 1} / 03</span>
          </div>
          <div className="quiz-bar-track">
            <div className="quiz-bar-fill-a" style={{ width: `${((sceneIdx + 1) / 3) * 100}%` }} />
          </div>

          <h2 className="quiz-prompt-a">{currentScene.prompt}</h2>

          <div className="scene-options">
            {currentScene.options.map((opt) => (
              <button
                key={opt.key}
                type="button"
                className={`scene-card-a tone-${opt.tone}`}
                onClick={() => handlePick(opt.key)}
              >
                <div className="scene-card-top">
                  <span className="scene-tag-a">{opt.tag}</span>
                  <span className="scene-arrow">→</span>
                </div>
                <div className="scene-title-a">{opt.title}</div>
                <div className="scene-desc-a">{opt.desc}</div>
              </button>
            ))}
          </div>
        </div>
      )}

      {phase === 'revealing' && (
        <div className="reveal-screen-a">
          <div className="reveal-orb-a">
            <img src="./images/tarot-back.jpg" alt="牌阵推演中" />
          </div>
          <div className="reveal-text-a">正在编织你们的星海共振图谱...</div>
          <p className="reveal-sub-a">
            {partnerData ? `正在合体计算你与「${partnerData.name}」的潜意识频段` : '正在匹配全网稀缺情感原型'}
          </p>
        </div>
      )}

      {phase === 'result' && report && (
        <div className="anime-result">
          <div className="ssr-hero-card anime-ssr-card">
            <img src="./images/love-ssr.jpg" alt="灵魂共振卡" className="ssr-bg-img" />
            <div className="anime-ssr-scrim" />
            <div className="ssr-content">
              <div className="ssr-rarity-tag">
                ✦ {report.mode === 'pair' ? `你 × ${report.partnerName} 双人合盘` : `全网仅 ${report.rarity}% 稀缺原型`}
              </div>
              <div className="ssr-big-score">{report.score}%</div>
              <div className="ssr-archetype">「{report.name}」</div>
              <div className="ssr-punchline">“{report.punchline}”</div>
              <div className="ssr-mini-bars">
                <span>同频 {report.sync}%</span>
                <span>安全感 {report.safety}%</span>
                <span>互补 {report.complement}%</span>
              </div>
            </div>
          </div>

          {/* 2-Player Relay Viral Box */}
          <div className="relay-box-a">
            <div className="relay-head-a">
              <Users size={16} />
              <span>双人接力合测（发给 TA 点 3 下立刻合体）</span>
            </div>
            <div className="relay-input-row">
              <input
                type="text"
                className="relay-nick-input"
                maxLength={10}
                placeholder="填你的昵称（选填，显示在邀请页）"
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
              />
              <button type="button" className="relay-copy-btn" onClick={handleCopyRelay}>
                {copiedId === 'relay' ? <Check size={15} /> : <Copy size={15} />}
                {copiedId === 'relay' ? '已复制链接' : '发给TA合测'}
              </button>
            </div>
            <button type="button" className="anime-cta-btn" style={{ marginTop: 10 }} onClick={handleOpenPoster}>
              <Share2 size={16} /> 生成含真实二维码的 3:4 爆款海报
            </button>
          </div>

          {/* Unlock Deep Insight */}
          {unlocked ? (
            <div className="anime-glass-card">
              <div className="lock-header">
                <span className="mystic-h3">TA 没说出口的防线 &amp; 破冰 3 步</span>
                <span className="unlocked-tag"><CheckCircle2 size={13} /> 已解锁</span>
              </div>
              <p className="mystic-p">{report.hidden}</p>
              <ul className="action-list-dark">
                {report.actions.map((a, i) => <li key={i}>{a}</li>)}
              </ul>
            </div>
          ) : (
            <button type="button" className="unlock-strip-a" onClick={handlePayClick}>
              <Lock size={15} />
              <span>解锁 TA 的隐藏想法 &amp; 48小时破冰动作（¥9.9 体验）</span>
            </button>
          )}

          <button type="button" className="collapse-toggle" onClick={() => setShowDetail(!showDetail)}>
            <span>{showDetail ? '收起完整文字剖析' : '展开文字版关系剖析'}</span>
            <ChevronDown size={15} className={showDetail ? 'rot-180' : ''} />
          </button>

          {showDetail && (
            <div className="anime-glass-card">
              <p className="mystic-p">{report.insight}</p>
            </div>
          )}

          {/* Private Domain Capture Strip */}
          <div className="private-strip-a">
            <div>
              <div className="private-title"><MessageCircleHeart size={14} /> {privateCfg.ctaTitle}</div>
              <div className="private-sub">
                微信号：<strong>{privateCfg.wechatId}</strong>（备注暗号【{privateCfg.keyword}】优先通过）
              </div>
            </div>
            <button
              type="button"
              className="private-copy-btn"
              onClick={() => copyText('wx-a', privateCfg.wechatId)}
            >
              {copiedId === 'wx-a' ? '已复制' : '复制微信'}
            </button>
          </div>

          <button type="button" className="ghost-dark-btn" style={{ width: '100%' }} onClick={startQuiz}>
            <RefreshCw size={14} /> 重新走一遍 3 幕梦境
          </button>
        </div>
      )}

      {showPayModal && (
        <div className="modal-backdrop" onClick={() => setShowPayModal(false)}>
          <div className="modal-box modal-dark" onClick={(e) => e.stopPropagation()}>
            <h3>解锁完整情感底牌</h3>
            <p className="modal-desc">
              内测阶段支持直接体验完整版（后台已记录此次解锁意向，上线后可无缝接入 H5 支付或私域交付）。
            </p>
            <div className="modal-actions">
              <button type="button" className="anime-cta-btn" onClick={handleMockUnlock}>
                立即模拟解锁查看完整报告
              </button>
              <button type="button" className="ghost-btn-b" onClick={() => setShowPayModal(false)}>
                稍后再说
              </button>
            </div>
          </div>
        </div>
      )}

      {showShareModal && report && (
        <div className="modal-backdrop" onClick={() => setShowShareModal(false)}>
          <div className="modal-box modal-dark poster-modal" onClick={(e) => e.stopPropagation()}>
            {posterUrl && <img src={posterUrl} alt="含二维码双人合盘海报" className="canvas-poster-img" />}
            <div className="modal-actions">
              {posterUrl && (
                <a
                  href={posterUrl}
                  download={`缘分共振-${report.score}%.png`}
                  className="anime-cta-btn"
                  style={{ textDecoration: 'none' }}
                >
                  <Download size={16} /> 保存高清海报（底部带可扫二维码）
                </a>
              )}
              <button type="button" className="ghost-btn-b" onClick={handleCopyRelay}>
                <Copy size={15} /> {copiedId === 'relay' ? '已复制双人合测链接' : '复制双人合测链接发微信'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
