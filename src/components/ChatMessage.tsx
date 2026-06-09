import { Message } from '../types/session';
import { Bot, User, Trash2 } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

interface ChatMessageProps {
  message: Message;
  onDelete?: () => void;
}

export const ChatMessage: React.FC<ChatMessageProps> = ({ message, onDelete }) => {
  const isUser = message.role === 'user';
  const isLoading = message.isLoading && !message.content;

  return (
    <div className={`flex gap-3 mb-4 ${isUser ? 'justify-end' : 'justify-start'} group`}>
      {!isUser && (
        <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gradient-to-r from-blue-500 to-purple-600 flex items-center justify-center">
          <Bot size={18} className="text-white" />
        </div>
      )}

      {/* 修改点1: max-w-[70%] 改为 max-w-[85%] 或保持 70% */}
      <div className={`max-w-[80%] rounded-2xl px-4 py-2 relative ${
        isUser
          ? 'bg-blue-500 text-white rounded-br-none'
          : 'bg-[var(--message-assistant-bg)] text-[var(--message-assistant-text)] rounded-bl-none'
      }`}>
        {/* 修改点2: 添加 overflow-x-auto 和 break-words */}
        <div className="prose prose-sm max-w-none dark:prose-invert overflow-x-auto break-words">
          {isUser ? (
            <p className="whitespace-pre-wrap break-words">{message.content}</p>
          ) : isLoading ? (
            <span className="inline-flex">
              <span className="animate-bounce">正</span>
              <span className="animate-bounce" style={{ animationDelay: '0.1s' }}>在</span>
              <span className="animate-bounce" style={{ animationDelay: '0.2s' }}>思</span>
              <span className="animate-bounce" style={{ animationDelay: '0.3s' }}>考</span>
              <span className="animate-bounce" style={{ animationDelay: '0.4s' }}>.</span>
              <span className="animate-bounce" style={{ animationDelay: '0.5s' }}>.</span>
              <span className="animate-bounce" style={{ animationDelay: '0.6s' }}>.</span>
            </span>
          ) : (
            <ReactMarkdown>{message.content}</ReactMarkdown>
          )}
        </div>
        <div className={`text-xs mt-1 ${isUser ? 'text-blue-100' : 'text-[var(--text-secondary)]'}`}>
          {new Date(message.timestamp).toLocaleTimeString()}
        </div>
        
        {/* 删除按钮 */}
        {onDelete && (
          <button
            onClick={onDelete}
            className={`
              absolute -top-2 -right-2 p-1 rounded-full 
              bg-white dark:bg-gray-800 shadow-md hover:bg-red-50 dark:hover:bg-red-900
              transition-all opacity-0 group-hover:opacity-100
              text-gray-500 hover:text-red-500
            `}
          >
            <Trash2 size={14} />
          </button>
        )}
      </div>
      
      {isUser && (
        <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gray-400 dark:bg-gray-600 flex items-center justify-center">
          <User size={18} className="text-white" />
        </div>
      )}
    </div>
  );
};