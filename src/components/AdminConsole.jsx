import React, { useState } from 'react';
import {
  ArrowLeft,
  Cpu,
  BarChart3,
  Flame,
  Settings,
  Copy,
  Check,
  RotateCcw,
  Download,
} from 'lucide-react';
import { getStoreConfig, saveStoreConfig, getLeads } from '../utils/crystalEngine';

const VIRAL_SCRIPTS = [
  {
    title: '抖音/小红书爆款脚本 1｜聚会拍桌修罗场（15 秒 · D2C 个人礼盒卖货）',
    body: `【0-2s 强声效钩子】夜场暖暗灯光，一只手把一枚黑金重工金属符牌“哐当”砸在酒桌上！\n【2-6s 悬念】手机一碰金属牌，全桌 6 个人各自盯着屏幕憋笑：“林姐你绝对在偷我运！”“卧槽天机泄露，居然有 3 个人同时瞄准阿K！”\n【6-12s 尖叫高潮】倒数 3-2-1 归零，全桌手机同步震动炸响：“阿K 撞上林姐的金钟反杀盾，当场暴毙罚酒半杯！”全桌笑疯举手机拍战报。\n【12-15s 转化】镜头给到 6 枚装黑金礼盒：“以后喝酒团建别再摇骰子了，带一套借运局直接控全场！”`,
  },
  {
    title: '抖音/小红书爆款脚本 2｜男女拼桌「双向心跳暗选」（15 秒 · 破冰荷尔蒙）',
    body: `【0-3s】字幕：“去清吧拼桌尴尬不知道聊啥？拍出这枚黑金牌。”\n【3-9s】女生用筹码暗拍抢下「审判权」指着对面男生问真心话；紧接着全场进入「双向心跳暗选」——只有互选彼此两部手机才会同时亮起金光！\n【9-15s】画面定格在两部手机同时亮出「✦ 双向心跳共振解锁」的瞬间，全场起哄尖叫！`,
  },
  {
    title: 'B2B 清吧 / 桌游店 / 民宿主理人 3 分钟成交话术（¥999 控场套装）',
    body: `“老板，你们周五周六最怕的不是没人来，而是陌生桌喝完一杯玩手机就散场、酒水加单率低。我们这套『借运局』重工黑金金属符牌（18枚3桌装 ¥999），不用配主持人、不用装 App，客人碰一下牌 3 分钟就能互相偷运罚酒，每桌平均多留 40 分钟、多开 2–3 扎酒，一晚上多赚的酒水钱就把套装成本赚回来了。还可以免费把你们清吧名字刻在入场页里，客人发小红书战报直接帮你们免费打广告！”`,
  },
];

