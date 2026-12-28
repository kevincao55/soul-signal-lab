import { getLlmConfig } from './aiEngine';

// =========================================================================
// Complete Authentic 64-Hexagram I-Ching (周易六十四卦) Interactive Engine
// Each toss of 3 bronze coins yields an authentic line:
//   3 Heads (3阳) = 9 (老阳 · 变爻) -> yang (1), moving
//   2 Heads 1 Tail = 7 (少阳)       -> yang (1)
//   1 Head 2 Tails = 8 (少阴)       -> yin  (0)
//   3 Tails (3阴)  = 6 (老阴 · 变爻) -> yin  (0), moving
// 3 rapid tosses form a complete Trigram (or 6 lines via 2 lines/toss / 3-toss rapid divination),
// and 2-player relay combines Player 1's Upper Trigram + Player 2's Lower Trigram into a REAL 64-Hexagram!
// =========================================================================

// 8 Trigrams indexed by binary (bottom-to-top: bit0=line1, bit1=line2, bit2=line3)
// 111=7(乾), 000=0(坤), 001=1(震), 010=2(坎), 100=4(艮), 110=6(巽), 101=5(离), 011=3(兑)
export const TRIGRAMS = {
  7: { name: '乾', nature: '天', symbol: '☰', element: '金', quality: '刚健起势' },
  0: { name: '坤', nature: '地', symbol: '☷', element: '土', quality: '厚积蓄能' },
  1: { name: '震', nature: '雷', symbol: '☳', element: '木', quality: '惊雷破局' },
  2: { name: '坎', nature: '水', symbol: '☵', element: '水', quality: '险中藏机' },
  4: { name: '艮', nature: '山', symbol: '☶', element: '土', quality: '止损定心' },
  6: { name: '巽', nature: '风', symbol: '☴', element: '木', quality: '顺风借势' },
  5: { name: '离', nature: '火', symbol: '☲', element: '火', quality: '明耀出圈' },
  3: { name: '兑', nature: '泽', symbol: '☱', element: '金', quality: '悦泽生财' },
};

