// =========================================================================
// 借运局 · JIEYUN — Real-World Multiplayer Social Betrayal & Flirt Court Engine
// - 6 Dark-Oriental Fate Identities with asymmetric abilities
// - 4 High-Tension Secret Actions: 暗中偷运 / 暗中嫁祸 / 金钟反杀 / 第三人截胡
// - 5 Trash-Talking Bar AI Personas (for instant solo rush before bringing friends!)
// - Mode 2: 暧昧审判庭 (Chip Auction + Mutual Secret Crush Unlock)
// =========================================================================

export const FATE_IDENTITIES = [
  {
    id: 'emperor',
    name: '天选欧皇',
    en: 'CHOSEN SOVEREIGN',
    badge: '👑',
    color: '#F0C76B',
    startChips: 4,
    passive: '开局自带 4 枚气运（全桌最高），但最容易被全桌眼红集火！',
  },
  {
    id: 'thief',
    name: '借运老千',
    en: 'FORTUNE THIEF',
    badge: '🦊',
    color: '#E85D75',
    startChips: 3,
    passive: '使用「暗中偷运」成功时，额外多抢走对方 1 枚气运。',
  },
  {
    id: 'judge',
    name: '金钟判官',
    en: 'IRON ARBITER',
    badge: '⚖️',
    color: '#67C6E3',
    startChips: 3,
    passive: '使用「金钟反杀」成功反噬对方时，自己额外获得 +1 赏金气运。',
  },
  {
    id: 'phantom',
    name: '截胡影客',
    en: 'SHADOW INTERCEPTOR',
    badge: '⚡',
    color: '#4EE1A0',
    startChips: 3,
    passive: '「第三人截胡」命中目标时，额外吞掉全桌池底 1 枚黑金筹码。',
  },
  {
    id: 'hexer',
    name: '潜伏灾星',
    en: 'CURSE WEAVER',
    badge: '🕯️',
    color: '#C084FC',
    startChips: 3,
    passive: '使用「暗中嫁祸」命中时，给目标叠加双倍「厄运标记」。',
  },
  {
    id: 'martyr',
    name: '替死冤种',
    en: 'KARMA MIRROR',
    badge: '🪞',
    color: '#F59E6C',
    startChips: 3,
    passive: '本轮只要被 2 人以上同时针对，自动触发「冤种反扑」抢回 2 枚气运！',
  },
];

export const SECRET_ACTIONS = [
  {
    id: 'steal',
    name: '暗中偷运',
    short: '偷运',
    icon: '🗡️',
    needsTarget: true,
    color: '#E8455A',
    desc: '抢走目标 2 枚气运；若对方开了「金钟反杀」，你反被扣 2 枚！',
  },
  {
    id: 'frame',
    name: '暗中嫁祸',
    short: '嫁祸',
    icon: '🍷',
    needsTarget: true,
    color: '#C084FC',
    desc: '把「厄运罚酒令」偷偷塞给目标（目标-1气运+厄运标记）；撞盾反弹！',
  },
  {
    id: 'shield',
    name: '金钟反杀',
    short: '反杀',
    icon: '🛡️',
    needsTarget: false,
    color: '#E5C17B',
    desc: '本轮免疫所有偷运与嫁祸，任何来惹你的人当场反噬暴毙！',
  },
  {
    id: 'intercept',
    name: '第三人截胡',
    short: '截胡',
    icon: '⚡',
    needsTarget: true,
    color: '#3CE3A8',
    desc: '预判谁今晚会被人盯上！若真的有人偷/嫁祸他，你半路截胡怒赚 +3 气运！',
  },
];

