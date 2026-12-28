import React from 'react';
import { BarChart3, RotateCcw, Download } from 'lucide-react';

function pct(num, den) {
  if (!den) return '0%';
  return `${Math.round((num / den) * 100)}%`;
}

export default function AnalyticsBoard({ data, onReset }) {
  const { A, B, events } = data;

  const exportJson = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `kfate-ab-telemetry-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="ab-wrap">
      <div className="ab-head">
        <div>
          <h2>
            <BarChart3 size={18} /> 双爆款引擎实时漏斗对比
          </h2>
          <p>对比「K线人生大盘（拉新裂变）」与「AI 毒舌聊天显微镜（复访变现）」的真实操作与付费点击。</p>
        </div>
        <div className="ab-btns">
          <button type="button" className="adm-btn" onClick={exportJson}>
            <Download size={14} /> 导出 JSON
          </button>
          <button type="button" className="adm-btn" onClick={onReset}>
            <RotateCcw size={14} /> 重置数据
          </button>
        </div>
      </div>

      <div className="ab-grid">
        <div className="ab-card">
          <h3>📈 引擎 A · K线人生大盘</h3>
          <div className="ab-row"><span>页面访问</span><strong>{A.views}</strong></div>
          <div className="ab-row"><span>调整出生年/切盘交互</span><strong>{A.starts + A.completes}</strong></div>
          <div className="ab-row"><span>录屏回放 / 晒图 / PK 点击</span><strong>{A.shareClicks}</strong></div>
          <div className="ab-row"><span>操盘清单付费墙点击</span><strong>{A.paywallClicks} ({pct(A.paywallClicks, A.views)})</strong></div>
          <div className="ab-row"><span>模拟解锁完成</span><strong>{A.unlocked}</strong></div>
        </div>

        <div className="ab-card">
          <h3>🔬 引擎 B · AI 毒舌聊天显微镜</h3>
          <div className="ab-row"><span>页面访问</span><strong>{B.views}</strong></div>
          <div className="ab-row"><span>显微扫描完成</span><strong>{B.completes}</strong></div>
          <div className="ab-row"><span>复制「嘴替反杀回复」</span><strong>{B.aiFollowups}</strong></div>
          <div className="ab-row"><span>导出无码检疫单</span><strong>{B.shareClicks}</strong></div>
          <div className="ab-row"><span>反杀剧本付费墙点击</span><strong>{B.paywallClicks} ({pct(B.paywallClicks, B.completes || B.views)})</strong></div>
        </div>
      </div>

      <div className="ab-log">
        <h4>最近实时事件流（{events.length}）</h4>
        {events.length === 0 ? (
          <p className="ab-empty">暂无事件，请先返回 C 端体验 K 线与聊天显微镜。</p>
        ) : (
          <ul>
            {events.slice(0, 15).map((e, i) => (
              <li key={i}>
                <span>{e.ts.slice(11, 19)}</span>
                <b>{e.version === 'A' ? 'K线' : '法医'}</b>
                <span>{e.metric}</span>
                <em>{e.detail}</em>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
