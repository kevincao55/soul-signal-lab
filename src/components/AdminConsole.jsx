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
import {
  CRYSTAL_SKUS,
  getStoreConfig,
  saveStoreConfig,
  getLeads,
} from '../utils/crystalEngine';
import { getLlmConfig, saveLlmConfig } from '../utils/aiEngine';

const AD_SCRIPTS = [
  {
    title: '爆款投流脚本 1（小红书聚光 / 抖音 DOU+ · 强科技性感反差 · 9 秒）',
    body: `【0-2秒 黄金钩子】特写一只涂着裸色美甲的手戴着透光海蓝宝手串，iPhone 顶部轻轻一碰中央鎏金珠——屏幕“叮”一声丝滑弹出黑色高奢界面【专属编号 NO.0842 · 今日磁场充盈度 94%】！\n【2-6秒 痛点承接】字幕：“别再盲买水晶了！先用东方干支测出你命盘到底缺哪一行，再把专属 AI 写进手串 NFC 芯片里。”\n【6-9秒 转化动作】展示“命盘喜补水 · 巴西海蓝宝月光串”定制页，配文：“评论区扣你的生日月份，或点左下角 30 秒测测你的本命补能石。”\n【合规秘诀】全程 0 违禁词（不提算命/转运/开光），主打「东方矿石美学 + NFC 黑科技饰品」，正常过千川与聚光审核！`,
  },
  {
    title: '爆款投流脚本 2（闺蜜 / 情侣对串裂变 · 晒单即传播）',
    body: `【画面】两只手腕并排靠在一起（一只透冰蓝海蓝宝，一只微醺玫瑰粉晶），手机先后轻碰两串，弹出「水 × 火 · 能量互补对串 97%」。\n【小红书标题】救命！和闺蜜定制了一对手机一碰会说话的 NFC 水晶手串，质感绝到像高奢珠宝✨\n【评论区自导】置顶回复：“真的不是智商税！每天焦虑时碰一下手串看今日指引莫名心安，两串一起配还立减 40！”`,
  },
  {
    title: '2026 投流审核避坑违禁词对照表（保命必看）',
    body: `❌ 严禁出现：算命、八字详批、占卜、改运、消灾、开光、招桃花必脱单、保证暴富、大师加持\n✅ 全部替换为：东方五行美学、色彩与矿石能量匹配、情绪陪伴饰品、现代自我探索、NFC 智能文创手串、天然东海矿石定制\n💡 投流小技巧：首期拿 ¥500 测 3 条“手机一碰手串亮屏”实拍素材，只要自然评论区出现 20+ 条“求链接/怎么测”，立刻开小红书店/抖店小额放量！`,
  },
];

function pct(a, b) {
  if (!b) return '0%';
  return `${Math.round((a / b) * 100)}%`;
}

