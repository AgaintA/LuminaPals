import { defineStore } from "pinia";

import { DEFAULT_ACTION_ID, DEFAULT_PET_ID } from "@/data/catalog";
import { readStorage, writeStorage } from "@/stores/persist";
import type { FluffStatus, PomodoroStatus } from "@/types/domain";

const STORAGE_KEY = "lumina:fluff";

interface FluffPersistedState {
  activePetId: string;
  activeActionId: string;
}

export const useFluffStore = defineStore("fluff", {
  state: () => {
    const persisted = readStorage<FluffPersistedState>(STORAGE_KEY, {
      activePetId: DEFAULT_PET_ID,
      activeActionId: DEFAULT_ACTION_ID,
    });
    return {
      activePetId: persisted.activePetId,
      activeActionId: persisted.activeActionId,
      status: "idle" as FluffStatus,
    };
  },
  actions: {
    setActivePet(id: string) {
      this.activePetId = id;
      writeStorage(STORAGE_KEY, { activePetId: this.activePetId, activeActionId: this.activeActionId });
    },
    setActiveAction(id: string) {
      this.activeActionId = id;
      writeStorage(STORAGE_KEY, { activePetId: this.activePetId, activeActionId: this.activeActionId });
    },
    syncFromPomodoro(status: PomodoroStatus) {
      if (status === "working") {
        this.status = "working";
        return;
      }

      if (status === "resting") {
        this.status = "resting";
        return;
      }

      this.status = "idle";
    },
    celebrate() {
      this.status = "celebrating";
    },
  },
});
