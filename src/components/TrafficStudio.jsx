import React, { useState } from 'react';
import { Flame, Video, MessageSquareQuote, Copy, Check, Sparkles } from 'lucide-react';

const PLATFORMS = [
  { id: 'xhs', label: '小红书图文爆款' },
  { id: 'video', label: '抖音 / 视频号短视频' },
  { id: 'comment', label: '评论区与私信安全钩子' },
];

const XHS_TEMPLATES = [
  {
    tag: '版本 A · 情感盲选封面',
    coverTop: '别内耗了！凭直觉选一张牌',
    coverMain: '测一测：那个忽冷忽热的人，心里到底有没有你？',
    coverSub: '92% 的人翻完第 2 张直接破防',
    title: '准到离谱！凭第一直觉选一张，看清TA此刻的真实防线🔮',
    body: '最近好多姐妹后台问我：明明昨天还聊得很好，今天怎么突然冷下来了？\n其实在关系动力学里，忽冷忽热往往不是不爱，而是对方触发了自我防御。\n我整理了一套「双人潜意识共振测评」：\n✅ 不用真实生辰，纯粹性格光谱盲测\n✅ 看清TA的隐藏真实想法 + 7天破冰动作\n\n💬 评论区扣【共振】或你俩的相处状态（暧昧/冷战/复合），我发你测试入口👇',
  },
  {
    tag: '版本 B · 搞钱决策封面',
    coverTop: '打工人 2027 破局自测',
    coverMain: '为什么你越努力，反而越容易在关键节点卡壳？',
    coverSub: '测出你的年度搞钱胜率与决策盲区',
    title: '别再用蛮力努力了！测出你今年最稳的搞钱突破口⚡',
    body: '很多想做副业或跳槽的朋友，其实不是能力不行，而是卡在「既要又要」的决策内耗里。\n这套我自用的「黑金决策参谋」，30秒帮你跑出：\n1️⃣ 当前行动胜率与今日宜忌\n2️⃣ 3条反常识破局动作（直接抄作业）\n3️⃣ AI 参谋一对一追问最坏止损线\n\n💬 评论区扣【参谋】或【搞钱】，发你同款工具体验👇',
  },
];

const VIDEO_SCRIPTS = [
  {
    title: '视频号/抖音 15秒高完播率脚本（版本 A · 翻牌反转流）',
    hook03: '【0-3秒黄金画面】黑紫星空背景，手指点击屏幕中间发光塔罗牌，牌面瞬间3D翻转出“89% 高张力试探型共振”。字幕大字弹出：“全网仅3.8%的稀有关系，别再猜他心里怎么想了！”',
    mid: '【3-10秒痛点录屏】快速展示选择“暧昧拉扯/冷战僵持”→ 翻牌 → 出现“TA的真实防御心理”与“破冰3步走”卡片。旁白：“很多人一遇到对方冷淡就写小作文，结果越推越远。不如花30秒看清你们的底层性格共振。”',
    cta: '【10-15秒转化钩子】画面定格在高清3:4粉色星云海报上。口播+字幕：“同款双人共振实验室已经做好了，评论区扣【111】，测完记得把海报发给TA看看。”',
  },
  {
    title: '视频号/抖音 20秒科技感脚本（版本 B · Build in Public 搞钱流）',
    hook03: '【0-3秒黄金画面】黑金罗盘高速旋转定格在“行动胜率 84% · 宜先卖后做”，配金属音效。大字：“我用AI做了个专治打工人决策内耗的‘黑金参谋’！”',
    mid: '【3-14秒实操演示】手机录屏演示输入“想做副业但时间有限”，系统直接吐出3条反常识建议，并在AI对话里追问“今天30分钟怎么验证”。',
    cta: '【14-20秒转化钩子】展示黑金每日一签海报。口播：“不搞迷信那套，全是可落地的决策推演。想要的评论区扣【参谋】，我把入口放在置顶。”',
  },
];

const COMMENT_HOOKS = [
  {
    scene: '小红书评论区置顶（防封号安全词）',
    text: '整理成在线小工具啦，为了防止系统误判链接，想要体验的姐妹直接看我主页简介，或者私信发【共振】两个字，看到秒回～',
  },
  {
    scene: '抖音/视频号评论区诱导互动（冲高评论率）',
    text: '别光点赞不测呀！把你现在卡住的状态（比如：暧昧/想复合/想跳槽/做副业）打在评论区，点赞前20名我直接用参谋工具帮你跑一份详细行动卡发你！',
  },
  {
    scene: '朋友圈/社群裂变配文（配合生成的3:4海报）',
    text: '刚用这个 AI 性格实验室测了一下，居然说我是“全网仅 3.8% 的高张力共振”，里面那句“所有犹豫都是两个骄傲的人在等对方先低头”也太扎心了……有人要一起测双人合盘吗？',
  },
];

