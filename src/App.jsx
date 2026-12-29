import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Volume2,
  VolumeX,
  Flame,
  Users,
  Sparkles,
  Copy,
  Check,
  Wifi,
  ArrowLeft,
  Gavel,
  Swords,
  ShoppingBag,
} from 'lucide-react';
import MetalTokenCanvas from './components/MetalTokenCanvas';
import BetrayalTable from './components/BetrayalTable';
import FlirtCourtTable from './components/FlirtCourtTable';
import CommercialStoreSheet from './components/CommercialStoreSheet';
import AdminConsole from './components/AdminConsole';
import { AI_BAR_PLAYERS, dealRoundPlayers } from './data/jieyunEngine';
import { RealtimeRoomClient, createRoomCode } from './utils/realtimeRoom';
import { getTelemetry, resetTelemetry, trackEvent } from './utils/telemetry';
import { isSoundEnabled, setSoundEnabled, playGlassTap, playMetalSlam } from './utils/soundFx';

function readInitialParams() {
  const p = new URLSearchParams(window.location.search);
  return {
    isAdmin: p.get('admin') === '1',
    roomFromUrl: (p.get('room') || '').toUpperCase().slice(0, 6),
    tokenCode: p.get('token') || '',
    venueName: p.get('venue') || '',
  };
}

