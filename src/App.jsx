import React, { useMemo, useState } from 'react';
import {
  Volume2,
  VolumeX,
  Flame,
  BarChart3,
  Settings,
  ArrowLeft,
  Copy,
  Check,
  Sparkles,
  Compass,
} from 'lucide-react';
import VersionA from './components/VersionA';
import VersionB from './components/VersionB';
import AnalyticsBoard from './components/AnalyticsBoard';
import TrafficStudio from './components/TrafficStudio';
import { getTelemetry, resetTelemetry } from './utils/telemetry';
import { getLlmConfig, saveLlmConfig } from './utils/aiEngine';
import {
  decodePairPayload,
  getPrivateConfig,
  savePrivateConfig,
  buildShareUrl,
} from './utils/relayEngine';
import { isSoundEnabled, setSoundEnabled, playTap } from './utils/soundFx';

function readUrlState() {
  const params = new URLSearchParams(window.location.search);
  const isAdmin = params.get('admin') === '1';
  const v = params.get('v') === 'wealth' ? 'wealth' : 'love';
  const partnerData = decodePairPayload(params.get('pair'));
  return { isAdmin, v, partnerData };
}

export default function App() {
  const initial = useMemo(() => readUrlState(), []);
  const [adminMode, setAdminMode] = useState(initial.isAdmin);
  const [adminTab, setAdminTab] = useState('traffic'); // traffic | stats | config
  const [version, setVersion] = useState(initial.v); // love | wealth
  const [partnerData, setPartnerData] = useState(initial.partnerData);
  const [telemetry, setTelemetry] = useState(() => getTelemetry());
  const [muted, setMuted] = useState(!isSoundEnabled());

  const [llmCfg, setLlmCfg] = useState(() => getLlmConfig());
  const [privateCfg, setPrivateCfg] = useState(() => getPrivateConfig());
  const [savedNotice, setSavedNotice] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState('');

  const switchVersion = (nextV) => {
    playTap();
    setVersion(nextV);
    setPartnerData(null);
    const url = new URL(window.location.href);
    url.searchParams.delete('admin');
    url.searchParams.delete('pair');
    url.searchParams.set('v', nextV);
    window.history.replaceState({}, '', url.toString());
  };

  const toggleSound = () => {
    const next = !muted;
    setMuted(next);
    setSoundEnabled(!next);
    if (!next) playTap();
  };

  const exitAdmin = () => {
    setAdminMode(false);
    const url = new URL(window.location.href);
    url.searchParams.delete('admin');
    window.history.replaceState({}, '', url.toString());
  };

  const handleSaveSettings = () => {
    saveLlmConfig(llmCfg);
    savePrivateConfig(privateCfg);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2000);
  };

  const copyDistLink = (vKey) => {
    const u = buildShareUrl(vKey);
    navigator.clipboard?.writeText(u);
    setCopiedUrl(vKey);
    setTimeout(() => setCopiedUrl(''), 1800);
  };

  if (adminMode) {
    const loveLink = buildShareUrl('love');
    const wealthLink = buildShareUrl('wealth');
    return (
      <div className="admin-shell">
        <header className="admin-topbar">
          <div className="admin-brand">
            <button type="button" className="btn-outline" onClick={exitAdmin}>
              <ArrowLeft size={15} /> 返回纯净 C 端页面
            </button>
            <strong>运营后台（仅限 `?admin=1` 访问）</strong>
          </div>
          <nav className="admin-nav">
            <button
              type="button"
              className={`ptab ${adminTab === 'traffic' ? 'ptab-active' : ''}`}
              onClick={() => setAdminTab('traffic')}
            >
              <Flame size={14} /> 全平台引流工坊
            </button>
            <button
              type="button"
              className={`ptab ${adminTab === 'stats' ? 'ptab-active' : ''}`}
              onClick={() => setAdminTab('stats')}
            >
              <BarChart3 size={14} /> AB 数据看板
            </button>
            <button
              type="button"
              className={`ptab ${adminTab === 'config' ? 'ptab-active' : ''}`}
              onClick={() => setAdminTab('config')}
            >
              <Settings size={14} /> 私域与模型配置
            </button>
          </nav>
        </header>

        <main className="admin-main">
          <div className="dist-links-bar">
            <div className="dist-item">
              <span className="dist-tag a">版本 A · 恋爱合盘独立投放链</span>
              <code>{loveLink}</code>
              <button type="button" className="btn-outline" onClick={() => copyDistLink('love')}>
                {copiedUrl === 'love' ? <Check size={14} /> : <Copy size={14} />}
                {copiedUrl === 'love' ? '已复制' : '复制'}
              </button>
            </div>
            <div className="dist-item">
              <span className="dist-tag b">版本 B · 黑金国潮独立投放链</span>
              <code>{wealthLink}</code>
              <button type="button" className="btn-outline" onClick={() => copyDistLink('wealth')}>
                {copiedUrl === 'wealth' ? <Check size={14} /> : <Copy size={14} />}
                {copiedUrl === 'wealth' ? '已复制' : '复制'}
              </button>
            </div>
          </div>

          {adminTab === 'traffic' && <TrafficStudio />}
          {adminTab === 'stats' && (
            <AnalyticsBoard
              data={telemetry}
              onReset={() => setTelemetry(resetTelemetry())}
            />
          )}
          {adminTab === 'config' && (
            <div className="config-panel">
              <h3>私域承接配置（展示在结果页底部）</h3>
              <div className="cfg-form">
                <label>主理人微信号 / 企微号</label>
                <input
                  type="text"
                  value={privateCfg.wechatId}
                  onChange={(e) => setPrivateCfg({ ...privateCfg, wechatId: e.target.value })}
                />
                <label>通过暗号（如：共振 / 参谋）</label>
                <input
                  type="text"
                  value={privateCfg.keyword}
                  onChange={(e) => setPrivateCfg({ ...privateCfg, keyword: e.target.value })}
                />
                <label>私域承接利益点标题</label>
                <input
                  type="text"
                  value={privateCfg.ctaTitle}
                  onChange={(e) => setPrivateCfg({ ...privateCfg, ctaTitle: e.target.value })}
                />
              </div>

              <h3 style={{ marginTop: 22 }}>大模型 API 配置（可选，不填默认用内置引擎）</h3>
              <div className="cfg-form">
                <label>API Base URL</label>
                <input
                  type="text"
                  value={llmCfg.baseUrl}
                  onChange={(e) => setLlmCfg({ ...llmCfg, baseUrl: e.target.value })}
                  placeholder="https://api.deepseek.com/v1"
                />
                <label>Model</label>
                <input
                  type="text"
                  value={llmCfg.model}
                  onChange={(e) => setLlmCfg({ ...llmCfg, model: e.target.value })}
                  placeholder="deepseek-chat"
                />
                <label>API Key（仅保存在当前浏览器）</label>
                <input
                  type="password"
                  value={llmCfg.apiKey}
                  onChange={(e) => setLlmCfg({ ...llmCfg, apiKey: e.target.value })}
                  placeholder="sk-..."
                />
              </div>

              <button type="button" className="save-admin-btn" onClick={handleSaveSettings}>
                {savedNotice ? '✓ 已保存到本地' : '保存全部运营配置'}
              </button>
            </div>
          )}
        </main>
      </div>
    );
  }

  return (
    <div className={`c-end-viewport ${version === 'love' ? 'bg-ambient-love' : 'bg-ambient-wealth'}`}>
      <div className="c-end-canvas">
        <div className="floating-c-nav">
          <div className="c-switch-pill">
            <button
              type="button"
              className={version === 'love' ? 'c-sw-active-a' : ''}
              onClick={() => switchVersion('love')}
            >
              <Sparkles size={12} /> 缘分共振
            </button>
            <button
              type="button"
              className={version === 'wealth' ? 'c-sw-active-b' : ''}
              onClick={() => switchVersion('wealth')}
            >
              <Compass size={12} /> 黑金问策
            </button>
          </div>

          <button type="button" className="c-sound-btn" onClick={toggleSound} title="音效开关">
            {muted ? <VolumeX size={15} /> : <Volume2 size={15} />}
          </button>
        </div>

        {version === 'love' ? (
          <VersionA
            key="love"
            partnerData={partnerData}
            onTelemetryChange={setTelemetry}
          />
        ) : (
          <VersionB
            key="wealth"
            partnerData={partnerData}
            onTelemetryChange={setTelemetry}
          />
        )}
      </div>
    </div>
  );
}
