import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { User } from "../API/types";

interface GlobalState {
  user: User | null;
  projectId: string | null;
  setUser: (user: User) => void;
  setProjectId: (projectId: string | null) => void;
  clearUser: () => void;
}

const initialGlobalState = (
  set: (update: Partial<GlobalState>) => void,
): GlobalState => ({
  user: null,
  projectId: null,
  setUser: (user) => set({ user }),
  setProjectId: (projectId) => set({ projectId }),
  clearUser: () => set({ user: null, projectId: null }),
});

const persistenceOptions = {
  //settings for the persist middleware
  name: "project-board", //name - key for storing persisted data in browser
  storage: createJSONStorage(() => sessionStorage), //location - store in browser's session storage, as json
  partialize: (state: GlobalState) => ({
    //save only project id in session storage - the user id is saved in the cookie
    projectId: state.projectId,
  }),
  // the selected project is (partial data)
  // saved under "project-board" (name)
  // in sessionStorage (storage-location)
};

export const useGlobalStore = create<GlobalState>()(
  persist(
    // a built-in middleware to load saved data when the store starts and saves data when the store changes.
    initialGlobalState,
    persistenceOptions,
  ),
);
