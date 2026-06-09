import { useSessionStore } from '../store/sessionStore';

export const sendMessage = async (content: string) => {
  const {
    getCurrentSession,
    addMessageToCurrentSession,
    updateSessionTitle,
    deleteMessageFromCurrentSession,
    updateMessageContent,
    setMessageLoading
  } = useSessionStore.getState();

  const currentSession = getCurrentSession();
  if (!currentSession) return;

  const sessionId = currentSession.id;

  // 添加用户消息
  addMessageToCurrentSession({ role: 'user', content });

  // 历史消息
  const conversationHistory = currentSession.messages
    .filter(msg => msg.role === 'user' || (msg.role === 'assistant' && !msg.isLoading))
    .slice(-10)
    .map(msg => ({ role: msg.role, content: msg.content }));

  // 加载消息 ID
  const loadingId = `loading-${Date.now()}`;

  // 添加加载消息
  addMessageToCurrentSession({
    role: 'assistant',
    content: '',
    id: loadingId,
    isLoading: true
  } as any);

  try {
    // 调用流式 API
    await streamAPI(content, conversationHistory, (content) => {
      updateMessageContent(loadingId, content);
    });

    // 流式结束，关闭 loading 状态
    setMessageLoading(loadingId, false);

    // 如果是第一条消息，更新标题
    const updatedSession = getCurrentSession();
    if (updatedSession && updatedSession.messages.length === 2) {
      const newTitle = content.slice(0, 30) + (content.length > 30 ? '...' : '');
      updateSessionTitle(sessionId, newTitle);
    }

  } catch (error) {
    console.error('AI 响应错误:', error);
    const errorMsg = error instanceof Error ? error.message : 'AI服务响应失败';

    // 删除加载消息
    deleteMessageFromCurrentSession(loadingId);

    // 添加错误消息
    addMessageToCurrentSession({
      role: 'assistant',
      content: `❌ 出错了：${errorMsg}。请稍后重试。`
    });
  }
};

// 流式 API 调用函数
const streamAPI = async (
  userMessage: string,
  history: Array<{ role: string; content: string }>,
  onChunk: (content: string) => void
): Promise<void> => {
  const messages = [
    { role: 'system', content: '你是一个友好的AI助手，请用中文回答。' },
    ...history.slice(-10),
    { role: 'user', content: userMessage }
  ];

  const response = await fetch('/api/chat', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ messages })
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    const errorMsg = errorData.error || `HTTP ${response.status}`;
    throw new Error(`API 调用失败: ${errorMsg}`);
  }

  if (!response.body) {
    throw new Error('响应体为空');
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  let fullContent = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop() || '';

    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || !trimmed.startsWith('data:')) continue;

      const data = trimmed.slice(5).trim();
      // 忽略结束标记
      if (data === '[DONE]' || data === '') {
        continue;
      }

      try {
        const parsed = JSON.parse(data);
        const content = parsed.content;
        if (content && content !== '[DONE]') {
          fullContent += content;
          onChunk(fullContent);
        }
      } catch (e) {
        console.error('SSE 解析错误:', e);
      }
    }
  }
};