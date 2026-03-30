import { defineStore } from "pinia";
import { readStorage, writeStorage } from "@/stores/persist";
import type { CollectionTab } from "@/types/domain";

const STORAGE_KEY = "lumina:app";

interface AppState {
  activeCollectionTab: CollectionTab;
  hasSeenOnboarding: boolean;
}

export const useAppStore = defineStore("app", {
  state: (): AppState =>
    readStorage<AppState>(STORAGE_KEY, {
      activeCollectionTab: "pets",
      hasSeenOnboarding: false,
    }),
  actions: {
    setCollectionTab(tab: CollectionTab) {
      this.activeCollectionTab = tab;
      this._persist();
    },
    finishOnboarding() {
      this.hasSeenOnboarding = true;
      this._persist();
    },
    _persist() {
      writeStorage(STORAGE_KEY, {
        activeCollectionTab: this.activeCollectionTab,
        hasSeenOnboarding: this.hasSeenOnboarding,
      });
    },
  },
});