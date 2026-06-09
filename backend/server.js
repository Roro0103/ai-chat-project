import 'dotenv/config';
import express from 'express';
import cors from 'cors';

const app = express();

app.use(cors());
app.use(express.json());

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: '后端代理服务运行正常' });
});

// SSE 格式化辅助函数
function formatSSE(data) {
  return `data: ${JSON.stringify({ content: data })}\n\n`;
}

// 流式聊天接口
app.post('/api/chat', async (req, res) => {
  try {
    const apiKey = process.env.VITE_SILICONFLOW_API_KEY;

    if (!apiKey) {
      return res.status(500).json({ error: '服务器配置错误：缺少 API 密钥' });
    }

    const { messages } = req.body;

    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: '请求格式错误：需要 messages 数组' });
    }

    console.log(`📨 收到请求，消息数量: ${messages.length}`);

    // 设置 SSE 响应头
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no');

    const response = await fetch('https://api.siliconflow.cn/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: 'Qwen/Qwen2.5-72B-Instruct',
        messages: messages,
        temperature: 0.7,
        max_tokens: 1024,
        stream: true
      })
    });

    if (!response.ok) {
      const data = await response.json();
      console.error('❌ API 错误:', data);
      res.setHeader('Content-Type', 'application/json');
      return res.status(response.status).json({
        error: data.error?.message || 'AI 服务调用失败'
      });
    }

    const reader = response.body?.getReader();
    if (!reader) {
      throw new Error('无法读取响应流');
    }

    const decoder = new TextDecoder();
    let buffer = '';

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
        // SiliconFlow 的结束标记
        if (data === '[DONE]' || data === '') {
          res.end();
          return;
        }

        try {
          const parsed = JSON.parse(data);
          // 支持多种格式的内容提取
          const content =
            parsed.choices?.[0]?.delta?.content ||
            parsed.choices?.[0]?.text ||
            parsed.content;
          if (content) {
            console.log('📝 流式内容:', content);
            res.write(formatSSE(content));
          }
        } catch (e) {
          console.error('解析错误:', e.message, '数据:', data);
        }
      }
    }

    res.end();

  } catch (error) {
    console.error('❌ 服务器错误:', error.message);
    res.setHeader('Content-Type', 'application/json');
    res.status(500).json({ error: `服务器内部错误: ${error.message}` });
  }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`
🚀 Node.js 代理服务已启动
📡 地址: http://localhost:${PORT}
🔑 密钥状态: ${process.env.VITE_SILICONFLOW_API_KEY ? '已配置 ✅' : '未配置 ❌'}
  `);
});