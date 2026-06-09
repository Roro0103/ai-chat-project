import { useState, useEffect } from 'react';
import { MessageList } from './components/MessageList';
import { ChatInput } from './components/ChatInput';
import { Sidebar } from './components/Sidebar';
import { ThemeToggle } from './components/ThemeToggle';
import { Login } from './components/Login';
import { Menu, Trash2 } from 'lucide-react';
import { useSessionStore } from './store/sessionStore';
import { useUserStore } from './store/userStore';
import { useConfirmDialog } from './hooks/useConfirmDialog';
import { initTheme } from './store/themeStore';

function App() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { isLoggedIn, nickname } = useUserStore();
  const sessions = useSessionStore((state) => state.sessions);
  const currentSessionId = useSessionStore((state) => state.currentSessionId);
  const clearAllSessions = useSessionStore((state) => state.clearAllSessions);
  const loadUserSessions = useSessionStore((state) => state.loadUserSessions);
  const { confirm, ConfirmDialog } = useConfirmDialog();
  
  const currentMessages = sessions.find(s => s.id === currentSessionId)?.messages || [];
  const currentSession = sessions.find(s => s.id === currentSessionId);

  useEffect(() => {
    initTheme();
  }, []);

  useEffect(() => {
    if (isLoggedIn && nickname) {
      loadUserSessions();
    }
  }, [isLoggedIn, nickname, loadUserSessions]);

  if (!isLoggedIn) {
    return <Login />;
  }

  const handleClearAll = async () => {
    const confirmed = await confirm({
      title: '清空全部对话',
      message: '确定要删除所有对话吗？此操作不可恢复。',
      confirmText: '清空',
      cancelText: '取消',
      type: 'danger',
    });
    
    if (confirmed) {
      clearAllSessions();
    }
  };

  return (
    <div className="flex h-screen bg-[var(--bg-primary)] overflow-hidden">
      <ConfirmDialog />
      
      <Sidebar isOpen={sidebarOpen} onToggle={() => setSidebarOpen(!sidebarOpen)} />

      <div className="flex-1 flex flex-col ml-0 md:ml-80 transition-all duration-300 min-w-0 h-full">
        <header className="bg-[var(--header-bg)] border-b border-[var(--border-color)] shadow-sm px-4 py-3 flex-shrink-0">
          <div className="max-w-4xl mx-auto flex justify-between items-center">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setSidebarOpen(true)}
                className="p-2 hover:bg-[var(--hover-bg)] rounded-lg md:hidden"
              >
                <Menu size={20} className="text-[var(--text-primary)]" />
              </button>
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                  <span className="text-white font-bold">AI</span>
                </div>
                <h1 className="text-xl font-semibold text-[var(--text-primary)]">
                  {currentSession?.title || 'AI 智能助手'}
                </h1>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <ThemeToggle />
              {sessions.length > 0 && (
                <button
                  onClick={handleClearAll}
                  className="text-gray-500 hover:text-red-500 transition-colors p-2 rounded-lg hover:bg-[var(--hover-bg)]"
                  title="清空全部对话"
                >
                  <Trash2 size={20} />
                </button>
              )}
            </div>
          </div>
        </header>

        <div className="flex-1 min-h-0">
          <div className="max-w-4xl h-full mx-auto">
            <MessageList messages={currentMessages} isLoading={false} />
          </div>
        </div>

        <div className="flex-shrink-0">
          <ChatInput />
        </div>
      </div>
    </div>
  );
}

export default App;