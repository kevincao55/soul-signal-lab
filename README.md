# 玄学

面向国内 C 端市场的 AI 情绪合盘 & 新中式黑金决策双版本项目（含双人接力裂变、含真实可扫二维码 3:4 爆款海报、私域承接、全平台引流工坊及 AB 数据看板）。

## 在线公网入口（GitHub Pages）

- **版本 A · 缘分共振实验室（二次元梦幻疗愈风）**：https://kevincao55.github.io/soul-signal-lab/?v=love
- **版本 B · 问策黑金局（新中式黑金国潮风）**：https://kevincao55.github.io/soul-signal-lab/?v=wealth
- **隐藏运营后台（全平台引流工坊 / AB 数据看板 / 私域与 API 配置）**：https://kevincao55.github.io/soul-signal-lab/?admin=1

## 目录结构

```text
玄学/
├── docs/                                  # 项目完整战略、规划与获客文档
│   ├── 01-OPC与小团队AI工作流蓝图.md
│   ├── 02-双版本整体规划与可行性评估.md
│   └── 03-全平台爆款获客与引流线索手册.md
├── public/images/                         # 定制插画视觉资产（可直接替换）
├── src/
│   ├── App.jsx                            # 纯净 C 端路由 + ?admin=1 运营后台
│   ├── components/
│   │   ├── VersionA.jsx                   # 版本 A：二次元梦幻疗愈 · 3 幕情感合盘
│   │   ├── VersionB.jsx                   # 版本 B：新中式黑金国潮 · 3 幕问策与 AI 参谋
│   │   ├── TrafficStudio.jsx              # 全平台爆款引流工坊（小红书/抖音/视频号/暗号）
│   │   └── AnalyticsBoard.jsx             # AB 转化漏斗对比看板
│   └── utils/
│       ├── relayEngine.js                 # 3 幕情境题库 + 真双人接力链接编码/计算
│       ├── posterCanvas.js                # 含真实可扫二维码的 3:4 Canvas 高清海报渲染
│       ├── aiEngine.js                    # 内置演示引擎 + 可选 DeepSeek/OpenAI 实时接入
│       ├── soundFx.js                     # Web Audio 交互音效引擎
│       └── telemetry.js                   # 本地 AB 行为埋点统计
├── deploy.sh                              # 一键构建并发布到 GitHub Pages
└── package.json
```

## 本地开发与一键发布

```bash
# 1. 本地启动预览（http://localhost:5173）
npm run dev

# 2. 生产构建
npm run build

# 3. 一键重新发布到公网 GitHub Pages
npm run deploy
```
