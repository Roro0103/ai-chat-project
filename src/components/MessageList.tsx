import { ChatMessage } from './ChatMessage';
import { LoadingIndicator } from './LoadingIndicator';
import { useAutoScroll } from '../hooks/useAutoScroll';
import { useSessionStore } from '../store/sessionStore';
import { useConfirmDialog } from '../hooks/useConfirmDialog';
import { Message } from '../types/session';

interface MessageListProps {
  messages: Message[];
  isLoading: boolean;
}

export const MessageList: React.FC<MessageListProps> = ({ messages, isLoading }) => {
  const scrollRef = useAutoScroll([messages]);
  const { deleteMessageFromCurrentSession } = useSessionStore();
  const { confirm, ConfirmDialog } = useConfirmDialog();
  
  const handleDeleteMessage = async (messageId: string) => {
    const confirmed = await confirm({
      title: '删除消息',
      message: '确定要删除这条消息吗？',
      confirmText: '删除',
      cancelText: '取消',
      type: 'warning',
    });
    
    if (confirmed) {
      deleteMessageFromCurrentSession(messageId);
    }
  };
  
  if (messages.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center text-[var(--text-tertiary)]">
        <div className="text-center">
          <p className="text-lg">👋 欢迎使用AI助手</p>
          <p className="text-sm mt-2">发送消息开始对话吧！</p>
        </div>
      </div>
    );
  }
  
  return (
    <>
      <ConfirmDialog />
      <div 
        ref={scrollRef as any}
        className="flex-1 overflow-y-auto p-4 h-full"
        style={{ maxHeight: 'calc(100vh - 120px)' }}
      >
        <div className="space-y-2">
          {messages.map((message) => (
            <ChatMessage 
              key={message.id} 
              message={message} 
              onDelete={() => handleDeleteMessage(message.id)}
            />
          ))}
          {isLoading && <LoadingIndicator />}
        </div>
      </div>
    </>
  );
};