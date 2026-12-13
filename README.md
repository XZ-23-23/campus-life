# AI 知识宇宙 · 可交互 3D 术语星图

本仓库现在只放这一个东西：**[`ai-knowledge-3d/`](ai-knowledge-3d/)** —— 一个单文件、零依赖、离线可用的 3D 交互页面，把 79 个 AI 核心术语分布在 8 个领域组成的"星系带"上。

[![预览](ai-knowledge-3d/preview.jpg)](ai-knowledge-3d/index.html)

## 快速开始

- **直接看**：下载 `ai-knowledge-3d/index.html`，双击即开（无需构建、无 CDN 依赖）
- **在线看**：仓库 Settings → Pages → Source 选 `Deploy from a branch`，分支 `main`、目录 `/`，发布后访问
  `https://xz-23-23.github.io/campus-life/ai-knowledge-3d/`

## 里面是什么

| 领域 | 术语数 | 举例 |
|---|---|---|
| 基础概念 | 9 | 归纳偏置、自监督学习、过拟合 |
| 机器学习工程 | 9 | 数据泄漏、偏差-方差权衡、交叉验证 |
| 神经网络 | 10 | 注意力机制、残差连接、层归一化 |
| 大语言模型 | 10 | KV 缓存、MoE、缩放定律 |
| 训练与微调 | 10 | LoRA、DPO、灾难性遗忘、对齐税 |
| 推理与生成 | 11 | 温度、RAG、思维链、投机解码 |
| 智能体与工具 | 10 | ReAct、MCP、沙箱、人在回路 |
| 评估与安全 | 10 | 混淆矩阵、奖励黑客、数据投毒 |

详细说明、交互表与"怎么加术语"见 [ai-knowledge-3d/README.md](ai-knowledge-3d/README.md)。

## 历史

仓库原名 `campus-life`，早期内容是微信小程序「校园小本」（生活费记账 + 课表）。
该小程序已从仓库移除，源码仍保留在提交历史里，可随时取回：

```bash
git show 5cd7eef:app.json          # 看单个文件
git checkout 5cd7eef -- .          # 恢复整份小程序代码
git archive 5cd7eef -o campus-life.zip   # 打包导出
```