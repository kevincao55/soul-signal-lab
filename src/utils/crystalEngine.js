import { getLlmConfig } from './aiEngine.js';
import { getDuoTheme, GIFT_MESSAGES } from '../data/braceletRecipes.js';

// =========================================================================
// Commercial D2C Engine: Real Chinese Ganzhi Five-Elements Math
// + Honest Tie-Breaking with User Intuition & Goal (Codex Audit Fix)
// + Mutual Blind Pair Experience (v2) + Compact NFC Signature Codec
// =========================================================================

const STEMS = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
const BRANCHES = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
const STEM_ELEM = ['木', '木', '火', '火', '土', '土', '金', '金', '水', '水'];
const BRANCH_ELEM = ['水', '土', '木', '木', '土', '火', '火', '土', '金', '金', '土', '水'];
const MONTH_TERM_DAY = [6, 4, 6, 5, 6, 6, 7, 8, 8, 8, 7, 7];

const STORE_CFG_KEY = 'lume_crystal_store_cfg_v1';
const LEADS_KEY = 'lume_crystal_leads_v1';
const JOURNAL_KEY = 'lume_nfc_journal_v1';

export const GOALS = [
  { id: 'wealth', label: '稳住财气', sub: '破局落地 · 偏财顺流', preferredElem: '土' },
  { id: 'love', label: '温柔吸引', sub: '舒展松弛 · 高配靠近', preferredElem: '火' },
  { id: 'calm', label: '止耗定心', sub: '清零焦躁 · 睡个好觉', preferredElem: '水' },
  { id: 'shield', label: '清醒边界', sub: '远离消耗 · 果断升维', preferredElem: '金' },
];

