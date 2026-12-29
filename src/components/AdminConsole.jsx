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
import { BRACELET_RECIPES, NFC_WHISPERS } from '../data/braceletRecipes';
import {
  CRYSTAL_SKUS,
  getStoreConfig,
  saveStoreConfig,
  getLeads,
} from '../utils/crystalEngine';
import { getLlmConfig, saveLlmConfig } from '../utils/aiEngine';

const AD_SCRIPTS = [
  {
    title: '抖音素材 A｜直觉盘珠测试（8–10 秒 · 测首屏互动与完测率）',
    body: `【0-2s】黑绒背景下五色天然矿石手串被指尖轻轻拨动，惯性旋转，清脆玻璃碰撞声，海蓝宝吸附停在底部焦点。\n【2-5s】字幕：“第一眼，别想太多。看看你闭眼选中的水晶，和生日选的是不是同一种。”输入生日揭晓“完全重合”。\n【5-9s】切到真实海蓝宝月光串上手自然光微距，引导评论区互动或左下角亲手盘一盘。`,
  },
  {
    title: '抖音素材 B｜串珠解压 DIY（10–15 秒 · 测拥有感与下单转化）',
    body: `【无需口播，全程微距+ASMR】手指拾起一颗蓝光月光石拖进手串 → 磁吸入位 + 邻珠轻碰弹回 → 切换晨雾光/冷月光 → 给手串取名「今晚不内耗」→ 切到实物上手图。\n【标题】本来只想试一下，结果给自己串了一条带名字的水晶手串。`,
  },
  {
    title: '小红书素材 C｜闺蜜双生盲选（图文 6P · 测裂变与双人客单）',
    body: `【封面】双生 ∞ 交叠手串杂志壁纸图（如「海面日落」「雨后森林」）。\n【标题测试】我和闺蜜互相盲选了水晶，揭晓的时候都笑了 / 原来在她眼里，我是这种颜色。\n【图文结构】P1 双生 ∞ 成品卡 → P2 我偷偷替她选的颜色 → P3 她替我选的颜色 → P4 双人同步揭晓 → P5 两只手腕实拍 → P6 轻碰唤醒 NFC 画面（对串实减 ¥40）。`,
  },
  {
    title: '开箱素材 D｜把一笔藏进手串里（NFC 溢价核心素材）',
    body: `【分镜】① 指尖在屏幕画下专属香槟金印记 → ② 印记缩进 NFC 主珠 → ③ 拆开真实黑金礼盒 → ④ 戴上手串 → ⑤ 手机轻碰主珠，原本画下的那一笔沿轨迹重新浮现。\n【合规红线】严禁出现算命/占卜/改运/消灾/开光等违禁词；全部定位为「东方五行美学 · 天然矿石定制 · NFC 数字陪伴饰品」。`,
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
  const [nfcElem, setNfcElem] = useState('水');
  const [nfcRecipeId, setNfcRecipeId] = useState('water-original');
  const [nfcCustomName, setNfcCustomName] = useState('慢慢来');
  const [nfcWhisper, setNfcWhisper] = useState(NFC_WHISPERS[0]);
  const [copiedId, setCopiedId] = useState('');

  const activeSku = CRYSTAL_SKUS[nfcElem] || CRYSTAL_SKUS.水;
  const activeRecipes = BRACELET_RECIPES[activeSku.skuId] || BRACELET_RECIPES['LM-WATER-01'];

  const buildNfcChipUrl = () => {
    const url = new URL(window.location.href);
    url.searchParams.delete('admin');
    url.searchParams.delete('pair');
    url.searchParams.set('nfc', '1');
    url.searchParams.set('el', nfcElem);
    url.searchParams.set('recipe', nfcRecipeId);
    url.searchParams.set('name', nfcOwner.trim() || '有缘人');
    if (nfcCustomName.trim()) url.searchParams.set('title', nfcCustomName.trim());
    if (nfcWhisper.trim()) url.searchParams.set('w', nfcWhisper.trim());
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
    a.download = `lume-growth-data-${new Date().toISOString().slice(0, 10)}.json`;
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
            <ArrowLeft size={14} /> 返回售前落地页
          </button>
          <strong>LUME 商业操盘后台（NFC 发卡 · 增长漏斗 · 素材脚本）</strong>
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
            <BarChart3 size={14} /> 交互漏斗与留资 ({leads.length})
          </button>
          <button
            type="button"
            className={`adm-tab ${tab === 'scripts' ? 'adm-tab-on' : ''}`}
            onClick={() => setTab('scripts')}
          >
            <Flame size={14} /> 投流素材脚本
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
        {/* TAB 1: NFC CHIP GENERATOR */}
        {tab === 'nfc' && (
          <section className="adm-card">
            <h2>NFC 芯片一键发卡器（NTAG215 写入专属配方与私人命名）</h2>
            <p className="adm-sub">
              发货前将买家定制的配方、手串命名与留给未来的话写入短链接并刷入 NTAG215 NFC 主珠。买家收货轻碰手机即可唤醒同款手串与每日盘珠仪式。
            </p>
            <div className="adm-grid-3">
              <div className="adm-field">
                <label>买家昵称</label>
                <input type="text" value={nfcOwner} onChange={(e) => setNfcOwner(e.target.value)} />
              </div>
              <div className="adm-field">
                <label>五行主款</label>
                <select
                  value={nfcElem}
                  onChange={(e) => {
                    const nextEl = e.target.value;
                    setNfcElem(nextEl);
                    const s = CRYSTAL_SKUS[nextEl];
                    const r = (BRACELET_RECIPES[s.skuId] || [])[0];
                    if (r) setNfcRecipeId(r.id);
                  }}
                >
                  {Object.values(CRYSTAL_SKUS).map((s) => (
                    <option key={s.element} value={s.element}>
                      补「{s.element}」· {s.shortName} (¥{s.price})
                    </option>
                  ))}
                </select>
              </div>
              <div className="adm-field">
                <label>交付配方</label>
                <select value={nfcRecipeId} onChange={(e) => setNfcRecipeId(e.target.value)}>
                  {activeRecipes.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.label} (¥{r.price})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="adm-grid-2" style={{ marginTop: 10 }}>
              <div className="adm-field">
                <label>手串私人命名</label>
                <input
                  type="text"
                  maxLength={12}
                  value={nfcCustomName}
                  onChange={(e) => setNfcCustomName(e.target.value)}
                />
              </div>
              <div className="adm-field">
                <label>封存寄语</label>
                <input
                  type="text"
                  maxLength={28}
                  value={nfcWhisper}
                  onChange={(e) => setNfcWhisper(e.target.value)}
                />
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
                  onClick={() =>
                    onPreviewNfc({
                      el: nfcElem,
                      recipeId: nfcRecipeId,
                      name: nfcOwner.trim() || '有缘人',
                      title: nfcCustomName.trim(),
                      whisper: nfcWhisper.trim(),
                      strokes: [],
                    })
                  }
                >
                  <ExternalLink size={14} /> 预览买家唤醒仪式页
                </button>
              </div>
            </div>
          </section>
        )}

        {/* TAB 2: CLEAN INTERACTIVE GROWTH FUNNEL */}
        {tab === 'funnel' && (
          <section className="adm-card">
            <div className="adm-head-row">
              <div>
                <h2>精细化互动增长漏斗（本地调试视图）</h2>
                <p className="adm-sub">
                  已按 Codex 审计拆清每一步独立事件（首次盘珠 → 直觉确认 → 生日揭晓 → 配方 DIY → NFC 封存 → 双生盲选 → 下单留资）。注：当前为浏览器本地统计，正式投流需对接采集接口与店铺订单回传。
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
                <span>落地页访问</span>
                <strong>{f.landing_view || 0}</strong>
              </div>
              <div className="kpi-box">
                <span>首次触摸盘珠</span>
                <strong>
                  {f.first_bead_touch || 0} <em>({pct(f.first_bead_touch, f.landing_view)})</em>
                </strong>
              </div>
              <div className="kpi-box">
                <span>完成双揭晓</span>
                <strong>
                  {f.match_reveal || 0} <em>({pct(f.match_reveal, f.landing_view)})</em>
                </strong>
              </div>
              <div className="kpi-box">
                <span>DIY 换珠 / 封存 NFC</span>
                <strong>
                  {(f.design_change || 0)} / {(f.nfc_seal_created || 0)}
                </strong>
              </div>
              <div className="kpi-box">
                <span>双生盲选发起</span>
                <strong>{f.pair_invite_created || 0}</strong>
              </div>
              <div className="kpi-box kpi-gold">
                <span>打开定制 / 已留资</span>
                <strong>
                  {f.checkout_open || 0} / {leads.length}
                </strong>
              </div>
            </div>

            <h3 style={{ marginTop: 18 }}>定制意向 / 留资记录（{leads.length}）</h3>
            {leads.length === 0 ? (
              <p className="adm-sub">暂无留资记录，完成定制并提交后将显示在此。</p>
            ) : (
              <div className="leads-table">
                {leads.map((ld, i) => (
                  <div key={i} className="lead-row">
                    <b>
                      {ld.type === 'pair' ? `[双生对串] ${ld.summary}` : ld.summary}
                    </b>
                    <span>¥{ld.price} · {ld.wristSummary}</span>
                    <span>联系：{ld.contact}</span>
                    <em>{ld.customName || '默认命名'}</em>
                  </div>
                ))}
              </div>
            )}

            <h3 style={{ marginTop: 18 }}>最近实时事件流（{events.length}）</h3>
            <ul className="adm-events">
              {events.slice(0, 14).map((e, i) => (
                <li key={i}>
                  <span>{e.ts.slice(11, 19)}</span>
                  <b>{e.event}</b>
                  <em>{e.detail}</em>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* TAB 3: AD SCRIPTS */}
        {tab === 'scripts' && (
          <section className="adm-card">
            <h2>小红书 & 抖音原生交互投流脚本</h2>
            <p className="adm-sub">每个交互本身就是一条高完播率广告素材，拍摄时建议配合真实天然矿石上手特写。</p>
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

        {/* TAB 4: CONFIG */}
        {tab === 'config' && (
          <section className="adm-card">
            <h2>店铺外跳承接与大模型 API 配置</h2>
            <div className="adm-form">
              <label>小红书店 / 抖店 / 微信小店商品链接（选填，填入后定制按钮支持直接外跳下单）</label>
              <input
                type="text"
                value={storeCfg.shopUrl}
                onChange={(e) => setStoreCfg({ ...storeCfg, shopUrl: e.target.value })}
                placeholder="https://..."
              />
              <label>主理人企业微信号（预约实拍选珠与私域成交）</label>
              <input
                type="text"
                value={storeCfg.wechatId}
                onChange={(e) => setStoreCfg({ ...storeCfg, wechatId: e.target.value })}
              />
              <label>定制交付权益说明</label>
              <input
                type="text"
                value={storeCfg.couponText}
                onChange={(e) => setStoreCfg({ ...storeCfg, couponText: e.target.value })}
              />

              <hr className="adm-hr" />

              <label>DeepSeek / OpenAI Base URL（用于售后 NFC 守护灵对话）</label>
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
              {savedNotice ? '✓ 已保存配置' : '保存配置'}
            </button>
          </section>
        )}
      </main>
    </div>
  );
}
