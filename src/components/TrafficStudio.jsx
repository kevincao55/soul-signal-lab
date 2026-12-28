import React, { useState } from 'react';
import { Flame, Video, ShieldAlert, Copy, Check } from 'lucide-react';

const PLAYBOOKS = [
  {
    id: 'video',
    label: '1. 出金炸裂 3 秒短视频（抖音 / 视频号）',
    icon: Video,
    summary: '抛弃传统口播！直接录屏「按住星核 → 鎏金粒子向指尖坍缩 → 金光炸裂出 3D 倾斜反光本命卡」，自带抽卡级前 3 秒视觉冲击。',
    cards: [
      {
        title: '抖音 / 视频号 8 秒高完播录屏模板',
        body: `【0-3秒 视觉钩子】录屏手指按住金色星核，全屏 200 颗金沙粒子疯狂向中间坍缩 + 颂钵空灵升调音效。\n【3-5秒 出金爽点】金光炸裂瞬间弹出「庚金命 · 剑锋金」3D 烫金流光卡，手指微微倾斜展示金属反光，再轻触 180° 翻转露出 2024—2030 真实干支流年曲线。\n【5-8秒 评论区破冰】大字：“它居然直接算出我 2024 甲辰年特别煎熬，2027 直接主升大运？！”\n【导流方式】绝不贴二维码，评论区自然会问“在哪测的”，靠品牌词「观象神谕」吃自然搜一搜流量。`,
      },
    ],
  },
  {
    id: 'synergy',
    label: '2. 「谁旺谁 · 谁克谁」群聊核裂变（微信 / 小红书）',
    icon: Flame,
    summary: '比普通“心理合盘”狠 10 倍的基因级话题：用真实天干五合与五行生克算出你和对象/老板/合伙人到底是谁在滋养谁、谁在消耗谁！',
    cards: [
      {
        title: '小红书爆款晒卡图文模板（无码高级美学）',
        body: `【图1】直接保存本工具导出的【无码 3:4 烫金本命壁纸】（墨玉绿/朱砂红/月白蓝高颜值卡片，完全不显微商土味）。\n【图2】截取「五行合盘」页面里“你（甲木）× TA（庚金）· 谁克谁能量天平条”与毒舌结论。\n【标题】救命！用真实干支测出我和暧昧对象是「丙辛合」难怪怎么都断不掉🔮\n【正文】本来以为又是瞎编的测试，结果一输入公历生日直接把我的真实日主和纳音全算准了……最绝的是测出我俩五行互补，难怪每次我焦虑只要找他聊两句就稳了！姐妹们快测测你是什么日主？`,
      },
    ],
  },
  {
    id: 'monetize',
    label: '3. 合规高毛利变现闭环',
    icon: ShieldAlert,
    summary: '真实五行喜用神（如“命盘喜补水 / 旺运色月白银”）天然无缝衔接高毛利实体潮玩与深度 AI 咨询。',
    cards: [
      {
        title: '三层变现模型（零虚拟支付与迷信审核死穴）',
        body: `• 第一层（免费刷屏拉新）：真实三柱起盘 + 3D 烫金流光卡 + 2024–2030 流年星轨 + 无码本命壁纸。\n• 第二层（高意向冲动付费 ¥9.9–¥29.9）：「问 AI 命理师」无限深度对话（接入 DeepSeek API 成本极低，单客毛利超 95%）。\n• 第三层（高毛利实物后端 ¥129–¥399）：翻卡背面已自然给出「命盘喜补某五行 + 旺运色」，可直接挂接对应色系的「新中式水晶手串 / NFC 碰一碰神谕能量牌」，走正规电商完美变现。`,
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
        <h2>观象神谕 · 2026 流量与变现作战台</h2>
        <p>靠“抽卡级视觉震撼 + 真实干支精准感 + 谁旺谁/谁克谁社交冲突”拿自然流量，彻底告别二维码微商套路。</p>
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