export const CRYSTAL_SKUS = {
  水: {
    element: '水',
    skuId: 'LM-WATER-01',
    name: '月海灵泉 · 海蓝宝月光串',
    shortName: '月海灵泉',
    en: 'AQUAMARINE × MOONSTONE',
    price: 168,
    origPrice: 268,
    costHint: 'BOM ~¥24 · 毛利 85%',
    tagline: '补「水」之韵 · 抚平内耗焦躁，让直觉与好运顺流而来',
    stones: '巴西魔鬼海蓝宝 8mm + 斯里兰卡蓝光月光石 + 18K香槟金隔珠 + NTAG215 隐藏NFC主珠',
    auraDesc: '你的干支盘火土偏燥、水气较轻，容易在深夜反复内耗。海蓝宝与蓝光月光石的清冽冷调，适合放在手腕上，在紧绷时刻提醒自己一秒沉静。',
    colorHex: '#73CBE6',
    colorDeep: '#0B1D2E',
    colorGlow: 'rgba(115, 203, 230, 0.34)',
    beadColors: ['#9CE3F8', '#5BB5D5', '#E8F7FC', '#3F96B8', '#BCEBF9', '#7CCAE6'],
    dailyBuffs: [
      '今日宜保持冷艳松弛，越不急着表态，主动权越在你手里。',
      '下午 3 点后直觉频段很清晰，适合做你一直犹豫的小决定。',
      '远离情绪化消耗你的人，今晚给自己留 30 分钟彻底静音。',
    ],
  },
  火: {
    element: '火',
    skuId: 'LM-FIRE-02',
    name: '微醺星玫瑰 · 粉晶草莓晶串',
    shortName: '微醺星玫瑰',
    en: 'ROSE QUARTZ × STRAWBERRY',
    price: 168,
    origPrice: 268,
    costHint: 'BOM ~¥22 · 毛利 87%',
    tagline: '补「火」之韵 · 舒展克制底色，放大毫不费力的吸引力',
    stones: '马达加斯加冰种粉晶 8mm + 金草莓超七 + 18K香槟金隔珠 + NTAG215 隐藏NFC主珠',
    auraDesc: '你的盘面偏冷克制，明明内心细腻却常显得有距离感。冰种粉晶叠搭金草莓晶，能温柔软化周身气场，让你自在地接住偏爱与好人缘。',
    colorHex: '#F09BB8',
    colorDeep: '#28101A',
    colorGlow: 'rgba(240, 155, 184, 0.34)',
    beadColors: ['#FFD1E1', '#F07DA6', '#FFEAF1', '#D95F8B', '#F8A8C4', '#F48FB1'],
    dailyBuffs: [
      '今日你的第一眼气场极好，大方亮相或发一条高颜值动态会有惊喜回响。',
      '收起过度懂事，偶尔展示一点真实偏好反而更迷人。',
      '别急着拒绝今天的新邀约，轻松赴约可能会遇到同频的人。',
    ],
  },
  土: {
    element: '土',
    skuId: 'LM-EARTH-03',
    name: '鎏金聚财 · 天然黄水晶钛晶串',
    shortName: '鎏金聚财',
    en: 'CITRINE × GOLDEN RUTILATED',
    price: 198,
    origPrice: 328,
    costHint: 'BOM ~¥28 · 毛利 86%',
    tagline: '补「土」之韵 · 稳住现实底盘，把灵感落成实打实的收获',
    stones: '巴西天然柠黄水晶 8mm + 顺发金钛晶 + 18K古法鎏金珠 + NTAG215 隐藏NFC主珠',
    auraDesc: '你的灵气和想法很丰富，但干支盘土气偏轻，偶尔容易觉得不够踏实。天然蜂蜜黄水晶配顺发金钛晶，沉静暖金质感帮你稳住节奏、落袋为安。',
    colorHex: '#E7B95D',
    colorDeep: '#221709',
    colorGlow: 'rgba(231, 185, 93, 0.36)',
    beadColors: ['#FFE7A8', '#E9B143', '#FFF5D6', '#C98A22', '#F5CC72', '#E5A93B'],
    dailyBuffs: [
      '今天非常适合谈价格、敲定合作或推进一件卡顿已久的小事。',
      '把注意力锁死在能直接带来正反馈的 1 件事上，少做无效消耗。',
      '翻翻旧联系人，里面可能藏着本周最值钱的一条线索。',
    ],
  },
  木: {
    element: '木',
    skuId: 'LM-WOOD-04',
    name: '森屿破局 · 绿幽灵葡萄石串',
    shortName: '森屿破局',
    en: 'GREEN PHANTOM × PREHNITE',
    price: 188,
    origPrice: 298,
    costHint: 'BOM ~¥26 · 毛利 86%',
    tagline: '补「木」之韵 · 唤醒向上生机，轻装迈出换挡第一步',
    stones: '巴西千层绿幽灵 8mm + 冰透绿葡萄石 + 18K香槟金隔珠 + NTAG215 隐藏NFC主珠',
    auraDesc: '你正处在蓄势换挡的节点，盘面木气偏轻时容易倦怠或拖延。千层绿幽灵与果冻葡萄石自带森林呼吸感，陪你把迟迟没开始的那一步稳稳迈出去。',
    colorHex: '#63CE9B',
    colorDeep: '#0C2118',
    colorGlow: 'rgba(99, 206, 155, 0.34)',
    beadColors: ['#A9F0CE', '#44B883', '#E3FBF0', '#2B8A60', '#7AE0B0', '#52D196'],
    dailyBuffs: [
      '把拖了三天没开始的那件小事立刻起个头，节奏自会顺起来。',
      '大胆展示你的阶段成果，今天很容易收到隐性认可。',
      '午后去晒 10 分钟太阳或喝杯冷萃，灵感会立刻回流。',
    ],
  },
  金: {
    element: '金',
    skuId: 'LM-METAL-05',
    name: '曜夜清锋 · 白水晶银曜石串',
    shortName: '曜夜清锋',
    en: 'CLEAR QUARTZ × SILVER OBSIDIAN',
    price: 158,
    origPrice: 248,
    costHint: 'BOM ~¥20 · 毛利 87%',
    tagline: '补「金」之韵 · 拿回清醒边界，果断远离消耗型关系',
    stones: '全净体白水晶 8mm + 墨西哥双猫眼银曜石 + 18K香槟金隔珠 + NTAG215 隐藏NFC主珠',
    auraDesc: '你心肠太软，容易替别人着想而委屈自己。盘面金气较轻时更需要一份干脆利落的锚点——净体白水晶对撞双银眼曜石，冷冽高级，时刻提醒你先选自己。',
    colorHex: '#CBD5E1',
    colorDeep: '#12151E',
    colorGlow: 'rgba(203, 213, 225, 0.30)',
    beadColors: ['#F8FAFC', '#94A3B8', '#FFFFFF', '#334155', '#CBD5E1', '#64748B'],
    dailyBuffs: [
      '今天最重要的心法是「拒绝」：对不想帮的忙干脆说不，气场瞬间翻倍。',
      '看清某个只画饼的人的底牌，及时止损就是今天最大的收获。',
      '整理桌面或清空无效社交，让新的好事情有位置进门。',
    ],
  },
};

