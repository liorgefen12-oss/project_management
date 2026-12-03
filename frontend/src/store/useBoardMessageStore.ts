import { create } from "zustand";

// Error popup content, set when a board action (execute, move, complete) fails
export type BoardMessage = { title: string; message: string };

interface BoardMessageState {
  message: BoardMessage | null;
  showMessage: (title: string, message: string) => void;
  closeMessage: () => void;
}

export const useBoardMessageStore = create<BoardMessageState>()((set) => ({
  message: null,
  showMessage: (title, message) => set({ message: { title, message } }),
  closeMessage: () => set({ message: null }),
}));
