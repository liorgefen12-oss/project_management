import { create } from "zustand";
import type { User } from "../API/types";

// The open project lives in the url (/projects/:projectId), not here
interface GlobalState {
  user: User | null;
  busy: string[]; // Project IDs with active writes - locked projects
  error: string | undefined;
  setUser: (user: User) => void;
  clearUser: () => void;
  canStartAction: (projectId: string) => boolean; // Acquires the lock if this project is available.
  finishAction: (projectId: string) => void;
  setError: (error: string | undefined) => void;
}

export const useGlobalStore = create<GlobalState>()((set, get) => ({
  user: null,
  busy: [],
  error: undefined,
  setUser: (user) => set({ user }),
  clearUser: () => set({ user: null, error: undefined }),
  canStartAction: (projectId) => {
    if (get().busy.includes(projectId)) return false;
    set((state) => ({ busy: [...state.busy, projectId] }));
    return true;
  },
  finishAction: (projectId) =>
    set((state) => ({
      busy: state.busy.filter((id) => id !== projectId),
    })),
  setError: (error) => set({ error }),
}));
