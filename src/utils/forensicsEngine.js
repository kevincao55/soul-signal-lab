import { getLlmConfig } from './aiEngine';

// 2026 Viral Chat Forensics + High-EQ / Roast Counter-Reply Engine

export const TONE_MODES = [
  { id: 'roast', label: '🌶️ 极度毒舌', desc: '一针见血骂醒恋爱脑/打工人' },
  { id: 'forensic', label: '🧊 冷静法医', desc: '剥离情绪，逐句拆解潜台词' },
  { id: 'crazy', label: '🎭 发疯反杀', desc: '用魔法打败魔法，已读乱回' },
];

export const VIRAL_PRESETS = [
  {
    id: 'crush_cold',
    badge: '💔 暧昧冷暴力',
    title: '“在忙，晚点说”',
    category: 'love',
    chat: `我：今天路过那家你喜欢的甜品店，买了你爱吃的提拉米苏，下班要不要一起吃？
对方：刚看到，最近好忙啊
我：没事没事，那你先忙，周末有空吗？我提前把时间空出来
对方：周末不一定，到时候看吧，你也早点睡，别想太多
我：好哦，那你注意休息~`,
  },
  {
    id: 'boss_pie',
    badge: '💼 老板画大饼',
    title: '“明年给你涨薪”',
    category: 'work',
    chat: `老板：这个季度辛苦了，大家都看在眼里
我：老板，之前说好转正满一年调薪的事，这次绩效评估有安排吗？
老板：年轻人眼光要放长远，别只盯着眼前这两三千，现在大环境都不好
老板：你先把新项目扛起来，明年公司融资完肯定给你大包，我看好你
我：好的老板，那我先把方案改完...`,
  },
  {
    id: 'fight_avoid',
    badge: '🧊 吵架冷战',
    title: '“随便你怎么想”',
    category: 'love',
    chat: `我：你昨晚明明说十点回家，结果一点才回消息，我只是想让你报备一声
对方：我都说了手机没电了，你为什么总是揪着一点小事不放？
我：我不是揪着不放，我是担心你，而且这已经是第三次了
对方：行行行都是我的错，随便你怎么想吧，我现在很累不想吵`,
  },
  {
    id: 'partner_scam',
    badge: '💰 熟人画饼合伙',
    title: '“我出点子你出技术”',
    category: 'work',
    chat: `对方：兄弟我最近想到一个绝杀AI项目，稳赚不赔！
我：具体怎么变现，有启动资金或客户资源吗？
对方：前期咱俩轻资产，我负责战略和画原型，你利用下班时间把代码全写了
对方：上线前先不发工资，做起来咱俩五五分，格局打开！`,
  },
];

// Pattern rules for genuine Chinese subtext decoding
const SUBTEXT_RULES = [
  {
    regex: /在忙|好忙|刚看到|没看手机|太忙/i,
    tag: '敷衍借口',
    severity: 'danger',
    scoreDelta: -22,
    pieDelta: 15,
    decode: '人话翻译：手机一直拿在手里刷短视频，只是懒得回你，且不想为你腾出优先级。',
  },
  {
    regex: /到时候看|不一定|改天|有空再说|再看吧/i,
    tag: '备胎挂起',
    severity: 'danger',
    scoreDelta: -25,
    pieDelta: 22,
    decode: '人话翻译：把你放进替补席。如果那天实在没更好的局，也许会顺手翻你牌子。',
  },
  {
    regex: /早点睡|别想太多|多喝热水|注意休息/i,
    tag: '礼貌闭麦',
    severity: 'warn',
    scoreDelta: -12,
    pieDelta: 8,
    decode: '人话翻译：标准“结束对话”逐客令，潜台词是“别再发了，我想清静”。',
  },
  {
    regex: /眼光.*长远|大环境|格局|年轻人|别只盯着.*钱|明年|融资完|上市|大包|看好你/i,
    tag: '特大画饼',
    severity: 'danger',
    scoreDelta: -28,
    pieDelta: 38,
    decode: '人话翻译：现在一分钱都不想多给，试图用免费的情绪价值白嫖你未来 365 天加班。',
  },
  {
    regex: /都是我的错|随便你怎么想|不想吵|我很累|揪着.*不放|太敏感|无理取闹/i,
    tag: '情绪倒打一耙',
    severity: 'danger',
    scoreDelta: -26,
    pieDelta: 18,
    decode: '人话翻译：经典 DARVO 话术——拒绝解决核心问题，反向把你塑造成“难缠的麻烦制造者”。',
  },
  {
    regex: /不发工资|五五分|出点子|白嫖|先免费|用爱发电|下班时间/i,
    tag: '空手套白狼',
    severity: 'danger',
    scoreDelta: -30,
    pieDelta: 42,
    decode: '人话翻译：TA 负责出一张嘴，你负责出命；成了分你 10% 还得嫌你代码慢，黄了全怪你。',
  },
  {
    regex: /没事没事|好哦|好的老板|我都行|不好意思|对不起/i,
    tag: '过度卑微',
    severity: 'warn',
    scoreDelta: -8,
    pieDelta: 6,
    isSelf: true,
    decode: '自查警报：你把底线退让得太快了！对方已经摸清“敷衍你零成本”。',
  },
  {
    regex: /什么时候|几点|地址|转账|合同|明确|直接|见面/i,
    tag: '高确定性信号',
    severity: 'safe',
    scoreDelta: 16,
    pieDelta: -10,
    decode: '正向信号：有具体时间/行动/利益落点，含金量远高于空口承诺。',
  },
];

