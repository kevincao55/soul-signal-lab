import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Eye,
  EyeOff,
  Lock,
  Unlock,
  AlertTriangle,
  Flame,
  Send,
  Share2,
  RotateCcw,
  Download,
  X,
  Copy,
  Check,
  Wifi,
  Sparkles,
} from 'lucide-react';
import {
  SECRET_ACTIONS,
  QUICK_TAUNTS,
  pickAiMove,
  resolveBetrayalRound,
  renderBetrayalPoster,
} from '../data/jieyunEngine';
import {
  playCardLock,
  playGlassTap,
  playIntelPing,
  playRevealBoom,
  playShieldCounter,
  playTensionTick,
} from '../utils/soundFx';

// =========================================================================
// MODE 1: 「3分钟 · 偷运背叛修罗场」LIVE TABLE
// Supports:
// 1. Solo Mode vs. 5 Trash-Talking Bar AI Players (instant high-dopamine test!)
// 2. Real Multi-Phone Synced Room (via RealtimeRoomClient Broadcast + HTTPS SSE!)
// =========================================================================

export default function BetrayalTable({
  mode, // 'solo_ai' | 'multi_room'
  roomCode,
  roomStatus,
  isHost,
  myId,
  players,
  onUpdatePlayers,
  roomClient,
  onOpenStore,
}) {
  const [roundNum, setRoundNum] = useState(1);
  const [phase, setPhase] = useState('scheming'); // 'scheming' | 'detonating' | 'verdict'
  const [secondsLeft, setSecondsLeft] = useState(45);
  const [peekIdentity, setPeekIdentity] = useState(true);

  // My secret choice
  const [myAction, setMyAction] = useState('steal');
  const [myTargetId, setMyTargetId] = useState(() => players.find((p) => p.id !== myId)?.id || '');
  const [myLocked, setMyLocked] = useState(false);

  // Table moves & lock states
  const [lockedIds, setLockedIds] = useState({});
  const movesRef = useRef({});

  // Live Bar-Table Trash Talk & Mid-Round Intel Leak!
  const [chatFeed, setChatFeed] = useState([
    { id: 'sys0', sender: '庄家', text: '全桌发牌完毕！私密选好你的目标与阴间指令，倒计时归零全桌清算！', isSys: true },
  ]);
  const [chatInput, setChatInput] = useState('');
  const [intelLeak, setIntelLeak] = useState(null);

  // Resolution & Dramatic Sequential Playback
  const [resolution, setResolution] = useState(null);
  const [revealedLogCount, setRevealedLogCount] = useState(0);
  const [posterImg, setPosterImg] = useState('');
  const [copiedRoom, setCopiedRoom] = useState(false);

  const me = useMemo(() => players.find((p) => p.id === myId) || players[0], [players, myId]);
  const others = useMemo(() => players.filter((p) => p.id !== myId), [players, myId]);
  const activeActionObj = SECRET_ACTIONS.find((a) => a.id === myAction) || SECRET_ACTIONS[0];

  // Ensure valid default target
  useEffect(() => {
    if (!myTargetId || myTargetId === myId || !players.some((p) => p.id === myTargetId)) {
      const firstOther = players.find((p) => p.id !== myId);
      if (firstOther) setMyTargetId(firstOther.id);
    }
  }, [players, myId, myTargetId]);

  const pushChat = (sender, text, isSys = false) => {
    setChatFeed((prev) => [...prev.slice(-18), { id: `${Date.now()}_${Math.random()}`, sender, text, isSys }]);
  };

  // Multi-phone real-time incoming room events
  useEffect(() => {
    if (mode !== 'multi_room' || !roomClient) return undefined;
    const prevHandler = roomClient.onMessage;
    roomClient.onMessage = (msg) => {
      prevHandler?.(msg);
      if (msg.type === 'chat') {
        pushChat(msg.data.sender, msg.data.text);
      } else if (msg.type === 'lock_move') {
        movesRef.current[msg.data.playerId] = {
          action: msg.data.action,
          targetId: msg.data.targetId,
        };
        setLockedIds((prev) => ({ ...prev, [msg.data.playerId]: true }));
        playGlassTap(1160);
      } else if (msg.type === 'unlock_move') {
        setLockedIds((prev) => {
          const copy = { ...prev };
          delete copy[msg.data.playerId];
          return copy;
        });
      } else if (msg.type === 'round_resolved') {
        triggerVerdictPlayback(msg.data.resolution);
      } else if (msg.type === 'next_round') {
        startFreshRound(msg.data.roundNum);
      }
    };
    return () => {
      roomClient.onMessage = prevHandler;
    };
  }, [mode, roomClient, players]);

  const triggerVerdictPlayback = (res) => {
    playRevealBoom();
    setResolution(res);
    setPhase('detonating');
    setRevealedLogCount(0);
    onUpdatePlayers(res.updatedPlayers);

    // Dramatic step-by-step reveal of every betrayal & counter-kill!
    setTimeout(() => {
      setPhase('verdict');
      res.logs.forEach((lg, idx) => {
        setTimeout(() => {
          setRevealedLogCount(idx + 1);
          if (lg.type === 'counter') playShieldCounter();
          else playCardLock();
        }, idx * 550);
      });
    }, 850);
  };

  // Execute synchronized resolution
  const finalizeRound = () => {
    if (phase !== 'scheming') return;
    // Ensure my latest selection is recorded
    movesRef.current[myId] = {
      action: myAction,
      targetId: activeActionObj.needsTarget ? myTargetId : null,
    };

    // Ensure all AI players (or any unlocked player) have moves
    players.forEach((p) => {
      if (!movesRef.current[p.id]) {
        if (p.isAi) {
          movesRef.current[p.id] = pickAiMove(p, players);
        } else {
          movesRef.current[p.id] = { action: 'shield', targetId: null };
        }
      }
    });

    const res = resolveBetrayalRound(players, movesRef.current);
    if (mode === 'multi_room' && roomClient) {
      roomClient.send('round_resolved', { resolution: res });
    }
    triggerVerdictPlayback(res);
  };

  // Countdown timer + AI Bluffing + Dramatic Mid-Round Intel Leak at 18s!
  useEffect(() => {
    if (phase !== 'scheming') return undefined;

    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          setTimeout(() => finalizeRound(), 50);
          return 0;
        }
        if (prev <= 10) playTensionTick(prev <= 5);
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [phase, roundNum, myAction, myTargetId]);

  // Solo AI lively bar banter & staggered lock-ins!
  useEffect(() => {
    if (phase !== 'scheming' || mode !== 'solo_ai') return undefined;
    const timers = [];
    const aiPlayers = players.filter((p) => p.isAi);

    aiPlayers.forEach((ai, idx) => {
      // Staggered bluff messages
      timers.push(
        setTimeout(() => {
          const line = ai.bluffs[Math.floor(Math.random() * ai.bluffs.length)];
          pushChat(`${ai.avatar} ${ai.name}`, line);
        }, 1600 + idx * 3200)
      );

      // Staggered AI lock-ins
      timers.push(
        setTimeout(() => {
          const mv = pickAiMove(ai, players);
          movesRef.current[ai.id] = mv;
          setLockedIds((prev) => ({ ...prev, [ai.id]: true }));
          playGlassTap(1100 + idx * 45);
        }, 3800 + idx * 2400)
      );
    });

    // Dramatic Mid-Round Intel Leak at 14s into the round!
    timers.push(
      setTimeout(() => {
        const targetCounts = {};
        Object.values(movesRef.current).forEach((m) => {
          if ((m.action === 'steal' || m.action === 'frame') && m.targetId) {
            targetCounts[m.targetId] = (targetCounts[m.targetId] || 0) + 1;
          }
        });
        const hottestId = Object.entries(targetCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || myId;
        const hottestPlayer = players.find((p) => p.id === hottestId) || players[0];
        const shieldCount = Object.values(movesRef.current).filter((m) => m.action === 'shield').length;

        const leakText =
          shieldCount >= 2
            ? `⚡ 天机泄露：桌上已有 ${shieldCount} 个人偷偷开了「金钟反杀盾」，硬偷的人小心暴毙！`
            : `🔥 天机泄露：雷达检测到多道杀气正锁定「${hottestPlayer.name}」！最后时刻还能改牌！`;

        setIntelLeak(leakText);
        playIntelPing();
        pushChat('天机雷达', leakText, true);

        // One AI panics in chat!
        const panicker = aiPlayers[Math.floor(Math.random() * aiPlayers.length)];
        if (panicker?.panicLines) {
          setTimeout(() => {
            pushChat(`${panicker.avatar} ${panicker.name}`, panicker.panicLines[0]);
          }, 1200);
        }
      }, 11500)
    );

    return () => timers.forEach((t) => clearTimeout(t));
  }, [phase, roundNum, mode]);

  const handleToggleMyLock = () => {
    if (myLocked) {
      playGlassTap(880);
      setMyLocked(false);
      setLockedIds((prev) => {
        const copy = { ...prev };
        delete copy[myId];
        return copy;
      });
      if (mode === 'multi_room') roomClient?.send('unlock_move', { playerId: myId });
      return;
    }

    playCardLock();
    const mv = { action: myAction, targetId: activeActionObj.needsTarget ? myTargetId : null };
    movesRef.current[myId] = mv;
    setMyLocked(true);
    setLockedIds((prev) => ({ ...prev, [myId]: true }));
    if (mode === 'multi_room') {
      roomClient?.send('lock_move', { playerId: myId, ...mv });
    }
  };

  const handleSendChat = (presetText) => {
    const txt = (presetText ?? chatInput).trim();
    if (!txt) return;
    playGlassTap(1040);
    if (!presetText) setChatInput('');
    pushChat(`${me.avatar || '🔥'} ${me.name}`, txt);
    if (mode === 'multi_room') {
      roomClient?.send('chat', { sender: `${me.avatar || '🔥'} ${me.name}`, text: txt });
    } else if (mode === 'solo_ai' && phase === 'scheming') {
      // Quick snappy AI comeback!
      const ai = players.filter((p) => p.isAi)[Math.floor(Math.random() * 5)];
      if (ai) {
        setTimeout(() => {
          const replies = [
            `@${me.name} 越这么说越心虚，你绝对在憋大招！`,
            `笑死，@${me.name} 我信你个鬼，等下清算见真章！`,
            `听 @${me.name} 的，这波全桌先盯着运王搞！`,
          ];
          pushChat(`${ai.avatar} ${ai.name}`, replies[Math.floor(Math.random() * replies.length)]);
        }, 900);
      }
    }
  };

  const startFreshRound = (nextNum) => {
    playGlassTap(1080);
    movesRef.current = {};
    setLockedIds({});
    setMyLocked(false);
    setIntelLeak(null);
    setResolution(null);
    setRevealedLogCount(0);
    setSecondsLeft(45);
    setRoundNum(nextNum);
    setPhase('scheming');
    pushChat('庄家', `第 ${nextNum} 轮开启！上轮的恩怨，这轮直接清算！`, true);
  };

  const handleCopyInvite = () => {
    const url = new URL(window.location.href);
    url.searchParams.delete('admin');
    url.searchParams.set('room', roomCode);
    navigator.clipboard?.writeText(
      `我在「借运局」开了房号【${roomCode}】，手机点开直接上桌偷运背刺👇\n${url.toString()}`
    );
    setCopiedRoom(true);
    setTimeout(() => setCopiedRoom(false), 2000);
  };

  const lockedCount = Object.keys(lockedIds).length;
  const allLocked = lockedCount >= players.length;

  return (
    <main className="table-main">
      {/* Top Status Ribbon */}
      <div className="table-status-bar">
        <div className="tsb-left">
          <span className="round-pill">第 {roundNum} 轮 · 偷运修罗场</span>
          {mode === 'multi_room' ? (
            <button type="button" className="room-code-pill" onClick={handleCopyInvite}>
              <Wifi size={11} /> 房号 {roomCode} {copiedRoom ? <Check size={11} /> : <Copy size={11} />}
            </button>
          ) : (
            <span className="ai-mode-pill">AI 拟真酒桌 · 6人满员</span>
          )}
        </div>

        {phase === 'scheming' && (
          <div className={`countdown-badge ${secondsLeft <= 10 ? 'cd-urgent' : ''}`}>
            {secondsLeft}s
          </div>
        )}
      </div>

      {/* Mid-Round Intel Leak Flash Banner */}
      {intelLeak && phase === 'scheming' && (
        <div className="intel-leak-banner">
          <AlertTriangle size={14} />
          <span>{intelLeak}</span>
        </div>
      )}

      {/* 6-Seat Live Club Table Ring */}
      <section className="seats-grid">
        {players.map((p) => {
          const isMe = p.id === myId;
          const isLocked = Boolean(lockedIds[p.id]);
          const isTarget = !isMe && activeActionObj.needsTarget && myTargetId === p.id && phase === 'scheming';
          return (
            <button
              key={p.id}
              type="button"
              className={`seat-card ${isMe ? 'seat-me' : ''} ${isTarget ? 'seat-targeted' : ''} ${isLocked ? 'seat-locked' : ''}`}
              onClick={() => {
                if (isMe || phase !== 'scheming' || myLocked || !activeActionObj.needsTarget) return;
                playGlassTap(1120);
                setMyTargetId(p.id);
              }}
            >
              <div className="seat-top">
                <span className="seat-avatar">{p.avatar || '🎭'}</span>
                <span className="seat-chips">🪙 {p.chips}</span>
              </div>
              <strong className="seat-name">
                {p.name} {isMe ? '(你)' : ''}
              </strong>
              <div className="seat-state">
                {phase === 'verdict' ? (
                  <em className={p.lastDelta >= 0 ? 'delta-pos' : 'delta-neg'}>
                    {p.lastDelta >= 0 ? `+${p.lastDelta}` : p.lastDelta} 气运
                  </em>
                ) : isTarget ? (
                  <em className="state-aim">🎯 已锁定目标</em>
                ) : isLocked ? (
                  <em className="state-done">✓ 已暗中落牌</em>
                ) : (
                  <em className="state-wait">正在憋坏水...</em>
                )}
              </div>
              {p.hexCount > 0 && <span className="hex-dot">🍷×{p.hexCount}</span>}
            </button>
          );
        })}
      </section>

      {/* ================= PHASE 1: SCHEMING & SECRET ACTION ================= */}
      {phase === 'scheming' && (
        <>
          {/* Secret Fate Identity Card (Tap to hide from nosy friends at the bar!) */}
          <div className="identity-peek-card" onClick={() => setPeekIdentity(!peekIdentity)} role="button" tabIndex={0}>
            <div className="ipc-head">
              <span>
                {peekIdentity
                  ? `${me.identity?.badge} 你的绝密命格：${me.identity?.name}`
                  : '🔒 绝密命格已防窥隐藏（轻点偷看）'}
              </span>
              {peekIdentity ? <EyeOff size={14} /> : <Eye size={14} />}
            </div>
            {peekIdentity && <p className="ipc-passive">{me.identity?.passive}</p>}
          </div>

          {/* 4 Secret High-Tension Actions */}
          <section className="action-deck-card">
            <div className="adc-head">
              <strong>选择你本轮的暗牌指令</strong>
              <span>
                {activeActionObj.needsTarget
                  ? `当前瞄准：${players.find((p) => p.id === myTargetId)?.name || '请点上方座位'}`
                  : '无需选目标 · 全身护盾'}
              </span>
            </div>
            <div className="action-grid">
              {SECRET_ACTIONS.map((act) => (
                <button
                  key={act.id}
                  type="button"
                  disabled={myLocked}
                  className={`act-btn ${myAction === act.id ? 'act-on' : ''}`}
                  style={{ '--act-color': act.color }}
                  onClick={() => {
                    playGlassTap(1040);
                    setMyAction(act.id);
                  }}
                >
                  <span className="act-ico">{act.icon}</span>
                  <div>
                    <b>{act.name}</b>
                    <small>{act.short === '反杀' ? '免疫+反噬' : act.short === '截胡' ? '预判抢+3' : act.short === '偷运' ? '抢2枚' : '塞罚酒令'}</small>
                  </div>
                </button>
              ))}
            </div>
            <div className="act-desc-bar">{activeActionObj.desc}</div>

            <div className="lock-row">
              <button
                type="button"
                className={`club-gold-btn ${myLocked ? 'btn-locked' : ''}`}
                onClick={handleToggleMyLock}
              >
                {myLocked ? <Unlock size={15} /> : <Lock size={15} />}
                {myLocked ? '已暗中落牌（点此临时改主意）' : `锁定指令：${activeActionObj.name}`}
              </button>

              {(myLocked || allLocked) && (mode === 'solo_ai' || isHost) && (
                <button type="button" className="detonate-now-btn" onClick={finalizeRound}>
                  <Flame size={15} /> 立刻全桌引爆清算 ({lockedCount}/{players.length})
                </button>
              )}
            </div>
          </section>

          {/* Live Bar-Table Trash Talk Feed + 1-Tap Bluffs */}
          <section className="bar-chat-box">
            <div className="bcb-stream">
              {chatFeed.map((m) => (
                <div key={m.id} className={`bcb-line ${m.isSys ? 'bcb-sys' : ''}`}>
                  <b>{m.sender}：</b>
                  <span>{m.text}</span>
                </div>
              ))}
            </div>
            <div className="bcb-taunts">
              {QUICK_TAUNTS.map((t) => (
                <button key={t} type="button" onClick={() => handleSendChat(t)}>
                  {t}
                </button>
              ))}
            </div>
            <div className="bcb-input-row">
              <input
                type="text"
                placeholder="放一句烟雾弹带节奏..."
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSendChat()}
              />
              <button type="button" onClick={() => handleSendChat()}>
                <Send size={14} />
              </button>
            </div>
          </section>
        </>
      )}

      {/* ================= PHASE 2: DETONATING FLASH ================= */}
      {phase === 'detonating' && (
        <div className="detonate-overlay-card">
          <div className="det-pulse">⚡</div>
          <h2>全桌同步清算中...</h2>
          <p>正在揭晓今晚到底是谁在背后捅了谁一刀！</p>
        </div>
      )}

      {/* ================= PHASE 3: DRAMATIC BETRAYAL CHAIN VERDICT ================= */}
      {phase === 'verdict' && resolution && (
        <section className="verdict-panel">
          {/* MVP vs Victim Dramatic Split */}
          <div className="verdict-duel">
            <div className="vd-box vd-mvp">
              <span>👑 今晚最大老千 / 运王</span>
              <strong>{resolution.mvp.name}</strong>
              <em>本轮 {resolution.mvp.lastDelta >= 0 ? `+${resolution.mvp.lastDelta}` : resolution.mvp.lastDelta} 气运</em>
            </div>
            <div className="vd-box vd-victim">
              <span>🍷 今晚最惨冤种</span>
              <strong>{resolution.victim.name}</strong>
              <em>本轮 {resolution.victim.lastDelta >= 0 ? `+${resolution.victim.lastDelta}` : resolution.victim.lastDelta} 气运</em>
            </div>
          </div>

          {/* Real-Life Bar Table Penalty Banner */}
          <div className="penalty-card">
            <div className="pc-kicker">🔥 现场处决令 · 请「{resolution.victim.name}」执行</div>
            <p>{resolution.penalty}</p>
          </div>

          {/* Step-by-Step Betrayal Chain Logs */}
          <div className="betrayal-logs">
            <div className="bl-head">✦ 本轮暗战与背刺实录</div>
            {resolution.logs.slice(0, revealedLogCount).map((lg, idx) => (
              <div key={idx} className={`bl-item bl-${lg.type}`}>
                <span className="bl-ico">{lg.icon}</span>
                <div>
                  <strong>{lg.headline}</strong>
                  <p>{lg.detail}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Verdict Actions */}
          <div className="verdict-actions">
            <button
              type="button"
              className="club-gold-btn"
              onClick={() => {
                const next = roundNum + 1;
                if (mode === 'multi_room') roomClient?.send('next_round', { roundNum: next });
                startFreshRound(next);
              }}
            >
              <RotateCcw size={15} /> 再来一局（延续宿敌恩怨！）
            </button>

            <div className="va-sub-row">
              <button
                type="button"
                className="club-outline-btn"
                onClick={() => {
                  playGlassTap(1080);
                  setPosterImg(renderBetrayalPoster({ roundNum, resolution, myName: me.name }));
                }}
              >
                <Share2 size={14} /> 存修罗场战报
              </button>
              <button type="button" className="club-outline-btn" onClick={onOpenStore}>
                <Sparkles size={14} /> 带黑金金属符牌去酒局
              </button>
            </div>
          </div>
        </section>
      )}

      {/* Shareable Betrayal Poster Modal */}
      {posterImg && (
        <div className="club-backdrop" onClick={() => setPosterImg('')}>
          <div className="club-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="club-sheet-head">
              <span>借运局 · 现场修罗场战报（发朋友圈/小红书）</span>
              <button type="button" className="club-x" onClick={() => setPosterImg('')}>
                <X size={15} />
              </button>
            </div>
            <img src={posterImg} alt="借运局战报" className="poster-img" />
            <a
              href={posterImg}
              download={`借运局-第${roundNum}轮战报.png`}
              className="club-gold-btn"
              style={{ textDecoration: 'none', marginTop: 10 }}
            >
              <Download size={15} /> 保存高清战报图
            </a>
          </div>
        </div>
      )}
    </main>
  );
}
