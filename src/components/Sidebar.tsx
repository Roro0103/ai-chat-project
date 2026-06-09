import { Plus, Trash2, MessageSquare, X, LogOut } from 'lucide-react';
import { useSessionStore } from '../store/sessionStore';
import { useUserStore } from '../store/userStore';
import { useConfirmDialog } from '../hooks/useConfirmDialog';

interface SidebarProps {
  isOpen: boolean;
  onToggle: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, onToggle }) => {
  const { sessions, currentSessionId, createNewSession, deleteSession, switchSession, clearAllSessions } = useSessionStore();
  const { nickname, logout } = useUserStore();
  const { confirm, ConfirmDialog } = useConfirmDialog();

  const handleNewChat = () => {
    createNewSession();
    if (!isOpen) onToggle();
  };

  const handleDeleteSession = async (sessionId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const confirmed = await confirm({
      title: '删除对话',
      message: '确定要删除这个对话吗？删除后无法恢复。',
      confirmText: '删除',
      cancelText: '取消',
      type: 'danger',
    });
    
    if (confirmed) {
      deleteSession(sessionId);
    }
  };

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

  const handleLogout = async () => {
    const confirmed = await confirm({
      title: '退出登录',
      message: '确定要退出登录吗？退出后不会删除你的对话记录。',
      confirmText: '退出',
      cancelText: '取消',
      type: 'info',
    });
    
    if (confirmed) {
      logout();
      window.location.href = '/';
    }
  };

  return (
    <>
      <ConfirmDialog />
      
      {/* 遮罩层 */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40 md:hidden"
          onClick={onToggle}
        />
      )}
      
      {/* 侧边栏内容保持不变 */}
      <div className={`
        fixed top-0 left-0 h-full bg-gray-900 text-white z-50
        transition-transform duration-300 ease-in-out
        w-80 md:translate-x-0
        ${isOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="flex flex-col h-full">
          <div className="p-4 border-b border-gray-700">
            <div className="flex justify-between items-center mb-3">
              <h2 className="text-lg font-semibold">对话历史</h2>
              <button
                onClick={onToggle}
                className="p-1 hover:bg-gray-800 rounded-lg md:hidden"
              >
                <X size={20} />
              </button>
            </div>
            
            <div className="flex items-center justify-between bg-gray-800 rounded-lg p-2">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-gradient-to-r from-blue-500 to-purple-600 flex items-center justify-center">
                  <span className="text-white text-sm font-medium">
                    {nickname?.charAt(0).toUpperCase() || '?'}
                  </span>
                </div>
                <span className="text-sm font-medium truncate max-w-[120px]">
                  {nickname || '游客'}
                </span>
              </div>
              <button
                onClick={handleLogout}
                className="p-1.5 hover:bg-gray-700 rounded-lg transition-colors"
                title="退出登录"
              >
                <LogOut size={16} className="text-gray-400 hover:text-white" />
              </button>
            </div>
          </div>
          
          <div className="p-4">
            <button
              onClick={handleNewChat}
              className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg px-4 py-2 transition-colors"
            >
              <Plus size={18} />
              新建对话
            </button>
          </div>
          
          <div className="flex-1 overflow-y-auto">
            {sessions.length === 0 ? (
              <div className="text-center text-gray-500 py-8">
                暂无对话记录
              </div>
            ) : (
              <div className="space-y-1 px-2">
                {sessions.map((session) => (
                  <div
                    key={session.id}
                    onClick={() => switchSession(session.id)}
                    className={`
                      flex items-center justify-between p-3 rounded-lg cursor-pointer
                      transition-colors group
                      ${currentSessionId === session.id 
                        ? 'bg-gray-800' 
                        : 'hover:bg-gray-800'
                      }
                    `}
                  >
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      <MessageSquare size={16} className="flex-shrink-0 text-gray-400" />
                      <span className="truncate text-sm">{session.title}</span>
                    </div>
                    <button
                      onClick={(e) => handleDeleteSession(session.id, e)}
                      className="opacity-0 group-hover:opacity-100 p-1 hover:bg-gray-700 rounded transition-all"
                    >
                      <Trash2 size={14} className="text-red-400" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
          
          {sessions.length > 0 && (
            <div className="p-4 border-t border-gray-700">
              <button
                onClick={handleClearAll}
                className="w-full flex items-center justify-center gap-2 text-red-400 hover:text-red-300 hover:bg-gray-800 rounded-lg px-4 py-2 transition-colors"
              >
                <Trash2 size={16} />
                清空全部对话
              </button>
            </div>
          )}
        </div>
      </div>
    </>
  );
};