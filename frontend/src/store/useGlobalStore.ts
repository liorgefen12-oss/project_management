import { create } from "zustand";
import type { User } from "../API/types";

// The open project lives in the url (/projects/:projectId), not here
interface GlobalState {
  user: User | null;
  setUser: (user: User) => void;
  clearUser: () => void;
}

export const useGlobalStore = create<GlobalState>()((set) => ({
  user: null,
  setUser: (user) => set({ user }),
  clearUser: () => set({ user: null }),
}));