export function getDaysInMonth(year, month) {
  return new Date(Number(year) || 2000, Number(month) || 1, 0).getDate();
}

function jdn(y, m, d) {
  const a = Math.floor((14 - m) / 12);
  const yy = y + 4800 - a;
  const mm = m + 12 * a - 3;
  return (
    d +
    Math.floor((153 * mm + 2) / 5) +
    365 * yy +
    Math.floor(yy / 4) -
    Math.floor(yy / 100) +
    Math.floor(yy / 400) -
    32045
  );
}

// Step 1: Pure astronomical Ganzhi calculation (verified 2000-01-01 = 戊午)
export function calculateGanzhi({ year = 2000, month = 6, day = 18, goalId = 'calm' }) {
  const y = Math.min(2012, Math.max(1965, Number(year) || 2000));
  const m = Math.min(12, Math.max(1, Number(month) || 6));
  const maxD = getDaysInMonth(y, m);
  const d = Math.min(maxD, Math.max(1, Number(day) || 1));

  const baziYear = m < 2 || (m === 2 && d < 4) ? y - 1 : y;
  const yIdx = ((baziYear - 4) % 60 + 60) % 60;
  const yStemIdx = yIdx % 10;
  const yBranchIdx = yIdx % 12;

  let solarMonthIdx = m - 2;
  if (d < MONTH_TERM_DAY[m - 1]) solarMonthIdx -= 1;
  solarMonthIdx = ((solarMonthIdx % 12) + 12) % 12;
  const mBranchIdx = (solarMonthIdx + 2) % 12;
  const firstMonthStem = ((yStemIdx % 5) * 2 + 2) % 10;
  const mStemIdx = (firstMonthStem + solarMonthIdx) % 10;

  const dIdx = (((jdn(y, m, d) + 49) % 60) + 60) % 60;
  const dStemIdx = dIdx % 10;
  const dBranchIdx = dIdx % 12;

  const pillars = {
    year: STEMS[yStemIdx] + BRANCHES[yBranchIdx],
    month: STEMS[mStemIdx] + BRANCHES[mBranchIdx],
    day: STEMS[dStemIdx] + BRANCHES[dBranchIdx],
  };

  const dayMaster = STEMS[dStemIdx];
  const dayElem = STEM_ELEM[dStemIdx];

  const weights = { 木: 10, 火: 10, 土: 10, 金: 10, 水: 10 };
  weights[STEM_ELEM[yStemIdx]] += 12;
  weights[BRANCH_ELEM[yBranchIdx]] += 14;
  weights[STEM_ELEM[mStemIdx]] += 14;
  weights[BRANCH_ELEM[mBranchIdx]] += 24;
  weights[STEM_ELEM[dStemIdx]] += 22;
  weights[BRANCH_ELEM[dBranchIdx]] += 16;

  const total = Object.values(weights).reduce((a, b) => a + b, 0);
  const elements = ['木', '火', '土', '金', '水'].map((el) => ({
    name: el,
    pct: Math.round((weights[el] / total) * 100),
  }));

  const goal = GOALS.find((g) => g.id === goalId) || GOALS[0];
  return { birth: { year: y, month: m, day: d }, pillars, dayMaster, dayElem, elements, goal };
}

