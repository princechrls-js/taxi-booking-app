import { create } from 'zustand';

const useDriverStore = create((set) => ({
  isOnline: false,
  location: null,
  setOnlineStatus: (status) => set({ isOnline: status }),
  setLocation: (loc) => set({ location: loc }),
}));

export default useDriverStore;
