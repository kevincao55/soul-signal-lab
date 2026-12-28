import React, { useMemo, useState } from 'react';
import {
  Volume2,
  VolumeX,
  TrendingUp,
  ScanLine,
  Flame,
  BarChart3,
  Settings,
  ArrowLeft,
  Copy,
  Check,
} from 'lucide-react';
import LifeKLine from './components/LifeKLine';
import ChatForensics from './components/ChatForensics';
import AnalyticsBoard from './components/AnalyticsBoard';
import TrafficStudio from './components/TrafficStudio';
import { getTelemetry, resetTelemetry } from './utils/telemetry';
import { getLlmConfig, saveLlmConfig } from './utils/aiEngine';
import { decodeVsPayload } from './utils/klineEngine';
import { isSoundEnabled, setSoundEnabled, playTap } from './utils/soundFx';

function readInitialUrl() {
  const params = new URLSearchParams(window.location.search);
  const isAdmin = params.get('admin') === '1';
  const vRaw = params.get('v');
  const activeTab =
    vRaw === 'forensics' || vRaw === 'love' || vRaw === 'chat' ? 'forensics' : 'kline';
  const vsPartner = decodeVsPayload(params.get('vs'));
  return { isAdmin, activeTab, vsPartner };
}

function buildDirectLink(vKey) {
  const url = new URL(window.location.href);
  url.searchParams.delete('admin');
  url.searchParams.delete('vs');
  url.searchParams.set('v', vKey);
  return url.toString();
}

export default function App() {
  const initial = useMemo(() => readInitialUrl(), []);
  const [adminMode, setAdminMode] = useState(initial.isAdmin);
  const [adminTab, setAdminTab] = useState('traffic');
  const [activeTab, setActiveTab] = useState(initial.activeTab); // kline | forensics
  const [vsPartner] = useState(initial.vsPartner);
  const [telemetry, setTelemetry] = useState(() => getTelemetry());
  const [muted, setMuted] = useState(!isSoundEnabled());

  const [llmCfg, setLlmCfg] = useState(() => getLlmConfig());
  const [savedNotice, setSavedNotice] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState('');

  const switchTab = (next) => {
    if (next === activeTab) return;
    playTap();
    setActiveTab(next);
    const url = new URL(window.location.href);
    url.searchParams.delete('admin');
    url.searchParams.set('v', next);
    window.history.replaceState({}, '', url.toString());
    window.scrollTo({ top: 0, behavior: 'smooth' });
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

  const copyDistLink = (vKey) => {
    navigator.clipboard?.writeText(buildDirectLink(vKey));
    setCopiedUrl(vKey);
    setTimeout(() => setCopiedUrl(''), 1800);
  };

  if (adminMode) {
    return (
      <div className="admin-shell">
        <header className="admin-topbar">
          <div className="admin-brand">
            <button type="button" className="adm-btn" onClick={exitAdmin}>
              <ArrowLeft size={15} /> 返回纯净 C 端
            </button>
            <strong>K-FATE LAB 2026 增长与数据后台</strong>
          </div>
          <nav className="admin-nav">
            <button
              type="button"
              className={`adm-tab ${adminTab === 'traffic' ? 'adm-tab-on' : ''}`}
              onClick={() => setAdminTab('traffic')}
            >
              <Flame size={14} /> 2026 非传统流量引擎
            </button>
            <button
              type="button"
              className={`adm-tab ${adminTab === 'stats' ? 'adm-tab-on' : ''}`}
              onClick={() => setAdminTab('stats')}
            >
              <BarChart3 size={14} /> 双引擎数据漏斗
            </button>
            <button
              type="button"
              className={`adm-tab ${adminTab === 'config' ? 'adm-tab-on' : ''}`}
              onClick={() => setAdminTab('config')}
            >
              <Settings size={14} /> 实时大模型 API
            </button>
          </nav>
        </header>

        <main className="admin-main">
          <div className="dist-links-bar">
            <div className="dist-item">
              <span className="dist-tag k">引擎 A · K线人生大盘独立入口</span>
              <code>{buildDirectLink('kline')}</code>
              <button type="button" className="adm-btn" onClick={() => copyDistLink('kline')}>
                {copiedUrl === 'kline' ? <Check size={14} /> : <Copy size={14} />}
                {copiedUrl === 'kline' ? '已复制' : '复制'}
              </button>
            </div>
            <div className="dist-item">
              <span className="dist-tag f">引擎 B · AI 毒舌聊天显微镜入口</span>
              <code>{buildDirectLink('forensics')}</code>
              <button type="button" className="adm-btn" onClick={() => copyDistLink('forensics')}>
                {copiedUrl === 'forensics' ? <Check size={14} /> : <Copy size={14} />}
                {copiedUrl === 'forensics' ? '已复制' : '复制'}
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
              <h3>接入真实大模型 API（可选，支持 DeepSeek / OpenAI 兼容接口）</h3>
              <p className="cfg-note">
                不填 API Key 时默认使用内置动态中文语义显微镜引擎（零延迟、零成本）；填入 DeepSeek Key 后，聊天法医会直接调用真实大模型生成逐句毒舌拆解。
              </p>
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
              <button
                type="button"
                className="vbtn vbtn-primary"
                style={{ marginTop: 14 }}
                onClick={() => {
                  saveLlmConfig(llmCfg);
                  setSavedNotice(true);
                  setTimeout(() => setSavedNotice(false), 1800);
                }}
              >
                {savedNotice ? '✓ 已保存到本地' : '保存模型配置'}
              </button>
            </div>
          )}
        </main>
      </div>
    );
  }

  return (
    <div className="app-viewport">
      <div className="app-frame">
        {/* Ultra-minimal Native Top Bar */}
        <div className="native-topbar">
          <div className="brand-mark">
            <span className={`brand-pulse ${activeTab === 'kline' ? 'pulse-red' : 'pulse-acid'}`} />
            <span>K-FATE LAB</span>
          </div>
          <button
            type="button"
            className="mute-circle"
            onClick={toggleSound}
            aria-label="声音开关"
          >
            {muted ? <VolumeX size={15} /> : <Volume2 size={15} />}
          </button>
        </div>

        {/* Active Module Container with Smooth Fade-Slide Key Transition */}
        <main className="app-content" key={activeTab}>
          {activeTab === 'kline' ? (
            <LifeKLine vsPartner={vsPartner} onTelemetryChange={setTelemetry} />
          ) : (
            <ChatForensics onTelemetryChange={setTelemetry} />
          )}
        </main>

        {/* Native iOS-Style Floating Bottom Dock */}
        <nav className="floating-dock" aria-label="主导航">
          <button
            type="button"
            className={`dock-item ${activeTab === 'kline' ? 'dock-active-k' : ''}`}
            onClick={() => switchTab('kline')}
          >
            <TrendingUp size={17} />
            <span>K线人生</span>
          </button>
          <button
            type="button"
            className={`dock-item ${activeTab === 'forensics' ? 'dock-active-f' : ''}`}
            onClick={() => switchTab('forensics')}
          >
            <ScanLine size={17} />
            <span>毒舌法医</span>
          </button>
        </nav>
      </div>
    </div>
  );
}
