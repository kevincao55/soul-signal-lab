// =========================================================================
// LUME 灵屿 · 开矿造物局 — 17-Material Modular Supply Chain Catalog,
// Dynamic Quote & Bundle Engine, Wrist Sizing & Factory BOM Generator
// =========================================================================

export const WRIST_SPECS = [
  { cm: 14, label: '14cm 纤细', totalBeads: 15, hint: '适合净腕围 13.5–14.4cm' },
  { cm: 15, label: '15cm 标准', totalBeads: 16, hint: '适合净腕围 14.5–15.4cm（女生最常见）' },
  { cm: 16, label: '16cm 舒适', totalBeads: 17, hint: '适合净腕围 15.5–16.4cm' },
  { cm: 17, label: '17cm 宽松', totalBeads: 18, hint: '适合净腕围 16.5–17.5cm / 男生款' },
];

// 3 Raw Geodes for Screen 1 Interactive Wet-Wash Excavation
export const RAW_GEODES = [
  {
    id: 'mist_ore',
    name: '沉雾灰原矿',
    clue: '表面粗粝灰岩 · 隐约透出冷调蓝光',
    crustTop: '#565963',
    crustMid: '#3B3D45',
    crustDark: '#23252B',
    peekColor: '#76C7FF',
    revealsBeadId: 'labradorite_10',
    opticalGrade: '强蓝光极光级 · 10mm 主珠',
    story: '剥开沉静灰岩的瞬间，一道冷冽极光蓝晕浮了出来——这是你亲手开出的第一颗主珠。',
  },
  {
    id: 'glacier_ore',
    name: '冰川水原矿',
    clue: '微润半透矿皮 · 藏着清澈海风频段',
    crustTop: '#5B6A74',
    crustMid: '#3D4B54',
    crustDark: '#242E36',
    peekColor: '#7EE2F5',
    revealsBeadId: 'moonstone_10',
    opticalGrade: '斯里兰卡玻璃体强蓝晕 · 10mm 主珠',
    story: '清水洗去矿皮，月光石在光下漾起一整片细腻蓝光——清冷、透亮、让人一秒安静下来。',
  },
  {
    id: 'sunset_ore',
    name: '晚霞金原矿',
    clue: '暖褐石英矿壳 · 内藏细密玫瑰星砂',
    crustTop: '#6B5A58',
    crustMid: '#4A3B3B',
    crustDark: '#2B2122',
    peekColor: '#FFA6C4',
    revealsBeadId: 'strawberry_10',
    opticalGrade: '巴西满星金草莓超七 · 10mm 主珠',
    story: '水流冲开矿壳的一刻，细密金砂与莓粉光晕同时亮起——温柔又有毫不费力的吸引力。',
  },
];