function parseChatLines(rawText) {
  const lines = rawText
    .split(/\n+/)
    .map((l) => l.trim())
    .filter(Boolean)
    .slice(0, 12);

  return lines.map((line, idx) => {
    const match = line.match(/^([^：:]{1,8})[：:]\s*(.+)$/);
    if (match) {
      const speakerRaw = match[1].trim();
      const text = match[2].trim();
      const isMe = /^(我|本人|me|自己)$/i.test(speakerRaw);
      return {
        id: idx,
        speaker: isMe ? '我' : speakerRaw,
        isMe,
        text,
      };
    }
    // Alternate speakers if user pasted raw lines without prefixes
    const isMe = idx % 2 === 0;
    return {
      id: idx,
      speaker: isMe ? '我' : '对方',
      isMe,
      text: line,
    };
  });
}

async function tryOptionalLlmForensics(rawChat, tone) {
  const cfg = getLlmConfig();
  if (!cfg?.apiKey?.trim()) return null;
  const toneDesc =
    tone === 'roast'
      ? '极度毒舌但精准好笑的闺蜜/毒舌法医口吻'
      : tone === 'crazy'
      ? '互联网发疯文学+高情商反杀口吻'
      : '冷静客观的顶级心理法医口吻';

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
        response_format: { type: 'json_object' },
        messages: [
          {
            role: 'system',
            content: `你是全网爆火的「AI 毒舌聊天显微镜与嘴替法医」。请用${toneDesc}分析用户发来的真实聊天记录。必须返回严格JSON：{"stamp":"4-8字红章结论","sincerity":0-100数字,"pieIndex":0-100画饼或敷衍指数,"selfRespect":0-100我的底线守卫分,"riskLabel":"风险评级","verdict":"一句25字以内极毒舌/扎心适合截图发小红书的判词","lineDecodes":[{"idx":0,"tag":"4字标签","severity":"danger|warn|safe","decode":"一句人话潜台词翻译"}],"replies":[{"style":"高情商拿捏","text":"可直接复制发送的回复"},{"style":"体面止损","text":"可直接复制发送的回复"},{"style":"发疯已读乱回","text":"可直接复制发送的回复"}],"deepPlan":["深度反杀第1步","第2步","第3步"]}`,
          },
          { role: 'user', content: rawChat },
        ],
      }),
    });
    if (!res.ok) return null;
    const data = await res.json();
    const content = data?.choices?.[0]?.message?.content;
    return content ? JSON.parse(content) : null;
  } catch {
    return null;
  }
}

