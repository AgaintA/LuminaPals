import { defineStore } from "pinia";

import type { LuminaStatus, PomodoroStatus } from "@/types/domain";

const SPEECH_MAP: Record<LuminaStatus, string> = {
  idle: "慢慢来，我们先把环境安静下来。",
  working: "我会陪你保持专注，不打扰。",
  resting: "现在休息一下，让节奏回到身体里。",
  encouraging: "离开得有点久了，回来继续也没关系。",
  celebrating: "这一轮做得很好，Flow 已经记下来了。",
};

export const useLuminaStore = defineStore("lumina", {
  state: () => ({
    status: "idle" as LuminaStatus,
    speech: SPEECH_MAP.idle,
  }),
  actions: {
    syncFromPomodoro(status: PomodoroStatus) {
      const nextStatus =
        status === "working"
          ? "working"
          : status === "resting"
            ? "resting"
            : status === "paused"
              ? "encouraging"
              : "idle";

      this.status = nextStatus;
      this.speech = SPEECH_MAP[nextStatus];
    },
    celebrate() {
      this.status = "celebrating";
      this.speech = SPEECH_MAP.celebrating;
    },
  },
});