// 5 Vivid, Trash-Talking Bar AI Players for Instant Solo Playability!
export const AI_BAR_PLAYERS = [
  {
    id: 'ai_lin',
    name: '林姐',
    tag: '毒舌富婆',
    avatar: '🥂',
    style: 'aggressive',
    bluffs: [
      '别看我，今晚谁敢偷姐，明天直接拉黑。',
      '我这轮稳开金钟反杀，不信你来撞撞看 💅',
      '阿K 刚才一直在笑，绝对在偷偷嫁祸人！',
    ],
    panicLines: [
      '卧槽情报把我说出来了？！临时改牌还来得及吗！',
      '谁他妈瞄准我了，别让我清算局看见你名字！',
    ],
    roasts: [
      '笑死，就这还想从姐手里借运？喝吧你！',
      '居然真有人背后捅刀，今晚这杯我记账上了。',
    ],
  },
  {
    id: 'ai_tao',
    name: '小桃',
    tag: '心机甜妹',
    avatar: '🍑',
    style: 'tricky',
    bluffs: [
      '人家胆子这么小，肯定乖乖自保呀 🥺',
      '我觉得咱们全桌应该先一起搞一下运最高的那位～',
      '哎呀刚才手滑点错了，应该不会害到你吧嘻嘻',
    ],
    panicLines: [
      '啊？？不是吧，怎么有人盯上我了啦！',
      '完蛋完蛋，姐妹们别信老周，他肯定在演！',
    ],
    roasts: [
      '哈哈哈不好意思啦，刚才说自保是骗你的～',
      '哇谁这么狠心连小桃都嫁祸，罚酒一杯！',
    ],
  },
  {
    id: 'ai_k',
    name: '阿K',
    tag: '嘴硬直男',
    avatar: '🥃',
    style: 'gambler',
    bluffs: [
      '玩这个开盾的都是怂包，纯爷们直接硬偷！',
      '我直觉贼准，这轮肯定有人被集火，我准备半路截胡了。',
      '别怀疑我，我刚才手机屏幕朝下根本没操作！',
    ],
    panicLines: [
      '靠！谁把情报泄露出去了，全场都在盯我？',
      '行啊都想搞我是吧，看我反手把谁带走！',
    ],
    roasts: [
      '哈哈哈哈我就说我预判天花板吧！截胡爽死！',
      '卧槽真撞反杀盾上了，兄弟们我先干为敬！',
    ],
  },
  {
    id: 'ai_zhou',
    name: '老周',
    tag: '微醺社牛',
    avatar: '🎲',
    style: 'chaos',
    bluffs: [
      '来来来，谁跟我结盟？你偷林姐我帮你截胡！',
      '这局空气突然安静，肯定至少有两个人在互捅！',
      '放心，我今晚只图一乐，绝不背刺自己人 🍻',
    ],
    panicLines: [
      '哈哈哈哈局势失控了，我已经听见有人改牌的声音了！',
      '别慌别慌，真真假假才是酒局精髓！',
    ],
    roasts: [
      '全场最惨冤种诞生！手机举起来拍视频啊！',
      '啧啧啧，塑料友情三分钟原地碎成渣。',
    ],
  },
  {
    id: 'ai_sera',
    name: 'Sera',
    tag: '神秘高冷',
    avatar: '🖤',
    style: 'calculating',
    bluffs: [
      '说话最多的人，往往手里拿的牌最脏。',
      '我已经猜到你会选谁了。',
      '倒数 15 秒前下的决定，大概率都会后悔。',
    ],
    panicLines: [
      '有意思，终于有人敢对我出手了。',
      '情报已经漏了，现在改牌才是最好的博弈。',
    ],
    roasts: [
      '意料之中。你的眼神早就出卖你了。',
      '这场局，从一开始我就没打算让你们和平收场。',
    ],
  },
];

export const QUICK_TAUNTS = [
  '别惹我，我这轮开了「金钟反杀」🛡️',
  '谁在偷笑？全场先集火运王！',
  '我已经截胡就位了，看谁撞枪口 ⚡',
  '谁敢嫁祸我，下轮死磕到底 🍷',
  '我纯自保，大家互相残杀吧 💅',
];

export const BAR_PENALTIES = [
  '当场干掉半杯，并把手机里最近一张相册照片亮给左边的玩家看 3 秒！',
  '接受本轮「今晚运王」指定的一句真心话提问（拒绝则自罚一杯）！',
  '用最深情的语气，对着刚才背刺你的那个人夸出 3 个优点！',
  '下一轮开始前，必须向全场宣布自己准备出什么牌（真假自定，但必须大声说）！',
  '给微信置顶第 2 个人发一条“今晚突然觉得你挺顺眼的”（不敢发就喝一杯）！',
];

// Assign shuffled identities & initial chips to players
export function dealRoundPlayers(playerList) {
  const shuffledIds = [...FATE_IDENTITIES].sort(() => Math.random() - 0.5);
  return playerList.map((p, i) => {
    const idObj = shuffledIds[i % shuffledIds.length];
    return {
      ...p,
      identity: p.identity || idObj,
      chips: typeof p.chips === 'number' ? p.chips : idObj.startChips,
      hexCount: 0,
      locked: false,
      action: null,
      targetId: null,
    };
  });
}

