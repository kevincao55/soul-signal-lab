const PRIVATE_CFG_KEY = 'soul_signal_private_cfg_v1';

export function getPrivateConfig() {
  try {
    const raw = localStorage.getItem(PRIVATE_CFG_KEY);
    return raw
      ? JSON.parse(raw)
      : {
          wechatId: 'SoulLab_2027',
          keyword: '共振',
          ctaTitle: '领 1v1 深度手写解析 / 进内测灵感群',
        };
  } catch {
    return {
      wechatId: 'SoulLab_2027',
      keyword: '共振',
      ctaTitle: '领 1v1 深度手写解析 / 进内测灵感群',
    };
  }
}

export function savePrivateConfig(cfg) {
  localStorage.setItem(PRIVATE_CFG_KEY, JSON.stringify(cfg));
}

export function encodePairPayload(payload) {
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

export function decodePairPayload(encoded) {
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

export function buildShareUrl(versionKey, pairPayload = null) {
  const url = new URL(window.location.href);
  url.searchParams.delete('admin');
  url.searchParams.set('v', versionKey);
  if (pairPayload) {
    url.searchParams.set('pair', encodePairPayload(pairPayload));
  } else {
    url.searchParams.delete('pair');
  }
  return url.toString();
}

// ==========================================
// Version A: 二次元梦幻疗愈 · 3幕情感剧场
// ==========================================
export const LOVE_SCENES = [
  {
    id: 'scene1',
    act: '第一幕 · 深夜讯号',
    prompt: '凌晨一点，手机屏幕突然亮起，你直觉最怕也最期待看到的是？',
    options: [
      { key: 'A', tag: '克制试探', title: '“睡了吗？”', desc: '简短三个字，却藏着没说完的心事', tone: 'rose' },
      { key: 'B', tag: '情绪留白', title: '一条撤回的消息', desc: '你知道TA打了很多字，最后还是咽回去了', tone: 'lavender' },
      { key: 'C', tag: '直球破冰', title: '一张此刻窗外的月色', desc: '不问在不在，只是想把这一刻分给你', tone: 'gold' },
    ],
  },
  {
    id: 'scene2',
    act: '第二幕 · 距离引力',
    prompt: '当对方突然安静了一整天，你心里的第一反应更像哪一种画面？',
    options: [
      { key: 'A', tag: '敏感捕捉', title: '潮汐悄悄退去', desc: '嘴上说没事，脑海已把昨天对话复盘了三遍', tone: 'lavender' },
      { key: 'B', tag: '骄傲防御', title: '关掉灯看星空', desc: '绝不先低头追问，把在意藏进冷静的外壳', tone: 'rose' },
      { key: 'C', tag: '松弛信任', title: '给彼此留一扇窗', desc: '相信每个人都有需要独自充电的暗房', tone: 'gold' },
    ],
  },
  {
    id: 'scene3',
    act: '第三幕 · 灵魂定格',
    prompt: '如果这段关系是一场电影，你潜意识最渴望下一幕发生什么？',
    options: [
      { key: 'A', tag: '捅破窗户纸', title: '雨停时的突然拥抱', desc: '不再猜来猜去，要一个明目张胆的偏爱', tone: 'rose' },
      { key: 'B', tag: '深度灵魂同频', title: '海边长夜促膝长谈', desc: '能接住彼此最脆弱、最不体面的那一面', tone: 'lavender' },
      { key: 'C', tag: '重逢或新生', title: '换个季节重新认识', desc: '放下旧伤，以更松弛的姿态再次心动', tone: 'gold' },
    ],
  },
];

const LOVE_ARCHETYPES = {
  AAA: {
    name: '月光潮汐型恋人',
    rarity: '3.2',
    punchline: '你嘴上说着随缘，其实连他的标点都在反复解码',
    insight: '你拥有极高的情感雷达敏锐度，能察觉别人忽略的微弱温差。你的温柔从不廉价，只是因为太害怕真心错付，才把期待藏进“看似无所谓”的克制里。',
    hidden: 'TA 其实能感受到你的细腻，但有时会因为猜不透你的真实底线而显得小心翼翼。你越假装云淡风轻，TA越不敢贸然跨出那一步。',
    actions: [
      '把“试探性沉默”换成一次具体的小分享（一张随手拍的晚霞或一首歌），给对方一个低压力接话口。',
      '停止替对方的忙碌写悲伤剧本，72 小时内只观察对方的主动行为。',
      '把这份海报发给 TA 一起合测，用“游戏感”轻松撬开彼此没说出口的防线。',
    ],
  },
  AAB: {
    name: '星夜守望型灵魂',
    rarity: '4.1',
    punchline: '他不是不爱，只是你们都在等对方先亮出底牌',
    insight: '你渴望极高浓度的灵魂共鸣，宁缺毋滥。在暧昧或拉扯里，你最消耗的地方在于“一边渴望被看穿，一边又下意识把心门反锁”。',
    hidden: '对方对你的克制既有欣赏也有敬畏——TA 觉得你很特别、甚至有点“摸不透”，正在确认你是否真的愿意让TA走进生活。',
    actions: [
      '本周刻意释放一次“无伤大雅的小脆弱”（比如吐槽今天好累），瞬间拉近心理距离。',
      '减少深夜文字拉扯，把关键对话放到轻松的 30 分钟线下见面或语音里。',
      '邀请 TA 完成下方双人接力，看清彼此在安全感上的真实错位。',
    ],
  },
  BAA: {
    name: '霓虹宿命型共振',
    rarity: '2.8',
    punchline: '所有忽冷忽热的拉扯，都是骄傲撞上了心动',
    insight: '你外表理性独立，甚至有点慢热防备，可一旦动心就是暗流涌动。你最讨厌敷衍，只要对方给足确定性，你会回馈双倍的炽热。',
    hidden: 'TA 目前正处于“怕投入过多失控”的权衡期，偶尔退后半步不是厌倦，而是想看看你会不会伸手拉住TA。',
    actions: [
      '给对方一次明确但轻盈的正向反馈（“和你聊天很舒服”），破除彼此的防御镜像。',
      '不要用冷暴力测试爱意，越骄傲的人越吃“真诚直球 + 留有余地”这一套。',
      '用双人合测链接丢给 TA，看TA愿不愿意花 15 秒配合你——本身就是最好的答案。',
    ],
  },
  CCC: {
    name: '微风治愈型伴侣',
    rarity: '5.4',
    punchline: '真正长久的心动，是连沉默都不会尴尬的松弛感',
    insight: '你已经走过了用力过猛的恋爱阶段，更看重一段关系是否让你感到舒展与自由。你的稳定情绪本身就是极稀缺的“治愈力”。',
    hidden: '和你相处让 TA 感到前所未有的放松，TA 内心其实很依赖你带来的情绪锚点，只是不擅长用华丽辞藻表达。',
    actions: [
      '保持你独特的节奏感，但偶尔制造一点超出日常的小仪式，能让升温速度翻倍。',
      '明确说出你最在乎的 1 条相处底线，温和而坚定反而会赢得最高尊重。',
      '发给 TA 一起测测双人共振分，顺便聊聊彼此最期待的下一场约会。',
    ],
  },
};

export function computeLoveResult(picks, partnerData = null) {
  const key = picks.join('');
  let base = LOVE_ARCHETYPES[key];
  if (!base) {
    if (picks[0] === 'C' && picks[2] === 'C') base = LOVE_ARCHETYPES.CCC;
    else if (picks[1] === 'B') base = LOVE_ARCHETYPES.BAA;
    else if (picks[2] === 'B') base = LOVE_ARCHETYPES.AAB;
    else base = LOVE_ARCHETYPES.AAA;
  }

  const hash = picks.reduce((acc, ch, i) => acc + ch.charCodeAt(0) * (i + 17), 0);
  const soloScore = 81 + (hash % 15);

  if (!partnerData || !Array.isArray(partnerData.picks)) {
    return {
      mode: 'solo',
      score: soloScore,
      sync: 78 + (hash % 18),
      safety: 74 + ((hash * 3) % 21),
      complement: 80 + ((hash * 5) % 17),
      ...base,
    };
  }

  // True 2-player calculation based on BOTH players' 3 picks
  let matchCount = 0;
  for (let i = 0; i < 3; i += 1) {
    if (picks[i] === partnerData.picks[i]) matchCount += 1;
  }
  const pairScore = matchCount === 3 ? 96 : matchCount === 2 ? 89 : matchCount === 1 ? 82 : 76;
  const pairType =
    matchCount >= 2
      ? '双生镜像 · 高频同频'
      : matchCount === 1
      ? '引力互补 · 宿命拉扯'
      : '反差碰撞 · 神秘吸引';

  const partnerName = partnerData.name || 'TA';
  return {
    mode: 'pair',
    partnerName,
    score: pairScore,
    sync: matchCount >= 2 ? 93 : 79,
    safety: picks[1] === partnerData.picks[1] ? 92 : 76,
    complement: matchCount <= 1 ? 94 : 85,
    name: pairType,
    rarity: matchCount >= 2 ? '1.9' : '3.6',
    punchline:
      matchCount >= 2
        ? `你和${partnerName}在潜意识里同频了，别再互相试探`
        : `你和${partnerName}一冷一热，恰恰是彼此最缺的那块拼图`,
    insight: `结合你与「${partnerName}」各自的三幕直觉选择：你们在「${
      picks[0] === partnerData.picks[0] ? '心动讯号' : '相处张力'
    }」上产生了强烈交集。你们最大的问题不是不够喜欢，而是表达安全感的方式存在时间差。`,
    hidden: `从「${partnerName}」的选择轨迹看，TA 此刻最怕的是“主动之后得不到同等回应”。只要你先递出一个轻松的信号，这段关系的温度会在 48 小时内明显回升。`,
    actions: [
      `把这张合盘结果直接截图甩给「${partnerName}」，顺势问一句：“你觉得哪一句最准？”`,
      matchCount >= 2
        ? '你们想法高度一致，本周可以直接推进一次轻松的线下约会或深度长聊。'
        : '你们节奏互补，遇到沉默时别急着脑补，直接用温和直球确认彼此想法。',
      '记住：真正能走远的关系，都是从“把猜测变成坦诚”开始的。',
    ],
  };
}

// ==========================================
// Version B: 新中式黑金国潮 · 3幕问策局
// ==========================================
export const WEALTH_SCENES = [
  {
    id: 'w1',
    act: '第一问 · 破局时机',
    prompt: '面对眼前一条尚未被验证的新财路，你的直觉起手式是？',
    options: [
      { key: 'A', tag: '先发制人', title: '轻骑快试 · 先卖后做', desc: '先拿 1 个真实付费信号，边跑边修' },
      { key: 'B', tag: '谋定后动', title: '深挖护城河 · 蓄势待发', desc: '看清全局与胜率，不出手则已，出手必中' },
      { key: 'C', tag: '借势破圈', title: '借流量与杠杆放大', desc: '先造势吸眼球，用影响力倒逼变现' },
    ],
  },
  {
    id: 'w2',
    act: '第二问 · 取舍边界',
    prompt: '眼下精力有限，哪一种内耗最消耗你的搞钱势能？',
    options: [
      { key: 'A', tag: '战线过长', title: '想法太多 · 难以聚焦', desc: '同时看中三件事，结果哪一件都没打穿' },
      { key: 'B', tag: '过度求稳', title: '准备太久 · 迟迟未发', desc: '总想等完美版本，错过了第一波红利窗口' },
      { key: 'C', tag: '流量卡点', title: '产品不差 · 无人知晓', desc: '闷头做交付，却缺一套自动引流的钩子' },
    ],
  },
  {
    id: 'w3',
    act: '第三问 · 终局筹码',
    prompt: '未来 90 天，你最想先拿到哪一枚“确定性筹码”？',
    options: [
      { key: 'A', tag: '现金流为王', title: '第一笔稳定正向变现', desc: '先跑通收款闭环，让副业或项目自我造血' },
      { key: 'B', tag: '势能跃迁', title: '打造出圈代表作 / IP', desc: '一条爆款或一个爆品，直接打破圈层天花板' },
      { key: 'C', tag: '体系复用', title: '搭出可复制的 AI 自动化流', desc: '用工具杠杆解放双手，摆脱纯卖时间' },
    ],
  },
];

const WEALTH_ARCHETYPES = {
  A: {
    energyTag: '破阵轻骑 · 实干生财',
    yi: '先收定金再打磨',
    ji: '闭门造车三个月',
    punchline: '别等万事俱备，本周先卖出一个最小闭环',
    diagnosis: '你的执行力远超平均线，但近期容易在“想法发散”和“反复修改细节”上流失动能。未来 30 天对你最有利的打法是“单点爆破”：砍掉 80% 枝节，只留 1 个最痛卖点直接推向市场。',
    tips: [
      '今明两天内把产品/服务压成 1 张清晰海报，直接丢进 3 个精准群或发 3 篇钩子图文测点击。',
      '给自己定一个 14 天生死线：只盯真实留资/付费意愿，不看虚荣点赞。',
      '把你的迭代过程直接公开记录（Build in Public），让内容和变现同步复利。',
    ],
  },
  B: {
    energyTag: '潜龙蓄势 · 谋定破局',
    yi: '借大势切细分口',
    ji: '完美主义拖延症',
    punchline: '你缺的不是能力，是敢把 60 分作品推上牌桌的狠劲',
    diagnosis: '你擅长深度思考与风险推演，这让你避开了很多低级坑，但也让你容易在启动期“想得太透、动得太晚”。窗口期从不等人，60 分上线拿到真实反馈，胜过 99 分留在本地硬盘。',
    tips: [
      '把你最纠结的选项砍剩 1 个，今天下午 6 点前发布第一条公开测试入口。',
      '找一个行动派搭子或合伙人互补（下方可发合测链接测搞钱默契）。',
      '每收 5 条真实用户吐槽，立刻改一版，这就是最准的产品路线图。',
    ],
  },
  C: {
    energyTag: '御风借势 · 流量变现',
    yi: '造强钩子抢注意力',
    ji: '泛流量无转化承接',
    punchline: '流量不是求来的，是用情绪与稀缺感“钓”出来的',
    diagnosis: '你对平台网感和趋势极其敏锐，具备拿爆款流量的潜质。眼下最关键的是把“看热闹的路人”接进可沉淀的私域或高频复购工具里，避免爆完一篇又归零。',
    tips: [
      '每发一条引流内容前先问：前 3 秒视觉能不能让人停下来？结果海报用户愿不愿意晒？',
      '在结果页固定留 1 个低门槛钩子（二维码/口令），把每一波流量都沉淀成资产。',
      '跑通 1 条爆款公式后立刻批量复制 5 个变体，把单点运气变成稳定流水线。',
    ],
  },
};

export function computeWealthResult(picks, partnerData = null) {
  const base = WEALTH_ARCHETYPES[picks[0]] || WEALTH_ARCHETYPES.A;
  const hash = picks.reduce((acc, ch, i) => acc + ch.charCodeAt(0) * (i + 23), 0);
  const winRate = 76 + (hash % 18);
  const beatPct = Math.min(97, winRate + 7);

  if (!partnerData || !Array.isArray(partnerData.picks)) {
    return {
      mode: 'solo',
      winRate,
      beatPct,
      ...base,
    };
  }

  const complementary = picks[0] !== partnerData.picks[0];
  const partnerName = partnerData.name || '搭子';
  const pairWin = complementary ? 92 : 84;
  return {
    mode: 'pair',
    partnerName,
    winRate: pairWin,
    beatPct: 94,
    energyTag: complementary ? '刚柔互补 · 搞钱黄金搭档' : '双核共振 · 同频突击队',
    yi: complementary ? '一人拓流一人交付' : '定好边界分工冲刺',
    ji: '权责模糊互相内耗',
    punchline: complementary
      ? `你与「${partnerName}」一攻一守，正是小团队最稀缺的搞钱组合`
      : `你与「${partnerName}」节奏同频，切记一人盯流量、一人盯变现`,
    diagnosis: `结合你与「${partnerName}」的三问策略轨迹：${
      complementary
        ? '你们在启动节奏与风控偏好上高度互补，非常适合用 2 人轻团队模式快速跑通“内容引流 + 产品变现”闭环。'
        : '你们思考模型高度一致、沟通成本极低，但要注意避免同时陷入盲区，建议明确划分谁负责流量前端、谁负责成交后端。'
    }`,
    tips: base.tips,
  };
}
