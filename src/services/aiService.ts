// src/services/aiService.ts

// 模拟AI响应（可选，用于测试）
const mockAIResponse = async (userMessage: string): Promise<string> => {
  await new Promise(resolve => setTimeout(resolve, 800));
  return `（模拟回复）你说：“${userMessage}”。当前为模拟模式。`;
};

// 通过自己的后端代理调用真实 AI
const realAIResponse = async (
  userMessage: string,
  history: Array<{ role: string; content: string }>
): Promise<string> => {
  // 构建消息列表
  const messages = [
    { role: 'system', content: '你是一个友好的AI助手，请用中文回答。' },
    ...history.slice(-10),
    { role: 'user', content: userMessage }
  ];

  // 请求自己的后端（密钥在服务端，安全！）
  const response = await fetch('http://localhost:3001/api/chat', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ messages })
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error || `请求失败: ${response.status}`);
  }

  const data = await response.json();
  return data.reply;
};

export const sendToAI = async (
  userMessage: string,
  history: Array<{ role: string; content: string }>
): Promise<string> => {
  const useMock = import.meta.env.VITE_USE_MOCK_API === 'true';

  if (useMock) {
    return mockAIResponse(userMessage);
  } else {
    return realAIResponse(userMessage, history);
  }
};