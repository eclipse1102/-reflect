import { User } from '../types';

// Simple mock service to simulate authentication
const SESSION_KEY = 'reflectai_session';

export const authService = {
  login: async (email: string, password: string): Promise<User> => {
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 800));

    // Mock logic: accept any valid email
    if (!email.includes('@')) {
      throw new Error('请输入有效的邮箱地址');
    }
    
    if (password.length < 6) {
      throw new Error('密码长度至少为6位');
    }

    // Create a deterministic mock user based on email
    const id = btoa(email).substring(0, 10); // Create semi-stable ID
    const user: User = {
      id: id,
      email: email,
      name: email.split('@')[0],
      avatar: `https://ui-avatars.com/api/?name=${email.split('@')[0]}&background=random`
    };

    localStorage.setItem(SESSION_KEY, JSON.stringify(user));
    return user;
  },

  register: async (email: string, password: string): Promise<User> => {
    // For this mock, register is same as login
    return authService.login(email, password);
  },

  logout: () => {
    localStorage.removeItem(SESSION_KEY);
  },

  getCurrentUser: (): User | null => {
    const stored = localStorage.getItem(SESSION_KEY);
    return stored ? JSON.parse(stored) : null;
  }
};