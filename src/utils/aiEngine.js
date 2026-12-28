const API_CONFIG_KEY = 'ai_fortune_ab_llm_config';

export function getLlmConfig() {
  try {
    const raw = localStorage.getItem(API_CONFIG_KEY);
    return raw ? JSON.parse(raw) : { baseUrl: 'https://api.deepseek.com/v1', apiKey: '', model: 'deepseek-chat' };
  } catch {
    return { baseUrl: 'https://api.deepseek.com/v1', apiKey: '', model: 'deepseek-chat' };
  }
}

export function saveLlmConfig(cfg) {
  localStorage.setItem(API_CONFIG_KEY, JSON.stringify(cfg));
}

async function callOptionalLlm(systemPrompt, userPrompt) {
  const cfg = getLlmConfig();
  if (!cfg.apiKey || !cfg.apiKey.trim()) return null;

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
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
        temperature: 0.75,
        response_format: { type: 'json_object' },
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

function hashSeed(str) {
  let h = 0;
  for (let i = 0; i < str.length; i += 1) {
    h = (h * 31 + str.charCodeAt(i)) >>> 0;
  }
  return h;
}

export async function generateVersionAReport(input) {
  const { stage, myVibe, otherVibe, mySign, otherSign, question } = input;
  const seed = hashSeed(`${stage}-${myVibe}-${otherVibe}-${mySign}-${otherSign}-${question}`);

  const llm = await callOptionalLlm(
    '你是一个现代关系心理学与性格动力学分析师（严格遵守中国互联网合规要求，不使用任何算命/占卜/封建迷信词汇）。请返回严格JSON格式：{"score": 68-96之间的整数, "sync": 60-98整数, "safety": 55-95整数, "complement": 60-98整数, "archetype": "4-8字关系原型标签", "publicInsight": "100字左右温和犀利的显性相处洞察", "hiddenThought": "120字左右对方内心真实防御与想法", "actionPlan": ["行动建议1", "行动建议2", "行动建议3"], "shareQuote": "一句适合发朋友圈或小红书的15-25字扎心金句"}',
    `关系阶段：${stage}；我的性格倾向：${myVibe}（${mySign}）；对方性格倾向：${otherVibe}（${otherSign}）；当前困惑：${question || '想知道我们在关系里的真实位置与下一步怎么走'}`
  );
  if (llm && llm.score) return { ...llm, source: 'live_llm' };

  const stageMap = {
    '暧昧拉扯': {
      archetype: '高张力试探型共振',
      publicInsight: `你们之间存在明显的“情绪引力差”。你偏向${myVibe}，在互动中容易因为对方${otherVibe}的节奏而反复复盘细节。现阶段双方都在等对方先亮出底牌，越想显得体面，越容易错过情绪升温的窗口。`,
      hiddenThought: `对方目前对你有明显好感，但内心存在“怕投入后失控”的防御机制。Ta偶尔的忽冷忽热并非厌倦，而是在评估你是否能接住Ta真实的脆弱面。`,
      actions: [
        '停止连续追问式聊天，把主动权换成“分享一个具体生活切片 + 留白”。',
        '本周制造一次 45 分钟以内的线下低压力见面（咖啡/散步），用线下微表情打破文字猜测。',
        '给这段关系设一个 14 天观察边界：只看对方实际行动，不替对方的沉默找借口。',
      ],
      quote: '所有暧昧里的犹豫，本质上都是两个骄傲的人在等对方先低头。',
    },
    '热恋升温': {
      archetype: '互补型能量同频',
      publicInsight: `你们在当下处于高浓度多巴胺共振期，${myVibe}与${otherVibe}形成了很强的彼此吸引。但需要注意的是，你们对“安全感”的表达语言并不同频，一方重陪伴，另一方重空间。`,
      hiddenThought: `对方其实比表现出来的更在意这段关系的长期稳定性，只是习惯用轻松玩笑掩饰对未来不确定性的担忧。Ta很看重你对日常承诺的兑现度。`,
      actions: [
        '趁状态好时建立一个“不带情绪的每周小复盘”习惯，聊开心也聊边界。',
        '记住对方的核心充电方式：如果Ta偏内向，冲突后先给 2 小时冷静空间再拥抱。',
        '一起完成一件需要协作的小事（如短途旅行规划），提前测试长期抗压默契。',
      ],
      quote: '真正舒服的关系，是连沉默都不会觉得尴尬的能量同频。',
    },
    '冷战僵持': {
      archetype: '防御镜像型内耗',
      publicInsight: `当前僵持的核心并不是表面争执的那件小事，而是双方都触发了“不被理解”的防御模式。你越希望立刻讲清对错，${otherVibe}特质的对方越倾向于用回避来保护自己。`,
      hiddenThought: `对方此刻同样在刷手机等你的信号，但自尊心和怕再次陷入无休止辩论的恐惧按住了Ta。Ta真正想听的不是“谁错了”，而是“我还想和你站在一边”。`,
      actions: [
        '暂停长篇大论小作文，发一句低防御破冰：“刚才我情绪有点急，但我更在乎我们。”',
        '把“你总是……”换成“当我看到……时，我有点担心……”，降低对方对抗本能。',
        '如果冷战超过 72 小时，直接发起一次“只谈感受不翻旧账”的 15 分钟语音。',
      ],
      quote: '冷战里没有赢家，先递台阶的人，往往才是握住关系主导权的人。',
    },
    '想测复合': {
      archetype: '未完结执念型回响',
      publicInsight: `分开后你之所以频频回望，是因为这段关系结束在“情绪未完成态”。你的${myVibe}特质让你记住了最高光的瞬间，而自动过滤了当初消耗彼此的底层结构问题。`,
      hiddenThought: `对方并没有彻底忘记你，但对“重蹈覆辙”有极强的心理阴影。如果只是带着原来的相处模式回去，Ta大概率会再次退缩；只有看见你真实的变化，Ta才会重新评估。`,
      actions: [
        '先做 21 天“低存在感蜕变”：把朋友圈和日常重心拉回自己身上，停止视奸动态。',
        '如果一定要联系，借一个具体且无压力的由头（物品归还/专业请教），不谈感情只展示松弛感。',
        '写下当初分手的 3 个真实原因，确认其中至少 2 个现在已有新解法，再决定是否推进。',
      ],
      quote: '好的复合不是回到过去，而是两个升级后的人重新认识彼此。',
    },
  };

  const base = stageMap[stage] || stageMap['暧昧拉扯'];
  const score = 74 + (seed % 21);
  const sync = 70 + ((seed >> 3) % 26);
  const safety = 65 + ((seed >> 5) % 28);
  const complement = 72 + ((seed >> 7) % 24);

  return {
    score,
    sync,
    safety,
    complement,
    archetype: base.archetype,
    publicInsight: base.publicInsight,
    hiddenThought: base.hiddenThought,
    actionPlan: base.actions,
    shareQuote: base.quote,
    source: 'local_engine',
  };
}

export async function generateVersionBReport(input) {
  const { focus, pressure, dilemma } = input;
  const seed = hashSeed(`${focus}-${pressure}-${dilemma}`);

  const llm = await callOptionalLlm(
    '你是一个理性犀利的现代职场与个人商业决策参谋（结合优势心理学与认知博弈，严格遵守中国互联网合规要求，不使用封建迷信词汇）。请返回严格JSON：{"winRate": 55-92整数, "energyTag": "4-6字今日能量状态", "yi": "宜做的1件事（8字内）", "ji": "忌做的1件事（8字内）", "diagnosis": "100字左右一针见血的卡点诊断", "counterIntuitive": ["反常识建议1", "反常识建议2", "反常识建议3"], "dailySignQuote": "适合发朋友圈的一句搞钱/清醒金句"}',
    `核心议题：${focus}；当前压力/约束：${pressure}；具体纠结：${dilemma || '想突破当前瓶颈，不知道该冲还是该稳'}`
  );
  if (llm && llm.winRate) return { ...llm, source: 'live_llm' };

  const focusMap = {
    '副业搞钱': {
      energyTag: '聚焦验证期',
      yi: '先卖后做小闭环',
      ji: '闭门打磨三个月',
      diagnosis: `你在“${focus}”上最大的问题不是能力不够，而是在「${pressure}」的约束下，容易用“准备阶段”掩盖对被拒绝的恐惧。市场从不奖励最完整的方案，只奖励最快触达真实买单者的最小产品。`,
      tips: [
        '反常识建议 1：本周别再学新工具，直接找 5 个精准潜在用户，把方案口头/图文卖一遍，看谁愿意先付定金或留微信。',
        '反常识建议 2：砍掉 80% 附加功能，只留 1 个最痛的单点痛点作为“尖刀钩子”。',
        '反常识建议 3：把你的探索过程直接写成小红书/即刻笔记（Build in Public），让流量和产品同步长出来。',
      ],
      quote: '搞钱的第一性原理：先拿到 1 个真实用户的正反馈，再谈系统化放大。',
    },
    '跳槽转行': {
      energyTag: '杠杆切换期',
      yi: '带作品集直接聊',
      ji: '裸辞盲目海投',
      diagnosis: `面对「${pressure}」，单纯靠海投简历已经进入低效内卷。你的核心胜率在于把过去经验重构为“能直接解决新岗位什么问题”的增量价值，而不是按旧岗位头衔找下家。`,
      tips: [
        '反常识建议 1：不要等简历完美再投，先约 3 个目标行业的在职人做 20 分钟信息访谈，摸清真实用人暗规则。',
        '反常识建议 2：花一个周末做出 1 份针对目标公司的“1页纸业务诊断/优化Demo”，跳过 HR 直达业务负责人。',
        '反常识建议 3：算清现金流安全垫底线，保留至少 6 个月退路再做不可逆动作。',
      ],
      quote: '职业跃迁的本质，是用旧能力去打一个新赛道的信息差。',
    },
    '项目抉择': {
      energyTag: '断舍离窗口',
      yi: '砍掉低ROI枝节',
      ji: '同时开三条战线',
      diagnosis: `在「${pressure}」状态下同时犹豫多个选项，会严重稀释你的单位时间产出。目前最缺的不是更多信息，而是一个“可逆与不可逆”的止损框架。`,
      tips: [
        '反常识建议 1：给每个备选项目设定“14天最小验证门槛”，14 天拿不到关键信号立刻下线，不留恋沉没成本。',
        '反常识建议 2：选那个“即使失败也能给你留下可复用资产（流量/代码/人脉）”的选项。',
        '反常识建议 3：今天下午清空一个半天，专门列“不做什么清单”，把精力锁死在第一顺位。',
      ],
      quote: '小团队最大的护城河不是全能，而是敢于放弃看似不错的次优解。',
    },
    '主业突破': {
      energyTag: '破局蓄力期',
      yi: '向上对齐关键指标',
      ji: '低头感动自己',
      diagnosis: `你陷入了“做了很多苦劳，但汇报和回报不匹配”的瓶颈。在「${pressure}」环境下，决定升职加薪或话语权的从来不是工作时长，而是你是否站在核心业务流的关键卡位上。`,
      tips: [
        '反常识建议 1：每周花 10% 时间把隐形工作“结构化显性化”，用数据周报替代口头忙碌。',
        '反常识建议 2：主动认领一个老板头疼但别人不敢接的跨部门脏活，把它做成你的代表作。',
        '反常识建议 3：建立下班后 1 小时的“个人资产时间”，不把所有筹码押在单一雇主身上。',
      ],
      quote: '职场里最贵的不是勤奋，而是不可替代的确定性。',
    },
  };

  const base = focusMap[focus] || focusMap['副业搞钱'];
  const winRate = 64 + (seed % 25);

  return {
    winRate,
    energyTag: base.energyTag,
    yi: base.yi,
    ji: base.ji,
    diagnosis: base.diagnosis,
    counterIntuitive: base.tips,
    dailySignQuote: base.quote,
    source: 'local_engine',
  };
}

export async function generateVersionBFollowup(question, context) {
  const cfg = getLlmConfig();
  if (cfg.apiKey && cfg.apiKey.trim()) {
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
          messages: [
            {
              role: 'system',
              content:
                '你是用户的理性AI决策参谋，语言直接、不讲废话、不搞迷信，每次回答控制在150字以内，给出具体可执行的下一步。',
            },
            {
              role: 'user',
              content: `背景：${context.focus}，压力：${context.pressure}。用户追问：${question}`,
            },
          ],
          temperature: 0.7,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        const text = data?.choices?.[0]?.message?.content;
        if (text) return text;
      }
    } catch {
      // fallback to local
    }
  }

  return `针对你问的「${question}」，在当前「${context.focus}」阶段最忌讳等万事俱备。建议拆成今天就能完成的 30 分钟动作：1）写出最坏情况的止损线；2）先找 1 个外部真实反馈（发一条测试内容或私信 1 个目标用户）；3）今晚复盘结果而不是继续空想。`;
}