// Modular Bead Catalog (6 Standard 8mm Included + 5 Select 10mm Upgradeable)
export const BEAD_CATALOG = {
  // --- 6 Standard 8mm Natural Beads (Included in ¥168 Base!) ---
  aqua_8: {
    id: 'aqua_8',
    sku: 'AQ-08-A',
    name: '海蓝宝',
    en: 'Aquamarine',
    tier: 'base',
    mm: 8,
    element: '水',
    addPrice: 0,
    base: '#7ACCE6',
    light: '#DCF7FF',
    deep: '#247391',
    caustic: 'rgba(110, 206, 236, 0.36)',
    vein: '#ECFBFF',
    mineralType: 'aqua',
    desc: '巴西冰透魔鬼海蓝宝 8mm · 清冽顺滑，基础定制已包含',
  },
  moon_8: {
    id: 'moon_8',
    sku: 'MN-08-A',
    name: '白月光',
    en: 'Moonstone',
    tier: 'base',
    mm: 8,
    element: '水',
    addPrice: 0,
    base: '#E7EEF4',
    light: '#FFFFFF',
    deep: '#8FA4B8',
    caustic: 'rgba(170, 214, 245, 0.34)',
    vein: '#8DD6FF',
    mineralType: 'moon',
    desc: '斯里兰卡柔光月光石 8mm · 显白百搭，基础定制已包含',
  },
  rose_8: {
    id: 'rose_8',
    sku: 'RS-08-A',
    name: '冰粉晶',
    en: 'Rose Quartz',
    tier: 'base',
    mm: 8,
    element: '火',
    addPrice: 0,
    base: '#F4AFC6',
    light: '#FFEDF3',
    deep: '#A95674',
    caustic: 'rgba(244, 160, 188, 0.36)',
    vein: '#FFDCE8',
    mineralType: 'rose',
    desc: '马达加斯加冰种粉晶 8mm · 温柔奶雾感，基础定制已包含',
  },
  citrine_8: {
    id: 'citrine_8',
    sku: 'CT-08-A',
    name: '柠黄晶',
    en: 'Citrine',
    tier: 'base',
    mm: 8,
    element: '土',
    addPrice: 0,
    base: '#EDC25F',
    light: '#FFF4C9',
    deep: '#8E6215',
    caustic: 'rgba(238, 190, 82, 0.38)',
    vein: '#FFEEAD',
    mineralType: 'citrine',
    desc: '巴西天然蜂蜜黄水晶 8mm · 暖金招财色，基础定制已包含',
  },
  prehnite_8: {
    id: 'prehnite_8',
    sku: 'PR-08-A',
    name: '青提石',
    en: 'Prehnite',
    tier: 'base',
    mm: 8,
    element: '木',
    addPrice: 0,
    base: '#8CDCB1',
    light: '#E8FFF2',
    deep: '#338359',
    caustic: 'rgba(128, 218, 170, 0.36)',
    vein: '#CFFAE1',
    mineralType: 'rose',
    desc: '冰种葡萄石 8mm · 清透果冻青提质感，基础定制已包含',
  },
  clear_8: {
    id: 'clear_8',
    sku: 'CL-08-A',
    name: '白水晶',
    en: 'Clear Quartz',
    tier: 'base',
    mm: 8,
    element: '金',
    addPrice: 0,
    base: '#EDF2F8',
    light: '#FFFFFF',
    deep: '#9AA8B8',
    caustic: 'rgba(215, 228, 244, 0.34)',
    vein: '#FFFFFF',
    mineralType: 'clear',
    desc: '全净体白水晶 8mm · 如冰棱剔透折射，基础定制已包含',
  },

  // --- 5 Select 10mm Hero / Accent High-Grade Stones (Visible Upgrade!) ---
  labradorite_10: {
    id: 'labradorite_10',
    sku: 'LB-10-S',
    name: '极光拉长',
    en: 'Aurora Labradorite',
    tier: 'select',
    mm: 10,
    element: '金',
    addPrice: 18,
    heroAddPrice: 38,
    base: '#5C697C',
    light: '#D2E9FF',
    deep: '#1F2633',
    caustic: 'rgba(104, 188, 255, 0.42)',
    vein: '#67D4FF',
    mineralType: 'labradorite',
    desc: '马达加斯加蓝晕拉长石 10mm · 转动即现整片极光蓝彩',
  },
  moonstone_10: {
    id: 'moonstone_10',
    sku: 'MN-10-S',
    name: '强蓝月光',
    en: 'Royal Moonstone',
    tier: 'select',
    mm: 10,
    element: '水',
    addPrice: 18,
    heroAddPrice: 38,
    base: '#CFE5F5',
    light: '#FFFFFF',
    deep: '#4D7BA3',
    caustic: 'rgba(118, 200, 255, 0.44)',
    vein: '#68CCFF',
    mineralType: 'moon',
    desc: '斯里兰卡玻璃体强蓝月光 10mm · 冰透蓝晕一眼惊艳',
  },
  strawberry_10: {
    id: 'strawberry_10',
    sku: 'ST-10-S',
    name: '金草莓超七',
    en: 'Golden Strawberry',
    tier: 'select',
    mm: 10,
    element: '火',
    addPrice: 18,
    heroAddPrice: 38,
    base: '#DE6E92',
    light: '#FFD0E0',
    deep: '#7E2442',
    caustic: 'rgba(232, 112, 148, 0.42)',
    vein: '#FFD98E',
    mineralType: 'strawberry',
    desc: '巴西满星金草莓超七 10mm · 细密金砂云母微光闪耀',
  },
  rutilated_10: {
    id: 'rutilated_10',
    sku: 'RT-10-S',
    name: '顺发金钛',
    en: 'Golden Rutilated',
    tier: 'select',
    mm: 10,
    element: '土',
    addPrice: 22,
    heroAddPrice: 38,
    base: '#DFAA3E',
    light: '#FFF1BF',
    deep: '#6E4609',
    caustic: 'rgba(240, 190, 74, 0.44)',
    vein: '#FFE27A',
    mineralType: 'rutilated',
    desc: '巴西顺发金钛晶 10mm · 晶体内嵌清晰金色针状发丝',
  },
  phantom_10: {
    id: 'phantom_10',
    sku: 'PH-10-S',
    name: '聚宝幽灵',
    en: 'Green Phantom',
    tier: 'select',
    mm: 10,
    element: '木',
    addPrice: 18,
    heroAddPrice: 38,
    base: '#45AE7B',
    light: '#BFF6D8',
    deep: '#154F33',
    caustic: 'rgba(84, 196, 138, 0.4)',
    vein: '#1E6E47',
    mineralType: 'phantom',
    desc: '巴西聚宝盆千层绿幽灵 10mm · 晶体半透内藏翠绿山峦',
  },
};