export async function analyzeChatForensics(rawChat, tone = 'roast') {
  const parsed = parseChatLines(rawChat);
  if (parsed.length === 0) return null;

  // Attempt live LLM if user configured API key
  const llm = await tryOptionalLlmForensics(rawChat, tone);

  // Local genuine NLP heuristic analysis (always available, tailored to the pasted text!)
  let sincerity = 68;
  let pieIndex = 24;
  let selfChars = 0;
  let otherChars = 0;
  let selfHumbleHits = 0;
  let isWorkContext = /老板|工资|涨薪|绩效|项目|加班|合伙|融资|五五分|客户|甲方/.test(rawChat);

  const annotatedLines = parsed.map((line) => {
    if (line.isMe) selfChars += line.text.length;
    else otherChars += line.text.length;

    let matchedRule = null;
    for (const rule of SUBTEXT_RULES) {
      if (rule.regex.test(line.text)) {
        if (rule.isSelf && !line.isMe) continue;
        matchedRule = rule;
        break;
      }
    }

    if (matchedRule) {
      if (matchedRule.isSelf) selfHumbleHits += 1;
      else {
        sincerity += matchedRule.scoreDelta;
        pieIndex += matchedRule.pieDelta;
      }
      return {
        ...line,
        tag: matchedRule.tag,
        severity: matchedRule.severity,
        decode: matchedRule.decode,
      };
    }

    // Dynamic fallback per line based on length & punctuation
    if (!line.isMe && line.text.length <= 5) {
      sincerity -= 10;
      pieIndex += 10;
      return {
        ...line,
        tag: '低能耗敷衍',
        severity: 'warn',
        decode: '人话翻译：回复字数少于 5 个字，属于“打发式已读”，情绪投入接近于零。',
      };
    }

    if (line.isMe && line.text.length > 26) {
      return {
        ...line,
        tag: '小作文输出',
        severity: 'warn',
        decode: '自查提示：你输出了高浓度解释和情绪，而对方只用极低成本就能拿捏你的节奏。',
      };
    }

    return {
      ...line,
      tag: line.isMe ? '你的出牌' : '中性试探',
      severity: 'neutral',
      decode: line.isMe
        ? '你正在主动推进话题，注意观察对方是否给出等量回应。'
        : '表面客套，缺乏实质承诺，建议继续观望行动而非听漂亮话。',
    };
  });

  // Length asymmetry penalty (classic "热脸贴冷屁股" detector)
  const ratio = otherChars > 0 ? selfChars / otherChars : 1.5;
  if (ratio > 1.45) {
    sincerity -= 12;
    pieIndex += 10;
  }

  sincerity = Math.max(8, Math.min(94, Math.round(sincerity)));
  pieIndex = Math.max(12, Math.min(99, Math.round(pieIndex)));
  const selfRespect = Math.max(18, Math.min(95, Math.round(82 - selfHumbleHits * 18 - (ratio > 1.5 ? 16 : 0))));

  // Merge LLM overrides if available
  if (llm) {
    const mergedLines = annotatedLines.map((l) => {
      const found = Array.isArray(llm.lineDecodes)
        ? llm.lineDecodes.find((d) => Number(d.idx) === l.id)
        : null;
      return found
        ? { ...l, tag: found.tag || l.tag, severity: found.severity || l.severity, decode: found.decode || l.decode }
        : l;
    });
    return {
      source: 'llm',
      isWorkContext,
      caseNo: `KF-${String(Date.now()).slice(-6)}`,
      stamp: llm.stamp || '高危预警 · 建议清醒',
      sincerity: Number(llm.sincerity ?? sincerity),
      pieIndex: Number(llm.pieIndex ?? pieIndex),
      selfRespect: Number(llm.selfRespect ?? selfRespect),
      riskLabel: llm.riskLabel || (pieIndex >= 70 ? '红色高危' : '黄色警戒'),
      verdict: llm.verdict,
      lines: mergedLines,
      replies: Array.isArray(llm.replies) && llm.replies.length ? llm.replies : buildReplies(isWorkContext, tone),
      deepPlan: Array.isArray(llm.deepPlan) && llm.deepPlan.length ? llm.deepPlan : buildDeepPlan(isWorkContext),
    };
  }

  // Tone-tailored dynamic verdicts
  let stamp = '含金量偏低 · 建议止损';
  let verdict = '';
  if (isWorkContext) {
    if (pieIndex >= 75) {
      stamp = '含饼量超标 · 速跑';
      verdict =
        tone === 'roast'
          ? `这饼画得比你家锅盖还大（含饼量 ${pieIndex}%），信一句算你白打工一年。`
          : tone === 'crazy'
          ? `鉴定完毕：TA 的格局是让你免费当牛马，建议立刻已读乱回、骑驴找马。`
          : `对话中承诺全部落于无期限未来，当下无任何可量化回报，属于典型零成本画饼。`;
    } else {
      stamp = '条件模糊 · 必须落纸';
      verdict = '对方把风险留给你、把收益放嘴上，一切没写进合同/日期的承诺均按 0 元估值。';
    }
  } else {
    if (sincerity <= 38) {
      stamp = '恋爱脑三级 · 立刻撤资';
      verdict =
        tone === 'roast'
          ? `你发小作文 TA 复读机，含金量仅 ${sincerity}%，别再给不爱你的人当免费情绪客服了。`
          : tone === 'crazy'
          ? `对方正在用 2 块钱的敷衍吊着你 200 万的真心，建议立刻撤回卑微、反手拉黑静音。`
          : `双方投入严重失衡（你的字数密度是对方的 ${ratio.toFixed(1)} 倍），对方处于明显低优先级回避态。`;
    } else if (pieIndex >= 65) {
      stamp = '回避拉扯 · 别先低头';
      verdict =
        tone === 'roast'
          ? `TA 擅长把问题甩成“你太敏感”，你一退让，TA 就顺理成章继续摆烂。`
          : `核心矛盾被对方用情绪转移回避了，此时你越解释，对方掌控权越高。`;
    } else {
      stamp = '信号模糊 · 控仓观察';
      verdict = '目前诚意度处于临界值，停止单方面热启动，把球踢回去看 TA 72 小时内的真实动作。';
    }
  }

  return {
    source: 'local',
    isWorkContext,
    caseNo: `KF-${String(Date.now()).slice(-6)}`,
    stamp,
    sincerity,
    pieIndex,
    selfRespect,
    riskLabel: pieIndex >= 70 || sincerity <= 40 ? '红色高危' : '黄色警戒',
    verdict,
    lines: annotatedLines,
    replies: buildReplies(isWorkContext, tone),
    deepPlan: buildDeepPlan(isWorkContext),
  };
}

