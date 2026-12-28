import React, { useState } from 'react';
import { Flame, Video, ShieldAlert, Copy, Check } from 'lucide-react';

const PLAYBOOKS = [
  {
    id: 'video',
    label: '1. 产品即短视频（零拍摄）',
    icon: Video,
    summary: '抛弃口播念稿！直接打开「K线人生」点【5秒爆款录屏回放】，把 K 线暴跌→触底→主升浪暴拉的动态录屏直接发抖音/视频号。',
    cards: [
      {
        title: '抖音 / 视频号 7 秒极速录屏模板（实测完播率最高）',
        body: `【画面 0-2秒】直接开录「5秒爆款录屏回放」：K线一路绿跌停，字幕大字：“98年打工人前两年怎么这么背？”\n【画面 2-5秒】突然红柱放量暴拉弹出「🔥 主升浪」标志 + 股市叮咚声，字幕：“结果 2027 直接给我拉出主升浪？！”\n【画面 5-7秒】停在 2026 操盘评级页（无二维码！），字幕：“评论区报你的出生年，我抽 20 个帮你跑大盘”\n【核心逻辑】绝不放二维码，靠评论区互动把视频推上 10 万+ 播放，再借品牌词「K线人生」收割搜一搜自然流量。`,
      },
      {
        title: '双人 K 线叠加 PK 挑战视频（撬动情侣 / 合伙人互相 @）',
        body: `【画面】把两个人的年份 K 线叠加在同一张图上，出现金色曲线和红绿柱交叉。\n【文案】“测了下我和发小/对象的走势叠加：好家伙，我跌停那年刚好他暴涨，难怪是天生风险对冲搭子！”\n【评论区自导钩子】置顶自评：“把你对象/搞钱搭子的年份打在下面，看看你俩哪年黄金交叉？”`,
      },
    ],
  },
  {
    id: 'debate',
    label: '2. 毒舌检疫单引爆争议（小红书）',
    icon: Flame,
    summary: '小红书早就限流“占卜封面 + 扣 111”了！2026 年爆款靠【真实聊天截图 + 纸质法医检疫单】制造评论区吵架与情绪宣泄。',
    cards: [
      {
        title: '小红书爆款图文：把老板画饼/暧昧对象送进 AI 显微镜',
        body: `【图1】真实微信聊天截屏（马赛克头像），红圈圈出“最近好忙 / 明年给你涨薪”。\n【图2】直接用本工具导出的【无码纸质检疫单】（带红色倾斜印章「含饼量超标 · 速跑」或「恋爱脑三级 · 立刻撤资」）。\n【图3】截取 3 句「发疯已读乱回」嘴替回复。\n【标题】笑死我了！让 AI 给暧昧对象聊天记录做“法医鉴定”，它直接判我恋爱脑晚期🤣\n【正文】本来还在内耗他是不是真忙，结果 AI 一句一句给我翻译成人话，骂得我当场清醒……最后那句嘴替回复我差点手滑发出去！姐妹们你们觉得 AI 判得狠不狠？`,
      },
      {
        title: '为什么绝不放二维码、不叫人扣 111？',
        body: `1. 无码检疫单在小红书被识别为“高质量原创吐槽笔记”，系统会给自然推荐流量，而不是广告限流。\n2. 评论区自然会有人问“这是什么软件/在哪测的”，你用小号或置顶轻描淡写回一句「搜 K线人生 / 毒舌聊天法医 就有」，转化率比硬广高 5 倍且零封号风险。`,
      },
    ],
  },
  {
    id: 'monetize',
    label: '3. 2026 高复购与合规变现闭环',
    icon: ShieldAlert,
    summary: '把玄学从“一锤子 9.9 买卖”升级为“免费 K 线拉新 → 高频嘴替复访 → 深度剧本/实体潮玩高毛利变现”。',
    cards: [
      {
        title: '三层变现阶梯（完全规避微信迷信与 iOS 虚拟支付死穴）',
        body: `• 第一层（免费拉新引擎）：K 线大盘 + 5秒录屏 + 好友叠加 PK，零门槛疯狂裂变。\n• 第二层（高频刚需付费 ¥9.9–¥29.9）：用户每次吵架/暧昧/谈薪都回来贴聊天记录，卖「10 轮定制反杀话术包」或「逐季操盘避坑指南」（心理沟通/决策咨询类目，安全合规）。\n• 第三层（高毛利实物后端 ¥99–¥299）：在 K 线大盘底部或检疫单末尾，结合用户当前状态推出「物理情绪周边」——如“涨停红运手串 / 防画饼桌面摆件 / NFC 碰一碰每日大盘能量牌”，走正规电商发货，彻底绕开虚拟支付限制！`,
      },
    ],
  },
];

export default function TrafficStudio() {
  const [active, setActive] = useState('video');
  const [copiedKey, setCopiedKey] = useState('');

  const current = PLAYBOOKS.find((p) => p.id === active) || PLAYBOOKS[0];

  const copyBody = (k, text) => {
    navigator.clipboard?.writeText(text);
    setCopiedKey(k);
    setTimeout(() => setCopiedKey(''), 1800);
  };

  return (
    <div className="ts-wrap">
      <div className="ts-head">
        <h2>2026 非传统爆款流量作战台</h2>
        <p>彻底抛弃“微商二维码海报 + 评论区扣 111”，改用【产品即短视频 + 毒舌争议截图 + 无码自然搜索】打法。</p>
      </div>

      <div className="ts-tabs">
        {PLAYBOOKS.map((p) => {
          const Icon = p.icon;
          return (
            <button
              key={p.id}
              type="button"
              className={`ts-tab ${active === p.id ? 'ts-tab-on' : ''}`}
              onClick={() => setActive(p.id)}
            >
              <Icon size={14} /> {p.label}
            </button>
          );
        })}
      </div>

      <div className="ts-summary">{current.summary}</div>

      <div className="ts-cards">
        {current.cards.map((c, idx) => (
          <div key={idx} className="ts-card">
            <div className="ts-card-top">
              <strong>{c.title}</strong>
              <button
                type="button"
                className="adm-btn"
                onClick={() => copyBody(`${active}-${idx}`, c.body)}
              >
                {copiedKey === `${active}-${idx}` ? <Check size={13} /> : <Copy size={13} />}
                {copiedKey === `${active}-${idx}` ? '已复制' : '复制'}
              </button>
            </div>
            <pre className="ts-pre">{c.body}</pre>
          </div>
        ))}
      </div>
    </div>
  );
}