export default function App() {
  const initial = useMemo(() => readInitialParams(), []);
  const myId = useMemo(() => `p_${Math.random().toString(36).slice(2, 8)}`, []);

  const [adminMode, setAdminMode] = useState(initial.isAdmin);
  const [telemetry, setTelemetry] = useState(() => getTelemetry());
  const [muted, setMuted] = useState(!isSoundEnabled());
  const [showStore, setShowStore] = useState(false);

  // App screens: 'lobby' | 'room_wait' | 'playing'
  const [screen, setScreen] = useState(initial.roomFromUrl ? 'lobby' : 'lobby');
  const [playMode, setPlayMode] = useState('solo_ai'); // 'solo_ai' | 'multi_room'
  const [gameTab, setGameTab] = useState('betrayal'); // 'betrayal' | 'flirt'

  // Player identity & room inputs
  const [myName, setMyName] = useState('');
  const [joinCodeInput, setJoinCodeInput] = useState(initial.roomFromUrl || '');
  const [roomCode, setRoomCode] = useState(initial.roomFromUrl || '');
  const [isHost, setIsHost] = useState(false);
  const [roomStatus, setRoomStatus] = useState('idle'); // 'idle' | 'online' | 'local_only'
  const [players, setPlayers] = useState([]);
  const [copiedInvite, setCopiedInvite] = useState(false);

  const roomClientRef = useRef(null);

  useEffect(() => {
    setTelemetry(
      trackEvent(
        'landing_view',
        initial.tokenCode
          ? `nfc_token_${initial.tokenCode}`
          : initial.roomFromUrl
          ? `join_room_${initial.roomFromUrl}`
          : 'jieyun_home'
      )
    );
    return () => {
      roomClientRef.current?.close();
    };
  }, [initial.tokenCode, initial.roomFromUrl]);

  const toggleSound = () => {
    const next = !muted;
    setMuted(next);
    setSoundEnabled(!next);
    if (!next) playGlassTap(1040);
  };

  // =========================================================================
  // PATH 1: INSTANT SOLO LAUNCH (vs. 5 Trash-Talking Bar AI Players!)
  // =========================================================================
  const handleStartSoloAi = (initialGameTab = 'betrayal') => {
    playMetalSlam();
    const me = {
      id: myId,
      name: myName.trim() || '你',
      avatar: '👑',
      isAi: false,
    };
    const bots = AI_BAR_PLAYERS.map((b) => ({ ...b, isAi: true }));
    const dealt = dealRoundPlayers([me, ...bots]);
    setPlayers(dealt);
    setPlayMode('solo_ai');
    setGameTab(initialGameTab);
    setScreen('playing');
    setTelemetry(trackEvent('match_reveal', `solo_ai_${initialGameTab}`));
  };

  // =========================================================================
  // PATH 2: REAL MULTI-PHONE LIVE ROOM (Create or Join 4-Digit Room Code!)
  // =========================================================================
  const connectRoom = (code, hostFlag) => {
    roomClientRef.current?.close();
    const displayName = myName.trim() || (hostFlag ? '桌主' : `玩家${myId.slice(-2).toUpperCase()}`);
    const me = { id: myId, name: displayName, avatar: hostFlag ? '👑' : '🎭', isAi: false };

    setRoomCode(code);
    setIsHost(hostFlag);
    setPlayMode('multi_room');
    setPlayers([me]);
    setScreen('room_wait');

    const client = new RealtimeRoomClient(
      code,
      myId,
      (msg) => {
        if (msg.type === 'join_req') {
          setPlayers((prev) => {
            if (prev.some((p) => p.id === msg.data.player.id)) return prev;
            const next = [...prev, msg.data.player];
            if (hostFlag) {
              setTimeout(() => client.send('roster_sync', { players: next }), 120);
            }
            return next;
          });
          playGlassTap(1160);
        } else if (msg.type === 'roster_sync') {
          setPlayers((prev) => {
            const merged = [...msg.data.players];
            if (!merged.some((p) => p.id === myId)) merged.push(me);
            return merged;
          });
        } else if (msg.type === 'start_game') {
          playMetalSlam();
          setPlayers(msg.data.players);
          setGameTab(msg.data.gameTab || 'betrayal');
          setScreen('playing');
        }
      },
      (st) => setRoomStatus(st)
    );

    client.connect();
    roomClientRef.current = client;

    // Broadcast presence immediately + once more after SSE opens
    setTimeout(() => client.send('join_req', { player: me }), 250);
    setTimeout(() => client.send('join_req', { player: me }), 1400);
    setTelemetry(trackEvent('pair_invite_created', `${hostFlag ? 'host' : 'join'}_${code}`));
  };

  const handleHostStartMultiGame = (selectedTab = 'betrayal') => {
    playMetalSlam();
    // If fewer than 4 real phones joined yet, seamlessly top up with bar AI seats so the table is still explosive!
    let seated = [...players];
    if (seated.length < 4) {
      const need = 4 - seated.length;
      const fillers = AI_BAR_PLAYERS.slice(0, need).map((b) => ({ ...b, isAi: true }));
      seated = [...seated, ...fillers];
    }
    const dealt = dealRoundPlayers(seated);
    setPlayers(dealt);
    setGameTab(selectedTab);
    setScreen('playing');
    roomClientRef.current?.send('start_game', { players: dealt, gameTab: selectedTab });
  };

  const handleCopyRoomLink = () => {
    const url = new URL(window.location.href);
    url.searchParams.delete('admin');
    url.searchParams.set('room', roomCode);
    navigator.clipboard?.writeText(
      `【借运局】我开了黑金酒桌房号 ${roomCode}，点开直接拿绝密身份，3分钟看谁背刺谁 👇\n${url.toString()}`
    );
    setCopiedInvite(true);
    setTimeout(() => setCopiedInvite(false), 2000);
  };

  const handleLeaveTable = () => {
    playGlassTap(880);
    roomClientRef.current?.close();
    roomClientRef.current = null;
    setScreen('lobby');
  };

  // =========================================================================
  // ADMIN WAR ROOM (?admin=1)
  // =========================================================================
  if (adminMode) {
    return (
      <AdminConsole
        telemetry={telemetry}
        onResetTelemetry={() => setTelemetry(resetTelemetry())}
        onExit={() => {
          setAdminMode(false);
          const u = new URL(window.location.href);
          u.searchParams.delete('admin');
          window.history.replaceState({}, '', u.toString());
        }}
      />
    );
  }

  return (
    <div className="club-root">
      <div className="club-frame">
        {/* Topbar */}
        <header className="club-topbar">
          <div className="club-brand">
            {screen !== 'lobby' && (
              <button type="button" className="club-icon-btn" onClick={handleLeaveTable} aria-label="返回大厅">
                <ArrowLeft size={14} />
              </button>
            )}
            <span className="brand-pulse" /> JIEYUN · 借运局
          </div>
          <div className="club-top-right">
            <button
              type="button"
              className="club-store-pill"
              onClick={() => {
                playGlassTap(1060);
                setShowStore(true);
                setTelemetry(trackEvent('checkout_open', 'top_store_pill'));
              }}
            >
              <ShoppingBag size={12} /> 金属符牌 / 清吧合作
            </button>
            <button type="button" className="club-icon-btn" onClick={toggleSound} aria-label="声音">
              {muted ? <VolumeX size={14} /> : <Volume2 size={14} />}
            </button>
          </div>
        </header>

        {/* ================= SCREEN 1: HEAVY METAL COIN LOBBY ================= */}
        {screen === 'lobby' && (
          <main className="lobby-main">
            {(initial.tokenCode || initial.venueName) && (
              <div className="nfc-token-ribbon">
                <Sparkles size={12} />
                {initial.venueName ? `${initial.venueName} 专属桌台已感应` : `黑金金属符牌 ${initial.tokenCode} 已唤醒`}
              </div>
            )}

            <div className="lobby-head">
              <div className="lobby-kicker">2026 现实酒局社交神器 · 黑金金属 NFC 符牌</div>
              <h1 className="lobby-h1">
                拍下这枚黑金牌，
                <br />
                <span>3 分钟看清今晚谁在演你</span>
              </h1>
              <p className="lobby-sub">
                4–8 人酒局 / 聚会 / 清吧零门槛修罗场：暗中偷运、嫁祸罚酒、金钟反杀、第三人截胡，倒计时归零全桌手机同步清算！
              </p>
            </div>

            {/* Interactive Heavy Obsidian-Gold Metal Talisman Coin */}
            <div className="lobby-token-stage">
              <MetalTokenCanvas
                size={218}
                label="借 运"
                sub={initial.tokenCode || 'TAP TO SLAM'}
                onSlam={() => handleStartSoloAi('betrayal')}
              />
              <div className="token-hint">拖动看金属折射 · 轻拍黑金牌立刻入局</div>
            </div>

            {/* Instant Entry Console */}
            <section className="lobby-dock">
              <input
                type="text"
                className="club-input"
                maxLength={8}
                placeholder="输入你在酒桌上的花名（如：阿K / 暴富桃，选填）"
                value={myName}
                onChange={(e) => setMyName(e.target.value)}
              />

              {/* Primary Instant Solo Rush Button */}
              <button
                type="button"
                className="club-gold-btn"
                onClick={() => handleStartSoloAi('betrayal')}
              >
                <Flame size={16} /> 单人秒开：进 6 人嘴炮 AI 酒桌立刻试玩！
              </button>

              {/* Multi-Phone Live Table Row */}
              <div className="multi-row">
                <button
                  type="button"
                  className="club-outline-btn"
                  onClick={() => connectRoom(createRoomCode(), true)}
                >
                  <Users size={14} /> 建真实多手机房
                </button>
                <div className="join-room-box">
                  <input
                    type="text"
                    maxLength={6}
                    placeholder="4位房号"
                    value={joinCodeInput}
                    onChange={(e) => setJoinCodeInput(e.target.value.toUpperCase())}
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!joinCodeInput.trim()) return;
                      connectRoom(joinCodeInput.trim(), false);
                    }}
                  >
                    进房
                  </button>
                </div>
              </div>

              <div className="lobby-mode-footer">
                <button type="button" onClick={() => handleStartSoloAi('flirt')}>
                  💘 体验「暧昧审判庭」模式 →
                </button>
                <button type="button" onClick={() => setShowStore(true)}>
                  🪙 预定 6 枚金属符牌礼盒 / 清吧合作 →
                </button>
              </div>
            </section>
          </main>
        )}

        {/* ================= SCREEN 2: REAL MULTI-PHONE WAITING ROOM ================= */}
        {screen === 'room_wait' && (
          <main className="wait-main">
            <div className="wait-code-card">
              <div className="wcc-kicker">
                <Wifi size={12} /> {roomStatus === 'online' ? '跨手机实时联机通道已就绪' : '同设备/局域网实时房间已就绪'}
              </div>
              <div className="wcc-code">{roomCode}</div>
              <p>让同桌朋友打开此链接或输入上方 4 位房号（也可用两台手机或浏览器开两个标签页立刻实测同步！）</p>
              <button type="button" className="club-outline-btn" onClick={handleCopyRoomLink}>
                {copiedInvite ? <Check size={14} /> : <Copy size={14} />}
                {copiedInvite ? '已复制进房链接，发到酒局群吧' : '一键复制进房邀请链接'}
              </button>
            </div>

            <div className="wait-roster">
              <div className="wr-head">已拍牌入座玩家（{players.length} 人）</div>
              <div className="wr-list">
                {players.map((p) => (
                  <div key={p.id} className="wr-chip">
                    <span>{p.avatar}</span>
                    <b>{p.name}</b>
                    {p.id === myId && <em>你</em>}
                  </div>
                ))}
              </div>
              <p className="wr-tip">
                {players.length < 4
                  ? `当前 ${players.length} 位真人已入座，直接开局会自动补齐至 4 人桌（含 AI 陪玩）；也可等全桌朋友扫码进房后再开。`
                  : '人数已满 4 人，随时可以发牌引爆全场！'}
              </p>
            </div>

            {isHost ? (
              <div className="wait-host-btns">
                <button
                  type="button"
                  className="club-gold-btn"
                  onClick={() => handleHostStartMultiGame('betrayal')}
                >
                  <Swords size={15} /> 全桌发牌：开启「偷运背叛修罗场」
                </button>
                <button
                  type="button"
                  className="club-outline-btn"
                  onClick={() => handleHostStartMultiGame('flirt')}
                >
                  <Gavel size={15} /> 开启「暧昧审判庭」模式
                </button>
              </div>
            ) : (
              <div className="wait-guest-note">等待桌主拍牌发牌中...</div>
            )}
          </main>
        )}

        {/* ================= SCREEN 3: LIVE PLAYING TABLE (MODE 1 / MODE 2) ================= */}
        {screen === 'playing' && (
          <>
            <div className="game-mode-switcher">
              <button
                type="button"
                className={gameTab === 'betrayal' ? 'gms-on' : ''}
                onClick={() => {
                  playGlassTap(1020);
                  setGameTab('betrayal');
                }}
              >
                <Swords size={13} /> 偷运背叛修罗场
              </button>
              <button
                type="button"
                className={gameTab === 'flirt' ? 'gms-on' : ''}
                onClick={() => {
                  playGlassTap(1060);
                  setGameTab('flirt');
                }}
              >
                <Gavel size={13} /> 暧昧审判庭
              </button>
            </div>

            {gameTab === 'betrayal' ? (
              <BetrayalTable
                mode={playMode}
                roomCode={roomCode}
                roomStatus={roomStatus}
                isHost={isHost}
                myId={myId}
                players={players}
                onUpdatePlayers={setPlayers}
                roomClient={roomClientRef.current}
                onOpenStore={() => setShowStore(true)}
              />
            ) : (
              <FlirtCourtTable
                players={players}
                myId={myId}
                onOpenStore={() => setShowStore(true)}
              />
            )}
          </>
        )}
      </div>

      {/* B2B2C Metal Token Box & Bar Partnership Sheet */}
      {showStore && (
        <CommercialStoreSheet
          onLeadSaved={(pkgId, price) => setTelemetry(trackEvent('lead_submitted', `${pkgId}_¥${price}`))}
          onClose={() => setShowStore(false)}
        />
      )}
    </div>
  );
}
