# AI Chat Assistant

基于 React + TypeScript + Vite 构建的 AI 聊天助手，支持流式响应。

## 功能

- AI 智能对话（流式响应）
- 多会话管理
- 消息持久化（localStorage）
- Markdown 渲染
- 暗色/亮色主题

## 技术栈

React 19 | TypeScript | Vite | Zustand | TailwindCSS | Express

## 快速开始

### 1. 安装依赖

```bash
npm install
```

### 2. 配置 API Key

在 `backend` 目录创建 `.env` 文件：

```env
VITE_SILICONFLOW_API_KEY=your-api-key
PORT=3001
```

### 3. 启动

```bash
# 终端1 - 启动后端
cd backend && node server.js

# 终端2 - 启动前端
npm run dev
```

访问 http://localhost:3000

## 项目结构

```
├── src/              # 前端源码
│   ├── components/   # React 组件
│   ├── store/        # Zustand 状态管理
│   └── services/     # API 服务
├── backend/          # 后端 Express 服务
└── README.md
```