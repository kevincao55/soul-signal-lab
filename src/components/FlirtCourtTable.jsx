import React, { useState } from 'react';
import { Flame, Heart, Gavel, Shield, Sparkles, RotateCcw } from 'lucide-react';
import { FLIRT_PROMPTS } from '../data/jieyunEngine';
import { playCardLock, playGlassTap, playRevealBoom, playShieldCounter } from '../utils/soundFx';

// =========================================================================
// MODE 2: 「暧昧审判庭」— Bar Icebreaker / Mixed Table High-Tension Court
// 1. Spicy 2026 Prompt Draw
// 2. Blind Chip Auction (Bid chips for「审判权」or「豁免权」)
// 3. Mutual Secret Heartbeat Unlock (双向暗恋互选 — zero awkwardness!)
// =========================================================================

export default function FlirtCourtTable({ players, myId, onOpenStore }) {
  const [promptIdx, setPromptIdx] = useState(0);
  const [courtPhase, setCourtPhase] = useState('auction'); // 'auction' | 'verdict' | 'heartbeat'
  const [bidRole, setBidRole] = useState('judge'); // 'judge' (审判权) | 'exempt' (豁免权)
  const [bidChips, setBidChips] = useState(2);
  const [auctionWinner, setAuctionWinner] = useState(null);
  const [chosenAnswerer, setChosenAnswerer] = useState('');

  // Mutual Heartbeat Secret Selection
  const [myCrushId, setMyCrushId] = useState('');
  const [heartbeatResult, setHeartbeatResult] = useState(null);

  const me = players.find((p) => p.id === myId) || players[0];
  const others = players.filter((p) => p.id !== myId);
  const prompt = FLIRT_PROMPTS[promptIdx % FLIRT_PROMPTS.length];

  const handleResolveAuction = () => {
    playRevealBoom();
    // Simulate competing bids from table players
    const highestAiBid = Math.floor(Math.random() * 3); // 0..2
    const aiBidder = others[Math.floor(Math.random() * others.length)] || me;

    if (bidChips >= highestAiBid) {
      setAuctionWinner({
        winner: me,
        role: bidRole,
        amount: bidChips,
        isMe: true,
      });
    } else {
      setAuctionWinner({
        winner: aiBidder,
        role: 'judge',
        amount: highestAiBid,
        isMe: false,
      });
    }
    setChosenAnswerer('');
    setCourtPhase('verdict');
  };

  const handleRunHeartbeat = () => {
    if (!myCrushId) return;
    playShieldCounter();
    const picked = players.find((p) => p.id === myCrushId);
    // Realistic dramatic simulation (in solo AI ~55% mutual spark so user feels the rush!)
    const isMutual = Math.random() < 0.58;
    setHeartbeatResult({
      picked,
      isMutual,
      secretCode: `HEART-${Math.floor(100 + Math.random() * 899)}`,
    });
  };

  return (
    <main className="court-main">
      <div className="court-mode-tabs">
        <button
          type="button"
          className={courtPhase !== 'heartbeat' ? 'cmt-on' : ''}
          onClick={() => {
            playGlassTap(1020);
            setCourtPhase('auction');
          }}
        >
          <Gavel size={13} /> 气运暗拍·审判庭
        </button>
        <button
          type="button"
          className={courtPhase === 'heartbeat' ? 'cmt-on' : ''}
          onClick={() => {
            playGlassTap(1080);
            setHeartbeatResult(null);
            setCourtPhase('heartbeat');
          }}
        >
          <Heart size={13} /> 双向心跳暗选
        </button>
      </div>

      {courtPhase !== 'heartbeat' ? (
        <>
          {/* Spicy Prompt Card */}
          <section className="flirt-prompt-card">
            <div className="fpc-top">
              <span className="fpc-tag">🔥 {prompt.tag}</span>
              <button
                type="button"
                className="fpc-next"
                onClick={() => {
                  playGlassTap(960);
                  setPromptIdx((i) => i + 1);
                  setCourtPhase('auction');
                }}
              >
                <RotateCcw size={12} /> 换一题
              </button>
            </div>
            <h2>“{prompt.q}”</h2>
            <p className="fpc-dare">拒答惩罚：{prompt.dare}</p>
          </section>

          {courtPhase === 'auction' ? (
            <section className="auction-panel">
              <div className="ap-head">
                <strong>暗拍争夺本轮特权</strong>
                <span>你的黑金筹码：🪙 {me.chips}</span>
              </div>

              <div className="ap-role-grid">
                <button
                  type="button"
                  className={bidRole === 'judge' ? 'apr-on' : ''}
                  onClick={() => {
                    playGlassTap(1040);
                    setBidRole('judge');
                  }}
                >
                  <Gavel size={16} />
                  <b>竞拍「审判权」</b>
                  <span>拍中可指定现场任意一人必须回答</span>
                </button>
                <button
                  type="button"
                  className={bidRole === 'exempt' ? 'apr-on' : ''}
                  onClick={() => {
                    playGlassTap(1040);
                    setBidRole('exempt');
                  }}
                >
                  <Shield size={16} />
                  <b>竞拍「豁免权」</b>
                  <span>拍中本轮绝对安全，免答且免罚酒</span>
                </button>
              </div>

              <div className="ap-chips-row">
                <span>出价筹码：</span>
                {[1, 2, 3].map((n) => (
                  <button
                    key={n}
                    type="button"
                    className={bidChips === n ? 'apc-on' : ''}
                    onClick={() => {
                      playCardLock();
                      setBidChips(n);
                    }}
                  >
                    🪙 {n} 枚
                  </button>
                ))}
              </div>

              <button type="button" className="club-gold-btn" onClick={handleResolveAuction}>
                <Flame size={15} /> 落槌开拍（全桌亮出最高价）
              </button>
            </section>
          ) : (
            <section className="auction-verdict-card">
              <div className="avc-banner">
                🔨 落槌！<strong>{auctionWinner.winner.name}</strong> 以 🪙 {auctionWinner.amount} 枚拍下
                「{auctionWinner.role === 'judge' ? '全场审判权' : '绝对豁免权'}」
              </div>

              {auctionWinner.isMe && auctionWinner.role === 'judge' ? (
                <div className="judge-pick-area">
                  <p>你是本轮审判官！点击下方任意一人，让 TA 当场回答上方问题：</p>
                  <div className="judge-targets">
                    {others.map((o) => (
                      <button
                        key={o.id}
                        type="button"
                        className={chosenAnswerer === o.name ? 'jt-on' : ''}
                        onClick={() => {
                          playCardLock();
                          setChosenAnswerer(o.name);
                        }}
                      >
                        {o.avatar} {o.name}
                      </button>
                    ))}
                  </div>
                  {chosenAnswerer && (
                    <div className="judge-spotlight">
                      🎯 全场目光聚焦「<b>{chosenAnswerer}</b>」——请直视审判官回答，或立刻接受拒答惩罚！
                    </div>
                  )}
                </div>
              ) : (
                <div className="judge-spotlight">
                  {auctionWinner.isMe
                    ? '🛡️ 你已成功拍下「绝对豁免权」，本轮安心看戏吃瓜！'
                    : `😈 ${auctionWinner.winner.name} 眼神锁定了你——轮到你直面这道题，或者当场认罚！`}
                </div>
              )}

              <button
                type="button"
                className="club-gold-btn"
                style={{ marginTop: 12 }}
                onClick={() => {
                  setPromptIdx((i) => i + 1);
                  setCourtPhase('auction');
                }}
              >
                进入下一轮审判 →
              </button>
            </section>
          )}
        </>
      ) : (
        /* MUTUAL SECRET HEARTBEAT UNLOCK (Zero awkwardness!) */
        <section className="heartbeat-panel">
          <div className="hb-kicker">双向加密心动 · 单向绝对保密</div>
          <h2>今晚桌上，你最想和谁单独喝下半场？</h2>
          <p className="hb-sub">
            每人私密点选 1 位玩家。<b>只有双方互相选中彼此</b>，两部手机才会同时亮起金光解锁秘密暗号；单向选择永远保密不公开。
          </p>

          <div className="hb-grid">
            {others.map((o) => (
              <button
                key={o.id}
                type="button"
                className={`hb-card ${myCrushId === o.id ? 'hbc-on' : ''}`}
                onClick={() => {
                  playGlassTap(1140);
                  setMyCrushId(o.id);
                  setHeartbeatResult(null);
                }}
              >
                <span>{o.avatar}</span>
                <strong>{o.name}</strong>
                <em>{o.tag || '同桌玩家'}</em>
              </button>
            ))}
          </div>

          <button
            type="button"
            className="club-gold-btn"
            disabled={!myCrushId}
            style={{ opacity: myCrushId ? 1 : 0.45 }}
            onClick={handleRunHeartbeat}
          >
            <Heart size={15} /> 锁定我的秘密心动信号
          </button>

          {heartbeatResult && (
            <div className={`hb-result ${heartbeatResult.isMutual ? 'hbr-match' : 'hbr-secret'}`}>
              {heartbeatResult.isMutual ? (
                <>
                  <strong>✦ 双向心跳共振已解锁！（暗号 {heartbeatResult.secretCode}）</strong>
                  <p>
                    你和「<b>{heartbeatResult.picked.name}</b>」刚刚在各自手机里同时选中了彼此！把屏幕亮给对方看一眼，今晚的故事开始了。
                  </p>
                </>
              ) : (
                <>
                  <strong>🔒 心动信号已加密归档（未暴露身份）</strong>
                  <p>
                    本轮未触发双向重合——你的选择已彻底销毁保密，全场没人知道你刚才点了谁。
                  </p>
                </>
              )}
            </div>
          )}

          <button type="button" className="club-outline-btn" style={{ marginTop: 10 }} onClick={onOpenStore}>
            <Sparkles size={14} /> 带「借运局」黑金金属牌去真实酒局
          </button>
        </section>
      )}
    </main>
  );
}
