import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { Message, ChatState } from '@/types/message';
import { sendToAI } from '@/services/aiService';

// 生成唯一ID
const generateId = () => `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

export const useChatStore = create<ChatState>()(
  persist(
    (set, get) => ({
      messages: [],
      isLoading: false,
      error: null,

      addMessage: (message) => {
        const newMessage: Message = {
          ...message,
          id: generateId(),
          timestamp: Date.now(),
        };
        set((state) => ({ messages: [...state.messages, newMessage] }));
      },

      setLoading: (loading) => set({ isLoading: loading }),

      setError: (error) => set({ error }),

      clearMessages: () => set({ messages: [], error: null }),

      sendMessage: async (content: string) => {
        const { addMessage, setLoading, setError, messages } = get();

        // 添加用户消息
        addMessage({ role: 'user', content });
        setLoading(true);
        setError(null);

        try {
          // 构建对话上下文（最近10条消息用于节省token）
          const conversationHistory = messages.slice(-10).map(msg => ({
            role: msg.role,
            content: msg.content
          }));

          // 调用AI服务
          const aiResponse = await sendToAI(content, conversationHistory);

          // 添加AI回复
          addMessage({ role: 'assistant', content: aiResponse });
        } catch (error) {
          const errorMessage = error instanceof Error ? error.message : 'AI服务响应失败';
          setError(errorMessage);
          // 可选：添加错误提示消息
          addMessage({
            role: 'assistant',
            content: `❌ 出错了：${errorMessage}。请稍后重试。`
          });
        } finally {
          setLoading(false);
        }
      },
    }),
    {
      name: 'chat-storage',           // localStorage 的键名
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ 
        messages: state.messages      // 只持久化 messages，不持久化 isLoading/error
      }),
    }
  )
);