// Smart AI move generator for solo bar simulation
export function pickAiMove(aiPlayer, allPlayers, intelTargetId = null) {
  const others = allPlayers.filter((p) => p.id !== aiPlayer.id);
  const richest = [...others].sort((a, b) => b.chips - a.chips)[0] || others[0];
  const randomOther = others[Math.floor(Math.random() * others.length)];
  const r = Math.random();

  if (aiPlayer.identity?.id === 'judge' && r < 0.45) {
    return { action: 'shield', targetId: null };
  }
  if (aiPlayer.identity?.id === 'phantom' && r < 0.5) {
    return { action: 'intercept', targetId: intelTargetId && intelTargetId !== aiPlayer.id ? intelTargetId : richest.id };
  }
  if (aiPlayer.identity?.id === 'hexer' && r < 0.55) {
    return { action: 'frame', targetId: r < 0.3 ? richest.id : randomOther.id };
  }

  if (r < 0.36) return { action: 'steal', targetId: Math.random() < 0.55 ? richest.id : randomOther.id };
  if (r < 0.62) return { action: 'frame', targetId: randomOther.id };
  if (r < 0.82) return { action: 'shield', targetId: null };
  return { action: 'intercept', targetId: richest.id };
}

// =========================================================================
// CORE BETRAYAL CHAIN RESOLUTION ENGINE (Dramatic Event-by-Event Playback!)
// =========================================================================
export function resolveBetrayalRound(players, movesByPlayerId) {
  const stateMap = {};
  players.forEach((p) => {
    stateMap[p.id] = {
      ...p,
      delta: 0,
      hexAdded: 0,
      targetedBy: [],
      move: movesByPlayerId[p.id] || { action: 'shield', targetId: null },
    };
  });

  const logs = [];
  const edges = []; // { fromName, toName, type, outcome }

  // Track who is attacked (steal/frame) for intercepts & martyr passive
  const attacksOn = {};
  Object.values(stateMap).forEach((actor) => {
    const { action, targetId } = actor.move;
    if ((action === 'steal' || action === 'frame') && targetId && stateMap[targetId]) {
      if (!attacksOn[targetId]) attacksOn[targetId] = [];
      attacksOn[targetId].push(actor.id);
      stateMap[targetId].targetedBy.push(actor.id);
    }
  });

  // 1. Resolve Third-Party Intercepts FIRST (Most dramatic plot twist!)
  const interceptedTargets = new Set();
  Object.values(stateMap).forEach((actor) => {
    const { action, targetId } = actor.move;
    if (action !== 'intercept' || !targetId || !stateMap[targetId]) return;
    const attackers = attacksOn[targetId] || [];
    const target = stateMap[targetId];
    if (attackers.length > 0) {
      interceptedTargets.add(targetId);
      const bonus = actor.identity?.id === 'phantom' ? 4 : 3;
      actor.delta += bonus;
      const attackerNames = attackers.map((id) => stateMap[id].name).join('、');
      logs.push({
        type: 'intercept',
        icon: '⚡',
        headline: `${actor.name} 神级截胡！`,
        detail: `${attackerNames} 暗中瞄准了 ${target.name}，结果被 ${actor.name} 半路全部截胡，怒赚 +${bonus} 气运！`,
      });
      edges.push({ from: actor.name, to: target.name, label: '半路截胡', tone: 'jade' });
    } else {
      logs.push({
        type: 'miss',
        icon: '💨',
        headline: `${actor.name} 蹲守扑空`,
        detail: `${actor.name} 守在 ${target.name} 身边准备截胡，结果全场没人动 ${target.name}，白白吹了一轮冷风。`,
      });
    }
  });

  // 2. Resolve Steals & Frames vs. Iron Shields
  Object.values(stateMap).forEach((actor) => {
    const { action, targetId } = actor.move;
    if ((action !== 'steal' && action !== 'frame') || !targetId || !stateMap[targetId]) return;
    const target = stateMap[targetId];

    // If intercepted already, attack is neutralized
    if (interceptedTargets.has(targetId)) {
      actor.delta -= 1;
      edges.push({ from: actor.name, to: target.name, label: '行动被截胡', tone: 'muted' });
      return;
    }

    // Target popped Iron Shield -> COUNTER-KILL!
    if (target.move.action === 'shield') {
      const counterLoss = 2;
      actor.delta -= counterLoss;
      const judgeBonus = target.identity?.id === 'judge' ? 2 : 1;
      target.delta += judgeBonus;
      logs.push({
        type: 'counter',
        icon: '🛡️',
        headline: `${actor.name} 撞上 ${target.name} 的金钟反杀！`,
        detail: `${actor.name} 试图${action === 'steal' ? '偷运' : '嫁祸'} ${target.name}，当场被反噬暴击 -${counterLoss} 气运，${target.name} 反赚 +${judgeBonus}！`,
      });
      edges.push({ from: actor.name, to: target.name, label: '撞盾反噬', tone: 'gold' });
      return;
    }

    // Successful Betrayal!
    if (action === 'steal') {
      const amt = actor.identity?.id === 'thief' ? 3 : 2;
      actor.delta += amt;
      target.delta -= amt;
      logs.push({
        type: 'steal',
        icon: '🗡️',
        headline: `${actor.name} 背后捅刀偷走 ${target.name} 气运！`,
        detail: `${actor.name} 趁 ${target.name} 毫无防备，硬生生抢走 ${amt} 枚黑金气运！`,
      });
      edges.push({ from: actor.name, to: target.name, label: `偷走 -${amt}`, tone: 'crimson' });
    } else if (action === 'frame') {
      const hexAmt = actor.identity?.id === 'hexer' ? 2 : 1;
      target.delta -= 1;
      target.hexAdded += hexAmt;
      actor.delta += 1;
      logs.push({
        type: 'frame',
        icon: '🍷',
        headline: `${actor.name} 把厄运罚酒令嫁祸给了 ${target.name}！`,
        detail: `${target.name} 喜提 +${hexAmt} 层厄运标记并 -1 气运，全场敬他一杯！`,
      });
      edges.push({ from: actor.name, to: target.name, label: '暗中嫁祸', tone: 'purple' });
    }
  });

  // 3. Martyr Passive ("替死冤种" targeted by 2+ people triggers revenge!)
  Object.values(stateMap).forEach((p) => {
    if (p.identity?.id === 'martyr' && p.targetedBy.length >= 2) {
      p.delta += 2;
      logs.push({
        type: 'passive',
        icon: '🪞',
        headline: `${p.name} 触发「冤种反扑」！`,
        detail: `同时被 ${p.targetedBy.length} 个人围殴，反而触发命格被动强行抢回 +2 气运！`,
      });
    }
  });

  // Finalize scores
  const updatedPlayers = players.map((p) => {
    const st = stateMap[p.id];
    const nextChips = Math.max(0, p.chips + st.delta);
    return {
      ...p,
      chips: nextChips,
      lastDelta: st.delta,
      hexCount: (p.hexCount || 0) + st.hexAdded,
      lastMove: st.move,
    };
  });

  // Determine Round MVP (运王) and Round Victim (最惨冤种)
  const sortedByDelta = [...updatedPlayers].sort((a, b) => b.lastDelta - a.lastDelta || b.chips - a.chips);
  const mvp = sortedByDelta[0];
  const victim = [...updatedPlayers].sort(
    (a, b) => a.lastDelta - b.lastDelta || b.hexCount - a.hexCount || a.chips - b.chips
  )[0];
  const penalty = BAR_PENALTIES[Math.floor(Math.random() * BAR_PENALTIES.length)];

  return {
    updatedPlayers,
    logs:
      logs.length > 0
        ? logs
        : [
            {
              type: 'peace',
              icon: '🕊️',
              headline: '全桌塑料和平？居然全是怂包！',
              detail: '大家都在疯狂开盾自保，居然没爆发流血冲突——建议全桌集体罚喝一口，下轮狠一点！',
            },
          ],
    edges,
    mvp,
    victim,
    penalty,
  };
}

