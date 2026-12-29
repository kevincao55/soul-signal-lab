import React, { useState } from 'react';
import {
  ArrowLeft,
  Cpu,
  BarChart3,
  Flame,
  Settings,
  Copy,
  Check,
  ExternalLink,
  RotateCcw,
  Download,
} from 'lucide-react';
import { CHARM_CATALOG, SPACER_CATALOG, generateProductionBom } from '../data/materialCatalog';
import { getStoreConfig, saveStoreConfig, getLeads } from '../utils/crystalEngine';
import { getLlmConfig, saveLlmConfig } from '../utils/aiEngine';

const AD_SCRIPTS = [
  {
    title: '抖音创意 A｜解压过水开矿流（8–10 秒 · 测 3 秒留存与开矿完成率）',
    body: `【0-2s】灰扑扑的原石表面透出一丝蓝光，手指沾水反复擦开矿尘，清脆水滴声中露出一整片强蓝光拉长石！\n【2-5s】手指把刚开出的主珠拖进透明弹力线，“哒”一声清脆回弹。\n【5-9s】切到真实海蓝宝/拉长石手链戴在手腕上的自然光特写：“自己擦开的石头，真的能串成手链寄回家。”`,
  },
  {
    title: '抖音创意 B｜自由 DIY + 上手试戴流（10–15 秒 · 测付费升级与 ¥238 转化）',
    body: `【画面】奶油白珠宝盘里逐颗点选月光石与海蓝宝 → 点「锁珠重搭」换出神仙配色 → 挂上 S925 银丝带蝴蝶结微晃 → 一键切换「通勤白衬衫上手试戴」→ 自动触发「高光版 ¥238 立省 ¥14」→ 切到实物上手视频。\n【标题】终于找到一个能自己一颗颗串完、还能按图寄到家的水晶工坊！`,
  },
  {
    title: '小红书创意 C｜「最后一颗，留给你」闺蜜共创流（图文 6P · 测自然裂变）',
    body: `【封面】奶油杂志风作品卡，手链上刻意留着一个闪光问号空位。\n【标题】我给自己做了条水晶手链，把最后一颗空位交给了认识八年的闺蜜✨\n【图文结构】P1 带缺口手链 → P2 闺蜜帮我选的 10mm 粉晶 + 悄悄话 → P3 合体后的「海面日落」成品卡 → P4 工坊排珠单 → P5 实物上手照 → P6 手机轻碰 NFC 重放制作过程！`,
  },
];

function pct(a, b) {
  if (!b) return '0%';
  return `${Math.round((a / b) * 100)}%`;
}