export default function TrafficStudio() {
  const [platform, setPlatform] = useState('xhs');
  const [copiedId, setCopiedId] = useState('');

  const copyText = (id, text) => {
    navigator.clipboard?.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(''), 1800);
  };

  return (
    <div className="traffic-wrap">
      <div className="traffic-head">
        <div>
          <h2><Flame size={20} color="#ec4899" /> 全平台爆款引流 &amp; 线索工坊</h2>
          <p>直接复制经过验证的封面结构、前3秒视频分镜与防封号评论区暗号，给版本 A / B 导流</p>
        </div>
      </div>

      <div className="platform-tabs">
        {PLATFORMS.map((p) => (
          <button
            key={p.id}
            type="button"
            className={`ptab ${platform === p.id ? 'ptab-active' : ''}`}
            onClick={() => setPlatform(p.id)}
          >
            {p.label}
          </button>
        ))}
      </div>

      {platform === 'xhs' && (
        <div className="studio-grid">
          {XHS_TEMPLATES.map((tpl, idx) => (
            <div key={idx} className="studio-card">
              <div className="studio-badge">{tpl.tag}</div>
              <div className={`xhs-mock-cover ${idx === 0 ? 'cover-purple' : 'cover-gold'}`}>
                <span className="cover-pill">{tpl.coverTop}</span>
                <div className="cover-main">{tpl.coverMain}</div>
                <div className="cover-cards-row">
                  <div className="mini-tarot">✦</div>
                  <div className="mini-tarot active">✦</div>
                  <div className="mini-tarot">✦</div>
                </div>
                <div className="cover-sub">{tpl.coverSub}</div>
              </div>
              <div className="copy-block">
                <strong>爆款标题：</strong>{tpl.title}
              </div>
              <pre className="copy-pre">{tpl.body}</pre>
              <button
                type="button"
                className="copy-btn"
                onClick={() => copyText(`xhs-${idx}`, `${tpl.title}\n\n${tpl.body}`)}
              >
                {copiedId === `xhs-${idx}` ? <Check size={15} /> : <Copy size={15} />}
                {copiedId === `xhs-${idx}` ? '已复制完整小红书笔记' : '一键复制标题 + 正文'}
              </button>
            </div>
          ))}
        </div>
      )}

      {platform === 'video' && (
        <div className="studio-grid">
          {VIDEO_SCRIPTS.map((sc, idx) => (
            <div key={idx} className="studio-card">
              <div className="studio-badge"><Video size={13} /> {sc.title}</div>
              <div className="script-step">
                <span className="step-tag hot">0-3秒 留存钩子</span>
                <p>{sc.hook03}</p>
              </div>
              <div className="script-step">
                <span className="step-tag">3-14秒 痛点演示</span>
                <p>{sc.mid}</p>
              </div>
              <div className="script-step">
                <span className="step-tag cta">14-20秒 导流转化</span>
                <p>{sc.cta}</p>
              </div>
              <button
                type="button"
                className="copy-btn"
                onClick={() => copyText(`vid-${idx}`, `${sc.title}\n${sc.hook03}\n${sc.mid}\n${sc.cta}`)}
              >
                {copiedId === `vid-${idx}` ? <Check size={15} /> : <Copy size={15} />}
                {copiedId === `vid-${idx}` ? '已复制短视频分镜脚本' : '一键复制拍摄脚本'}
              </button>
            </div>
          ))}
        </div>
      )}

      {platform === 'comment' && (
        <div className="studio-grid">
          {COMMENT_HOOKS.map((ch, idx) => (
            <div key={idx} className="studio-card">
              <div className="studio-badge"><MessageSquareQuote size={13} /> {ch.scene}</div>
              <p className="hook-quote">{ch.text}</p>
              <button
                type="button"
                className="copy-btn"
                onClick={() => copyText(`cm-${idx}`, ch.text)}
              >
                {copiedId === `cm-${idx}` ? <Check size={15} /> : <Copy size={15} />}
                {copiedId === `cm-${idx}` ? '已复制安全引流话术' : '复制话术'}
              </button>
            </div>
          ))}
          <div className="studio-card tip-card">
            <div className="studio-badge"><Sparkles size={13} /> 起号实操铁律</div>
            <ul className="tip-list">
              <li>永远不要在正文/封面放二维码或“算命/占卜/转运”字样，全部用<strong>心理测试/决策参谋/能量卡片</strong>替代。</li>
              <li>第一波种子流量优先用本工具生成的 <strong>3:4 高清海报</strong> 当小红书配图，真实感远高于纯网图。</li>
              <li>每天记录「AB 数据看板」，哪条话术带来的 <strong>付费墙点击率</strong> 最高，就把全部矩阵号切到那条线。</li>
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
