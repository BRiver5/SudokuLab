import { create } from "zustand";
import { getSetting, setSetting } from "../data/settings";
import type { Difficulty } from "../lib/sudoku";

export const DIFFICULTIES: Difficulty[] = ["easy", "medium", "hard"];
const DEFAULT_DIFFICULTY: Difficulty = "medium";

type SettingsState = {
  defaultDifficulty: Difficulty;
  hydrated: boolean;
  hydrate: () => Promise<void>;
  setDefaultDifficulty: (difficulty: Difficulty) => Promise<void>;
};

export const useSettingsStore = create<SettingsState>((set) => ({
  defaultDifficulty: DEFAULT_DIFFICULTY,
  hydrated: false,
  hydrate: async () => {
    const value = await getSetting("defaultDifficulty", DEFAULT_DIFFICULTY);
    set({ defaultDifficulty: (DIFFICULTIES.includes(value as Difficulty) ? value : DEFAULT_DIFFICULTY) as Difficulty, hydrated: true });
  },
  setDefaultDifficulty: async (difficulty: Difficulty) => {
    set({ defaultDifficulty: difficulty });
    await setSetting("defaultDifficulty", difficulty);
  },
}));
