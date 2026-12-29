// 2026 Gen-Z & Gen-Alpha (00后/10后) Blind-Box Luck Guardian Engine
// High-conversion playful collectibles: Shake-to-guess -> Drag-zipper-to-unbox -> Interactive Pet -> Bestie Polaroid!

const STORAGE_COLLECTION_KEY = 'luckbox_collection_v1';
const STORAGE_TICKETS_KEY = 'luckbox_tickets_v1';

export const GUARDIANS = [
  {
    id: 'cat_boba',
    name: '暴富奶茶猫',
    en: 'BOBA LUCKY CAT',
    rarity: 'SR',
    rate: '18%',
    isSecret: false,
    image: './images/toy-cat.jpg',
    themeBg: 'linear-gradient(155deg, #FFF0F5 0%, #FFE2EE 52%, #FFF7E6 100%)',
    accent: '#FF5D8F',
    badgeBg: '#FFE0EC',
    shakeClue: '手感圆滚滚沉甸甸，摇起来有吸管和珍珠轻轻晃动的声音～',
    tag: '💰 搞钱吸金 · 奶茶续命',
    headline: '恭喜接住「暴富奶茶猫」！本周有意外小财 & 奶茶自由 Buff',
    yi: '喝三分糖冰奶茶 / 顺手买张刮刮乐',
    ji: '替抠门的人垫付 / 熬夜逛购物软件',
    buffs: ['意外进账概率 +45%', '抢券/抽盲盒手气 UP', '防踩坑智商在线'],
    pokeLines: [
      '别戳肚子啦！里面全是你下周要到账的奶茶钱🥤',
      '本喵宣布：今天谁敢让你加班/写作业，谁就长痘！',
      '摸一下吸一口欧气～今天出门大概率遇到好事✨',
      '记住：开心比什么都贵，今天允许你犒劳自己一杯！',
    ],
    merchName: '同款「暴富奶茶猫」NFC 碰一碰好运吧唧',
    merchPrice: '¥19.9',
  },
  {
    id: 'jelly_star',
    name: '社恐水晶水母',
    en: 'STARLIGHT JELLY',
    rarity: 'SR',
    rate: '22%',
    isSecret: false,
    image: './images/toy-jelly.jpg',
    themeBg: 'linear-gradient(155deg, #EEF4FF 0%, #E3EBFF 52%, #F3E8FF 100%)',
    accent: '#6366F1',
    badgeBg: '#E0E7FF',
    shakeClue: '盒身轻盈冰凉，轻轻一晃有清脆的星星气泡叮当声✨',
    tag: '🫧 屏蔽内耗 · 隐身结界',
    headline: '接住「社恐水晶水母」！自动开启防内耗与屏蔽讨厌鬼结界',
    yi: '戴降噪耳机独处 / 刷喜欢的番和视频',
    ji: '强行迎合不想聊的人 / 深夜复盘尴尬瞬间',
    buffs: ['精神电量自动回满', '讨厌的人自动退散', '灵感爆发 +60%'],
    pokeLines: [
      '噗叽～不想回的微信消息，本水母帮你一键已读不回🫧',
      '别内耗了宝！地球离了谁都转，你只管自己舒服就行～',
      '再摸我一下，把今天所有的尴尬和焦虑全吸进泡泡里戳破！',
      '嘘…我们躲进透明泡泡里充会儿电，谁也不理🌙',
    ],
    merchName: '同款「水晶水母」透光亚克力流沙挂件',
    merchPrice: '¥24.9',
  },
  {
    id: 'bunny_grumpy',
    name: '发疯厌世兔',
    en: 'MOODY HEART BUNNY',
    rarity: 'SSR',
    rate: '9.5%',
    isSecret: false,
    image: './images/toy-bunny.jpg',
    themeBg: 'linear-gradient(155deg, #ECFDF5 0%, #DFFAEF 52%, #FFF9E6 100%)',
    accent: '#10B981',
    badgeBg: '#D1FAE5',
    shakeClue: '盒顶顶着一对长耳朵！晃起来有毛绒手感，疑似高人气臭脸萌物🐰',
    tag: '⚡ 专治恋爱脑 · 优雅发疯',
    headline: '抽中「发疯厌世兔」！专治一切忽冷忽热与画大饼，瞬间人间清醒',
    yi: '有话直说 / 发一条美美的自拍气死前任',
    ji: '给不值得的人找借口 / 委屈自己憋大招',
    buffs: ['恋爱脑一键清零', '吵架嘴替胜率 99%', '贵人反差偏爱 UP'],
    pokeLines: [
      '谁惹你不开心了？报名字，本兔这就用臭脸瞪死他💢',
      '别猜 TA 喜不喜欢你了，让你猜的人一律按“不配”处理！',
      '摸头可以，但今天不许再为破事掉眼泪，听到没？',
      '发点小疯怎么了，精神状态领先别人十年而已😎',
    ],
    merchName: '同款「发疯厌世兔」植绒痛包挂件',
    merchPrice: '¥29.9',
  },
  {
    id: 'dragon_secret',
    name: '欧皇极光龙猫',
    en: 'AURORA SECRET',
    rarity: '隐藏款',
    rate: '1.8%',
    isSecret: true,
    image: './images/toy-secret.jpg',
    themeBg: 'linear-gradient(155deg, #FFF7E0 0%, #FDE8FF 48%, #E0F2FE 100%)',
    accent: '#D97706',
    badgeBg: '#FEF3C7',
    shakeClue: '！！盒内隐约透出彩虹极光微震，手感极满——极高概率是 1.8% 隐藏款！！',
    tag: '👑 1.8% 全网隐藏 · 超级欧皇',
    headline: '天呐！！你拆出了全网 1.8% 隐藏款「欧皇极光龙猫」！！',
    yi: '立刻许个大愿 / 截屏晒欧气吸赞',
    ji: '低估自己的好运 / 错过今天的直觉',
    buffs: ['全维度欧气 999%', '心想事成插队生效', '隐藏款专属炫耀光环'],
    pokeLines: [
      '全网仅 1.8% 才能摸到我！快许个愿，我替你插队上报宇宙✨',
      '蹭蹭我的极光翅膀～这周考试、抽卡、脱单、搞钱全开挂👑',
      '你居然真的拆出隐藏款了！快截屏发闺蜜群让她们吸吸欧气！',
      '欧皇大人驾到，所有水逆退！退！退！🌈',
    ],
    merchName: '限定「极光龙猫」镭射闪卡 + NFC 实体盲盒',
    merchPrice: '¥39.9',
  },
];