// Step 2: Honest recommendation resolver — breaks Five-Element ties using user's intuition & goal!
export function resolveRecommendation(ganzhi, intuitionElement = null) {
  const minPct = Math.min(...ganzhi.elements.map((el) => el.pct));
  const candidates = ganzhi.elements.filter((el) => el.pct === minPct).map((el) => el.name);

  // If user's intuition or goal hits one of the lowest tied elements, honor it!
  const tiePicked = [intuitionElement, ganzhi.goal?.preferredElem].find((el) => el && candidates.includes(el));
  const deficitElem = tiePicked || candidates[0];
  const sku = CRYSTAL_SKUS[deficitElem] || CRYSTAL_SKUS.水;

  let intuitionStatus = 'direct'; // direct | exact | tie_chosen | contrast
  let revealHeadline = `你的生日盘面最适合补「${deficitElem}」`;
  let revealSub = `干支 ${ganzhi.pillars.year} · ${ganzhi.pillars.month} · ${ganzhi.pillars.day}，天然矿石为你锚定「${deficitElem}」之韵。`;

  if (intuitionElement) {
    if (candidates.length > 1 && candidates.includes(intuitionElement)) {
      intuitionStatus = 'tie_chosen';
      revealHeadline = `你的生日盘面并列偏缺 ${candidates.join(' / ')}，而你的指尖亲手选定了「${intuitionElement}」`;
      revealSub = `两种色系都契合你的干支盘面，你的第一眼直觉替你做出了最终选择。`;
    } else if (intuitionElement === deficitElem) {
      intuitionStatus = 'exact';
      revealHeadline = `你第一眼选中的「${sku.shortName}」，恰好就是你的生日色`;
      revealSub = `直觉与干支五行完全重合——不用犹豫，它本来就在等你。`;
    } else {
      const intSku = CRYSTAL_SKUS[intuitionElement];
      intuitionStatus = 'contrast';
      revealHeadline = `你向往「${intSku.shortName}」的松弛，生日盘面则偏爱「${sku.shortName}」`;
      revealSub = `一个代表你此刻心里的渴望，一个补足你天生的五行底色——下面可以随时切换对比两款。`;
    }
  }

  return {
    ...ganzhi,
    candidates,
    deficitElem,
    intuitionElement,
    intuitionStatus,
    revealHeadline,
    revealSub,
    sku,
    altSku: intuitionElement && intuitionElement !== deficitElem ? CRYSTAL_SKUS[intuitionElement] : null,
  };
}

export function diagnoseCrystalMatch(params) {
  const gz = calculateGanzhi(params);
  return resolveRecommendation(gz, params.intuitionElement || null);
}

// Play 03: Mutual Blind Pair Calculation (15 Curated Duo Themes)
export function computePairExperience(invite, receiverElement) {
  if (!invite) return null;
  const senderSelfEl = invite.self || invite.el || '水';
  const giftForReceiverEl = invite.gift || senderSelfEl;
  const giftForSenderEl = receiverElement || '木';

  const senderSku = CRYSTAL_SKUS[giftForSenderEl] || CRYSTAL_SKUS.木;
  const receiverSku = CRYSTAL_SKUS[giftForReceiverEl] || CRYSTAL_SKUS.水;
  const theme = getDuoTheme(giftForReceiverEl, giftForSenderEl);
  const giftMsgObj = GIFT_MESSAGES.find((m) => m.id === invite.msgId) || GIFT_MESSAGES[0];

  const mutualSame = giftForReceiverEl === giftForSenderEl;
  const hitSenderSelf = giftForSenderEl === senderSelfEl;

  let relationNote = theme.line;
  if (mutualSame) {
    relationNote = `你们竟然隔空为彼此选了同一种「${giftForReceiverEl}」色系——${theme.line}`;
  } else if (hitSenderSelf) {
    relationNote = `你替 ${invite.from || '她'} 选中的「${senderSku.shortName}」，恰好正是她原本的本命色！${theme.line}`;
  }

  return {
    fromName: invite.from || '你的闺蜜',
    senderSelfEl,
    giftForReceiverEl,
    giftForSenderEl,
    receiverSku,
    senderSku,
    theme,
    giftMessage: invite.msg || giftMsgObj.text,
    relationNote,
    bundleDiscount: 40,
    bundlePrice: receiverSku.price + senderSku.price - 40,
    origBundlePrice: receiverSku.price + senderSku.price,
  };
}