// =========================================================================
// MODE 2: 暧昧审判庭 — High-Tension Flirt / Icebreaker Prompts
// =========================================================================
export const FLIRT_PROMPTS = [
  {
    id: 'f1',
    tag: '修罗场',
    q: '在座所有人里，如果今晚结束后必须选一个人单独去吹晚风，你会选谁？',
    dare: '不答则自罚半杯，并把手机交给右侧的人随机给微信列表第 5 个人点个赞。',
  },
  {
    id: 'f2',
    tag: '心虚题',
    q: '你微信里现在置顶或最近聊天的人当中，哪一个人的聊天记录最不敢给现场看？',
    dare: '不答则当场说出自己上一段心动结束的真实原因。',
  },
  {
    id: 'f3',
    tag: '荷尔蒙',
    q: '现场哪一位的颜值或气场，最接近你以前偷偷动过心的人的类型？',
    dare: '不答则与桌面气运最高者对视 10 秒不能笑场。',
  },
  {
    id: 'f4',
    tag: '真心话',
    q: '你做过最“反差 / 让人意想不到”的一件疯狂事是什么？',
    dare: '不答则念出你备忘录里最近一条超过 10 个字的记录。',
  },
  {
    id: 'f5',
    tag: '暧昧测试',
    q: '如果今晚桌上有一个人突然向你发消息说“其实我一直挺在意你”，你第一反应最希望是谁？',
    dare: '不答则由「审判官」替你指定一个今晚必须完成的微醺小任务。',
  },
  {
    id: 'f6',
    tag: '底牌揭秘',
    q: '你平时在朋友面前装得最稳、但其实私下最容易内耗或上头的一件事是什么？',
    dare: '不答则全场每人给你贴一个性格标签，你必须认领最扎心的一个。',
  },
];