export default function AdminConsole({ telemetry, onResetTelemetry, onExit }) {
  const [tab, setTab] = useState('nfc');
  const [storeCfg, setStoreCfg] = useState(() => getStoreConfig());
  const [leads] = useState(() => getLeads());
  const [savedNotice, setSavedNotice] = useState(false);

  // Metal Token NFC Issuer
  const [tokenId, setTokenId] = useState('JY-01');
  const [venueName, setVenueName] = useState('夜色清吧·03号桌');
  const [fixedRoom, setFixedRoom] = useState('8842');
  const [copiedId, setCopiedId] = useState('');

  const buildTokenUrl = () => {
    const u = new URL(window.location.href);
    u.searchParams.delete('admin');
    u.searchParams.set('token', tokenId.trim() || 'JY-01');
    if (venueName.trim()) u.searchParams.set('venue', venueName.trim());
    if (fixedRoom.trim()) u.searchParams.set('room', fixedRoom.trim().toUpperCase());
    return u.toString();
  };

  const tokenUrl = buildTokenUrl();

  const copyText = (id, text) => {
    navigator.clipboard?.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(''), 1800);
  };

  const exportJson = () => {
    const blob = new Blob([JSON.stringify({ telemetry, leads }, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `jieyun-b2b2c-data-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const f = telemetry.funnel || {};
  const events = telemetry.events || [];

  return (
    <div className="adm-shell">
      <header className="adm-topbar">
        <div className="adm-brand">
          <button type="button" className="adm-btn" onClick={onExit}>
            <ArrowLeft size={14} /> 返回借运局酒桌
          </button>
          <strong>「借运局」B2B2C 商业操盘与金属符牌 NFC 发卡后台</strong>
        </div>
        <nav className="adm-nav">
          <button type="button" className={`adm-tab ${tab === 'nfc' ? 'adm-tab-on' : ''}`} onClick={() => setTab('nfc')}>
            <Cpu size={14} /> 金属符牌 NFC 发卡器
          </button>
          <button type="button" className={`adm-tab ${tab === 'funnel' ? 'adm-tab-on' : ''}`} onClick={() => setTab('funnel')}>
            <BarChart3 size={14} /> 玩局与礼盒/清吧留资 ({leads.length})
          </button>
          <button type="button" className={`adm-tab ${tab === 'scripts' ? 'adm-tab-on' : ''}`} onClick={() => setTab('scripts')}>
            <Flame size={14} /> 短视频脚本 & B2B 话术
          </button>
          <button type="button" className={`adm-tab ${tab === 'config' ? 'adm-tab-on' : ''}`} onClick={() => setTab('config')}>
            <Settings size={14} /> 商务微信配置
          </button>
        </nav>
      </header>

      <main className="adm-main">
        {tab === 'nfc' && (
          <section className="adm-card">
            <h2>重工黑金金属符牌 · NTAG215 NFC 芯片写入 & 背面激光码生成器</h2>
            <p className="adm-sub">
              给每枚金属符牌写入专属 URL（支持绑定清吧门店桌号与默认房号），同时将同一 URL 生成背面激光微雕二维码作为 100% 兜底方案。
            </p>
            <div className="adm-grid-3">
              <div className="adm-field">
                <label>金属符牌编号</label>
                <input type="text" value={tokenId} onChange={(e) => setTokenId(e.target.value)} />
              </div>
              <div className="adm-field">
                <label>绑定清吧/门店名称（选填）</label>
                <input type="text" value={venueName} onChange={(e) => setVenueName(e.target.value)} />
              </div>
              <div className="adm-field">
                <label>桌台专属固定房号（选填）</label>
                <input type="text" value={fixedRoom} onChange={(e) => setFixedRoom(e.target.value)} />
              </div>
            </div>

            <div className="nfc-url-box">
              <code>{tokenUrl}</code>
              <div className="nfc-url-btns">
                <button type="button" className="adm-gold-btn" onClick={() => copyText('nfc', tokenUrl)}>
                  {copiedId === 'nfc' ? <Check size={14} /> : <Copy size={14} />}
                  {copiedId === 'nfc' ? '已复制符牌链接' : '复制写入 NFC 芯片 / 生成激光码'}
                </button>
              </div>
            </div>
          </section>
        )}

        {tab === 'funnel' && (
          <section className="adm-card">
            <div className="adm-head-row">
              <div>
                <h2>借运局 · 互动与商业预定漏斗</h2>
                <p className="adm-sub">追踪开局次数、多人建房裂变、个人礼盒（¥298）与清吧控场套装（¥999）意向留资。</p>
              </div>
              <div className="adm-head-btns">
                <button type="button" className="adm-btn" onClick={exportJson}>
                  <Download size={14} /> 导出 JSON
                </button>
                <button type="button" className="adm-btn" onClick={onResetTelemetry}>
                  <RotateCcw size={14} /> 重置
                </button>
              </div>
            </div>

            <div className="funnel-kpis">
              <div className="kpi-box">
                <span>进入大厅 UV</span>
                <strong>{f.landing_view || 0}</strong>
              </div>
              <div className="kpi-box">
                <span>AI 试玩开局</span>
                <strong>{f.match_reveal || 0}</strong>
              </div>
              <div className="kpi-box">
                <span>多手机建房/进房</span>
                <strong>{f.pair_invite_created || 0}</strong>
              </div>
              <div className="kpi-box kpi-gold">
                <span>打开礼盒 / 已留资</span>
                <strong>
                  {f.checkout_open || 0} / {leads.length}
                </strong>
              </div>
            </div>

            <h3 style={{ marginTop: 18 }}>礼盒预定 & 清吧合作意向池（{leads.length}）</h3>
            {leads.length === 0 ? (
              <p className="adm-sub">暂无留资记录。</p>
            ) : (
              <div className="leads-table">
                {leads.map((ld, i) => (
                  <div key={i} className="lead-row">
                    <b>{ld.summary}</b>
                    <span>¥{ld.price} · {ld.wristSummary}</span>
                    <span>联系：{ld.contact}</span>
                  </div>
                ))}
              </div>
            )}

            <h3 style={{ marginTop: 18 }}>最近实时事件（{events.length}）</h3>
            <ul className="adm-events">
              {events.slice(0, 12).map((e, i) => (
                <li key={i}>
                  <span>{e.ts.slice(11, 19)}</span>
                  <b>{e.event}</b>
                  <em>{e.detail}</em>
                </li>
              ))}
            </ul>
          </section>
        )}

        {tab === 'scripts' && (
          <section className="adm-card">
            <h2>短视频引爆脚本 & 清吧 B2B 陌拜成单话术</h2>
            <div className="script-list">
              {VIRAL_SCRIPTS.map((s, idx) => (
                <div key={idx} className="script-item">
                  <div className="script-top">
                    <strong>{s.title}</strong>
                    <button type="button" className="adm-btn" onClick={() => copyText(`sc-${idx}`, s.body)}>
                      {copiedId === `sc-${idx}` ? <Check size={13} /> : <Copy size={13} />}
                      {copiedId === `sc-${idx}` ? '已复制' : '复制'}
                    </button>
                  </div>
                  <pre>{s.body}</pre>
                </div>
              ))}
            </div>
          </section>
        )}

        {tab === 'config' && (
          <section className="adm-card">
            <h2>商务微信与店铺配置</h2>
            <div className="adm-form">
              <label>主理人 / 商务合作微信号</label>
              <input
                type="text"
                value={storeCfg.wechatId}
                onChange={(e) => setStoreCfg({ ...storeCfg, wechatId: e.target.value })}
              />
            </div>
            <button
              type="button"
              className="adm-gold-btn"
              style={{ marginTop: 14 }}
              onClick={() => {
                saveStoreConfig(storeCfg);
                setSavedNotice(true);
                setTimeout(() => setSavedNotice(false), 1800);
              }}
            >
              {savedNotice ? '✓ 已保存' : '保存配置'}
            </button>
          </section>
        )}
      </main>
    </div>
  );
}
