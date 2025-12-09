import React, { useState } from 'react';
import { Icons } from '../constants';
import { authService } from '../services/authService';
import { User } from '../types';

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoginSuccess: (user: User) => void;
}

const LoginModal: React.FC<LoginModalProps> = ({ isOpen, onClose, onLoginSuccess }) => {
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      let user;
      if (isRegister) {
        user = await authService.register(email, password);
      } else {
        user = await authService.login(email, password);
      }
      onLoginSuccess(user);
      onClose();
    } catch (err: any) {
      setError(err.message || '操作失败，请重试');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-stone-900/40 backdrop-blur-sm animate-fade-in px-4">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden border border-stone-100 flex flex-col relative">
        <button 
            onClick={onClose} 
            className="absolute top-4 right-4 text-stone-400 hover:text-stone-600 transition-colors bg-stone-50 p-2 rounded-full"
        >
             <Icons.Close />
        </button>

        <div className="p-8 pb-0 text-center">
            <div className="w-16 h-16 bg-stone-800 rounded-2xl flex items-center justify-center shadow-lg shadow-stone-200 mx-auto mb-6">
              <span className="text-white font-serif font-bold text-3xl italic">R</span>
            </div>
            <h2 className="text-3xl font-serif font-bold text-stone-800 mb-2">
                {isRegister ? '创建账号' : '欢迎回来'}
            </h2>
            <p className="text-stone-500 font-light">
                {isRegister ? '开始您的复盘之旅，数据云端同步。' : '登录以访问您的云端复盘记录。'}
            </p>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-4">
            {error && (
                <div className="p-3 bg-rose-50 text-rose-500 text-sm rounded-xl text-center">
                    {error}
                </div>
            )}
            
            <div className="space-y-4">
                <div>
                    <label className="block text-xs font-bold text-stone-400 uppercase tracking-widest mb-2 ml-1">邮箱</label>
                    <input 
                        type="email" 
                        required
                        className="w-full p-4 bg-stone-50 border border-stone-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-100 focus:border-indigo-300 outline-none transition-all text-stone-700 placeholder:text-stone-400"
                        placeholder="your@email.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                    />
                </div>
                <div>
                    <label className="block text-xs font-bold text-stone-400 uppercase tracking-widest mb-2 ml-1">密码</label>
                    <input 
                        type="password" 
                        required
                        minLength={6}
                        className="w-full p-4 bg-stone-50 border border-stone-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-100 focus:border-indigo-300 outline-none transition-all text-stone-700 placeholder:text-stone-400"
                        placeholder="••••••••"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                    />
                </div>
            </div>

            <button 
                type="submit"
                disabled={loading}
                className="w-full py-4 mt-4 bg-stone-800 text-white rounded-xl font-medium shadow-lg hover:bg-stone-700 hover:shadow-xl transition-all disabled:opacity-70 disabled:cursor-not-allowed flex justify-center items-center gap-2"
            >
                {loading ? '处理中...' : (isRegister ? '立即注册' : '登录')}
            </button>

            <div className="text-center mt-4">
                <button 
                    type="button"
                    className="text-sm text-stone-500 hover:text-indigo-600 transition-colors underline underline-offset-4"
                    onClick={() => {
                        setIsRegister(!isRegister);
                        setError('');
                    }}
                >
                    {isRegister ? '已有账号？去登录' : '没有账号？创建新账号'}
                </button>
            </div>
        </form>
        
        <div className="p-4 bg-stone-50 text-center text-xs text-stone-400 border-t border-stone-100">
            安全存储 · 多端同步 · 隐私保护
        </div>
      </div>
    </div>
  );
};

export default LoginModal;