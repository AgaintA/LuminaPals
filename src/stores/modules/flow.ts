import { defineStore } from "pinia";

import { DEFAULT_MUSIC_ID, DEFAULT_PET_ID, DEFAULT_SCENE_ID } from "@/data/catalog";
import { readStorage, writeStorage } from "@/stores/persist";
import type { UnlockItem } from "@/types/domain";

const STORAGE_KEY = "lumina:flow";

import { DEFAULT_ACTION_ID } from "@/data/catalog";

interface FlowState {
  flow: number;
  totalFlow: number;
  unlockedPets: string[];
  unlockedScenes: string[];
  unlockedMusic: string[];
  unlockedActions: string[];
}

const DEFAULT_STATE: FlowState = {
  flow: 0,
  totalFlow: 0,
  unlockedPets: [DEFAULT_PET_ID],
  unlockedScenes: [DEFAULT_SCENE_ID],
  unlockedMusic: [DEFAULT_MUSIC_ID],
  unlockedActions: [DEFAULT_ACTION_ID],
};

export const useFlowStore = defineStore("flow", {
  state: (): FlowState => readStorage<FlowState>(STORAGE_KEY, DEFAULT_STATE),
  actions: {
    addFlow(amount: number) {
      this.flow += amount;
      this.totalFlow += amount;
      this.persist();
    },
    unlock(item: UnlockItem) {
      if (item.price === 0 || this.isUnlocked(item)) {
        return;
      }

      if (this.flow < item.price) {
        throw new Error("Flow 不足");
      }

      this.flow -= item.price;

      if (item.category === "pets") {
        this.unlockedPets.push(item.id);
      }

      if (item.category === "scenes") {
        this.unlockedScenes.push(item.id);
      }

      if (item.category === "music") {
        this.unlockedMusic.push(item.id);
      }

      if (item.category === "actions") {
        this.unlockedActions.push(item.id);
      }

      this.persist();
    },
    isUnlocked(item: UnlockItem) {
      if (item.category === "pets") {
        return this.unlockedPets.includes(item.id);
      }

      if (item.category === "scenes") {
        return this.unlockedScenes.includes(item.id);
      }

      if (item.category === "music") {
        return this.unlockedMusic.includes(item.id);
      }

      return this.unlockedActions.includes(item.id);
    },
    persist() {
      writeStorage(STORAGE_KEY, {
        flow: this.flow,
        totalFlow: this.totalFlow,
        unlockedPets: this.unlockedPets,
        unlockedScenes: this.unlockedScenes,
        unlockedMusic: this.unlockedMusic,
        unlockedActions: this.unlockedActions,
      });
    },
  },
});
