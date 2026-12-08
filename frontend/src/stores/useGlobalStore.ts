import { create } from "zustand";
import type { User } from "../API/types";

// The open project lives in the url (/projects/:projectId), not here
interface GlobalState {
  user: User | null;
  inProgress: string[]; // Project IDs with active writes - locked projects
  error: string | undefined;
  setUser: (user: User) => void;
  clearUser: () => void;
  canStartAction: (projectId: string) => boolean; // Acquires the lock if this project is available.
  finishAction: (projectId: string) => void;
  setError: (error: string | undefined) => void;
}

export const useGlobalStore = create<GlobalState>()((set, get) => ({
  user: null,
  inProgress: [], //project IDs that are being currently mutated. If an ID appears in the array, that project is locked.
  error: undefined,
  setUser: (user) => set({ user }),
  clearUser: () => set({ user: null, error: undefined }),
  canStartAction: (projectId) => {
    //function both checks action availability and sets the lock,
    if (get().inProgress.includes(projectId))
      //project is already in inProgress
      return false;
    set((state) => ({ inProgress: [...state.inProgress, projectId] })); //add the id to inProgress
    return true;
  },
  finishAction: (projectId) =>
    //release the lock
    set((state) => ({
      inProgress: state.inProgress.filter((id) => id !== projectId), //removes the id from inProgress
    })),
  setError: (error) => set({ error }),
}));
