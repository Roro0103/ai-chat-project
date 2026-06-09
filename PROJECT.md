# AI 智能聊天助手

## 项目介绍

基于 React + Node.js 构建的 AI 聊天应用，支持流式 SSE 响应、多会话管理、主题切换及消息持久化。用户可创建多个独立对话，AI 回复以流式方式逐字展示，提供流畅的对话体验。

---

## 技术栈

### 前端

| 技术 | 用途 |
|------|------|
| React 19 | UI 框架 |
| TypeScript | 类型安全 |
| Vite | 构建工具 |
| Zustand | 状态管理 |
| TailwindCSS | 样式方案 |
| React Markdown | Markdown 渲染 |
| Lucide React | 图标库 |

### 后端

| 技术 | 用途 |
|------|------|
| Node.js | 运行环境 |
| Express | Web 框架 |
| SiliconFlow API | AI 大模型 |

---

## 技术实现

### 1. SSE 流式响应

后端代理 SiliconFlow API 的流式接口，将流式数据转发给前端：

```javascript
// backend/server.js
const stream = await openai.chat.completions.create({
  model: 'Qwen/Qwen2.5-72B-Instruct',
  messages,
  stream: true
});

for await (const chunk of stream) {
  const content = chunk.choices[0]?.delta?.content;
  if (content) {
    res.write(formatSSE(content)); // data: {"content":"xxx"}\n\n
  }
}
```

前端通过 `fetch` + `ReadableStream` 读取流式数据，逐块更新消息内容：

```javascript
// 前端流式读取
const reader = response.body.getReader();
while ({ done, value } = await reader.read()) {
  const text = decoder.decode(value);
  // 解析 SSE 数据，更新 UI
  onChunk(fullContent);
}
```

### 2. 状态管理 (Zustand)

使用 Zustand 管理聊天状态，支持持久化：

```typescript
const useSessionStore = create<SessionState>()(
  persist(
    (set, get) => ({
      sessions: [],
      addMessageToCurrentSession: (message) => {
        // 添加消息到当前会话
      },
      updateMessageContent: (id, content) => {
        // 增量更新消息（流式用）
      }
    }),
    { name: 'session-storage', storage: createJSONStorage(() => localStorage) }
  )
);
```

### 3. 多会话管理

- 每个会话独立存储，支持创建、切换、删除
- 按用户昵称隔离数据（`session-storage-{nickname}`）
- 会话标题自动生成（取用户第一条消息）

### 4. 主题切换

```typescript
// 存储主题状态
const useThemeStore = create((set) => ({
  theme: 'light',
  toggleTheme: () => set((s) => ({ theme: s.theme === 'light' ? 'dark' : 'light' }))
}));

// 应用主题
document.documentElement.classList.toggle('dark', theme === 'dark');
```

### 5. 消息渲染

- 用户消息：纯文本展示
- AI 消息：通过 `react-markdown` 渲染，支持代码块、列表等格式
- 流式过程中显示加载动画，内容逐字更新

---

## 项目结构

```
├── src/
│   ├── components/       # UI 组件
│   │   ├── ChatInput.tsx
│   │   ├── ChatMessage.tsx
│   │   ├── MessageList.tsx
│   │   └── Sidebar.tsx
│   ├── store/            # 状态管理
│   │   ├── sessionStore.ts
│   │   ├── userStore.ts
│   │   └── themeStore.ts
│   ├── services/         # 业务逻辑
│   │   └── chatService.ts
│   └── hooks/            # 自定义 Hooks
├── backend/
│   └── server.js         # Express 代理服务
└── package.json
```

---

## 快速部署

```bash
# 1. 安装依赖
npm install

# 2. 配置环境变量
echo "VITE_SILICONFLOW_API_KEY=your-key" > backend/.env

# 3. 启动
# 终端1: 后端
cd backend && node server.js
# 终端2: 前端
npm run dev
```