export const BASE_BEAD_LIST = Object.values(BEAD_CATALOG).filter((b) => b.tier === 'base');
export const SELECT_BEAD_LIST = Object.values(BEAD_CATALOG).filter((b) => b.tier === 'select');

// Dangling Hardware Charms (Visible Value -> Drives ¥168 -> ¥238 AOV!)
export const CHARM_CATALOG = [
  {
    id: 'none',
    sku: 'NONE',
    name: '极简无吊坠',
    material: '纯矿石极简美学',
    addPrice: 0,
    icon: '○',
  },
  {
    id: 'bow',
    sku: 'CH-BOW-925',
    name: '丝带蝴蝶结',
    material: 'S925 银厚镀浅金 · 垂坠微晃',
    addPrice: 28,
    icon: '🎀',
  },
  {
    id: 'peace',
    sku: 'CH-PEACE-925',
    name: '小平安扣',
    material: 'S925 银镶白月光小平安扣',
    addPrice: 29,
    icon: '◎',
  },
  {
    id: 'cat',
    sku: 'CH-CAT-925',
    name: '招财小猫',
    material: 'S925 银古法拉丝立体招财猫',
    addPrice: 32,
    icon: '🐱',
  },
  {
    id: 'tag',
    sku: 'CH-TAG-925',
    name: '专属刻字牌',
    material: 'S925 银镜面刻字牌（最多 6 字符）',
    addPrice: 29,
    icon: '◇',
  },
];

// Metal Spacer Sets (Transforms beads into designer high-jewelry)
export const SPACER_CATALOG = [
  {
    id: 'minimal',
    sku: 'SP-MIN-00',
    name: '极简裸串',
    desc: '仅配 NFC 鎏金主扣 · 已包含',
    addPrice: 0,
  },
  {
    id: 'filigree',
    sku: 'SP-FIL-925',
    name: '花托隔片套',
    desc: 'S925 银镀香槟金镂空花托 ×4',
    addPrice: 16,
  },
  {
    id: 'starlight',
    sku: 'SP-STR-925',
    name: '碎银星芒套',
    desc: 'S925 银车花闪珠 ×4 + 主珠包边',
    addPrice: 22,
  },
];

// Gift Packaging Upgrade
export const BOX_CATALOG = [
  {
    id: 'standard',
    sku: 'BX-STD-01',
    name: '灵屿磨砂绒袋礼盒',
    desc: '日常自戴标配 · 已包含',
    addPrice: 0,
  },
  {
    id: 'collector',
    sku: 'BX-GIFT-02',
    name: '珍藏丝带礼赠盒 + 手写卡',
    desc: '送闺蜜/伴侣高仪式感礼盒 + 定时 NFC 信封',
    addPrice: 29,
  },
];

