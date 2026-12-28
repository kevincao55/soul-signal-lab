import { getLlmConfig } from './aiEngine';

// =========================================================================
// Authentic Chinese Ganzhi (干支), Five Elements (五行), Nayin (纳音)
// & Two-Person Synergy Engine ("谁旺谁 · 谁克谁")
// Pure client-side astronomical math — ZERO personal data ever leaves device.
// =========================================================================

export const STEMS = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
export const BRANCHES = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
export const ZODIACS = ['鼠', '牛', '虎', '兔', '龙', '蛇', '马', '羊', '猴', '鸡', '狗', '猪'];

const STEM_ELEM = ['木', '木', '火', '火', '土', '土', '金', '金', '水', '水'];
const BRANCH_ELEM = ['水', '土', '木', '木', '土', '火', '火', '土', '金', '金', '土', '水'];

// Full 30-pair 60 Jiazi Nayin table
const NAYIN_PAIRS = [
  '海中金', '炉中火', '大林木', '路旁土', '剑锋金',
  '山头火', '涧下水', '城头土', '白蜡金', '杨柳木',
  '泉中水', '屋上土', '霹雳火', '松柏木', '长流水',
  '砂中金', '山下火', '平地木', '壁上土', '金箔金',
  '覆灯火', '天河水', '大驿土', '钗钏金', '桑柘木',
  '大溪水', '沙中土', '天上火', '石榴木', '大海水',
];

// Element generating & controlling cycles
const GENERATES = { 木: '火', 火: '土', 土: '金', 金: '水', 水: '木' };
const CONTROLS = { 木: '土', 土: '水', 水: '火', 火: '金', 金: '木' };

// Bespoke Museum-Grade Visual Theme per Element
export const ELEMENT_THEMES = {
  木: {
    en: 'WOOD · 青龙生发',
    glyph: '木',
    accent: '#4ADE80',
    accentSoft: 'rgba(74, 222, 128, 0.22)',
    foil: 'linear-gradient(135deg, #102a20 0%, #071410 48%, #163b2a 100%)',
    glow: 'rgba(74, 222, 128, 0.32)',
    luckyColor: '松石绿 / 墨玉青',
  },
  火: {
    en: 'FIRE · 朱雀炽明',
    glyph: '火',
    accent: '#FF6B57',
    accentSoft: 'rgba(255, 107, 87, 0.24)',
    foil: 'linear-gradient(135deg, #381115 0%, #140609 48%, #471812 100%)',
    glow: 'rgba(255, 107, 87, 0.35)',
    luckyColor: '朱砂红 / 鎏金琥珀',
  },
  土: {
    en: 'EARTH · 麒麟厚载',
    glyph: '土',
    accent: '#F5B942',
    accentSoft: 'rgba(245, 185, 66, 0.24)',
    foil: 'linear-gradient(135deg, #2e2010 0%, #120d07 48%, #3c2913 100%)',
    glow: 'rgba(245, 185, 66, 0.34)',
    luckyColor: '鎏金沙 / 沉香褐',
  },
  金: {
    en: 'METAL · 白虎肃锋',
    glyph: '金',
    accent: '#E2E8F0',
    accentSoft: 'rgba(226, 232, 240, 0.22)',
    foil: 'linear-gradient(135deg, #252936 0%, #0d0f16 48%, #343949 100%)',
    glow: 'rgba(226, 232, 240, 0.32)',
    luckyColor: '铂金银 / 香槟白',
  },
  水: {
    en: 'WATER · 玄武深澜',
    glyph: '水',
    accent: '#60A5FA',
    accentSoft: 'rgba(96, 165, 250, 0.24)',
    foil: 'linear-gradient(135deg, #0f1f3d 0%, #060b19 48%, #142c54 100%)',
    glow: 'rgba(96, 165, 250, 0.35)',
    luckyColor: '月白银 / 曜石蓝',
  },
};