export const LIVE_DANMAKU = [
  '✨ @小桃酱 刚刚拆出 1.8% 隐藏款【欧皇极光龙猫】！！',
  '💖 @阿鱼 和闺蜜拍了双人守护灵拍立得，欧气 99%！',
  '🥤 @不想早八 摇出【暴富奶茶猫】，刚领到奶茶免单券！',
  '🐰 @芝士啵啵 拆出【发疯厌世兔】，瞬间戒掉恋爱脑！',
  '🫧 @林小鹿 给【水晶水母】喂了 3 颗好运糖，精神满电！',
  '👑 @Kiki 连抽 2 盒直接毕业隐藏款，接接接！',
];

export function generateTrayBoxes(excludeIds = []) {
  // 6 cute blind boxes on the shelf; ensure exciting distribution & guaranteed secret possibility
  const boxes = [];
  const pool = GUARDIANS.filter((g) => !excludeIds.includes(g.id));
  const safePool = pool.length ? pool : GUARDIANS;

  for (let i = 0; i < 6; i += 1) {
    const roll = Math.random();
    let picked;
    if (roll < 0.22) {
      picked = GUARDIANS.find((g) => g.isSecret) || safePool[0];
    } else {
      const normals = safePool.filter((g) => !g.isSecret);
      const src = normals.length ? normals : safePool;
      picked = src[Math.floor(Math.random() * src.length)];
    }
    boxes.push({
      slot: i + 1,
      code: `NO.0${i + 1}`,
      opened: false,
      guardian: picked,
      tint: ['#FFE4EE', '#E4ECFF', '#E3FAEF', '#FFF2D6', '#F1E5FF', '#FFE9DF'][i],
    });
  }
  return boxes;
}

export function getCollection() {
  try {
    const raw = localStorage.getItem(STORAGE_COLLECTION_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function addToCollection(guardianId) {
  const cur = getCollection();
  if (!cur.includes(guardianId)) {
    const next = [...cur, guardianId];
    try {
      localStorage.setItem(STORAGE_COLLECTION_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
    return next;
  }
  return cur;
}

export function getTickets() {
  try {
    const raw = localStorage.getItem(STORAGE_TICKETS_KEY);
    return raw !== null ? Number(raw) : 3;
  } catch {
    return 3;
  }
}

export function saveTickets(n) {
  try {
    localStorage.setItem(STORAGE_TICKETS_KEY, String(Math.max(0, n)));
  } catch {
    // ignore
  }
}

export function computeBestieSynergy(myG, friendG) {
  const same = myG.id === friendG.id;
  const hasSecret = myG.isSecret || friendG.isSecret;
  const score = hasSecret ? 99 : same ? 96 : 91 + ((myG.id.length + friendG.id.length) % 8);
  const title = hasSecret
    ? '👑 欧皇附体 · 双倍锦鲤局'
    : same
    ? '👯 同款双生 · 灵魂复刻搭子'
    : '✨ 绝配互补 · 双向吸欧气';
  const quote = hasSecret
    ? `【${myG.name}】×【${friendG.name}】：沾了隐藏款极光欧气，你俩这周一起出门/抽卡/许愿必有惊喜！`
    : same
    ? `你们居然拆出同一只【${myG.name}】！连精神状态和发疯频率都一模一样，锁死吧！`
    : `【${myG.name}】负责帮你拉满好运，【${friendG.name}】替你屏蔽所有内耗，天选电子贴贴搭子！`;
  return { score, title, quote };
}

export function encodePetShare(payload) {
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

export function decodePetShare(encoded) {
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