// 15 Hidden Oriental Five-Elements Color-Combo Themes (Unlocked dynamically as user crafts!)
const HIDDEN_THEMES = {
  '水-水': { title: '双月同潮', en: 'TWIN TIDES', line: '纯净水系叠加，清冷松弛又显手白。' },
  '水-火': { title: '海面日落', en: 'SUNSET ON THE SEA', line: '冰蓝海浪映着温柔粉霞，一眼心动的冷暖撞色。' },
  '水-土': { title: '潮润金沙', en: 'TIDE & GOLDEN SAND', line: '清透海蓝稳住暖金财气，灵气与底气兼得。' },
  '水-木': { title: '雨后森林', en: 'FOREST AFTER RAIN', line: '清冽水雾漫过青提绿意，戴上瞬间降噪解压。' },
  '水-金': { title: '银色潮汐', en: 'SILVER TIDE', line: '极光冷银与海蓝月光交织，高智大女主清冷局。' },
  '火-火': { title: '微醺玫瑰', en: 'VELVET ROSE', line: '层次叠搭的粉晶与金草莓，自带柔光滤镜。' },
  '火-土': { title: '黄昏玫瑰', en: 'DUSK & AMBER', line: '浪漫粉调遇上蜂蜜暖金，明媚又有好人缘。' },
  '火-木': { title: '春日樱林', en: 'BLOSSOM WOODS', line: '马卡龙粉绿撞色，少女灵动感直接拉满。' },
  '火-金': { title: '极光桃雾', en: 'AURORA PEACH', line: '冷冽极光中和柔粉甜腻，高级感一眼拉满。' },
  '土-土': { title: '鎏金聚气', en: 'GOLDEN HARVEST', line: '纯正暖金顺发钛晶局，稳稳接住偏财与底气。' },
  '土-木': { title: '森金生发', en: 'GROUNDED BLOOM', line: '绿幽灵正财配黄晶偏财，事业搞钱双buff。' },
  '土-金': { title: '暗夜藏金', en: 'GOLD IN MIST', line: '低调老钱风黑金银搭配，干脆利落不费力。' },
  '木-木': { title: '森屿秘境', en: 'EMERALD ISLE', line: '深浅绿意自然呼吸，像把一座森林戴在腕间。' },
  '木-金': { title: '雾中白桦', en: 'MISTY SILVER BIRCH', line: '冷银光晕穿过清透绿意，极简小众不撞款。' },
  '金-金': { title: '清锋极光', en: 'PRISM AURORA', line: '净体白水晶映出极光蓝晕，清醒克制的高级感。' },
};

// Build an initial full bracelet array calibrated to wristCm with unearthed hero bead at front center (index 0)
export function createInitialBeads(heroBeadId, wristCm = 15) {
  const spec = WRIST_SPECS.find((w) => w.cm === wristCm) || WRIST_SPECS[1];
  const hero = BEAD_CATALOG[heroBeadId] || BEAD_CATALOG.labradorite_10;

  // Harmonious initial palette matching the unearthed hero stone
  const companionByElem = {
    金: ['clear_8', 'moon_8', 'aqua_8'],
    水: ['aqua_8', 'moon_8', 'clear_8'],
    火: ['rose_8', 'moon_8', 'clear_8'],
    土: ['citrine_8', 'clear_8', 'moon_8'],
    木: ['prehnite_8', 'clear_8', 'moon_8'],
  };
  const pal = companionByElem[hero.element] || companionByElem.水;

  return Array.from({ length: spec.totalBeads }, (_, idx) => {
    if (idx === 0) {
      return { beadId: hero.id, locked: true, source: 'mining' };
    }
    // Symmetric arrangement around front hero bead
    const dist = Math.min(idx, spec.totalBeads - idx);
    const beadId = pal[dist % pal.length];
    return { beadId, locked: false, source: 'studio' };
  });
}

