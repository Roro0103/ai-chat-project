import { useState, KeyboardEvent } from 'react';
import { Send, Loader2 } from 'lucide-react';
import { useSessionStore } from '../store/sessionStore';
import { sendMessage } from '../services/chatService';

export const ChatInput: React.FC = () => {
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { currentSessionId } = useSessionStore();
  
  const handleSend = async () => {
    if (!input.trim() || isLoading || !currentSessionId) return;
    const message = input.trim();
    setInput('');
    setIsLoading(true);
    
    try {
      await sendMessage(message);
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };
  
  return (
    <div className="border-t border-[var(--border-color)] bg-[var(--bg-primary)] p-4">
      <div className="max-w-4xl mx-auto flex gap-3">
        <textarea
          className="flex-1 resize-none rounded-lg border border-[var(--border-color)] bg-[var(--input-bg)] text-[var(--text-primary)] p-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent placeholder:text-[var(--text-tertiary)]"
          rows={2}
          placeholder="输入消息... (Shift+Enter换行，Enter发送)"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={isLoading || !currentSessionId}
        />
        <button
          onClick={handleSend}
          disabled={!input.trim() || isLoading || !currentSessionId}
          className="bg-blue-500 text-white rounded-lg px-6 py-2 hover:bg-blue-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
        >
          {isLoading ? <Loader2 className="animate-spin" size={20} /> : <Send size={20} />}
        </button>
      </div>
    </div>
  );
};