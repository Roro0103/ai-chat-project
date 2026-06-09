import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

interface UserState {
  nickname: string | null;
  isLoggedIn: boolean;
  login: (nickname: string) => void;
  logout: () => void;
}

export const useUserStore = create<UserState>()(
  persist(
    (set) => ({
      nickname: null,
      isLoggedIn: false,
      
      login: (nickname: string) => {
        set({ nickname, isLoggedIn: true });
      },
      
      logout: () => {
        set({ nickname: null, isLoggedIn: false });
      },
    }),
    {
      name: 'user-storage',  // localStorage 存储的键名
      storage: createJSONStorage(() => localStorage),
    }
  )
);