// Resize bracelet smoothly when wrist circumference changes (adds/removes from back slots, preserves hero & locked!)
export function resizeBeadsForWrist(beads, nextWristCm) {
  const spec = WRIST_SPECS.find((w) => w.cm === nextWristCm) || WRIST_SPECS[1];
  const targetLen = spec.totalBeads;
  const copy = beads.map((b) => ({ ...b }));
  while (copy.length < targetLen) {
    const mid = Math.floor(copy.length / 2);
    const sample = copy[mid]?.beadId || 'clear_8';
    const baseFallback = BEAD_CATALOG[sample]?.tier === 'base' ? sample : 'clear_8';
    copy.splice(mid, 0, { beadId: baseFallback, locked: false, source: 'auto' });
  }
  while (copy.length > targetLen) {
    const mid = Math.floor(copy.length / 2);
    // Remove an unlocked back bead if possible
    let removeIdx = mid;
    if (copy[removeIdx]?.locked) {
      const alt = copy.findIndex((b, idx) => idx !== 0 && !b.locked);
      if (alt !== -1) removeIdx = alt;
    }
    copy.splice(removeIdx, 1);
  }
  return copy;
}

// Detect which of the 15 Hidden Oriental Five-Elements Color Themes the user's creation unlocked!
export function detectHiddenTheme(beads) {
  const counts = { 水: 0, 火: 0, 土: 0, 木: 0, 金: 0 };
  beads.forEach((slot, idx) => {
    const info = BEAD_CATALOG[slot.beadId];
    if (!info) return;
    counts[info.element] += idx === 0 ? 3 : 1;
  });
  const sorted = Object.entries(counts)
    .filter(([, c]) => c > 0)
    .sort((a, b) => b[1] - a[1]);
  const topA = sorted[0]?.[0] || '水';
  const topB = sorted[1]?.[0] || topA;
  const order = ['水', '火', '土', '木', '金'];
  const pairKey = [topA, topB].sort((a, b) => order.indexOf(a) - order.indexOf(b)).join('-');
  return {
    key: pairKey,
    elements: topA === topB ? [topA] : [topA, topB],
    ...(HIDDEN_THEMES[pairKey] || HIDDEN_THEMES['水-金']),
  };
}

// Dynamic Transparent Pricing Engine + Smart Auto-Bundle Savings (¥168 / ¥238 / ¥268 Ladder!)
export function calculateDesignQuote({
  beads = [],
  heroUpgraded = false,
  charmId = 'none',
  spacerId = 'minimal',
  boxId = 'standard',
}) {
  const basePrice = 168;
  const items = [{ label: '初见基础天然水晶串（含开矿主珠 + NFC 核心）', price: basePrice }];

  // 10mm Select Hero optical upgrade (+¥38)
  let rawTotal = basePrice;
  if (heroUpgraded) {
    rawTotal += 38;
    items.push({ label: '10mm 精选高货强光主珠升级', price: 38 });
  }

  // Extra 10mm select accent beads placed by user (excluding slot 0 hero bead)
  const extraSelectCount = beads.slice(1).filter((s) => BEAD_CATALOG[s.beadId]?.tier === 'select').length;
  if (extraSelectCount > 0) {
    // Charged per pair or single (+¥18 per pair, capped fairly so users love adding them!)
    const selectAdd = Math.min(54, Math.ceil(extraSelectCount / 2) * 18);
    rawTotal += selectAdd;
    items.push({ label: `10mm 精选高货配珠（×${extraSelectCount} 颗）`, price: selectAdd });
  }

  const charm = CHARM_CATALOG.find((c) => c.id === charmId) || CHARM_CATALOG[0];
  if (charm.addPrice > 0) {
    rawTotal += charm.addPrice;
    items.push({ label: `S925 吊坠 · ${charm.name}`, price: charm.addPrice });
  }

  const spacer = SPACER_CATALOG.find((s) => s.id === spacerId) || SPACER_CATALOG[0];
  if (spacer.addPrice > 0) {
    rawTotal += spacer.addPrice;
    items.push({ label: `五金配件 · ${spacer.name}`, price: spacer.addPrice });
  }

  const box = BOX_CATALOG.find((b) => b.id === boxId) || BOX_CATALOG[0];
  if (box.addPrice > 0) {
    rawTotal += box.addPrice;
    items.push({ label: `包装升级 · ${box.name}`, price: box.addPrice });
  }

  // Smart Auto-Bundle Ladder (User feels rewarded for crafting a rich bracelet!)
  let finalPrice = rawTotal;
  let tierName = '初见版';
  let bundleSavings = 0;

  if (boxId === 'collector' && rawTotal >= 274) {
    finalPrice = 268;
    bundleSavings = rawTotal - 268;
    tierName = '珍藏礼赠版';
  } else if (boxId !== 'collector' && rawTotal >= 244 && rawTotal <= 278) {
    finalPrice = 238;
    bundleSavings = rawTotal - 238;
    tierName = '高光主力版';
  } else if (rawTotal >= 218) {
    tierName = '高光定制版';
  }

  return {
    rawTotal,
    finalPrice,
    bundleSavings,
    tierName,
    items,
  };
}

