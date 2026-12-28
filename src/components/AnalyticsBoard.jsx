import React from 'react';
import { BarChart3, RotateCcw, Download } from 'lucide-react';

export default function AnalyticsBoard({ data, onReset }) {
  const { A, B, events } = data;

  const exportJson = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `oracle-telemetry-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="ab-wrap">
      <div className="ab-head">
        <div>
          <h2>
            <BarChart3 size={18} /> 观象神谕 · 实时转化漏斗
          </h2>
          <p>追踪本命起盘、无码壁纸保存、五行合盘裂变及 AI 命理师付费解锁意图。</p>
        </div>
        <div className="ab-btns">
          <button type="button" className="adm-btn" onClick={exportJson}>
            <Download size={14} /> 导出 JSON
          </button>
          <button type="button" className="adm-btn" onClick={onReset}>
            <RotateCcw size={14} /> 重置
          </button>
        </div>
      </div>

      <div className="ab-grid">
        <div className="ab-card">
          <h3>✦ 本命起盘与传播</h3>
          <div className="ab-row"><span>页面访问</span><strong>{A.views}</strong></div>
          <div className="ab-row"><span>完成聚能起盘</span><strong>{A.completes}</strong></div>
          <div className="ab-row"><span>存壁纸 / 发合盘邀请</span><strong>{A.shareClicks}</strong></div>
        </div>
        <div className="ab-card">
          <h3>⚡ 五行合盘与 AI 问卦</h3>
          <div className="ab-row"><span>完成双人五行合盘</span><strong>{B.completes}</strong></div>
          <div className="ab-row"><span>AI 命理师追问次数</span><strong>{B.aiFollowups}</strong></div>
          <div className="ab-row"><span>触发深度解锁付费墙</span><strong>{B.paywallClicks}</strong></div>
          <div className="ab-row"><span>模拟解锁完成</span><strong>{B.unlocked}</strong></div>
        </div>
      </div>

      <div className="ab-log">
        <h4>最近实时事件流（{events.length}）</h4>
        {events.length === 0 ? (
          <p>暂无记录</p>
        ) : (
          <ul>
            {events.slice(0, 15).map((e, i) => (
              <li key={i}>
                <span>{e.ts.slice(11, 19)}</span>
                <b>{e.version === 'A' ? '起盘' : '合盘/问卦'}</b>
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