// Export Dramatic "背叛关系网" Share Poster (3:4 High-Contrast Dark Gold Club Poster!)
export function renderBetrayalPoster({ roundNum, resolution, myName }) {
  const W = 750;
  const H = 1000;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  // Deep obsidian club velvet
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#180E14');
  bg.addColorStop(0.5, '#0B0A0F');
  bg.addColorStop(1, '#120F0B');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  ctx.strokeStyle = 'rgba(229, 193, 123, 0.35)';
  ctx.lineWidth = 2;
  ctx.strokeRect(28, 28, W - 56, H - 56);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#E5C17B';
  ctx.font = '700 18px Georgia, serif';
  ctx.fillText(`J I E Y U N  ·  借 运 局  ·  第 ${roundNum} 轮 现 场 战 报`, W / 2, 82);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 44px "Songti SC", "STSong", serif';
  ctx.fillText('今晚酒桌，塑料友情碎一地', W / 2, 148);

  // MVP vs Victim dramatic split cards
  ctx.fillStyle = 'rgba(229, 193, 123, 0.12)';
  ctx.fillRect(58, 192, 304, 150);
  ctx.strokeStyle = 'rgba(229, 193, 123, 0.5)';
  ctx.strokeRect(58, 192, 304, 150);

  ctx.fillStyle = '#E5C17B';
  ctx.font = '700 17px sans-serif';
  ctx.fillText('👑 今晚最大老千 / 运王', 210, 232);
  ctx.fillStyle = '#FFF';
  ctx.font = '800 32px serif';
  ctx.fillText(resolution.mvp.name, 210, 282);
  ctx.fillStyle = '#3CE3A8';
  ctx.font = '700 20px monospace';
  ctx.fillText(`本轮 ${resolution.mvp.lastDelta >= 0 ? '+' : ''}${resolution.mvp.lastDelta} 气运`, 210, 320);

  ctx.fillStyle = 'rgba(232, 69, 90, 0.14)';
  ctx.fillRect(388, 192, 304, 150);
  ctx.strokeStyle = 'rgba(232, 69, 90, 0.55)';
  ctx.strokeRect(388, 192, 304, 150);

  ctx.fillStyle = '#FF7B8E';
  ctx.font = '700 17px sans-serif';
  ctx.fillText('🍷 今晚最惨冤种 / 罚酒令', 540, 232);
  ctx.fillStyle = '#FFF';
  ctx.font = '800 32px serif';
  ctx.fillText(resolution.victim.name, 540, 282);
  ctx.fillStyle = '#FF7B8E';
  ctx.font = '700 20px monospace';
  ctx.fillText(`本轮 ${resolution.victim.lastDelta >= 0 ? '+' : ''}${resolution.victim.lastDelta} 气运`, 540, 320);

  // Betrayal Timeline Feed
  ctx.fillStyle = 'rgba(255, 255, 255, 0.04)';
  ctx.fillRect(58, 376, 634, 412);
  ctx.strokeStyle = 'rgba(229, 193, 123, 0.24)';
  ctx.strokeRect(58, 376, 634, 412);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#E5C17B';
  ctx.font = '700 18px sans-serif';
  ctx.fillText('✦ 现场背叛与反杀实录', 86, 420);

  resolution.logs.slice(0, 5).forEach((lg, idx) => {
    const y = 472 + idx * 62;
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 21px sans-serif';
    ctx.fillText(`${lg.icon} ${lg.headline}`, 86, y);
    ctx.fillStyle = 'rgba(242, 237, 228, 0.65)';
    ctx.font = '500 16px sans-serif';
    ctx.fillText(lg.detail.slice(0, 34), 118, y + 26);
  });

  // Penalty Footer
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(232, 69, 90, 0.16)';
  ctx.fillRect(58, 814, 634, 78);
  ctx.fillStyle = '#FFD3DA';
  ctx.font = '600 18px sans-serif';
  ctx.fillText(`冤种处决：${resolution.penalty.slice(0, 32)}`, W / 2, 860);

  ctx.fillStyle = 'rgba(229, 193, 123, 0.68)';
  ctx.font = '600 16px sans-serif';
  ctx.fillText(`「借运局」黑金金属符牌 · 碰一碰整桌掀翻 · 玩家 ${myName || '我'} 战报`, W / 2, 944);

  return canvas.toDataURL('image/png');
}
