import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { Session, Message } from '../types/session';
import { v4 as uuidv4 } from 'uuid';
import { useUserStore } from './userStore';

interface SessionState {
  sessions: Session[];
  currentSessionId: string | null;

  createNewSession: () => string;
  deleteSession: (sessionId: string) => void;
  switchSession: (sessionId: string) => void;
  clearAllSessions: () => void;

  addMessageToCurrentSession: (message: Omit<Message, 'timestamp'> & { id?: string }) => void;
  deleteMessageFromCurrentSession: (messageId: string) => void;
  updateMessageContent: (messageId: string, content: string) => void;
  setMessageLoading: (messageId: string, isLoading: boolean) => void;
  updateSessionTitle: (sessionId: string, title: string) => void;

  getCurrentSession: () => Session | undefined;
  getCurrentMessages: () => Message[];
  
  // 新增：加载当前用户的会话
  loadUserSessions: () => void;
}

const generateSessionTitle = (content: string): string => {
  const maxLength = 30;
  const title = content.replace(/[\n\r]/g, ' ').trim();
  return title.length > maxLength ? title.slice(0, maxLength) + '...' : title;
};

// 获取当前用户的存储键名
const getStorageKey = () => {
  const nickname = useUserStore.getState().nickname;
  return `session-storage-${nickname || 'guest'}`;
};

export const useSessionStore = create<SessionState>()(
  persist(
    (set, get) => ({
      sessions: [],
      currentSessionId: null,

      loadUserSessions: () => {
        // 这个方法会在用户登录后触发重新加载
        const key = getStorageKey();
        const stored = localStorage.getItem(key);
        if (stored) {
          try {
            const parsed = JSON.parse(stored);
            if (parsed.state) {
              set({
                sessions: parsed.state.sessions || [],
                currentSessionId: parsed.state.currentSessionId || null,
              });
            }
          } catch (e) {
            console.error('加载会话失败:', e);
          }
        } else {
          set({ sessions: [], currentSessionId: null });
        }
      },

      createNewSession: () => {
        const newSession: Session = {
          id: uuidv4(),
          title: '新对话',
          messages: [],
          createdAt: Date.now(),
          updatedAt: Date.now(),
        };

        set((state) => ({
          sessions: [newSession, ...state.sessions],
          currentSessionId: newSession.id,
        }));

        return newSession.id;
      },

      deleteSession: (sessionId) => {
        const { sessions, currentSessionId } = get();
        const newSessions = sessions.filter(s => s.id !== sessionId);

        let newCurrentId = currentSessionId;
        if (currentSessionId === sessionId) {
          newCurrentId = newSessions.length > 0 ? newSessions[0].id : null;
        }

        set({
          sessions: newSessions,
          currentSessionId: newCurrentId,
        });
      },

      switchSession: (sessionId) => {
        const { sessions } = get();
        const sessionExists = sessions.some(s => s.id === sessionId);
        if (sessionExists) {
          set({ currentSessionId: sessionId });
        }
      },

      clearAllSessions: () => {
        set({ sessions: [], currentSessionId: null });
      },

      addMessageToCurrentSession: (message) => {
        const { sessions, currentSessionId } = get();
        if (!currentSessionId) return;

        const newMessage: Message = {
          ...message,
          id: message.id || uuidv4(),
          timestamp: Date.now(),
        };

        const updatedSessions = sessions.map(session => {
          if (session.id === currentSessionId) {
            const newMessages = [...session.messages, newMessage];
            let newTitle = session.title;
            if (session.messages.length === 0 && message.role === 'user') {
              newTitle = generateSessionTitle(message.content);
            }
            return {
              ...session,
              messages: newMessages,
              title: newTitle,
              updatedAt: Date.now(),
            };
          }
          return session;
        });

        set({ sessions: updatedSessions });
      },

      deleteMessageFromCurrentSession: (messageId: string) => {
        const { sessions, currentSessionId } = get();
        if (!currentSessionId) return;

        const updatedSessions = sessions.map(session => {
          if (session.id === currentSessionId) {
            return {
              ...session,
              messages: session.messages.filter(m => m.id !== messageId),
              updatedAt: Date.now(),
            };
          }
          return session;
        });

        set({ sessions: updatedSessions });
      },

      updateMessageContent: (messageId: string, content: string) => {
        const { sessions, currentSessionId } = get();
        if (!currentSessionId) return;

        const updatedSessions = sessions.map(session => {
          if (session.id === currentSessionId) {
            return {
              ...session,
              messages: session.messages.map(m =>
                m.id === messageId ? { ...m, content } : m
              ),
              updatedAt: Date.now(),
            };
          }
          return session;
        });

        set({ sessions: updatedSessions });
      },

      setMessageLoading: (messageId: string, isLoading: boolean) => {
        const { sessions, currentSessionId } = get();
        if (!currentSessionId) return;

        const updatedSessions = sessions.map(session => {
          if (session.id === currentSessionId) {
            return {
              ...session,
              messages: session.messages.map(m =>
                m.id === messageId ? { ...m, isLoading } : m
              ),
              updatedAt: Date.now(),
            };
          }
          return session;
        });

        set({ sessions: updatedSessions });
      },

      updateSessionTitle: (sessionId, title) => {
        const { sessions } = get();
        const updatedSessions = sessions.map(session =>
          session.id === sessionId ? { ...session, title } : session
        );
        set({ sessions: updatedSessions });
      },

      getCurrentSession: () => {
        const { sessions, currentSessionId } = get();
        return sessions.find(s => s.id === currentSessionId);
      },

      getCurrentMessages: () => {
        const { sessions, currentSessionId } = get();
        const currentSession = sessions.find(s => s.id === currentSessionId);
        return currentSession?.messages || [];
      },
    }),
    {
      name: getStorageKey(),  // 动态存储键名
      storage: createJSONStorage(() => localStorage),
    }
  )
);