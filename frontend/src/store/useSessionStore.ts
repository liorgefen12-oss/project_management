import { create } from "zustand";

// State of the logged-in session's actions (open/leave a project, log out).
// Any component can read it, so it doesn't need to be passed down as props.
interface SessionState {
  busy: boolean; // a session action is running; buttons that start another one are disabled
  error: string | undefined; // the last session action's failure, shown in a banner
  setBusy: (busy: boolean) => void;
  setError: (error: string | undefined) => void;
  reset: () => void;
}

export const useSessionStore = create<SessionState>()((set) => ({
  busy: false,
  error: undefined,
  setBusy: (busy) => set({ busy }),
  setError: (error) => set({ error }),
  reset: () => set({ busy: false, error: undefined }),
}));
