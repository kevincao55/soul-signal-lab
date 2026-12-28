// 2026 K-Line Life / Wealth / Love Market Engine
// Chinese A-share convention: Red (#FF4557) = UP/涨停, Green (#00D084) = DOWN/跌停

export const CURRENT_YEAR = 2026;

export const TRACKS = [
  { id: 'life', label: '综合人生盘', codeSuffix: 'LF', unit: '势能点' },
  { id: 'wealth', label: '搞钱财运盘', codeSuffix: 'CN', unit: '财势点' },
  { id: 'love', label: '情感波动盘', codeSuffix: 'LV', unit: '心动点' },
];

export const VIBES = [
  { id: 'ambitious', label: '野心搞钱', bias: 1.15, vol: 1.25 },
  { id: 'chill', label: '松弛感玩家', bias: 1.04, vol: 0.8 },
  { id: 'overthink', label: '深夜内耗王', bias: 0.96, vol: 1.38 },
  { id: 'gambler', label: '梭哈破局派', bias: 1.12, vol: 1.55 },
];

// Deterministic PRNG (Mulberry32) so same birthYear + vibe + name always gives consistent chart
function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function strHash(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

const BULL_NOTES = {
  life: [
    '主升浪启动：以前踩的坑突然全部连成护城河，贵人自己找上门。',
    '放量突破：换赛道或换圈层的红利兑现，彻底告别前两年的憋屈。',
    '连板暴拉：个人代表作/关键履历出圈，开始拥有定价权和话语权。',
    '戴维斯双击：认知和运气罕见同频，干啥都比别人省一半力气。',
  ],
  wealth: [
    '财源放量：主业加薪或副业跑通现金流闭环，银行卡开始有安全感。',
    '情绪溢价变现：你随手做的一个小切口突然踩中风口，收入跳级。',
    '主升浪暴富窗口：别再小打小闹，这年适合集中筹码打一场硬仗。',
    '复利起爆点：告别纯卖时间，开始靠杠杆/资产/IP 拿睡后收益。',
  ],
  love: [
    '高能宿命局：极易撞见让你瞬间下头其他人的高配同频对象。',
    '双向奔赴涨停：不再猜来猜去，关系进入明目张胆偏爱的甜度峰值。',
    '魅力溢价拉满：你越专注搞自己，反而越吸引高质量桃花主动靠拢。',
    '情绪稳态大牛：终于告别内耗拉扯，拿到稳稳的安全感。',
  ],
};

const BEAR_NOTES = {
  life: [
    '跌停洗盘：以为遇上好机会，其实是生活派来给你上高价学费的。',
    '缩量磨底：努力了半天没水花，其实是在把不适合你的圈子彻底出清。',
    '情绪熔断期：容易陷入自我怀疑和盲目对比，记住：躺平保命也是赢。',
    '高位回撤：步子迈太快容易扯着蛋，这年少做大决定就是最大盈利。',
  ],
  wealth: [
    '防割预警：千万别听熟人画大饼合伙/乱加杠杆，守住现金就是跑赢 80% 人。',
    '横盘耗散：看似忙得飞起，其实全是低效苦劳，该果断砍掉亏钱副业。',
    '学费出清年：小亏一笔换来彻底清醒，反而为你后面主升浪扫清障碍。',
    '流动性偏紧：别冲动消费买情绪税，攒子弹等明年的黄金坑抄底。',
  ],
  love: [
    '恋爱脑熔断：极其容易被忽冷忽热的回避型拿捏，建议把手机扔远点。',
    '情绪高波动：嘴上说着算了，凌晨两点还在视奸主页，别为烂人透支运气。',
    '冷战缩量期：沟通频道严重错位，与其硬凑不如先把自己活爽。',
    '止损出清点：告别消耗型关系的一年，断舍离完立刻触底反弹。',
  ],
};

const FLAT_NOTES = {
  life: [
    '底部吸筹期：表面风平浪静，暗地里正在攒下一次跃迁的筹码。',
    '箱体震荡：无大起大落，最适合闷声学硬技能、换身体状态。',
  ],
  wealth: [
    '缩量筑底：主业稳住基本盘，拿 20% 精力低成本试错新副业。',
    '估值修复：收入稳步抬升，别急着梭哈，稳扎稳打就是上签。',
  ],
  love: [
    '温和盘整：不虐不狗血，平淡里藏着细水长流的治愈感。',
    '观察建仓期：不急着给承诺，多看看对方在低谷期的人品成色。',
  ],
};

export function generateKLineSeries({ birthYear = 1998, track = 'wealth', vibe = 'ambitious', nickname = '' }) {
  const yearNum = Math.min(2008, Math.max(1980, Number(birthYear) || 1998));
  const vibeObj = VIBES.find((v) => v.id === vibe) || VIBES[0];
  const seed = strHash(`${yearNum}-${track}-${vibe}-${nickname.trim().toLowerCase()}`);
  const rand = mulberry32(seed);

  const startAge = 18;
  const totalYears = 26; // age 18 -> 43
  const candles = [];
  let prevClose = 42 + rand() * 14;

  // Pick 2 signature dramatic inflection indices (one trough/bottom, one big bull peak)
  const currentAge = CURRENT_YEAR - yearNum;
  const currentIdx = Math.max(2, Math.min(totalYears - 5, currentAge - startAge));

  // Ensure compelling dramatic arc around user's real life timeline (past washout + upcoming breakout!)
  const troughIdx = Math.max(1, Math.min(totalYears - 4, currentIdx - (rand() > 0.45 ? 1 : 2)));
  const breakoutIdx = Math.min(totalYears - 2, currentIdx + 1 + Math.floor(rand() * 3));
  const secondaryPeakIdx = Math.min(totalYears - 1, breakoutIdx + 3 + Math.floor(rand() * 4));

  for (let i = 0; i < totalYears; i += 1) {
    const age = startAge + i;
    const year = yearNum + age;
    const open = prevClose;

    // Base drift + wave + volatility
    const wave = Math.sin((i + seed % 5) * 0.62) * 8 * vibeObj.vol;
    let delta = (rand() - 0.45) * 18 * vibeObj.vol + wave * 0.45 + (vibeObj.bias - 1) * 14;

    if (i === troughIdx) {
      delta = -(14 + rand() * 11);
    } else if (i === breakoutIdx) {
      delta = 18 + rand() * 14;
    } else if (i === breakoutIdx + 1) {
      delta = 10 + rand() * 9;
    } else if (i === secondaryPeakIdx) {
      delta = 12 + rand() * 10;
    } else if (i === currentIdx) {
      // Make current year (2026) an intriguing inflection point!
      delta = rand() > 0.35 ? 6 + rand() * 9 : -(4 + rand() * 7);
    }

    let close = Math.max(14, Math.min(98, open + delta));
    // Soft mean-reversion if stuck near ceiling/floor
    if (open > 86 && delta > 0) close = Math.max(72, open - 6 - rand() * 8);
    if (open < 22 && delta < 0) close = Math.min(36, open + 5 + rand() * 7);

    const bodyMax = Math.max(open, close);
    const bodyMin = Math.min(open, close);
    const high = Math.min(100, bodyMax + 2 + rand() * 7);
    const low = Math.max(6, bodyMin - 2 - rand() * 7);
    const changePct = ((close - open) / Math.max(1, open)) * 100;
    const volume = Math.round(25 + Math.abs(changePct) * 2.4 + rand() * 32);

    const isUp = close >= open;
    const notePool =
      Math.abs(changePct) < 5
        ? FLAT_NOTES[track] || FLAT_NOTES.wealth
        : isUp
        ? BULL_NOTES[track] || BULL_NOTES.wealth
        : BEAR_NOTES[track] || BEAR_NOTES.wealth;

    const note = notePool[Math.floor(rand() * notePool.length)];

    let eventBadge = '';
    if (year === CURRENT_YEAR) eventBadge = '📍2026 今';
    else if (i === troughIdx) eventBadge = '🩸 黄金坑';
    else if (i === breakoutIdx) eventBadge = '🔥 主升浪';
    else if (i === secondaryPeakIdx) eventBadge = '👑 巅峰顶';

    let trendTag = '横盘吸筹';
    if (changePct >= 18) trendTag = '涨停主升浪';
    else if (changePct >= 6) trendTag = '放量走强';
    else if (changePct <= -16) trendTag = '情绪熔断';
    else if (changePct <= -6) trendTag = '回撤洗盘';

    candles.push({
      idx: i,
      age,
      year,
      open: Number(open.toFixed(1)),
      high: Number(high.toFixed(1)),
      low: Number(low.toFixed(1)),
      close: Number(close.toFixed(1)),
      changePct: Number(changePct.toFixed(1)),
      volume,
      isUp,
      trendTag,
      note,
      eventBadge,
      isCurrent: year === CURRENT_YEAR,
    });

    prevClose = close;
  }

  // Compute Moving Average (MA5) for authentic financial chart look
  candles.forEach((c, idx) => {
    const slice = candles.slice(Math.max(0, idx - 4), idx + 1);
    const avg = slice.reduce((acc, item) => acc + item.close, 0) / slice.length;
    c.ma5 = Number(avg.toFixed(1));
  });

  const currentCandle = candles.find((c) => c.year === CURRENT_YEAR) || candles[currentIdx];
  const peakCandle = [...candles].sort((a, b) => b.high - a.high)[0];
  const nextBull =
    candles.find((c) => c.year > CURRENT_YEAR && c.changePct >= 12) ||
    candles.find((c) => c.year > CURRENT_YEAR && c.isUp) ||
    peakCandle;

  const trackObj = TRACKS.find((t) => t.id === track) || TRACKS[1];
  const stockCode = `${yearNum}.${trackObj.codeSuffix}`;
  const displayName = nickname.trim() ? `${nickname.trim()}大盘` : `${String(yearNum).slice(2)}年${trackObj.label.slice(0, 2)}指`;

  // Rating & punchline for 2026
  let rating = '右侧起爆 · 建议重仓自己';
  let ratingTone = 'bull';
  if (currentCandle.changePct < -6) {
    rating = '深蹲洗盘 · 控仓保命等抄底';
    ratingTone = 'bear';
  } else if (currentCandle.changePct < 5) {
    rating = '底部吸筹 · 闷声攒筹码';
    ratingTone = 'neutral';
  }

  const headlineVerdict =
    currentCandle.year < nextBull.year
      ? `${CURRENT_YEAR} 正在底部吸筹，${nextBull.year} 年（${nextBull.age}岁）将迎来 +${Math.max(28, Math.round(nextBull.changePct * 1.9))}% 级别主升浪`
      : `你已站在右侧主升浪通道内，${peakCandle.year} 年（${peakCandle.age}岁）触及人生高点 ${Math.round(peakCandle.high)} 点`;

  return {
    birthYear: yearNum,
    track,
    vibe,
    stockCode,
    displayName,
    candles,
    currentCandle,
    peakCandle,
    nextBull,
    rating,
    ratingTone,
    headlineVerdict,
  };
}

// Compute Dual-Player K-Line Overlay (Golden Cross & Hedging Analysis)
export function compareTwoKLines(myData, partnerParams) {
  if (!partnerParams || !partnerParams.birthYear) return null;
  const partnerSeries = generateKLineSeries({
    birthYear: partnerParams.birthYear,
    track: myData.track,
    vibe: partnerParams.vibe || 'chill',
    nickname: partnerParams.name || 'TA',
  });

  // Align by calendar year
  const partnerByYear = new Map(partnerSeries.candles.map((c) => [c.year, c]));
  const aligned = [];
  let sameDir = 0;
  let hedgeCount = 0;
  let goldenCrossYear = null;
  let bestCombined = -Infinity;

  myData.candles.forEach((c) => {
    const pc = partnerByYear.get(c.year);
    if (!pc) return;
    aligned.push({ year: c.year, myClose: c.close, partnerClose: pc.close });
    if (c.isUp === pc.isUp) sameDir += 1;
    else hedgeCount += 1;

    const combo = c.close + pc.close + (c.year >= CURRENT_YEAR ? 20 : 0);
    if (combo > bestCombined) {
      bestCombined = combo;
      goldenCrossYear = c.year;
    }
  });

  const syncPct = aligned.length ? Math.round((sameDir / aligned.length) * 100) : 72;
  const hedgePct = 100 - syncPct;
  const relationLabel =
    hedgePct >= 52
      ? '黄金风险对冲组合（你跌停时 TA 暴涨，天生互补）'
      : '高 Beta 同频牛市搭档（顺风一起起飞，逆风别一起上头）';

  return {
    partnerName: partnerParams.name || `${String(partnerParams.birthYear).slice(2)}年搭子`,
    partnerBirthYear: partnerParams.birthYear,
    partnerByYear,
    syncPct,
    hedgePct,
    goldenCrossYear: goldenCrossYear || CURRENT_YEAR + 1,
    relationLabel,
  };
}

export function encodeVsPayload(payload) {
  try {
    const json = JSON.stringify(payload);
    const bytes = new TextEncoder().encode(json);
    let bin = '';
    bytes.forEach((b) => {
      bin += String.fromCharCode(b);
    });
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  } catch {
    return '';
  }
}

export function decodeVsPayload(encoded) {
  if (!encoded) return null;
  try {
    const pad = encoded.length % 4 === 0 ? '' : '='.repeat(4 - (encoded.length % 4));
    const b64 = encoded.replace(/-/g, '+').replace(/_/g, '/') + pad;
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i += 1) {
      bytes[i] = bin.charCodeAt(i);
    }
    return JSON.parse(new TextDecoder().decode(bytes));
  } catch {
    return null;
  }
}
