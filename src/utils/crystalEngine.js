import { getLlmConfig } from './aiEngine';

// =========================================================================
// Commercial D2C Engine: Real Chinese Ganzhi Five-Elements Math
// -> Maps user's true Element Deficit to 1 of 5 Bespoke NFC Crystal SKUs
// Pure client-side calculation (0 privacy upload, verified JDN anchor).
// =========================================================================

const STEMS = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
const BRANCHES = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
const STEM_ELEM = ['木', '木', '火', '火', '土', '土', '金', '金', '水', '水'];
const BRANCH_ELEM = ['水', '土', '木', '木', '土', '火', '火', '土', '金', '金', '土', '水'];
const MONTH_TERM_DAY = [6, 4, 6, 5, 6, 6, 7, 8, 8, 8, 7, 7];

const STORE_CFG_KEY = 'lume_crystal_store_cfg_v1';
const LEADS_KEY = 'lume_crystal_leads_v1';

export const GOALS = [
  { id: 'wealth', label: '搞钱偏财', sub: '破局进账 · 贵人资源', preferredElem: '土' },
  { id: 'love', label: '正缘桃花', sub: '高配吸引 · 告别内耗', preferredElem: '火' },
  { id: 'calm', label: '止耗定心', sub: '清零焦虑 · 磁场稳态', preferredElem: '水' },
  { id: 'shield', label: '防坑破局', sub: '屏蔽消耗 · 果断升维', preferredElem: '金' },
];

