import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { Platform } from 'react-native';

// Web-compatible storage adapter
// AsyncStorage doesn't work on Expo Web, so use localStorage instead
const webStorage = {
  getItem: (name) => {
    const value = localStorage.getItem(name);
    return value ?? null;
  },
  setItem: (name, value) => {
    localStorage.setItem(name, value);
  },
  removeItem: (name) => {
    localStorage.removeItem(name);
  },
};

const getStorage = () => {
  if (Platform.OS === 'web') {
    console.log('[AuthStore] Using localStorage for persistence (Web)');
    return webStorage;
  }
  // Only require AsyncStorage on native platforms
  try {
    const AsyncStorage = require('@react-native-async-storage/async-storage').default;
    console.log('[AuthStore] Using AsyncStorage for persistence (Native)');
    return AsyncStorage;
  } catch (e) {
    console.error('[AuthStore] Failed to load AsyncStorage', e);
    return webStorage; // Fallback
  }
};

const useAuthStore = create(
  persist(
    (set) => ({
      user: null,
      token: null,
      role: null, // 'rider' or 'driver'
      setAuth: (user, token) => set({ user, token, role: user?.role || null }),
      logout: () => set({ user: null, token: null, role: null }),
    }),
    {
      name: 'auth-storage',
      storage: createJSONStorage(() => getStorage()),
    }
  )
);

export default useAuthStore;
