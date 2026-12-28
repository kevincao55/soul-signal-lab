import React, { useEffect, useState } from 'react';
import {
  Compass,
  Lock,
  Share2,
  RefreshCw,
  Copy,
  Download,
  Check,
  CheckCircle2,
  ChevronDown,
  Send,
  Users,
  Sparkles,
  Award,
} from 'lucide-react';
import {
  WEALTH_SCENES,
  computeWealthResult,
  buildShareUrl,
  getPrivateConfig,
} from '../utils/relayEngine';
import { generateVersionBFollowup } from '../utils/aiEngine';
import { renderVersionBPoster } from '../utils/posterCanvas';
import { trackEvent } from '../utils/telemetry';
import { playTap, playChargeTick, playReveal } from '../utils/soundFx';

export default function VersionB({ partnerData, onTelemetryChange }) {
  const [phase, setPhase] = useState('cover'); // cover | quiz | revealing | result
  const [sceneIdx, setSceneIdx] = useState(0);
  const [picks, setPicks] = useState([]);
  const [report, setReport] = useState(null);
  const [nickname, setNickname] = useState('');
  const [showDetail, setShowDetail] = useState(false);

  const [messages, setMessages] = useState([]);
  const [chatInput, setChatInput] = useState('');
  const [freeRoundsLeft, setFreeRoundsLeft] = useState(2);
  const [vipUnlocked, setVipUnlocked] = useState(false);
  const [sending, setSending] = useState(false);

  const [posterUrl, setPosterUrl] = useState('');
  const [showSignModal, setShowSignModal] = useState(false);
  const [showPayModal, setShowPayModal] = useState(false);
  const [copiedId, setCopiedId] = useState('');
  const privateCfg = getPrivateConfig();

  useEffect(() => {
    const data = trackEvent('B', 'views', partnerData ? 'from_partner_invite' : 'direct');
    onTelemetryChange?.(data);
  }, []);

  const startQuiz = () => {
    playTap();
    setPicks([]);
    setSceneIdx(0);
    setShowDetail(false);
    setFreeRoundsLeft(2);
    setVipUnlocked(false);
    setPhase('quiz');
    const data = trackEvent('B', 'starts', partnerData ? 'partner_quiz' : 'solo_quiz');
    onTelemetryChange?.(data);
  };

  const handlePick = (key) => {
    playChargeTick((sceneIdx + 1) / 3);
    const nextPicks = [...picks, key];
    setPicks(nextPicks);

    if (sceneIdx + 1 < WEALTH_SCENES.length) {
      setSceneIdx(sceneIdx + 1);
    } else {
      setPhase('revealing');
      const res = computeWealthResult(nextPicks, partnerData);
      setTimeout(() => {
        playReveal();
        setReport(res);
        setMessages([
          {
            role: 'ai',
            text: `卦象已定「${res.energyTag}」。你有 2 次免费策论追问额度，直接问我眼下最卡顿的一步该如何破局。`,
          },
        ]);
        setPhase('result');
        const data = trackEvent('B', 'completes', `${res.mode}:${res.winRate}`);
        onTelemetryChange?.(data);
      }, 950);
    }
  };

  const getMyRelayUrl = () =>
    buildShareUrl('wealth', {
      name: nickname.trim() || '你的搭子',
      picks,
    });

  const copyText = (id, text) => {
    playTap();
    navigator.clipboard?.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(''), 2000);
  };

  const handleCopyRelay = () => {
    const data = trackEvent('B', 'shareClicks', 'copy_partner_relay');
    onTelemetryChange?.(data);
    const url = getMyRelayUrl();
    copyText(
      'relay-b',
      `我刚在「黑金问策局」测了未来 90 天破局胜率，点开链接答 3 问，测测咱俩适不适合一起搭伙搞钱👇\n${url}`
    );
  };

  const handleOpenSign = async () => {
    playTap();
    const data = trackEvent('B', 'shareClicks', 'generate_qr_sign');
    onTelemetryChange?.(data);
    if (report) {
      const url = await renderVersionBPoster({
        winRate: report.winRate,
        energyTag: report.energyTag,
        yi: report.yi,
        ji: report.ji,
        punchline: report.punchline,
        beatPct: report.beatPct,
        shareUrl: getMyRelayUrl(),
        nickname: nickname.trim(),
      });
      setPosterUrl(url);
    }
    setShowSignModal(true);
  };

  const handleSendChat = async (presetText) => {
    const q = (presetText ?? chatInput).trim();
    if (!q || sending) return;
    playTap();

    if (!vipUnlocked && freeRoundsLeft <= 0) {
      const data = trackEvent('B', 'paywallClicks', '29.9_vip_chat');
      onTelemetryChange?.(data);
      setShowPayModal(true);
      return;
    }

    const data = trackEvent('B', 'aiFollowups', q.slice(0, 20));
    onTelemetryChange?.(data);
    setMessages((prev) => [...prev, { role: 'user', text: q }]);
    if (!presetText) setChatInput('');
    setSending(true);
    if (!vipUnlocked) setFreeRoundsLeft((r) => Math.max(0, r - 1));

    const reply = await generateVersionBFollowup(q, {
      focus: report?.energyTag || '副业破局',
      pressure: '聚焦高胜率行动',
    });
    setMessages((prev) => [...prev, { role: 'ai', text: reply }]);
    setSending(false);
  };

  const handleMockUnlock = () => {
    playReveal();
    const data = trackEvent('B', 'unlocked', 'mock_paid_29.9');
    onTelemetryChange?.(data);
    setVipUnlocked(true);
    setShowPayModal(false);
  };

  const currentScene = WEALTH_SCENES[sceneIdx];

  return (
    <div className="guochao-shell">
      {phase === 'cover' && (
        <div className="guochao-cover">
          <img src="./images/wealth-ssr.jpg" alt="黑金国潮画卷" className="cover-hero-bg" />
          <div className="guochao-cover-scrim" />

          <div className="guochao-cover-body">
            <div className="cinnabar-seal-vertical">问策黑金局</div>

            {partnerData ? (
              <div className="invite-banner-b">
                <Users size={15} />
                <span>
                  <strong>「{partnerData.name || '搭子'}」</strong> 邀你合测搞钱与合伙默契
                </span>
              </div>
            ) : (
              <div className="guochao-pill">◈ 新中式东方决策参谋 · 三问定胜率</div>
            )}

            <h1 className="guochao-title">
              未来九十日，
              <br />
              <span>你的破局财路在何方？</span>
            </h1>
            <p className="guochao-subtitle">
              摒弃盲目内耗。以三问洞察时势、取舍与筹码，生成你的专属黑金朱砂行动签。
            </p>

            <div className="compass-preview-wrap">
              <img src="./images/compass-emblem.jpg" alt="黑金罗盘" className="compass-preview-img" />
            </div>

            <button type="button" className="guochao-cta-btn" onClick={startQuiz}>
              <Compass size={18} />
              {partnerData ? `与「${partnerData.name || '搭子'}」合测搞钱默契` : '启封问策 · 15 秒三问定胜率'}
            </button>

            <div className="guochao-foot-note">今日已有 63,140 位创业者与职场人启封日签</div>
          </div>
        </div>
      )}

      {phase === 'quiz' && currentScene && (
        <div className="guochao-quiz">
          <div className="quiz-progress-row">
            <span className="quiz-act-label-b">{currentScene.act}</span>
            <span className="quiz-step-num-b">第 {sceneIdx + 1} / 3 问</span>
          </div>
          <div className="quiz-bar-track-b">
            <div className="quiz-bar-fill-b" style={{ width: `${((sceneIdx + 1) / 3) * 100}%` }} />
          </div>

          <h2 className="quiz-prompt-b">{currentScene.prompt}</h2>

          <div className="scene-options">
            {currentScene.options.map((opt) => (
              <button
                key={opt.key}
                type="button"
                className="scene-card-b"
                onClick={() => handlePick(opt.key)}
              >
                <div className="scene-card-top">
                  <span className="scene-tag-b">{opt.tag}</span>
                  <span className="scene-arrow-b">◈</span>
                </div>
                <div className="scene-title-b">{opt.title}</div>
                <div className="scene-desc-b">{opt.desc}</div>
              </button>
            ))}
          </div>
        </div>
      )}

      {phase === 'revealing' && (
        <div className="reveal-screen-b">
          <div className="reveal-compass-spin">
            <img src="./images/compass-emblem.jpg" alt="推演中" />
          </div>
          <div className="reveal-text-b">黑金罗盘定格中...</div>
          <p className="reveal-sub-b">正在落印你的专属朱砂行动签</p>
        </div>
      )}

      {phase === 'result' && report && (
        <div className="guochao-result">
          <div className="ssr-hero-card guochao-ssr-card">
            <img src="./images/wealth-ssr.jpg" alt="黑金日签" className="ssr-bg-img" />
            <div className="guochao-ssr-scrim" />
            <div className="cinnabar-stamp-badge">上签</div>
            <div className="ssr-content">
              <div className="ssr-rarity-tag-b">
                ◈ {report.mode === 'pair' ? `你 × ${report.partnerName} 搞钱合盘` : `清醒度超越 ${report.beatPct}% 同龄人`}
              </div>
              <div className="ssr-big-score guochao-serif">{report.winRate}%</div>
              <div className="ssr-archetype-b guochao-serif">「{report.energyTag}」</div>
              <div className="ssr-punchline guochao-serif">“{report.punchline}”</div>
              <div className="yiji-row-compact">
                <span className="yi-pill">宜 · {report.yi}</span>
                <span className="ji-pill">忌 · {report.ji}</span>
              </div>
            </div>
          </div>

          {/* Partner Relay & QR Poster */}
          <div className="relay-box-b">
            <div className="relay-head-b">
              <Users size={16} />
              <span>测合伙人/搭子默契 · 分享即裂变</span>
            </div>
            <div className="relay-input-row">
              <input
                type="text"
                className="relay-nick-input-b"
                maxLength={10}
                placeholder="你的名号（选填，印在日签与邀请函）"
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
              />
              <button type="button" className="relay-copy-btn-b" onClick={handleCopyRelay}>
                {copiedId === 'relay-b' ? <Check size={15} /> : <Copy size={15} />}
                {copiedId === 'relay-b' ? '已复制' : '邀搭子合测'}
              </button>
            </div>
            <button type="button" className="guochao-cta-btn" style={{ marginTop: 10 }} onClick={handleOpenSign}>
              <Share2 size={16} /> 生成含真实二维码的 3:4 黑金日签
            </button>
          </div>

          {/* AI Strategist Chat */}
          <div className="guochao-card">
            <div className="lock-header">
              <h3 className="card-title-b guochao-serif">AI 问策参谋 · 实时追问</h3>
              {vipUnlocked ? (
                <span className="unlocked-tag-b"><CheckCircle2 size={13} /> 会员无限追问</span>
              ) : (
                <span className="quota-tag">免费追问：{freeRoundsLeft} 次</span>
              )}
            </div>

            <div className="chat-stream">
              {messages.map((m, idx) => (
                <div key={idx} className={`chat-bubble ${m.role === 'user' ? 'bubble-user' : 'bubble-ai'}`}>
                  {m.text}
                </div>
              ))}
              {sending && <div className="chat-bubble bubble-ai">正在推演破局之策...</div>}
            </div>

            <div className="quick-asks">
              <button type="button" onClick={() => handleSendChat('给我一个今天30分钟就能验证的最小动作')}>
                今天先干哪一步？
              </button>
              <button type="button" onClick={() => handleSendChat('眼下最大的坑和止损底线是什么？')}>
                怎么防踩坑？
              </button>
            </div>

            <div className="chat-input-row">
              <input
                type="text"
                className="chat-input"
                placeholder={vipUnlocked || freeRoundsLeft > 0 ? '追问你的具体项目或职场卡点...' : '点击右侧解锁无限追问'}
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSendChat()}
              />
              <button type="button" className="send-btn" onClick={() => handleSendChat()}>
                {!vipUnlocked && freeRoundsLeft <= 0 ? <Lock size={16} /> : <Send size={16} />}
              </button>
            </div>
          </div>

          <button type="button" className="collapse-toggle-b" onClick={() => setShowDetail(!showDetail)}>
            <span>{showDetail ? '收起三条反常识策论' : '展开三条反常识破局策论'}</span>
            <ChevronDown size={15} className={showDetail ? 'rot-180' : ''} />
          </button>

          {showDetail && (
            <div className="guochao-card">
              <p className="body-text-b">{report.diagnosis}</p>
              <ul className="action-list-b">
                {report.tips.map((t, i) => <li key={i}>{t}</li>)}
              </ul>
            </div>
          )}

          {/* Private Domain Strip */}
          <div className="private-strip-b">
            <div>
              <div className="private-title-b"><Award size={14} /> {privateCfg.ctaTitle}</div>
              <div className="private-sub-b">
                主理人微信：<strong>{privateCfg.wechatId}</strong>（备注【{privateCfg.keyword}】）
              </div>
            </div>
            <button
              type="button"
              className="private-copy-btn-b"
              onClick={() => copyText('wx-b', privateCfg.wechatId)}
            >
              {copiedId === 'wx-b' ? '已复制' : '复制微信'}
            </button>
          </div>

          <button type="button" className="ghost-btn-b" onClick={startQuiz}>
            <RefreshCw size={14} /> 重新起卦问策
          </button>
        </div>
      )}

      {showPayModal && (
        <div className="modal-backdrop" onClick={() => setShowPayModal(false)}>
          <div className="modal-box modal-dark" onClick={(e) => e.stopPropagation()}>
            <h3>开通黑金参谋无限追问</h3>
            <p className="modal-desc">
              内测阶段可直接体验无限追问（后台已记录付费意愿点击，正式上线支持 ¥29.9/月 会员或私域交付）。
            </p>
            <div className="modal-actions">
              <button type="button" className="guochao-cta-btn" onClick={handleMockUnlock}>
                <Sparkles size={16} /> 立即模拟开通并继续追问
              </button>
              <button type="button" className="ghost-btn-b" onClick={() => setShowPayModal(false)}>
                暂不开通
              </button>
            </div>
          </div>
        </div>
      )}

      {showSignModal && report && (
        <div className="modal-backdrop" onClick={() => setShowSignModal(false)}>
          <div className="modal-box modal-dark poster-modal" onClick={(e) => e.stopPropagation()}>
            {posterUrl && <img src={posterUrl} alt="含二维码黑金日签" className="canvas-poster-img" />}
            <div className="modal-actions">
              {posterUrl && (
                <a
                  href={posterUrl}
                  download={`黑金问策签-${report.winRate}%.png`}
                  className="guochao-cta-btn"
                  style={{ textDecoration: 'none' }}
                >
                  <Download size={16} /> 保存高清黑金日签（带可扫二维码）
                </a>
              )}
              <button type="button" className="ghost-btn-b" onClick={handleCopyRelay}>
                <Copy size={15} /> {copiedId === 'relay-b' ? '已复制搭子合测链接' : '复制搭子合测链接发微信'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
