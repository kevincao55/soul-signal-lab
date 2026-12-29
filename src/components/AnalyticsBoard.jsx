import React from 'react';
import { BarChart3, RotateCcw, Download } from 'lucide-react';

export default function AnalyticsBoard({ data, onReset }) {
  const { A, B, events } = data;

  const exportJson = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `luckbox-telemetry-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="ab-wrap">
      <div className="ab-head">
        <div>
          <h2>
            <BarChart3 size={18} /> 欧气盲盒机 · 实时互动与变现漏斗
          </h2>
          <p>追踪选盒率、撕拉链完拆率、宠物互动频次、闺蜜拍立得裂变及实体谷子/端盒券意向。</p>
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
          <h3>🎁 盲盒拆盒与裂变</h3>
          <div className="ab-row"><span>页面访问</span><strong>{A.views}</strong></div>
          <div className="ab-row"><span>挑盒进入摇盒台</span><strong>{A.starts}</strong></div>
          <div className="ab-row"><span>撕拉链完成出货</span><strong>{A.completes}</strong></div>
          <div className="ab-row"><span>生成拍立得 / 邀闺蜜贴贴</span><strong>{A.shareClicks}</strong></div>
        </div>
        <div className="ab-card">
          <h3>💖 宠物留存与付费意向</h3>
          <div className="ab-row"><span>戳脸 / 互动吸欧气次数</span><strong>{B.aiFollowups}</strong></div>
          <div className="ab-row"><span>点击实体吧唧 / 端盒券</span><strong>{B.paywallClicks}</strong></div>
          <div className="ab-row"><span>完成早鸟预约 / 模拟购券</span><strong>{B.unlocked}</strong></div>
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
                <b>{e.version === 'A' ? '拆盒' : '互动/变现'}</b>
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