// Authentic 64 Hexagrams keyed by `${upperIdx}-${lowerIdx}` -> [kingWenNo, name, fullTitle, rank, glyph, ancientQuote, modernVerdict]
const HEX_TABLE = {
  '7-7': [1, '乾', '乾为天', '上上大吉', '䷀', '飞龙在天，利见大人', '势能已蓄满，别再试探和客气，直接把你的底牌亮上桌面就是赢。'],
  '0-0': [2, '坤', '坤为地', '上吉', '䷁', '厚德载物，先迷后得主', '现在不是硬抢头功的时候，顺势承接、把基本盘做厚，后发反而制人。'],
  '2-1': [3, '屯', '水雷屯', '中平藏机', '䷂', '云雷屯，君子以经纶', '开局最难的那口气正在顶着你，熬过前 14 天的混乱，格局就会豁然开朗。'],
  '4-2': [4, '蒙', '山水蒙', '中平', '䷃', '山下出泉，果行育德', '你现在不是能力不够，而是信息差没打通——先找过来人问透，别闷头瞎猜。'],
  '2-7': [5, '需', '水天需', '中上吉', '䷄', '云上于天，饮食宴乐', '大鱼已经在网边，唯独欠火候；这周千万别焦躁催促，稳住节奏自然成交。'],
  '7-2': [6, '讼', '天水讼', '下慎', '䷅', '天与水违行，作事谋始', '双方立场根本不在一个频道，硬辩只会两败俱伤，立好边界、少说废话为上。'],
  '0-2': [7, '师', '地水师', '中上', '䷆', '地中有水，容民畜众', '单打独斗太耗命，这件事必须拉一个靠谱搭档或借成熟平台打团战。'],
  '2-0': [8, '比', '水地比', '上吉', '䷇', '地上有水，亲比建侯', '贵人和同频的人就在眼前，别端着架子，谁先递出橄榄枝谁就拿主动权。'],
  '6-7': [9, '小畜', '风天小畜', '中上', '䷈', '密云不雨，自我西郊', '风声很大但雨点还没全落下来，先拿一笔小正反馈落袋，别急着一口吃成胖子。'],
  '7-3': [10, '履', '天泽履', '中吉', '䷉', '履虎尾，不咥人，亨', '看着风险挺大像踩老虎尾巴，其实只要守住规矩和分寸，你偏偏能全身而退还拿结果。'],
  '0-7': [11, '泰', '地天泰', '上上大吉', '䷊', '天地交而万物通，小往大来', '罕见的天地交泰之象！之前卡死的阻力正在消融，小投入就能撬动大回报。'],
  '7-0': [12, '否', '天地否', '下慎转机', '䷋', '天地不交，俭德辟难', '这段关系或这个项目气场已经断流，别再往沉没成本里加码，及时抽身就是大赚。'],
  '7-5': [13, '同人', '天火同人', '上吉', '䷌', '同人于野，亨，利涉大川', '打破原来的小圈子！真正能带你起飞的人在陌生圈层里，大方公开连接即破局。'],
  '5-7': [14, '大有', '火天大有', '上上大吉', '䷍', '火在天上，大有元亨', '极旺的红利主升之卦！你的核心筹码正值高光期，切忌小气藏拙，大方亮剑必收大果。'],
  '0-4': [15, '谦', '地山谦', '上上吉', '䷎', '地中有山，裒多益寡', '六十四卦里最稳的一卦！保持低姿态闷声发财，别人互撕的时候你稳稳收割。'],
  '1-0': [16, '豫', '雷地豫', '上吉', '䷏', '雷出地奋，顺以动', '憋了很久的势能终于要炸响了，顺着直觉和市场情绪走，趁热打铁立刻行动。'],
  '3-1': [17, '随', '泽雷随', '上吉', '䷐', '泽中有雷，随时变通', '别死磕原计划！眼前突然冒出来的“意外分支”才是真正送上门的好局。'],
  '4-6': [18, '蛊', '山风蛊', '中平破旧', '䷑', '山下有风，振民育德', '旧模式/旧相处方式已经腐朽发臭，必须来一次彻底的掀桌重来，不破不立。'],
  '0-3': [19, '临', '地泽临', '上吉', '䷒', '泽上有地，元亨利贞', '机会正在高速向你逼近，未来两个月是黄金窗口，切记在别人还没反应过来前先卡位。'],
  '6-0': [20, '观', '风地观', '中吉', '䷓', '风行地上，省方观民', '先别急着下场梭哈！站高一层冷眼旁观 7 天，对方/市场的真实底牌会自动暴露。'],
  '5-1': [21, '噬嗑', '火雷噬嗑', '中上决断', '䷔', '雷电噬嗑，明罚敕法', '嘴里卡了块硬骨头，必须狠心一口咬碎！那个让你一直忍着不敢捅破的隐患，今天必须摊牌。'],
  '4-5': [22, '贲', '山火贲', '中吉', '䷕', '山下有火，君子以明庶政', '颜值、包装与第一眼印象决定胜负！内容/实力不差，换一层高级外壳转化立刻翻倍。'],
  '4-0': [23, '剥', '山地剥', '下慎止损', '䷖', '山附于地，顺而止之', '消耗正在一点点剥离你的能量，千万别硬顶硬拼，先保住现金和睡眠，等底仓出清。'],
  '0-1': [24, '复', '地雷复', '上吉转折', '䷗', '雷在地中，七日来复', '触底反弹的一阳来复之象！最苦的低谷已经走完，七天到一个月内必见转机信号。'],
  '7-1': [25, '无妄', '天雷无妄', '中吉', '䷘', '天下雷行，物与无妄', '不要耍小聪明走捷径，越是真诚直球、回归本质，反而越容易撞上意外之喜。'],
  '4-7': [26, '大畜', '山天大畜', '上上吉', '䷙', '天在山中，多识前言往行', '你的实力和资源已经蓄到临界点，不要再小打小闹，是时候走上更大的牌桌。'],
  '4-1': [27, '颐', '山雷颐', '中吉', '䷚', '山下有雷，慎言语节饮食', '管住嘴、挑对人！你现在吃进去的信息和靠近的人，直接决定你未来半年的运气。'],
  '3-6': [28, '大过', '泽风大过', '险中求胜', '䷛', '泽灭木，独立不惧', '梁木承压已到极限，平庸的解法救不了场——必须用一次反常识的大动作破局。'],
  '2-2': [29, '坎', '坎为水', '险中藏金', '䷜', '水洊至，习坎有孚', '前后皆坎，但水流不断终能冲出峡谷。别慌乱乱动，守住唯一的核心动作就能趟过去。'],
  '5-5': [30, '离', '离为火', '上吉出圈', '䷝', '明两作离，继明照于四方', '极强的曝光、人气与发光之象！适合做内容、做 IP、站上台前，越躲在背后越吃亏。'],
  '3-4': [31, '咸', '泽山咸', '上上情缘', '䷞', '山上有泽，虚受人感应', '强烈的双向磁场感应！不用费力讨好，只要你松弛敞开，同频的人和机会自会被吸过来。'],
  '1-6': [32, '恒', '雷风恒', '上吉', '䷟', '雷风恒，立不易方', '方向完全没毛病，唯一差的就是“再多扛 30 天”。别被短期波动吓跑，复利正在路上。'],
  '7-4': [33, '遁', '天山遁', '中平明哲', '䷠', '天下有山，远小人严边界', '战略性撤退不是认输，而是拒绝被烂人烂事拖进泥潭。退一步，海阔天空。'],
  '1-7': [34, '大壮', '雷天大壮', '上吉防躁', '䷡', '雷在天上，非礼弗履', '势头猛得吓人，但切忌得意忘形或情绪上头说狠话，收住 20% 锋芒就能稳赢到底。'],
  '5-0': [35, '晋', '火地晋', '上上大吉', '䷢', '明出地上，昼日三接', '红日破土、节节高升！极其利于升职、涨粉、项目起量，大胆去见高位贵人。'],
  '0-5': [36, '明夷', '地火明夷', '藏锋待时', '䷣', '明入地中，晦其明', '眼下环境不懂欣赏你的光芒，别去跟糊涂人讲道理——收起锋芒闷声攒底牌，很快翻盘。'],
  '6-5': [37, '家人', '风火家人', '上吉', '䷤', '风自火出，言有物行有恒', '先把后院和核心小圈子稳住，内部不内耗，外面打仗就能所向披靡。'],
  '5-3': [38, '睽', '火泽睽', '中平求同', '䷥', '上火下泽，小事吉', '你们骨子里看世界的角度完全相反，大事别强求一致，反而适合在互补的小事里擦出火花。'],
  '2-4': [39, '蹇', '水山蹇', '缓行借力', '䷦', '山上有水，反身修德', '正面硬冲全是石头，但绕个弯找西南方/身边的老朋友借力，立刻柳暗花明。'],
  '1-2': [40, '解', '雷水解', '上吉解困', '䷧', '雷雨作解，赦过宥罪', '压在心头的那块大石头马上松动！僵局正在化解，一旦出现松口信号立刻快刀斩乱麻推进。'],
  '4-3': [41, '损', '山泽损', '先舍后得', '䷨', '山下有泽，惩忿窒欲', '你手里攥着太多没用的枝节了！主动砍掉 1 个消耗你的人或副线，主线立刻暴涨。'],
  '6-1': [42, '益', '风雷益', '上上大吉', '䷩', '风雷益，利有攸往', '风助雷势、双倍放大！看到确定性机会就果断加注，此时放大杠杆回报率最高。'],
  '3-7': [43, '夬', '泽天夬', '决断破局', '䷪', '泽上于天，扬于王庭', '决断之刻已到！拖泥带水只会让对方蹬鼻子上脸，把底线和条件明明白白摊开，一刀定局。'],
  '7-6': [44, '姤', '天风姤', '奇遇慎择', '䷫', '天下有风，不期而遇', '一场意料之外的邂逅或新风口正在刮来——很迷人但也带刺，先享受心动，别急着交全部底牌。'],
  '3-0': [45, '萃', '泽地萃', '上吉聚财', '䷬', '泽上于地，聚以正', '人气、流量与资金正在向你聚拢！极其适合做社群、引流、发布会或线下聚会成单。'],
  '0-6': [46, '升', '地风升', '上上吉', '䷭', '地中生木，积小以高大', '稳稳的上升通道！不需要一夜暴富的赌博，你每做对一步，台阶都在实打实往上抬。'],
  '3-2': [47, '困', '泽水困', '绝处逢生', '䷮', '泽无水，有言不信', '解释再多别人也不懂你的委屈，干脆闭嘴省力气——用一件实打实的结果砸出来，全员闭嘴。'],
  '2-6': [48, '井', '水风井', '厚积长流', '䷯', '木上有水，劳民劝相', '你的核心价值像一口深井，缺的不是水，而是把水打上来的那根绳子（分发与转化工具）。'],
  '3-5': [49, '革', '泽火革', '破茧重生', '䷰', '泽中有火，去故取新', '彻底改头换面的时候到了！换个赛场、换个打法或换个形象，蜕完这层皮直接脱胎换骨。'],
  '5-6': [50, '鼎', '火风鼎', '上上大吉', '䷱', '木上有火，正位凝命', '铸鼎立业之象！你正在做的事有机会沉淀成真正的代表作或长期资产，值得投入真心打磨。'],
  '1-1': [51, '震', '震为雷', '惊而后喜', '䷲', '洊雷震，笑言哑哑', '突如其来的变故看着吓人，其实只是把虚泡泡震碎——稳住别慌，反而是你的捡漏大机会。'],
  '4-4': [52, '艮', '艮为山', '静定止损', '䷳', '兼山艮，时止则止', '此刻最好的动作就是“什么都别乱动”。别发小作文、别冲动投钱，冷静 48 小时胜过一切操作。'],
  '6-4': [53, '渐', '风山渐', '上吉顺进', '䷴', '山上有木，循序渐进', '鸿雁南飞、步步为营。感情和事业都在往正轨滑行，尊重时间节奏，水到渠成最牢靠。'],
  '1-3': [54, '归妹', '雷泽归妹', '慎防错位', '䷵', '泽上有雷，永终知敝', '警惕情绪上头冲动做决定！先看清对方的长期人品与利益结构，别因为一时心动委屈自己。'],
  '1-5': [55, '丰', '雷火丰', '上上盛极', '䷶', '雷电皆至，宜日中', '高光丰收时刻就在眼前！像正午太阳一样把势能拉满变现，同时悄悄留好过冬的后手。'],
  '5-4': [56, '旅', '火山旅', '轻装探索', '䷷', '山上有火，小亨旅贞', '当下更适合轻资产、快试错、向外走动拿信息，别在陌生地盘重仓押死。'],
  '6-6': [57, '巽', '巽为风', '顺势渗透', '䷸', '随风巽，申命行事', '硬碰硬走不通，用温柔、高频、润物细无声的方式持续渗透，对方/市场自然向你倾斜。'],
  '3-3': [58, '兑', '兑为泽', '上吉人缘', '䷹', '丽泽兑，朋友讲习', '靠沟通、情绪价值和好人缘直接生财！多聊、多晒、多互动，你的嘴和魅力就是印钞机。'],
  '6-2': [59, '涣', '风水涣', '破冰散郁', '䷺', '风行水上，乘木有功', '冰封的误解或卡顿正在吹散，主动换个轻松场景聊开，事情比你想象中好解决得多。'],
  '2-3': [60, '节', '水泽节', '立界则赢', '䷻', '泽上有水，制数度议德行', '别再当老好人无底线付出！把规矩、预算、时间线卡死，对方反而立刻尊重你。'],
  '6-3': [61, '中孚', '风泽中孚', '上上真诚', '䷼', '泽上有风，豚鱼吉', '至诚感通之象！收起所有套路和试探，一句直击灵魂的坦诚，能瞬间击穿对方的防线。'],
  '1-4': [62, '小过', '雷山小过', '精微制胜', '䷽', '山上有雷，可小事不可大事', '别好高骛远画大饼！把眼前一个极小的细分切口做到极致，小胜积累就是大赢。'],
  '2-5': [63, '既济', '水火既济', '上吉守成', '䷾', '水在火上，思患预防', '大局已基本落定、水火交融！越是顺风顺水越要盯紧最后一个细节，防尾盘翻车。'],
  '5-2': [64, '未济', '火水未济', '蓄势待发', '䷿', '火在水上，慎辨物居方', '离成功只差最后一脚临门一脚！别在过河前最后一米松劲，理清主次就能完美收官。'],
};