export default function AdminConsole({ telemetry, currentDesign, onResetTelemetry, onExit, onPreviewNfc }) {
  const [tab, setTab] = useState('nfc');
  const [storeCfg, setStoreCfg] = useState(() => getStoreConfig());
  const [llmCfg, setLlmCfg] = useState(() => getLlmConfig());
  const [leads] = useState(() => getLeads());
  const [savedNotice, setSavedNotice] = useState(false);

  // NFC Creation Archive Issuer
  const [nfcOwner, setNfcOwner] = useState('小桃');
  const [nfcTitle, setNfcTitle] = useState(currentDesign?.customName || '海面日落');
  const [nfcWhisper, setNfcWhisper] = useState('下一次碰到我，记得先站在自己这一边。');
  const [copiedId, setCopiedId] = useState('');

  const bom = currentDesign ? generateProductionBom(currentDesign) : null;

  const buildNfcUrl = () => {
    const url = new URL(window.location.href);
    url.searchParams.delete('admin');
    url.searchParams.delete('coop');
    url.searchParams.set('nfc', '1');
    url.searchParams.set('name', nfcOwner.trim() || '小桃');
    url.searchParams.set('title', nfcTitle.trim() || '我的第一件作品');
    url.searchParams.set('w', nfcWhisper.trim());
    if (currentDesign) {
      url.searchParams.set('wrist', String(currentDesign.wristCm));
      url.searchParams.set('charm', currentDesign.charmId);
      url.searchParams.set('spacer', currentDesign.spacerId);
      url.searchParams.set('beads', currentDesign.beads.map((b) => b.beadId).join(','));
    }
    return url.toString();
  };

  const nfcUrl = buildNfcUrl();

  const copyText = (id, text) => {
    navigator.clipboard?.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(''), 1800);
  };

  const exportLeadsJson = () => {
    const blob = new Blob([JSON.stringify({ telemetry, leads, bom }, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `lume-workshop-data-${new Date().toISOString().slice(0, 10)}.json`;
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
            <ArrowLeft size={14} /> 返回开矿造物局
          </button>
          <strong>LUME 商业操盘与东海工坊后台</strong>
        </div>
        <nav className="adm-nav">
          <button type="button" className={`adm-tab ${tab === 'nfc' ? 'adm-tab-on' : ''}`} onClick={() => setTab('nfc')}>
            <Cpu size={14} /> NFC 档案发卡 & 工坊 BOM
          </button>
          <button type="button" className={`adm-tab ${tab === 'funnel' ? 'adm-tab-on' : ''}`} onClick={() => setTab('funnel')}>
            <BarChart3 size={14} /> 漏斗与留资 ({leads.length})
          </button>
          <button type="button" className={`adm-tab ${tab === 'scripts' ? 'adm-tab-on' : ''}`} onClick={() => setTab('scripts')}>
            <Flame size={14} /> 三条爆款脚本
          </button>
          <button type="button" className={`adm-tab ${tab === 'config' ? 'adm-tab-on' : ''}`} onClick={() => setTab('config')}>
            <Settings size={14} /> 店铺与 API
          </button>
        </nav>
      </header>

      <main className="adm-main">
        {tab === 'nfc' && (
          <section className="adm-card">
            <h2>NFC 作品诞生回放发卡器（写入 NTAG215 主扣）</h2>
            <p className="adm-sub">
              基于当前工坊设计的完整作品快照生成专属 NFC 档案链接，买家收货手机轻碰即可重放逐颗穿珠过程与私人寄语。
            </p>
            <div className="adm-grid-3">
              <div className="adm-field">
                <label>创作者昵称</label>
                <input type="text" value={nfcOwner} onChange={(e) => setNfcOwner(e.target.value)} />
              </div>
              <div className="adm-field">
                <label>作品命名</label>
                <input type="text" value={nfcTitle} onChange={(e) => setNfcTitle(e.target.value)} />
              </div>
              <div className="adm-field">
                <label>封存时间胶囊寄语</label>
                <input type="text" value={nfcWhisper} onChange={(e) => setNfcWhisper(e.target.value)} />
              </div>
            </div>

            <div className="nfc-url-box">
              <code>{nfcUrl}</code>
              <div className="nfc-url-btns">
                <button type="button" className="adm-gold-btn" onClick={() => copyText('nfc', nfcUrl)}>
                  {copiedId === 'nfc' ? <Check size={14} /> : <Copy size={14} />}
                  {copiedId === 'nfc' ? '已复制 NFC 档案链接' : '复制写入 NFC 芯片'}
                </button>
                <button
                  type="button"
                  className="adm-btn"
                  onClick={() =>
                    onPreviewNfc({
                      ownerName: nfcOwner,
                      whisper: nfcWhisper,
                      design: { ...currentDesign, customName: nfcTitle },
                    })
                  }
                >
                  <ExternalLink size={14} /> 预览买家开箱 NFC 回放
                </button>
              </div>
            </div>

            {bom && (
              <div style={{ marginTop: 18 }}>
                <h3>当前作品 · 东海工坊 17 物料标准排珠生产单（{bom.wristCm}cm / {bom.totalBeads} 颗）</h3>
                <div className="leads-table">
                  <div className="lead-row">
                    <b>物料拣选（BOM）</b>
                    <span>{bom.beadCounts.map((b) => `${b.label}×${b.qty}`).join(' · ')}</span>
                  </div>
                  <div className="lead-row">
                    <b>五金与包装</b>
                    <span>{bom.hardware.join(' · ')}</span>
                  </div>
                  <div className="lead-row">
                    <b>顺时针排珠顺序</b>
                    <span>{bom.sequence.map((s) => `#${s.pos}${s.name}`).join(' → ')}</span>
                  </div>
                </div>
              </div>
            )}
          </section>
        )}

        {tab === 'funnel' && (
          <section className="adm-card">
            <div className="adm-head-row">
              <div>
                <h2>开矿造物局 · 商业互动漏斗（本地原型监控）</h2>
                <p className="adm-sub">
                  正式投流前建议接入轻量云端数据库（Supabase），替代当前浏览器本地统计并承接真实订单支付对账。
                </p>
              </div>
              <div className="adm-head-btns">
                <button type="button" className="adm-btn" onClick={exportLeadsJson}>
                  <Download size={14} /> 导出 JSON
                </button>
                <button type="button" className="adm-btn" onClick={onResetTelemetry}>
                  <RotateCcw size={14} /> 重置
                </button>
              </div>
            </div>

            <div className="funnel-kpis">
              <div className="kpi-box">
                <span>落地访问</span>
                <strong>{f.landing_view || 0}</strong>
              </div>
              <div className="kpi-box">
                <span>完成开矿进工坊</span>
                <strong>
                  {f.match_reveal || 0} <em>({pct(f.match_reveal, f.landing_view)})</em>
                </strong>
              </div>
              <div className="kpi-box">
                <span>单珠/吊坠编辑次数</span>
                <strong>{f.design_change || 0}</strong>
              </div>
              <div className="kpi-box">
                <span>发起好友补珠</span>
                <strong>{f.pair_invite_created || 0}</strong>
              </div>
              <div className="kpi-box kpi-gold">
                <span>打开结算 / 留资</span>
                <strong>
                  {f.checkout_open || 0} / {leads.length}
                </strong>
              </div>
            </div>

            <h3 style={{ marginTop: 18 }}>定制意向池（{leads.length}）</h3>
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

            <h3 style={{ marginTop: 18 }}>最近事件流（{events.length}）</h3>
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
            <h2>三条首发测试投流创意脚本</h2>
            <div className="script-list">
              {AD_SCRIPTS.map((s, idx) => (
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
            <h2>店铺外跳承接与 API 配置</h2>
            <div className="adm-form">
              <label>小红书店 / 抖店 / 微信小店商品链接（选填）</label>
              <input
                type="text"
                value={storeCfg.shopUrl}
                onChange={(e) => setStoreCfg({ ...storeCfg, shopUrl: e.target.value })}
                placeholder="https://..."
              />
              <label>主理人企业微信号</label>
              <input
                type="text"
                value={storeCfg.wechatId}
                onChange={(e) => setStoreCfg({ ...storeCfg, wechatId: e.target.value })}
              />
              <hr className="adm-hr" />
              <label>DeepSeek / OpenAI Base URL</label>
              <input
                type="text"
                value={llmCfg.baseUrl}
                onChange={(e) => setLlmCfg({ ...llmCfg, baseUrl: e.target.value })}
              />
              <label>API Key（仅存本机）</label>
              <input
                type="password"
                value={llmCfg.apiKey}
                onChange={(e) => setLlmCfg({ ...llmCfg, apiKey: e.target.value })}
              />
            </div>
            <button
              type="button"
              className="adm-gold-btn"
              style={{ marginTop: 14 }}
              onClick={() => {
                saveStoreConfig(storeCfg);
                saveLlmConfig(llmCfg);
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