// Compact hand-drawn signature codec (Ramer-Douglas-Peucker simplification -> 0..99 integer pairs -> base64url)
function pointLineDist(p, a, b) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  if (dx === 0 && dy === 0) return Math.hypot(p.x - a.x, p.y - a.y);
  const t = ((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy);
  const projX = a.x + t * dx;
  const projY = a.y + t * dy;
  return Math.hypot(p.x - projX, p.y - projY);
}

export function simplifyStroke(points, eps = 0.016) {
  if (!points || points.length <= 2) return points || [];
  let maxDist = 0;
  let index = 0;
  const end = points.length - 1;
  for (let i = 1; i < end; i += 1) {
    const d = pointLineDist(points[i], points[0], points[end]);
    if (d > maxDist) {
      index = i;
      maxDist = d;
    }
  }
  if (maxDist > eps) {
    const left = simplifyStroke(points.slice(0, index + 1), eps);
    const right = simplifyStroke(points.slice(index), eps);
    return [...left.slice(0, -1), ...right];
  }
  return [points[0], points[end]];
}

export function encodeSignatureStrokes(strokes) {
  if (!strokes || strokes.length === 0) return '';
  const compact = strokes
    .slice(0, 4)
    .map((pts) =>
      simplifyStroke(pts, 0.018)
        .slice(0, 24)
        .map((p) => [Math.round(Math.max(0, Math.min(1, p.x)) * 99), Math.round(Math.max(0, Math.min(1, p.y)) * 99)])
    )
    .filter((s) => s.length >= 2);
  if (compact.length === 0) return '';
  return encodePayload(compact);
}

export function decodeSignatureStrokes(str) {
  const raw = decodePayload(str);
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((s) => Array.isArray(s) && s.length >= 2)
    .map((s) => s.map(([x, y]) => ({ x: x / 99, y: y / 99 })));
}

export function strokesToSvgPath(strokes, size = 180) {
  if (!strokes || strokes.length === 0) return '';
  return strokes
    .map((pts) => {
      if (pts.length < 2) return '';
      let d = `M ${(pts[0].x * size).toFixed(1)} ${(pts[0].y * size).toFixed(1)}`;
      for (let i = 1; i < pts.length - 1; i += 1) {
        const xc = (((pts[i].x + pts[i + 1].x) / 2) * size).toFixed(1);
        const yc = (((pts[i].y + pts[i + 1].y) / 2) * size).toFixed(1);
        d += ` Q ${(pts[i].x * size).toFixed(1)} ${(pts[i].y * size).toFixed(1)}, ${xc} ${yc}`;
      }
      const last = pts[pts.length - 1];
      d += ` L ${(last.x * size).toFixed(1)} ${(last.y * size).toFixed(1)}`;
      return d;
    })
    .join(' ');
}

// Daily dynamic NFC Sanctuary message
export function getTodayNfcReading(sku, ownerName = '有缘人') {
  const today = new Date();
  const dateStr = `${today.getFullYear()}.${String(today.getMonth() + 1).padStart(2, '0')}.${String(
    today.getDate()
  ).padStart(2, '0')}`;
  const daySeed = today.getFullYear() * 372 + (today.getMonth() + 1) * 31 + today.getDate();
  const buff = sku.dailyBuffs[daySeed % sku.dailyBuffs.length];
  return {
    dateStr,
    daySeed,
    ownerName,
    buff,
    whisper: `${ownerName}，你的「${sku.shortName}」已唤醒。慢慢盘完一圈，把今天的注意力收回到自己身上。`,
  };
}

