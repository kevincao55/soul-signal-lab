import React from 'react';
import { BarChart3, RotateCcw, Download, Trophy } from 'lucide-react';

function pct(num, den) {
  if (!den) return '0%';
  return `${Math.round((num / den) * 100)}%`;
}

export default function AnalyticsBoard({ data, onReset }) {
  const { A, B, events } = data;

  const viralScoreA = A.completes ? (A.shareClicks / A.completes) * 100 : 0;
  const viralScoreB = B.completes ? (B.shareClicks / B.completes) * 100 : 0;
  const payScoreA = A.completes ? (A.paywallClicks / A.completes) * 100 : 0;
  const payScoreB = B.completes ? (B.paywallClicks / B.completes) * 100 : 0;

  const exportJson = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ab-telemetry-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  let recommendation = '请先分别完整体验版本 A 和版本 B，再根据真实点击对比判断胜出方案。';
  if (A.completes > 0 || B.completes > 0) {
    if (viralScoreA > viralScoreB && payScoreB >= payScoreA) {
      recommendation = '当前趋势符合“A 主拉新裂变、B 主高客单变现”特征：建议用 A 的合盘钩子吸流量，在结果页导流到 B 做深度陪伴与订阅。';
    } else if (payScoreA > payScoreB && viralScoreA >= viralScoreB) {
      recommendation = '当前样本中 版本 A 同时在裂变和付费点击上占优，建议优先 All-in 版本 A 冲刺冷启动流量。';
    } else if (payScoreB > payScoreA) {
      recommendation = '当前样本中 版本 B 的付费意图更强，若配合精准小红书职场/搞钱内容矩阵，B 的单客变现效率最高。';
    }
  }

  return (
    <div className="analytics-wrap">
      <div className="analytics-head">
        <div>
          <h2><BarChart3 size={20} /> A/B 双版本漏斗对比看板</h2>
          <p>用于本地内测与种子群灰度验证，实时对比两个版本的流量裂变与付费意图</p>
        </div>
        <div className="analytics-btns">
          <button type="button" className="btn-outline" onClick={exportJson}>
            <Download size={15} /> 导出数据
          </button>
          <button type="button" className="btn-outline danger" onClick={onReset}>
            <RotateCcw size={15} /> 清零重置
          </button>
        </div>
      </div>

      <div className="verdict-box">
        <Trophy size={18} />
        <div>
          <strong>实时策略建议：</strong>
          <span>{recommendation}</span>
        </div>
      </div>

      <div className="compare-grid">
        <div className="compare-card card-a">
          <div className="compare-title">版本 A · 情感合盘高裂变</div>
          <div className="metric-row"><span>页面访问 (Views)</span><b>{A.views}</b></div>
          <div className="metric-row"><span>开始测评 (Starts)</span><b>{A.starts}</b></div>
          <div className="metric-row"><span>完成报告 (Completes)</span><b>{A.completes} ({pct(A.completes, A.starts)})</b></div>
          <div className="metric-row highlight"><span>生成裂变海报点击</span><b>{A.shareClicks} ({pct(A.shareClicks, A.completes)})</b></div>
          <div className="metric-row highlight"><span>¥9.9 解锁墙点击</span><b>{A.paywallClicks} ({pct(A.paywallClicks, A.completes)})</b></div>
          <div className="metric-row"><span>模拟付费完成</span><b>{A.unlocked}</b></div>
        </div>

        <div className="compare-card card-b">
          <div className="compare-title">版本 B · 搞钱决策 + AI 陪伴</div>
          <div className="metric-row"><span>页面访问 (Views)</span><b>{B.views}</b></div>
          <div className="metric-row"><span>开始推演 (Starts)</span><b>{B.starts}</b></div>
          <div className="metric-row"><span>完成推演 (Completes)</span><b>{B.completes} ({pct(B.completes, B.starts)})</b></div>
          <div className="metric-row highlight"><span>每日一签分享点击</span><b>{B.shareClicks} ({pct(B.shareClicks, B.completes)})</b></div>
          <div className="metric-row highlight"><span>¥29.9 月卡拦截点击</span><b>{B.paywallClicks} ({pct(B.paywallClicks, B.completes)})</b></div>
          <div className="metric-row"><span>AI 深度追问次数</span><b>{B.aiFollowups}</b></div>
        </div>
      </div>

      <div className="events-card">
        <h3>最近行为流水（最新 15 条）</h3>
        {events.length === 0 ? (
          <p className="empty-tip">暂无埋点记录，切换上方“版本 A”或“版本 B”体验一次即可看到实时数据。</p>
        ) : (
          <ul className="event-list">
            {events.slice(0, 15).map((ev, i) => (
              <li key={i}>
                <span className={`ev-badge ${ev.version === 'A' ? 'ev-a' : 'ev-b'}`}>版本 {ev.version}</span>
                <span className="ev-metric">{ev.metric}</span>
                <span className="ev-detail">{ev.detail}</span>
                <span className="ev-time">{new Date(ev.ts).toLocaleTimeString()}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