// Shuffle unlocked beads around user's locked favorites within chosen budget!
export function shuffleUnlockedBeads(beads, budget = 238, preferElem = null) {
  const allowSelect = budget >= 218;
  const poolBase = BASE_BEAD_LIST;
  const poolSelect = SELECT_BEAD_LIST;

  // Pick 2 harmonious base stones (favoring preferElem if given)
  const sortedBase = [...poolBase].sort(() => Math.random() - 0.5);
  const primaryBase =
    (preferElem && poolBase.find((b) => b.element === preferElem)) || sortedBase[0];
  const secondaryBase = sortedBase.find((b) => b.id !== primaryBase.id) || sortedBase[1];
  const selectAccent =
    (preferElem && poolSelect.find((b) => b.element === preferElem)) ||
    poolSelect[Math.floor(Math.random() * poolSelect.length)];

  const n = beads.length;
  return beads.map((slot, idx) => {
    if (slot.locked || idx === 0) return { ...slot };
    const dist = Math.min(idx, n - idx);
    // Symmetric high-aesthetic placement
    if (allowSelect && (dist === 3 || dist === 4) && dist === 3) {
      return { beadId: selectAccent.id, locked: false, source: 'shuffle' };
    }
    const chosen = dist % 2 === 1 ? primaryBase.id : secondaryBase.id;
    return { beadId: chosen, locked: false, source: 'shuffle' };
  });
}

// Factory Fulfillment BOM & Clockwise Bead-by-Bead Blueprint (Zero factory stringing mistakes!)
export function generateProductionBom({
  beads = [],
  wristCm = 15,
  charmId = 'none',
  spacerId = 'minimal',
  boxId = 'standard',
  engraving = '',
}) {
  const counts = {};
  const sequence = beads.map((slot, idx) => {
    const info = BEAD_CATALOG[slot.beadId] || BEAD_CATALOG.clear_8;
    const key = `${info.sku} (${info.name} ${info.mm}mm)`;
    counts[key] = (counts[key] || 0) + 1;
    return {
      pos: idx + 1,
      sku: info.sku,
      name: info.name,
      mm: info.mm,
      isHero: idx === 0,
      fromFriend: slot.source === 'friend',
    };
  });

  const charm = CHARM_CATALOG.find((c) => c.id === charmId) || CHARM_CATALOG[0];
  const spacer = SPACER_CATALOG.find((s) => s.id === spacerId) || SPACER_CATALOG[0];
  const box = BOX_CATALOG.find((b) => b.id === boxId) || BOX_CATALOG[0];

  return {
    wristCm,
    totalBeads: beads.length,
    beadCounts: Object.entries(counts).map(([label, qty]) => ({ label, qty })),
    hardware: [
      'NFC-01 (NTAG215 隐藏鎏金主扣 ×1)',
      spacer.id !== 'minimal' ? `${spacer.sku} (${spacer.name})` : null,
      charm.id !== 'none' ? `${charm.sku} (${charm.name}${charm.id === 'tag' && engraving ? ` 刻字:${engraving}` : ''})` : null,
      `${box.sku} (${box.name})`,
    ].filter(Boolean),
    sequence,
  };
}

// Friendly gift notes for Act 4 ("最后一颗，留给你")
export const COOP_NOTES = [
  '我觉得你最近应该多偏爱自己一点。',
  '把这颗光放进你手链里，以后烦躁就低头看看它。',
  '希望你想见的人，也正想见你。',
  '这颗代表我眼里的你——清醒、温柔、自带光芒。',
];
