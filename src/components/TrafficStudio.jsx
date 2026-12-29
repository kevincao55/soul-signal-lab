import React, { useState } from 'react';
import { Flame, Video, ShoppingBag, Copy, Check } from 'lucide-react';

const PLAYBOOKS = [
  {
    id: 'target',
    label: '1. 为什么先打 00后/10后 女生？（转化率最高）',
    icon: Flame,
    summary: '16–25 岁一二线及新一线女生（大学生/职场新人）是中国情绪消费、盲盒（泡泡玛特）、谷子、水晶与轻运势赛道付费转化率与自发晒图率双第一的人群！',
    cards: [
      {
        title: '核心转化心理密码（彻底抛弃“算命工具”视角）',
        body: `1. 拒绝老气：00后/10后看到黑底铜钱、周易古文第一反应是“我爸妈才会点的东西”；看到奶油糖果风 3D 盲盒手办 + 撕拉链拆盒，瞬间进入“泡泡玛特/小马宝莉拆卡”多巴胺状态。\n2. 情绪代糖 + 零社交压力：电子守护灵（暴富奶茶猫 / 社恐水晶水母 / 发疯厌世兔）不仅能吸欧气，还能戳脸撒娇、喂糖充能，带来极强每日复访黏性。\n3. 零审核封号风险：全套产品形态是「潮玩盲盒 + 电子宠物 + 闺蜜拍立得」，微信小程序、小红书、抖音 100% 合规通过！`,
      },
    ],
  },
  {
    id: 'viral',
    label: '2. 00后/10后 刷屏短视频 & 小红书打法',
    icon: Video,
    summary: '不需要写干巴巴脚本！直接录屏「摇盒听手感 → 用透视卡排除 → 手指滋啦划开拉链 → 彩纸炸裂蹦出 1.8% 隐藏款极光龙猫」发抖音/小红书！',
    cards: [
      {
        title: '小红书 / 抖音 7 秒爆款拆盒录屏模板',
        body: `【0-3秒】录屏疯狂点盲盒摇晃听线索，弹出“高概率是 1.8% 隐藏款”，手指慢动作划开红色虚线拉链！\n【3-7秒】彩纸炸裂蹦出【欧皇极光龙猫】，狂戳它小脸蛋触发星星眼和“许的愿宇宙已插队”气泡！\n【标题】救命！一发入魂拆出 1.8% 隐藏款电子守护灵，戳它还会发疯撒娇🤣\n【评论区自发裂变】年轻人天然爱接欧气（评论区会刷满“接接接！”“在哪拆的！”），自然承接搜一搜流量，再用「邀闺蜜拍双人拍立得送 1 张拆盒券」滚出指数裂变。`,
      },
    ],
  },
  {
    id: 'monetize',
    label: '3. 三级高毛利变现闭环（奶茶钱冲动付 + 实体谷子）',
    icon: ShoppingBag,
    summary: '比卖“9.9算命报告”转化高 5 倍的变现结构：虚拟端盒券（¥6.9） + 实体 NFC 碰一碰吧唧/亚克力挂件（¥19.9–¥39.9）！',
    cards: [
      {
        title: '00后/10后 最顺滑的掏钱链路',
        body: `• 第一层（免费拉新 + 裂变）：送 3 张免费拆盒券；券用完后“发给 1 位闺蜜合拍双人拍立得”即可再领免费券。\n• 第二层（¥6.9 冲动付费）：冲刺 1.8% 隐藏款或集齐 4 只图鉴时，花一杯奶茶三分之一的钱买 3 连抽/透视卡，转化极其丝滑。\n• 第三层（实体谷子暴利变现 ¥19.9–¥39.9）：用户抽到心头好守护灵后，直接把虚拟手办定制成「实体 NFC 碰一碰好运吧唧 / 痛包亚克力挂件」（1688 成本仅 3–5 元！），走正规电商发货，彻底绕开 iOS 虚拟支付限制！`,
      },
    ],
  },
];

export default function TrafficStudio() {
  const [active, setActive] = useState('target');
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
        <h2>LUCKBOX · 00后 / 10后 盲盒增长与谷子变现台</h2>
        <p>精准切入中国情绪消费转化率最高的 16–25 岁年轻群体：云拆盲盒 + 活体电子宠物 + 闺蜜拍立得 + 实体 NFC 谷子。</p>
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