function buildReplies(isWork, tone) {
  if (isWork) {
    return [
      {
        style: '高情商拿捏（把饼落成日期）',
        text: '明白您的长远规划，我也非常看好这个方向。为了方便我全力冲刺，咱们把具体的调薪/分成触发节点用邮件确认一下，我心里更有底，干起来也更猛！',
      },
      {
        style: '体面止损（守住底线）',
        text: '感谢认可，不过目前我个人生活成本和投入精力都比较紧张，还是希望先明确当下的回报机制，咱们对齐好边界再推进会更长久。',
      },
      {
        style: tone === 'crazy' ? '发疯已读乱回（魔法对轰）' : '反将一军（清醒破饼）',
        text: '太好了！那我也给咱们画个蓝图：等明年预算批下来那天，我立刻开启 200% 拼命模式，今年咱们就先按现有薪资标准保质保量走流程~',
      },
    ];
  }
  return [
    {
      style: '高情商拿捏（优雅抽离）',
      text: '没事，你先忙你的正事～我也正好约了朋友这周出去玩，等哪天咱俩都刚好有空再说呀。',
    },
    {
      style: '体面止损（收回主动权）',
      text: '看得出来你最近确实精力顾不上，我也不想互相消耗。这段时间你先处理好自己的节奏，我就不打扰啦。',
    },
    {
      style: '发疯已读乱回（打破拿捏）',
      text: '好的收到，已为您登记【佛系候补名单】，祝您忙成世界首富，我先去享受不被敷衍的快乐生活了👋',
    },
  ];
}

function buildDeepPlan(isWork) {
  if (isWork) {
    return [
      '第 1 步（止血）：从今天起停止无偿超额透支，把核心产出留痕沉淀成你自己的作品集/筹码。',
      '第 2 步（试探底牌）：用上面的「高情商落日期」话术测试对方——凡是拒绝写明时间节点的人，100% 没打算兑现。',
      '第 3 步（反杀退路）：本周内暗中接触 2 个外部机会或副业询单，当你手握 Plan B 时，你的谈判气场会瞬间反转。',
    ];
  }
  return [
    '第 1 步（断供 72 小时）：彻底停止解释、停止发“没事没事”、停止深夜复盘。让对方第一次感受到“再敷衍你真的会走”。',
    '第 2 步（展示高价值生活）：朋友圈发一条轻松开心、完全不提及 TA 的高颜值动态（不屏蔽、不阴阳怪气）。',
    '第 3 步（听其言观其行）：如果对方重新主动，只回应具体邀约（定时间地点），继续空口“在忙/想你”直接微笑已读。',
  ];
}
