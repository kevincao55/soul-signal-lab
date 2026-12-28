import React, { useState } from 'react';
import { Flame, Video, ShieldAlert, Copy, Check } from 'lucide-react';

const PLAYBOOKS = [
  {
    id: 'video',
    label: '1. 物理摇铜钱 6 秒大片（抖音 / 视频号）',
    icon: Video,
    summary: '不用拍真人、不用剪辑！直接开手机录屏：手指上划把 3 枚鎏金方孔古钱抛向空中，听着清脆金属碰撞声落地弹跳出火花、实时点亮六爻炸出「火天大有 · 上上大吉」。',
    cards: [
      {
        title: '抖音 / 视频号 前 3 秒锁眼录屏模板',
        body: `【0-3秒】手指一划，三枚 3D 铜钱在黑金石案上腾空翻滚、叮当作响弹跳出火星，上方金色爻线逐根燃亮。\n【3-6秒】第三掷落地瞬间青铜古钟响起，炸出「周易第 14 卦 · 火天大有 · 上上大吉」，大师实时流式打出扎心断语。\n【评论区钩子】“问了下今年能不能搞到钱，第三掷直接给我摇出上上卦……评论区打下你最纠结的事，我帮你摇一卦！”`,
      },
    ],
  },
  {
    id: 'zeigarnik',
    label: '2. 「缺你补完下半卦」核裂变（微信群 / 情侣）',
    icon: Flame,
    summary: '利用心理学最狠的「蔡格尼克未完成效应」：不是发测完的结果求对方看，而是发一个“还缺你亲手抛 3 次铜钱才能开锁的半个残卦”！',
    cards: [
      {
        title: '微信私聊 / 社群超高打开率话术',
        body: `“我刚起了一卦问咱俩的事，上卦已经定下来了，但它非要你亲手抛 3 次铜钱补完下半卦才能看结果，快帮我点一下！”\n\n为什么比传统合盘链接打开率高 5 倍？\n1. 制造了强烈悬念（不抛看不到结果）；\n2. 物理抛铜钱手感极爽，对方玩完立刻也会给自己和别人发一条残卦链接，形成指数级二传。`,
      },
    ],
  },
  {
    id: 'monetize',
    label: '3. 高频复访与变现设计',
    icon: ShieldAlert,
    summary: '每当纠结“要不要发消息 / 要不要辞职 / 这个项目能不能干”都能回来抛三枚铜钱或抛一枚「决断钱」，把低频算命变成高频决策陪伴。',
    cards: [
      {
        title: '三层商业化路径',
        body: `• 免费拉新：真实物理 3 掷起卦 + 完整 64 卦实时流式解卦 + 3 张交互追问牌 + 双人合卦裂变。\n• 高意向变现：在 ?admin=1 接入 DeepSeek API，解锁无限轮深度解卦追问与定制 90 天行动剧本（¥9.9–¥29.9）。\n• 实体潮玩延伸：结合用户摇出的喜用卦象（如火天大有/地天泰），推出实体黄铜古钱手绳 / NFC 碰一碰电子卦签，走正规电商完全规避虚拟支付限制。`,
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
        <h2>问天机 · 物理交互与未完成效应增长台</h2>
        <p>靠“可听可玩的物理抛铜钱录屏 + 残卦补全裂变 + 活人感大师交互”自然起量。</p>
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