export const QUESTION_PRESETS = [
  { id: 'wealth', label: '💰 这件事能成 / 赚到钱吗？', domain: 'wealth' },
  { id: 'love', label: '💔 TA 心里到底有没有我？', domain: 'love' },
  { id: 'career', label: '🧭 该留下还是立刻换赛道？', domain: 'career' },
  { id: 'turn', label: '⚡ 我最近的转运破局点在哪？', domain: 'general' },
];

export function detectDomain(question = '') {
  if (/钱|财|赚|项目|副业|投资|单|客|成吗|变现/.test(question)) return 'wealth';
  if (/爱|他|她|TA|复合|暧昧|喜欢|结婚|感情|吵架|冷战/.test(question)) return 'love';
  if (/辞职|跳槽|工作|老板|升职|赛道|事业|创业/.test(question)) return 'career';
  return 'general';
}

// Convert 3 coin tosses (each toss has 3 coins: 1=head/yang, 0=tail/yin) into 6 lines (each toss generates a pair of authentic lines for crisp 3-toss mobile rhythm!)
// Or combine Upper Trigram (3 bits) + Lower Trigram (3 bits) directly.
export function resolveHexagram(upperBits, lowerBits, question = '', movingIdx = 2) {
  const upperVal = (upperBits[0] ? 1 : 0) + (upperBits[1] ? 2 : 0) + (upperBits[2] ? 4 : 0);
  const lowerVal = (lowerBits[0] ? 1 : 0) + (lowerBits[1] ? 2 : 0) + (lowerBits[2] ? 4 : 0);
  const key = `${upperVal}-${lowerVal}`;
  const raw = HEX_TABLE[key] || HEX_TABLE['5-7'];
  const [no, shortName, fullTitle, rank, glyph, ancient, verdict] = raw;

  const upperTri = TRIGRAMS[upperVal];
  const lowerTri = TRIGRAMS[lowerVal];
  const domain = detectDomain(question);

  // Compute domain-specific interactive probes (3 clickable mind-reading cards!)
  const domainBlindspot =
    domain === 'love'
      ? `卦中上「${upperTri.name}」下「${lowerTri.name}」，你现在最致命的盲区是：一边渴望对方给确定性，一边又用反复试探或沉默把真实温度藏起来。你越演“无所谓”，对方越不敢迈步。`
      : domain === 'wealth'
      ? `「${fullTitle}」显象：你卡死的地方从来不是缺想法，而是总想等 100% 准备完美才出手。上卦「${upperTri.name}（${upperTri.quality}）」已经明示——市场只认第一个端上桌的东西。`
      : domain === 'career'
      ? `「${fullTitle}」透出清晰信号：你留恋的不是现在的平台，而是熟悉感带来的虚假安全。下卦「${lowerTri.name}（${lowerTri.quality}）」提醒你，先暗中拿到外部筹码，再谈去留。`
      : `「${fullTitle}」照见你当下的卡点：精力分散在太多次要情绪上，导致真正关键的那一步迟迟没落子。`;

  const domainMove =
    domain === 'love'
      ? `未来 48 小时破局狠招：停止一切长篇解释和视奸动态，只发一条极其轻松、不带任何质问的日常分享（或直接把下方的「合卦链接」甩给 TA 补完下半卦），看 TA 的配合度，答案一秒现形。`
      : domain === 'wealth'
      ? `未来 48 小时破局狠招：把你脑子里的方案砍掉 80%，只保留 1 个最痛卖点，今天晚上之前直接发给 5 个真实目标客户或发一条实测动态，拿不到真实反馈绝不再多写一行空计划。`
      : `未来 48 小时破局狠招：拿出一张纸只写 1 件“做完就能让局势立刻松动”的事，屏蔽其他杂音，72 小时内把它打穿。`;

  // 90-day interactive energy pulse (4 key nodes user can scrub/tap)
  const baseEnergy = rank.includes('上上') ? 86 : rank.includes('上') ? 78 : rank.includes('下') ? 56 : 69;
  const timeline90 = [
    {
      day: '第 7 天',
      phase: '初动信号',
      energy: Math.max(42, Math.min(96, baseEnergy - 8 + (lowerVal % 7) * 2)),
      note: `下卦「${lowerTri.name}」起效：第一波微小征兆出现，适合低成本试水，切忌此刻情绪上头。`,
    },
    {
      day: '第 30 天',
      phase: '变爻转折',
      energy: Math.max(45, Math.min(98, baseEnergy + (movingIdx % 2 === 0 ? 7 : -5))),
      note: `第 ${movingIdx + 1} 爻动变触发关键拐点！原本僵持的局面出现松动，决定胜负的动作落在此处。`,
    },
    {
      day: '第 60 天',
      phase: '上卦显形',
      energy: Math.max(50, Math.min(98, baseEnergy + 9)),
      note: `上卦「${upperTri.name}（${upperTri.quality}）」全面展开，前期铺垫的势能开始集中兑现。`,
    },
    {
      day: '第 90 天',
      phase: '终局落袋',
      energy: Math.max(58, Math.min(99, baseEnergy + (upperVal % 5) * 2)),
      note: `「${fullTitle}」归位收官：顺应「${ancient}」之势，结果尘埃落定，准备切入下一阶段。`,
    },
  ];

  // Lines array bottom-to-top (6 lines)
  const lines = [
    { idx: 0, yang: lowerBits[0] === 1, moving: movingIdx === 0 },
    { idx: 1, yang: lowerBits[1] === 1, moving: movingIdx === 1 },
    { idx: 2, yang: lowerBits[2] === 1, moving: movingIdx === 2 },
    { idx: 3, yang: upperBits[0] === 1, moving: movingIdx === 3 },
    { idx: 4, yang: upperBits[1] === 1, moving: movingIdx === 4 },
    { idx: 5, yang: upperBits[2] === 1, moving: movingIdx === 5 },
  ];

  return {
    no,
    shortName,
    fullTitle,
    rank,
    glyph,
    ancient,
    verdict,
    upperTri,
    lowerTri,
    upperBits,
    lowerBits,
    lines,
    movingIdx,
    domain,
    question: question || '问当下破局与心念所向',
    probes: {
      blindspot: domainBlindspot,
      move: domainMove,
      timeline90,
    },
  };
}

