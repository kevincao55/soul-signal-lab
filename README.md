# 玄学 · K-FATE LAB（2026 非传统双爆款版）

抛弃传统“选择题 + 二维码海报 + 扣 111”旧套路，全面重构为 2026 年原生级流畅的 C 端双引擎轻应用：
1. **引擎 A · K线人生大盘（视觉刷屏拉新）**：遵循 A 股红涨绿跌直觉的 60fps 可拖拽交互 K 线，支持「5 秒爆款录屏回放」「好友双人走势叠加 PK（测黄金交叉年）」「无码高级研报晒图卡」。
2. **引擎 B · AI 毒舌聊天显微镜 + 嘴替反杀（高频复访变现）**：粘贴真实微信/职场对话，激光逐句显微扫描，落印纸质物理检疫单（诚意含金量 / 画饼指数 / 逐句人话翻译），并提供 3 句一键复制的「嘴替反杀回复」。

## 在线公网入口（GitHub Pages）

- **K线人生大盘（拉新主入口）**：https://kevincao55.github.io/soul-signal-lab/?v=kline
- **AI 毒舌聊天显微镜（复访与变现入口）**：https://kevincao55.github.io/soul-signal-lab/?v=forensics
- **隐藏运营后台（2026 非传统流量作战台 / 双引擎数据漏斗 / DeepSeek API 配置）**：https://kevincao55.github.io/soul-signal-lab/?admin=1

## 目录结构

```text
玄学/
├── docs/                                         # 聊天沉淀、战略规划与 2026 增长架构文档
│   ├── 00-玄学项目历史聊天记录与决策沉淀.md
│   ├── 01-OPC与小团队AI工作流蓝图.md
│   ├── 02-双版本整体规划与可行性评估.md
│   ├── 03-全平台爆款获客与引流线索手册.md
│   └── 04-2026非传统爆款流量与增长架构.md
├── src/
│   ├── App.jsx                                   # 原生级底部悬浮导航 + ?admin=1 运营后台
│   ├── components/
│   │   ├── LifeKLine.jsx                         # 引擎 A：K线人生大盘 + 5秒录屏回放 + 双人叠加PK
│   │   ├── KLineChartCanvas.jsx                  # 60fps Retina-DPI 可拖拽十字线 Canvas K线图
│   │   ├── ChatForensics.jsx                     # 引擎 B：激光扫描聊天显微镜 + 纸质检疫单 + 嘴替反杀
│   │   ├── TrafficStudio.jsx                     # 2026 非传统爆款流量作战台
│   │   └── AnalyticsBoard.jsx                    # 双引擎漏斗数据对比看板
│   └── utils/
│       ├── klineEngine.js                        # K线生成、MA5均线、双人黄金交叉与风险对冲算法
│       ├── forensicsEngine.js                    # 动态中文聊天语义显微镜 + 可选 DeepSeek 实时接入
│       ├── exportCard.js                         # 零二维码高级晒图卡渲染（Bloomberg卡 / 纸质检疫单）
│       ├── soundFx.js                            # Web Audio 触觉滴答、K线跳动与红章落印音效
│       ├── aiEngine.js                           # 大模型 API 配置持久化
│       └── telemetry.js                          # 本地双引擎行为埋点
├── deploy.sh                                     # 一键构建并发布到 GitHub Pages
└── package.json
```

## 本地开发与一键发布

```bash
npm run dev     # 本地预览 http://localhost:5173
npm run build   # 生产构建
npm run deploy  # 一键发布到 GitHub Pages 公网
```
