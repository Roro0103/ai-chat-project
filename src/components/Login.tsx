import { useState, FormEvent } from 'react';
import { useUserStore } from '../store/userStore';
import { Bot, ArrowRight } from 'lucide-react';

export const Login: React.FC = () => {
  const [nickname, setNickname] = useState('');
  const [error, setError] = useState('');
  const { login } = useUserStore();

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmedNickname = nickname.trim();
    
    if (!trimmedNickname) {
      setError('请输入昵称');
      return;
    }
    
    if (trimmedNickname.length > 20) {
      setError('昵称不能超过20个字符');
      return;
    }
    
    login(trimmedNickname);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-blue-500 dark:bg-gray-800">
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl w-full max-w-md p-8 m-4">
        {/* Logo 区域 */}
        <div className="flex flex-col items-center mb-8">
          <div className="w-16 h-16 bg-blue-500 rounded-2xl flex items-center justify-center mb-4">
            <Bot size={32} className="text-white" />
          </div>
          <h1 className="text-2xl font-bold text-gray-800 dark:text-white">AI 智能助手</h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-2">请输入昵称开始对话</p>
        </div>

        {/* 登录表单 */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="nickname" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              昵称
            </label>
            <input
              id="nickname"
              type="text"
              value={nickname}
              onChange={(e) => {
                setNickname(e.target.value);
                setError('');
              }}
              placeholder="例如：小明、张三、AI探索者"
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white transition-colors"
              autoFocus
            />
            {error && (
              <p className="text-red-500 text-sm mt-1">{error}</p>
            )}
          </div>

          <button
            type="submit"
            className="w-full bg-blue-500 text-white rounded-lg px-4 py-2 font-medium hover:opacity-90 transition-opacity flex items-center justify-center gap-2"
          >
            开始对话
            <ArrowRight size={18} />
          </button>
        </form>

        {/* 提示信息 */}
        <p className="text-center text-gray-400 dark:text-gray-500 text-xs mt-6">
          昵称仅用于区分对话记录，不会上传到服务器
        </p>
      </div>
    </div>
  );
};