export default function AdminConsole({ telemetry, onResetTelemetry, onExit, onPreviewNfc }) {
  const [tab, setTab] = useState('nfc'); // nfc | funnel | scripts | config
  const [storeCfg, setStoreCfg] = useState(() => getStoreConfig());
  const [llmCfg, setLlmCfg] = useState(() => getLlmConfig());
  const [leads] = useState(() => getLeads());
  const [savedNotice, setSavedNotice] = useState(false);

  // Merchant NFC Chip Generator State
  const [nfcOwner, setNfcOwner] = useState('小桃');
  const [nfcSerial, setNfcSerial] = useState('NO.0042');
  const [nfcElem, setNfcElem] = useState('水');
  const [copiedId, setCopiedId] = useState('');

  const buildNfcChipUrl = () => {
    const url = new URL(window.location.href);
    url.searchParams.delete('admin');
    url.searchParams.delete('pair');
    url.searchParams.set('nfc', '1');
    url.searchParams.set('el', nfcElem);
    url.searchParams.set('code', nfcSerial.trim() || 'NO.0001');
    url.searchParams.set('name', nfcOwner.trim() || '有缘人');
    return url.toString();
  };

  const nfcUrl = buildNfcChipUrl();

  const copyText = (id, text) => {
    navigator.clipboard?.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(''), 1800);
  };

  const exportLeadsJson = () => {
    const blob = new Blob([JSON.stringify({ telemetry, leads }, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `lume-commercial-data-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const { A, B, events } = telemetry;

  return (
    <div className="adm-shell">
      <header className="adm-topbar">
        <div className="adm-brand">
          <button type="button" className="adm-btn" onClick={onExit}>
            <ArrowLeft size={14} /> 返回售前落地页
          </button>
          <strong>LUME 商业操盘后台（NFC 发卡 · 投流漏斗 · 店铺配置）</strong>
        </div>
        <nav className="adm-nav">
          <button
            type="button"
            className={`adm-tab ${tab === 'nfc' ? 'adm-tab-on' : ''}`}
            onClick={() => setTab('nfc')}
          >
            <Cpu size={14} /> NFC 芯片发卡器
          </button>
          <button
            type="button"
            className={`adm-tab ${tab === 'funnel' ? 'adm-tab-on' : ''}`}
            onClick={() => setTab('funnel')}
          >
            <BarChart3 size={14} /> 投流漏斗与留资 ({leads.length})
          </button>
          <button
            type="button"
            className={`adm-tab ${tab === 'scripts' ? 'adm-tab-on' : ''}`}
            onClick={() => setTab('scripts')}
          >
            <Flame size={14} /> 投流素材与避坑
          </button>
          <button
            type="button"
            className={`adm-tab ${tab === 'config' ? 'adm-tab-on' : ''}`}
            onClick={() => setTab('config')}
          >
            <Settings size={14} /> 店铺与 API 配置
          </button>
        </nav>
      </header>

      <main className="adm-main">
        {/* TAB 1: REAL MERCHANT NFC CHIP URL GENERATOR */}
        {tab === 'nfc' && (
          <section className="adm-card">
            <h2>NFC 芯片一键发卡器（发货前用手机 NFC Tools 写入珠子）</h2>
            <p className="adm-sub">
              每单发货时，填入买家昵称、手串编号与对应五行款，复制生成的专属 URL 写入 ¥2 的 NTAG215 NFC 珠子。买家收货后手机轻碰手串，即可直接唤醒专属数字护身符空间！
            </p>
            <div className="adm-grid-3">
              <div className="adm-field">
                <label>买家昵称</label>
                <input type="text" value={nfcOwner} onChange={(e) => setNfcOwner(e.target.value)} />
              </div>
              <div className="adm-field">
                <label>专属手串编号</label>
                <input type="text" value={nfcSerial} onChange={(e) => setNfcSerial(e.target.value)} />
              </div>
              <div className="adm-field">
                <label>五行矿石 SKU</label>
                <select value={nfcElem} onChange={(e) => setNfcElem(e.target.value)}>
                  {Object.values(CRYSTAL_SKUS).map((s) => (
                    <option key={s.element} value={s.element}>
                      补「{s.element}」· {s.name} (¥{s.price})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="nfc-url-box">
              <code>{nfcUrl}</code>
              <div className="nfc-url-btns">
                <button type="button" className="adm-gold-btn" onClick={() => copyText('nfc', nfcUrl)}>
                  {copiedId === 'nfc' ? <Check size={14} /> : <Copy size={14} />}
                  {copiedId === 'nfc' ? '已复制芯片链接' : '复制写入 NFC 芯片'}
                </button>
                <button
                  type="button"
                  className="adm-btn"
                  onClick={() => onPreviewNfc({ el: nfcElem, code: nfcSerial, name: nfcOwner })}
                >
                  <ExternalLink size={14} /> 预览买家“一碰即达”页面
                </button>
              </div>
            </div>
          </section>
        )}

        {/* TAB 2: PAID TRAFFIC FUNNEL & LEADS */}
        {tab === 'funnel' && (
          <section className="adm-card">
            <div className="adm-head-row">
              <div>
                <h2>投流试错转化漏斗（实时核算 ROI 核心指标）</h2>
                <p className="adm-sub">
                  重点盯 3 个商业生死指标：完测率（目标 &gt;65%）、模拟 NFC 体验点击率（目标 &gt;35%）、下单/留资点击率（目标 &gt;12%）。
                </p>
              </div>
              <div className="adm-head-btns">
                <button type="button" className="adm-btn" onClick={exportLeadsJson}>
                  <Download size={14} /> 导出数据
                </button>
                <button type="button" className="adm-btn" onClick={onResetTelemetry}>
                  <RotateCcw size={14} /> 重置漏斗
                </button>
              </div>
            </div>

            <div className="funnel-kpis">
              <div className="kpi-box">
                <span>落地页 UV</span>
                <strong>{A.views}</strong>
              </div>
              <div className="kpi-box">
                <span>完成五行诊断</span>
                <strong>
                  {A.completes} <em>({pct(A.completes, A.views)})</em>
                </strong>
              </div>
              <div className="kpi-box">
                <span>体验 NFC 模拟/晒图</span>
                <strong>
                  {A.shareClicks} <em>({pct(A.shareClicks, A.completes || A.views)})</em>
                </strong>
              </div>
              <div className="kpi-box kpi-gold">
                <span>点击定制下单</span>
                <strong>
                  {B.paywallClicks} <em>({pct(B.paywallClicks, A.completes || A.views)})</em>
                </strong>
              </div>
              <div className="kpi-box kpi-gold">
                <span>已留资 / 预约下单</span>
                <strong>{leads.length}</strong>
              </div>
            </div>

            <h3 style={{ marginTop: 18 }}>已捕获的早鸟下单意向 / 留资池（{leads.length}）</h3>
            {leads.length === 0 ? (
              <p className="adm-sub">暂无留资记录，在落地页点击「立即定制专属 NFC 手串」提交后会自动记录在此。</p>
            ) : (
              <div className="leads-table">
                {leads.map((ld, i) => (
                  <div key={i} className="lead-row">
                    <b>{ld.skuName}</b>
                    <span>¥{ld.price} · 手围 {ld.wristSize}</span>
                    <span>联系：{ld.contact}</span>
                    <em>{ld.serialNo}</em>
                  </div>
                ))}
              </div>
            )}

            <h3 style={{ marginTop: 18 }}>最近实时埋点流（{events.length}）</h3>
            <ul className="adm-events">
              {events.slice(0, 12).map((e, i) => (
                <li key={i}>
                  <span>{e.ts.slice(11, 19)}</span>
                  <b>{e.metric}</b>
                  <em>{e.detail}</em>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* TAB 3: HIGH-CTR AD SCRIPTS */}
        {tab === 'scripts' && (
          <section className="adm-card">
            <h2>小红书聚光 & 抖音 DOU+ 高性感度投流素材脚本</h2>
            <p className="adm-sub">专为 19–28 岁年轻女性设计：主打「手腕轻碰手机亮屏」的视觉奇观与东方高定矿石美学。</p>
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

        {/* TAB 4: STORE & API CONFIG */}
        {tab === 'config' && (
          <section className="adm-card">
            <h2>店铺跳转承接与大模型 API 配置</h2>
            <div className="adm-form">
              <label>小红书店 / 抖店 / 微信小店商品链接（选填，填入后下单按钮可直接外跳成交）</label>
              <input
                type="text"
                value={storeCfg.shopUrl}
                onChange={(e) => setStoreCfg({ ...storeCfg, shopUrl: e.target.value })}
                placeholder="https://..."
              />
              <label>主理人企业微信号（无店铺链接时引导加微锁定定制编号）</label>
              <input
                type="text"
                value={storeCfg.wechatId}
                onChange={(e) => setStoreCfg({ ...storeCfg, wechatId: e.target.value })}
              />
              <label>首发优惠钩子文案</label>
              <input
                type="text"
                value={storeCfg.couponText}
                onChange={(e) => setStoreCfg({ ...storeCfg, couponText: e.target.value })}
              />

              <hr className="adm-hr" />

              <label>DeepSeek / OpenAI Base URL（用于售后 NFC 守护灵实时对话）</label>
              <input
                type="text"
                value={llmCfg.baseUrl}
                onChange={(e) => setLlmCfg({ ...llmCfg, baseUrl: e.target.value })}
              />
              <label>Model</label>
              <input
                type="text"
                value={llmCfg.model}
                onChange={(e) => setLlmCfg({ ...llmCfg, model: e.target.value })}
              />
              <label>API Key（仅保存在当前浏览器）</label>
              <input
                type="password"
                value={llmCfg.apiKey}
                onChange={(e) => setLlmCfg({ ...llmCfg, apiKey: e.target.value })}
                placeholder="sk-..."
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
              {savedNotice ? '✓ 已保存全部商业配置' : '保存配置'}
            </button>
          </section>
        )}
      </main>
    </div>
  );
}