export function getNfcJournal() {
  try {
    const raw = localStorage.getItem(JOURNAL_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveNfcJournalEntry(entry) {
  const list = getNfcJournal();
  const filtered = list.filter((item) => item.dateStr !== entry.dateStr);
  const next = [entry, ...filtered].slice(0, 30);
  localStorage.setItem(JOURNAL_KEY, JSON.stringify(next));
  return next;
}

export async function askNfcCompanion(question, sku, ownerName) {
  const cfg = getLlmConfig();
  if (cfg?.apiKey?.trim()) {
    try {
      const endpoint = `${cfg.baseUrl.replace(/\/$/, '')}/chat/completions`;
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${cfg.apiKey.trim()}`,
        },
        body: JSON.stringify({
          model: cfg.model || 'deepseek-chat',
          temperature: 0.8,
          messages: [
            {
              role: 'system',
              content: `你是高端轻奢东方水晶品牌「LUME 灵屿」的专属 NFC 守护灵伴侣（温柔、清醒、克制、有分寸，100字以内）。主人叫${ownerName}，佩戴的是「${sku.name}」。请直接回应主人此刻的困惑，给一句瞬间稳住心神的疗愈指引。`,
            },
            { role: 'user', content: question },
          ],
        }),
      });
      if (res.ok) {
        const data = await res.json();
        const txt = data?.choices?.[0]?.message?.content?.trim();
        if (txt) return txt;
      }
    } catch {
      // seamless local fallback
    }
  }
  return `听见你的心事了，${ownerName}。手腕上的「${sku.shortName}」就在提醒你：眼下这件事不用急着逼自己立刻要答案。先深呼吸把注意力从别人身上收回来，今天只做一件让你自己感到舒服且有掌控感的小事。`;
}

// Store & Lead Persistence
export function getStoreConfig() {
  try {
    const raw = localStorage.getItem(STORE_CFG_KEY);
    return raw
      ? JSON.parse(raw)
      : {
          brandName: 'LUME · 灵屿矿石实验室',
          shopUrl: '',
          wechatId: 'LUME_Crystal2026',
          couponText: '定制含专属 NFC 印记写入 · 顺丰礼盒包邮',
        };
  } catch {
    return {
      brandName: 'LUME · 灵屿矿石实验室',
      shopUrl: '',
      wechatId: 'LUME_Crystal2026',
      couponText: '定制含专属 NFC 印记写入 · 顺丰礼盒包邮',
    };
  }
}

export function saveStoreConfig(cfg) {
  localStorage.setItem(STORE_CFG_KEY, JSON.stringify(cfg));
}

export function saveLead(lead) {
  const list = getLeads();
  list.unshift({ ...lead, ts: new Date().toISOString() });
  localStorage.setItem(LEADS_KEY, JSON.stringify(list.slice(0, 100)));
  return list;
}

export function getLeads() {
  try {
    const raw = localStorage.getItem(LEADS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function encodePayload(obj) {
  try {
    const bytes = new TextEncoder().encode(JSON.stringify(obj));
    let bin = '';
    bytes.forEach((b) => {
      bin += String.fromCharCode(b);
    });
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  } catch {
    return '';
  }
}

export function decodePayload(str) {
  if (!str) return null;
  try {
    const pad = str.length % 4 === 0 ? '' : '='.repeat(4 - (str.length % 4));
    const bin = atob(str.replace(/-/g, '+').replace(/_/g, '/') + pad);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i += 1) bytes[i] = bin.charCodeAt(i);
    return JSON.parse(new TextDecoder().decode(bytes));
  } catch {
    return null;
  }
}