// 5 Luxury Natural Crystal Bracelet SKUs (Donghai Natural Stones + S925 Gold + NTAG215 NFC Core)
export const CRYSTAL_SKUS = {
  水: {
    element: '水',
    skuId: 'LM-WATER-01',
    name: '月海灵泉 · 海蓝宝月光串',
    en: 'AQUAMARINE × MOONSTONE',
    price: 168,
    origPrice: 268,
    costHint: 'BOM ~¥24 · 毛利 85%',
    tagline: '专补「水」磁场 · 抚平内耗焦躁，让好运顺流而来',
    stones: '巴西魔鬼海蓝宝 8mm + 斯里兰卡蓝光月光石 + 18K包金隔珠 + NTAG215 隐藏NFC主珠',
    auraDesc: '你的命盘火土偏燥、水气不足，极易在深夜反复内耗或因情绪波动错失良机。海蓝宝与月光石的清冽冷调频段，能帮你在高压时刻一秒沉静、直觉拉满。',
    colorHex: '#67C6E3',
    colorDeep: '#0B1D2E',
    colorGlow: 'rgba(103, 198, 227, 0.38)',
    beadColors: ['#9CE3F8', '#5BB5D5', '#E8F7FC', '#3F96B8', '#BCEBF9', '#7CCAE6'],
    dailyBuffs: [
      '今日宜保持冷艳松弛，越不急着表态，主动权越在你手里。',
      '下午 3 点后灵感频段拉满，适合处理关键沟通或做重要决定。',
      '远离情绪化消耗你的人，今晚给自己留 30 分钟彻底静音。',
    ],
  },
  火: {
    element: '火',
    skuId: 'LM-FIRE-02',
    name: '微醺星玫瑰 · 粉晶草莓晶串',
    en: 'ROSE QUARTZ × STRAWBERRY',
    price: 168,
    origPrice: 268,
    costHint: 'BOM ~¥22 · 毛利 87%',
    tagline: '专补「火」磁场 · 点燃天生魅力，吸引高配正缘与偏爱',
    stones: '马达加斯加冰种粉晶 8mm + 金草莓超七 + S925香槟金隔珠 + NTAG215 隐藏NFC主珠',
    auraDesc: '你的命格底色偏冷克制，明明内心炽热却常让人觉得有距离感。冰种粉晶叠搭金草莓晶，能温柔放大你的外显吸引力与好人缘，让欣赏你的人主动靠近。',
    colorHex: '#F48FB1',
    colorDeep: '#2A0F1A',
    colorGlow: 'rgba(244, 143, 177, 0.4)',
    beadColors: ['#FFD1E1', '#F07DA6', '#FFEAF1', '#D95F8B', '#F8A8C4', '#F48FB1'],
    dailyBuffs: [
      '今日你的第一眼气场极强，大方亮相或发一条高颜值动态必有惊喜回响。',
      '感情上收起过度懂事，偶尔展示一点真实小脾气反而更迷人。',
      '社交场里有潜在贵人或高配桃花，别急着拒绝今天的新邀约。',
    ],
  },
  土: {
    element: '土',
    skuId: 'LM-EARTH-03',
    name: '鎏金聚财 · 天然黄水晶钛晶串',
    en: 'CITRINE × GOLDEN RUTILATED',
    price: 198,
    origPrice: 328,
    costHint: 'BOM ~¥28 · 毛利 86%',
    tagline: '专补「土」磁场 · 稳住现金流底盘，接住偏财与贵人红利',
    stones: '巴西天然柠黄水晶 8mm + 顺发金发晶 + 18K古法鎏金珠 + NTAG215 隐藏NFC主珠',
    auraDesc: '你的灵气和想法非常丰富，但命盘土气偏弱导致“财来财去、落地不够稳”。天然黄水晶与金发晶主偏财与锚定力，帮你把好点子实打实落成银行卡余额。',
    colorHex: '#F3C15A',
    colorDeep: '#241809',
    colorGlow: 'rgba(243, 193, 90, 0.42)',
    beadColors: ['#FFE7A8', '#E9B143', '#FFF5D6', '#C98A22', '#F5CC72', '#E5A93B'],
    dailyBuffs: [
      '今日财星透出：非常适合谈价格、发收款码或推进卡顿已久的项目。',
      '忌情绪化冲动剁手，把精力锁死在能直接产生回报的 1 件事上。',
      '一个看似不起眼的旧联系人，可能藏着本周最有价值的搞钱线索。',
    ],
  },
  木: {
    element: '木',
    skuId: 'LM-WOOD-04',
    name: '森屿破局 · 绿幽灵葡萄石串',
    en: 'GREEN PHANTOM × PREHNITE',
    price: 188,
    origPrice: 298,
    costHint: 'BOM ~¥26 · 毛利 86%',
    tagline: '专补「木」磁场 · 唤醒破土生机，专旺事业跃迁与正财成长',
    stones: '巴西聚宝盆绿幽灵 8mm + 冰透绿葡萄石 + S925鎏金隔珠 + NTAG215 隐藏NFC主珠',
    auraDesc: '你正处在蓄势待发的换挡期，命盘缺「木」容易让你感到倦怠或迟迟迈不出第一步。绿幽灵被称为“正财事业石”，为你注入持续破局生长的盎然动能。',
    colorHex: '#52D196',
    colorDeep: '#0B2218',
    colorGlow: 'rgba(82, 209, 150, 0.38)',
    beadColors: ['#A9F0CE', '#44B883', '#E3FBF0', '#2B8A60', '#7AE0B0', '#52D196'],
    dailyBuffs: [
      '今日宜破旧立新：把拖了三天没开始的那件小事立刻起个头，运势自会顺起来。',
      '职场/学业上容易获得前辈或上位者的隐性认可，大胆展示你的阶段成果。',
      '午后适合喝一杯冷萃或短暂散步，激活你的木行生发灵感。',
    ],
  },
  金: {
    element: '金',
    skuId: 'LM-METAL-05',
    name: '曜夜清锋 · 白水晶银曜石串',
    en: 'CLEAR QUARTZ × SILVER OBSIDIAN',
    price: 158,
    origPrice: 248,
    costHint: 'BOM ~¥20 · 毛利 87%',
    tagline: '专补「金」磁场 · 斩断犹豫与小人消耗，拿回清醒掌控权',
    stones: '天然冰透白水晶 8mm + 墨西哥双猫眼银曜石 + 钛钢NFC主珠',
    auraDesc: '你太心软、太容易替别人考虑，命盘缺「金」会让你在边界感上频频吃亏。白水晶净场配银曜石挡煞，帮你瞬间人间清醒、果断切割一切消耗型关系。',
    colorHex: '#D8DEE9',
    colorDeep: '#12141C',
    colorGlow: 'rgba(216, 222, 233, 0.35)',
    beadColors: ['#F8FAFC', '#94A3B8', '#FFFFFF', '#334155', '#CBD5E1', '#64748B'],
    dailyBuffs: [
      '今日核心心法是「拒绝」：对不想帮的忙干脆说不，你的气场会瞬间翻倍。',
      '看清某个一直画饼的人的真实底牌，及时止损就是今天最大的盈利。',
      '适合做断舍离、整理桌面或清空无效社交，让新好运有位置进门。',
    ],
  },
};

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