// Live AI Master follow-up grounded in the EXACT thrown hexagram
export async function askMasterFollowup(userMsg, hex) {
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
              content: `你是极具锋芒、洞察人心的现代东方解卦主理人（不讲空话套话，控制在 110 字以内，有呼吸感与震撼力）。用户亲手摇出第 ${hex.no} 卦「${hex.fullTitle}」（${hex.rank}，上${hex.upperTri.name}下${hex.lowerTri.name}，卦辞“${hex.ancient}”），所问事项：“${hex.question}”。请紧扣此卦象直接回答用户追问并给 1 个具体破局动作。`,
            },
            { role: 'user', content: userMsg },
          ],
        }),
      });
      if (res.ok) {
        const data = await res.json();
        const text = data?.choices?.[0]?.message?.content?.trim();
        if (text) return text;
      }
    } catch {
      // fall through cleanly
    }
  }

  const q = userMsg.trim();
  if (/多久|什么时候|时间|几月|几天/.test(q)) {
    return `看你摇出的「${hex.fullTitle}」，下卦「${hex.lowerTri.name}」为近，上卦「${hex.upperTri.name}」为远。7 天内先有试探性风声，真正让你拍板定局的拐点落在第 30 天左右——别在信号未全时提前掀底牌。`;
  }
  if (/值不值得|放弃|坚持|要不要|选哪个/.test(q)) {
    return `「${hex.fullTitle}」本就讲「${hex.ancient}」。判断值不值得只有一个铁律：这件事如果让你越做越有底气（哪怕累），就顺着上卦「${hex.upperTri.quality}」干到底；如果只剩下内耗和委屈，今天就该立止损线。`;
  }
  return `回到你亲手掷出的「${hex.fullTitle}（${hex.rank}）」：核心不在外面变不变，而在你敢不敢按「${hex.verdict.slice(0, 22)}…」破掉旧习惯。先迈出最小的一步测试现实反馈，卦象自会应验。`;
}

export function encodeHalfHex(payload) {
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

export function decodeHalfHex(encoded) {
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