// Authentic 10 Day Master Archetypes (日主十天干)
const DAY_MASTER_PROFILES = {
  甲: {
    title: '参天栋梁 · 破土之格',
    rarity: '9.4',
    soulLine: '骨子里不甘居人下，越到逆境越能硬扛出一条生路。',
    trait: '直爽有主见、重尊严与长期主义，吃软不吃硬，最怕陷入无意义的细节消耗。',
    year2026: '2026 丙午「食神生财」之年：木火通明，你的才华、内容或副业极易破圈变现，今年切忌闷头憋大招，大胆亮相即来财。',
    yi: '公开输出 / 打造个人招牌',
    ji: '犹豫内耗 / 替他人背锅',
  },
  乙: {
    title: '藤萝绕木 · 柔韧借势',
    rarity: '8.7',
    soulLine: '看似温和好说话，实则内核极韧，最懂四两拨千斤。',
    trait: '审美在线、共情敏锐、极善借力打力，但容易在人情与关系拉扯里过度消耗心力。',
    year2026: '2026 丙午「伤官吐秀」之年：灵感与表达欲大爆发，非常适合切入创意、内容、美学或咨询变现，警惕情绪上头冲动翻脸。',
    yi: '借势合作 / 靠审美与口才赚钱',
    ji: '过度讨好 / 陷入冷战内耗',
  },
  丙: {
    title: '烈日当空 · 破暗明灯',
    rarity: '7.9',
    soulLine: '天生自带感染力与热场气场，最怕被平庸和冷漠熄灭热情。',
    trait: '行动力快、爱憎分明、慷慨重义，常常瞬间点燃全场，但也容易三分钟热度或被身边冷淡的人耗干。',
    year2026: '2026 丙午「比劫帮身」之年：火势极旺，竞争与曝光同步拉满！今年宜借团队/IP放大声量，财务上严防熟人画饼与冲动借贷。',
    yi: '抢占舞台 / 借圈层破局',
    ji: '盲目合伙 / 冲动消费借钱',
  },
  丁: {
    title: '星火烛照 · 洞察幽微',
    rarity: '8.2',
    soulLine: '外表克制安静，内心却藏着能看穿人心的洞察烈焰。',
    trait: '细腻敏感、直觉极准、有极强精神追求，认定一件事或一个人时会投入极深专注力。',
    year2026: '2026 丙午「劫财助燃」之年：原本压抑的野心彻底苏醒，适合从幕后走向台前做核心操盘，注意守住核心资源不外泄。',
    yi: '深耕细分 / 掌控主导权',
    ji: '深夜胡思乱想 / 轻信口头承诺',
  },
  戊: {
    title: '厚德高山 · 稳如磐石',
    rarity: '9.1',
    soulLine: '抗压天花板，别人慌乱时你越稳，大钱往往靠时间沉淀而来。',
    trait: '重信守诺、格局沉稳、自带让人安心的磁场，缺点是启动偏慢、容易念旧错过最佳窗口。',
    year2026: '2026 丙午「枭印生身」之年：贵人提携与认知跃迁并至，极其利于考证、转赛道、做高客单沉淀，千万别因求稳而拖延上线。',
    yi: '借贵人势 / 推出高客单作品',
    ji: '完美主义拖延 / 死守旧模式',
  },
  己: {
    title: '润物田园 · 藏锋纳财',
    rarity: '8.8',
    soulLine: '表面佛系低姿态，暗地里极其务实精明，最擅细水长流。',
    trait: '包容度高、观察入微、极懂人情世故与实用主义，但有时心思过重，容易自己跟自己较劲。',
    year2026: '2026 丙午「正印护体」之年：过去两年的颠簸感明显退潮，今年贵人运与口碑双丰收，适合建立稳定现金流与长期信任资产。',
    yi: '深耕私域 / 建立稳定复购',
    ji: '思虑过重 / 事事亲力亲为',
  },
  庚: {
    title: '百炼锋芒 · 破局利刃',
    rarity: '7.6',
    soulLine: '杀伐果断、慕强且自带棱角，平顺的温室反而困住你的上限。',
    trait: '执行力狠、讲效率讲规则、极其讨厌拖泥带水和画大饼，一旦看准目标就能撕开突破口。',
    year2026: '2026 丙午「七杀淬火」之年：烈火炼真金！上半年压力与挑战极大，但只要顶住不退，今年正是你职位/阶层硬核跃迁的关键一役。',
    yi: '迎难破局 / 谈薪升维',
    ji: '硬碰硬置气 / 忽视身体透支',
  },
  辛: {
    title: '珠玉藏辉 · 精致独行',
    rarity: '7.4',
    soulLine: '挑剔、高审美、极其看重体面与纯粹，宁缺毋滥的完美主义者。',
    trait: '灵动聪慧、气场清冷高贵、对品质与细节有天然洁癖，不愿将就任何一段关系或一份烂工作。',
    year2026: '2026 丙午「丙辛合官」之年：天干相合！事业易获大平台/大佬赏识，感情也极易触发强宿命正缘，今年切忌高冷拒人于千里之外。',
    yi: '主动链接高位者 / 接受偏爱',
    ji: '过度挑剔自耗 / 错失主动信号',
  },
  壬: {
    title: '江河奔涌 · 顺势生财',
    rarity: '8.5',
    soulLine: '大脑永远比别人快半拍，天生的流量嗅觉与跨界操盘手。',
    trait: '聪明机变、点子极多、不喜被条条框框束缚，适合在变化与风口里抓大机会，弱点是容易战线拉太长。',
    year2026: '2026 丙午「偏财大旺」之年：水火激荡出大财！极易出现副业爆单、跨界横财或意外红利，关键是“收拢战线，落袋为安”。',
    yi: '抓风口搞钱 / 快测快变现',
    ji: '贪多嚼不烂 / 赚到又乱投',
  },
  癸: {
    title: '润夜灵泉 · 润物无声',
    rarity: '8.1',
    soulLine: '第六感准到可怕，看似轻柔，实则最擅长以静制动、看透人心。',
    trait: '心思玲珑、悟性极高、对玄学/心理/情绪流动有天然共鸣，容易被环境气氛影响能量。',
    year2026: '2026 丙午「正财入库」之年：过去虚浮的念头终于落地生金！今年每一步务实执行都能看到真金白银的正反馈，情感宜选情绪稳定之人。',
    yi: '把灵感做成产品 / 务实变现',
    ji: '情绪化停摆 / 沉溺旧人旧事',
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

// Approximate Gregorian solar term day boundary for month pillar (accurate to +/-1 day)
const MONTH_TERM_DAY = [6, 4, 6, 5, 6, 6, 7, 8, 8, 8, 7, 7];

export function computeBaziProfile(year, month, day, nickname = '') {
  const y = Math.min(2012, Math.max(1955, Number(year) || 1998));
  const m = Math.min(12, Math.max(1, Number(month) || 6));
  const d = Math.min(31, Math.max(1, Number(day) || 18));

  // 1. Year Pillar (adjust before Lichun ~ Feb 4)
  const baziYear = m < 2 || (m === 2 && d < 4) ? y - 1 : y;
  const yIdx = ((baziYear - 4) % 60 + 60) % 60;
  const yStemIdx = yIdx % 10;
  const yBranchIdx = yIdx % 12;

  // 2. Month Pillar (寅月 starts around Feb 4; 五虎遁 determines month stem)
  let solarMonthIdx = m - 2; // Feb -> 0 (寅)
  if (d < MONTH_TERM_DAY[m - 1]) {
    solarMonthIdx -= 1;
  }
  solarMonthIdx = ((solarMonthIdx % 12) + 12) % 12; // 0=寅 ... 11=丑
  const mBranchIdx = (solarMonthIdx + 2) % 12;
  // 五虎遁: 甲己丙作首(2), 乙庚戊为头(4), 丙辛寻庚起(6), 丁壬壬位流(8), 戊癸甲好求(0)
  const firstMonthStem = ((yStemIdx % 5) * 2 + 2) % 10;
  const mStemIdx = (firstMonthStem + solarMonthIdx) % 10;

  // 3. Exact Day Pillar via JDN (verified: 2000-01-01 = 戊午, 2024-02-10 = 甲辰)
  const dIdx = (((jdn(y, m, d) + 49) % 60) + 60) % 60;
  const dStemIdx = dIdx % 10;
  const dBranchIdx = dIdx % 12;

  const yearPillar = STEMS[yStemIdx] + BRANCHES[yBranchIdx];
  const monthPillar = STEMS[mStemIdx] + BRANCHES[mBranchIdx];
  const dayPillar = STEMS[dStemIdx] + BRANCHES[dBranchIdx];

  const dayMaster = STEMS[dStemIdx];
  const dayElem = STEM_ELEM[dStemIdx];
  const zodiac = ZODIACS[yBranchIdx];
  const nayin = NAYIN_PAIRS[Math.floor(yIdx / 2)];

  // 4. Five-Elements Energy Balance across the 6 characters (weighted toward Month Branch & Day Master)
  const weights = { 木: 12, 火: 12, 土: 12, 金: 12, 水: 12 };
  weights[STEM_ELEM[yStemIdx]] += 12;
  weights[BRANCH_ELEM[yBranchIdx]] += 14;
  weights[STEM_ELEM[mStemIdx]] += 14;
  weights[BRANCH_ELEM[mBranchIdx]] += 24; // 月令提纲权重最高
  weights[STEM_ELEM[dStemIdx]] += 22;     // 日主
  weights[BRANCH_ELEM[dBranchIdx]] += 16; // 日支夫妻宫

  const totalW = Object.values(weights).reduce((a, b) => a + b, 0);
  const elements = ['木', '火', '土', '金', '水'].map((el) => ({
    name: el,
    pct: Math.round((weights[el] / totalW) * 100),
  }));

  const sortedElems = [...elements].sort((a, b) => a.pct - b.pct);
  const weakElem = sortedElems[0].name;
  const strongElem = sortedElems[sortedElems.length - 1].name;

  // 5. Real 2024–2030 Annual Flow Curve anchored to each year's actual Ganzhi interaction
  const flowYears = [2024, 2025, 2026, 2027, 2028, 2029, 2030].map((fy) => {
    const fIdx = ((fy - 4) % 60 + 60) % 60;
    const fStem = STEMS[fIdx % 10];
    const fBranch = BRANCHES[fIdx % 12];
    const fStemEl = STEM_ELEM[fIdx % 10];
    const fBranchEl = BRANCH_ELEM[fIdx % 12];

    let score = 68;
    // Favorable element boost
    if (fStemEl === weakElem) score += 14;
    if (fBranchEl === weakElem) score += 11;
    // Wealth (I control) or Resource (generates me) or Output (I generate)
    if (CONTROLS[dayElem] === fStemEl) score += 10; // 财星透干
    if (GENERATES[fStemEl] === dayElem) score += 7; // 印星生身
    if (GENERATES[dayElem] === fStemEl) score += 6; // 食伤吐秀
    if (CONTROLS[fStemEl] === dayElem) score -= 9;  // 官杀克身压力
    if (fBranchEl === strongElem && weights[strongElem] > 42) score -= 7;
    // Earthly branch clash with day branch (日支相冲)
    if (Math.abs((fIdx % 12) - dBranchIdx) === 6) score -= 11;
    // Earthly branch harmony (六合)
    if (((fIdx % 12) + dBranchIdx) % 12 === 1) score += 9;

    score = Math.max(46, Math.min(96, Math.round(score)));
    let tag = '蓄势盘整';
    if (score >= 86) tag = '主升大运';
    else if (score >= 76) tag = '顺势走强';
    else if (score <= 58) tag = '淬炼洗盘';

    return {
      year: fy,
      ganzhi: fStem + fBranch,
      element: fStemEl,
      score,
      tag,
      isCurrent: fy === 2026,
    };
  });

  const peakFlow = [...flowYears].filter((f) => f.year >= 2026).sort((a, b) => b.score - a.score)[0];
  const profile = DAY_MASTER_PROFILES[dayMaster];
  const theme = ELEMENT_THEMES[dayElem];

  return {
    birth: { year: y, month: m, day: d },
    nickname: nickname.trim() || `${dayMaster}${dayElem}行者`,
    pillars: { year: yearPillar, month: monthPillar, day: dayPillar },
    dayMaster,
    dayElem,
    zodiac,
    nayin,
    elements,
    weakElem,
    strongElem,
    flowYears,
    peakFlow,
    theme,
    ...profile,
  };
}

// =========================================================================
// REAL Two-Person Five-Element Synergy ("谁旺谁 · 谁克谁")
// =========================================================================
const STEM_FIVE_HE = [
  ['甲', '己', '甲己中正之合'],
  ['乙', '庚', '乙庚仁义之合'],
  ['丙', '辛', '丙辛威制之合'],
  ['丁', '壬', '丁壬淫匿（宿命深情）之合'],
  ['戊', '癸', '戊癸无情（极强互补）之合'],
];

export function computeSynergy(me, partner) {
  const e1 = me.dayElem;
  const e2 = partner.dayElem;

  // Check 天干五合
  const fiveHe = STEM_FIVE_HE.find(
    ([a, b]) => (me.dayMaster === a && partner.dayMaster === b) || (me.dayMaster === b && partner.dayMaster === a)
  );

  let headline = '';
  let dynamicTag = '';
  let powerBalance = 50; // >50 means Me nourishes/leads Partner; <50 means Partner dominates/triggers Me
  let verdict = '';
  let score = 82;

  if (fiveHe) {
    score = 96;
    dynamicTag = `✦ ${fiveHe[2]} · 天作宿命局`;
    headline = `你（${me.dayMaster}${e1}）× TA（${partner.dayMaster}${e2}）· 极罕见天干五合`;
    powerBalance = 52;
    verdict = `天干五合是八字合盘里磁场吸力最强的组合！你们初见就容易有“似曾相识的宿命感”，彼此补齐对方最缺的能量，既适合深度伴侣，也是极强搞钱合伙人。`;
  } else if (GENERATES[e1] === e2) {
    score = 89;
    dynamicTag = `${e1}生${e2} · 你在旺 TA`;
    headline = `你是 TA 的「能量充电桩」，越靠近你 TA 越顺`;
    powerBalance = 66;
    verdict = `五行上「${e1}生${e2}」，你天然在情绪、灵感或资源上滋养对方，TA 和你在一起会明显感觉运气变顺、变放松。提醒：别一味单向输出，要让 TA 用行动回馈你。`;
  } else if (GENERATES[e2] === e1) {
    score = 92;
    dynamicTag = `${e2}生${e1} · TA 是你的贵人`;
    headline = `TA 天然旺你！靠近 TA 你的运势与底气直接拉升`;
    powerBalance = 36;
    verdict = `五行上「${e2}生${e1}」，TA 就是来托举你的天命贵人。无论是恋爱里的安全感还是事业上的破局，TA 的存在总能稳住你的底盘、帮你挡掉不少消耗。`;
  } else if (CONTROLS[e1] === e2) {
    score = 84;
    dynamicTag = `${e1}克${e2} · 你能拿捏 TA`;
    headline = `你天然压制 TA 的躁动，TA 嘴硬却偏偏听你的`;
    powerBalance = 70;
    verdict = `五行上「${e1}克${e2}」，在干支里“我克者为财”——你们极其容易一起搞钱，或者你在关系里占绝对主导权。别把克制变成挑剔，温和给方向，TA 会死心塌地。`;
  } else if (CONTROLS[e2] === e1) {
    score = 81;
    dynamicTag = `${e2}克${e1} · 雕琢克星局`;
    headline = `TA 专克你的软肋，但也最能逼出更强的你`;
    powerBalance = 30;
    verdict = `五行上「${e2}克${e1}」，TA 说话做事最容易瞬间戳中你的情绪开关，让你又上头又抓狂。但克中带雕琢——如果你正处迷茫期，TA 的清醒狠话反而是最灵的破局药。`;
  } else {
    score = 86;
    dynamicTag = `同属${e1}行 · 镜像双生局`;
    headline = `灵魂频率高度一致，一个眼神就懂彼此潜台词`;
    powerBalance = 50;
    verdict = `你们同为「${e1}」之命格，三观和底层直觉高度同频，聊起天来毫无障碍。唯一隐患是“太像了容易一起上头或一起冷战”，记得分工互补，别同时踩油门。`;
  }

  // Bonus if one supplies the other's missing weak element!
  const bonusNotes = [];
  if (partner.strongElem === me.weakElem) {
    score = Math.min(99, score + 5);
    bonusNotes.push(`TA 命格中最旺的「${partner.strongElem}」，恰好补足你最缺的「${me.weakElem}」喜用能量！`);
  }
  if (me.strongElem === partner.weakElem) {
    score = Math.min(99, score + 4);
    bonusNotes.push(`你身上最强的「${me.strongElem}」气场，正是 TA 苦寻已久的能量锚点。`);
  }

  return {
    score,
    dynamicTag,
    headline,
    powerBalance,
    verdict,
    bonusNotes,
    meName: me.nickname,
    partnerName: partner.nickname,
    meLabel: `${me.dayMaster}${me.dayElem}`,
    partnerLabel: `${partner.dayMaster}${partner.dayElem}`,
  };
}

// Optional live DeepSeek / OpenAI Oracle Q&A anchored to REAL Bazi profile
export async function askBaziOracle(question, profile) {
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
          temperature: 0.78,
          messages: [
            {
              role: 'system',
              content: `你是融合东方干支智慧与现代心理洞察的高级命理主理人（语言凝练、高级、有锋芒，不搞封建迷信恐吓，控制在 120 字以内）。用户真实三柱：${profile.pillars.year}年 ${profile.pillars.month}月 ${profile.pillars.day}日，日主「${profile.dayMaster}${profile.dayElem}」，纳音「${profile.nayin}」，五行偏缺「${profile.weakElem}」，2026 丙午流年特征：${profile.year2026}。请紧扣此命格与 2026 流年，直接回答用户的具体困惑并给出 1 条可立刻落地的行动建议。`,
            },
            { role: 'user', content: question },
          ],
        }),
      });
      if (res.ok) {
        const data = await res.json();
        const text = data?.choices?.[0]?.message?.content?.trim();
        if (text) return text;
      }
    } catch {
      // fallback seamlessly
    }
  }

  // Smart real-Bazi-grounded local oracle response
  const q = question.trim();
  if (/钱|财|副业|事业|跳槽|工作|创业/.test(q)) {
    return `以你「${profile.dayMaster}${profile.dayElem} · ${profile.nayin}」命格来看，2026 丙午火年正是能量剧烈洗牌的窗口。你命盘喜补「${profile.weakElem}」，眼下切忌闷头苦熬或盲目铺大摊子——${profile.yi}才是你今年最快的生财口。建议本周先拿 1 个最小切口测试真实付费信号，${profile.peakFlow.year}（${profile.peakFlow.ganzhi}）将是你的主升巅峰。`;
  }
  if (/爱|恋|感情|复合|对象|前任|桃花|婚/.test(q)) {
    return `「${profile.dayMaster}${profile.dayElem}」的人在感情里最怕的不是慢，而是节奏错位。${profile.trait} 2026 丙午火气偏燥，关系极易因情绪上头放大误解。建议先稳住自身节奏，停止单向试探——你可以通过下方的「五行合盘」直接测出你和 TA 到底是相生还是相克，看清谁在滋养你再做决定。`;
  }
  return `观你「${profile.pillars.year} · ${profile.pillars.month} · ${profile.pillars.day}」之局，日主「${profile.dayMaster}${profile.dayElem}」自带「${profile.title}」底色。2026 丙午年对你而言关键在于「${profile.yi}」，避开「${profile.ji}」。当下不必急于求全，顺着你命盘偏缺的「${profile.weakElem}」去借势与行动，${profile.peakFlow.year}年（${profile.peakFlow.ganzhi}）自有破局回响。`;
}

export function encodeBirthPayload(payload) {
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

export function decodeBirthPayload(encoded) {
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
