import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { User } from '@/types/data/user'; // 从新的路径导入 User 接口

interface AppData {
  id: number;
  name: string;
  agent_id: string;
  access_key: string;
  workspace_id: string;
  icon_url: string;
  conversation_list_enabled: number;
  upload_file_enabled: number;
  voice_enabled: number;
  clear_conversation_enabled: number;
}

interface UserState {
  token: string | null;
  user: User | null;
  apps: AppData[]; // 新增 apps 状态
  isAuthenticated: boolean;
  login: (token: string, user: User) => void;
  logout: () => void;
  setApps: (apps: AppData[]) => void; // 新增 setApps action
  setUser: (user: User | null) => void; // 新增 setUser action
}

export const useUserStore = create<UserState>()(
  persist(
    (set) => ({
      token: null,
      user: null,
      isAuthenticated: false,
      apps: [], // 初始化 apps 状态

      login: (token: string, user: User) => {
        set({ token, user, isAuthenticated: true });
      },

      logout: () => {
        set({ token: null, user: null, isAuthenticated: false });
      },
      setApps: (apps) => {
        set({ apps });
      },
      setUser: (user) => {
        set({ user });
      },
    }),
    {
      name: 'user-storage', // name of the item in the storage (must be unique)
      storage: createJSONStorage(() => localStorage), // use localStorage for storage
      partialize: (state: UserState) => ({ token: state.token, user: state.user, apps: state.apps }), // Specify which parts of the state to persist
    }
  )
);