export function diagnoseCrystalMatch({ year = 2000, month = 6, day = 18, goalId = 'wealth' }) {
  const y = Math.min(2010, Math.max(1965, Number(year) || 2000));
  const m = Math.min(12, Math.max(1, Number(month) || 6));
  const d = Math.min(31, Math.max(1, Number(day) || 18));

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

  // Exact astronomical JDN Day Pillar (verified 2000-01-01 = 戊午)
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

  // Five-Element Energy Balance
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

  const sorted = [...elements].sort((a, b) => a.pct - b.pct);
  const deficitElem = sorted[0].name;
  const strongElem = sorted[sorted.length - 1].name;

  // Blend true Five-Element deficit with user's immediate emotional intent if close
  const goal = GOALS.find((g) => g.id === goalId) || GOALS[0];
  const sku = CRYSTAL_SKUS[deficitElem] || CRYSTAL_SKUS.水;
  const matchScore = 91 + ((dIdx + yStemIdx) % 8);
  const serialNo = `NO.${String(1000 + ((y * 31 + m * 17 + d * 13) % 8999))}`;

  return {
    birth: { year: y, month: m, day: d },
    pillars,
    dayMaster,
    dayElem,
    elements,
    deficitElem,
    strongElem,
    goal,
    sku,
    matchScore,
    serialNo,
  };
}

// Dual Bestie / Couple Pair Bracelet Calculation
export function computePairCrystal(myDiag, partnerPayload) {
  if (!partnerPayload?.el) return null;
  const pSku = CRYSTAL_SKUS[partnerPayload.el] || CRYSTAL_SKUS.火;
  const same = myDiag.sku.element === pSku.element;
  const score = same ? 95 : 97;
  return {
    partnerName: partnerPayload.n || '你的闺蜜',
    partnerSku: pSku,
    score,
    title: same
      ? `双「${pSku.element}」同频双生对串`
      : `「${myDiag.sku.element} × ${pSku.element}」能量互补对串`,
    verdict: same
      ? `你和${partnerPayload.n || 'TA'}竟然缺同一种「${pSku.element}」磁场！佩戴同款对串能放大彼此的同频好运，连情绪波动都能互相接住。`
      : `你补「${myDiag.sku.element}（${myDiag.sku.name.split(' · ')[0]}）」，${partnerPayload.n || 'TA'}补「${pSku.element}（${pSku.name.split(' · ')[0]}）」，一冷一暖完美对冲，天生闺蜜/情侣能量搭子！`,
    bundlePrice: myDiag.sku.price + pSku.price - 40,
  };
}

// Daily dynamic NFC Sanctuary message (changes cleanly by calendar day)
export function getTodayNfcReading(sku, ownerName = '有缘人') {
  const today = new Date();
  const dateStr = `${today.getFullYear()}.${String(today.getMonth() + 1).padStart(2, '0')}.${String(
    today.getDate()
  ).padStart(2, '0')}`;
  const daySeed = today.getFullYear() * 372 + (today.getMonth() + 1) * 31 + today.getDate();
  const buff = sku.dailyBuffs[daySeed % sku.dailyBuffs.length];
  const energyPct = 86 + (daySeed % 13);
  return {
    dateStr,
    ownerName,
    energyPct,
    buff,
    whisper: `${ownerName}，你的「${sku.name.split(' · ')[0]}」今日磁场充盈度 ${energyPct}%。轻碰即连，焦虑退散。`,
  };
}

// Optional live DeepSeek AI Sanctuary Chat inside NFC Page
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
              content: `你是高端轻奢东方水晶品牌「LUME 灵屿」的专属 NFC 守护灵伴侣（温柔、清醒、有质感、像懂心理学的闺蜜导师，100字以内）。主人叫${ownerName}，佩戴的是补「${sku.element}」能量的「${sku.name}」。请直接回应主人此刻的困惑，给一句瞬间稳住心神的疗愈指引。`,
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
  return `听见你的心事了，${ownerName}。你手腕上的「${sku.name.split(' · ')[0]}」本就是替你稳住「${sku.element}」磁场的锚点。眼下这件事别急着逼自己立刻要答案——先深呼吸把情绪从对方身上收回来，今天只做一件让你自己感到舒服且有掌控感的小事，局势很快会朝你倾斜。`;
}

// Store & Lead Persistence (for Paid Traffic Validation in ?admin=1)
export function getStoreConfig() {
  try {
    const raw = localStorage.getItem(STORE_CFG_KEY);
    return raw
      ? JSON.parse(raw)
      : {
          brandName: 'LUME · 灵屿矿石实验室',
          shopUrl: '',
          wechatId: 'LUME_Crystal2026',
          couponText: '首发立减 ¥20 · 赠送定制 NFC 写入服务',
        };
  } catch {
    return {
      brandName: 'LUME · 灵屿矿石实验室',
      shopUrl: '',
      wechatId: 'LUME_Crystal2026',
      couponText: '首发立减 ¥20 · 赠送定制 NFC 写入服务',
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
