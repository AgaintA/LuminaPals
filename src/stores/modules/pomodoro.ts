import { defineStore } from "pinia";

import type { PomodoroStatus } from "@/types/domain";

interface PomodoroState {
  status: PomodoroStatus;
  workMinutes: number;
  restMinutes: number;
  remainingSeconds: number;
  completedFocusCount: number;
  consecutiveFocusCount: number;
  rafId: number | null;
  lastTickTime: number | null;
  pausedPhase: "working" | "resting" | null;
}

export const usePomodoroStore = defineStore("pomodoro", {
  state: (): PomodoroState => ({
    status: "idle",
    workMinutes: 25,
    restMinutes: 5,
    remainingSeconds: 25 * 60,
    completedFocusCount: 0,
    consecutiveFocusCount: 0,
    rafId: null,
    lastTickTime: null,
    pausedPhase: null,
  }),
  getters: {
    formattedRemaining: (state) => {
      const minutes = Math.floor(state.remainingSeconds / 60)
        .toString()
        .padStart(2, "0");
      const seconds = (state.remainingSeconds % 60).toString().padStart(2, "0");

      return `${minutes}:${seconds}`;
    },
  },
  actions: {
    setPreset(workMinutes: number, restMinutes: number) {
      this.stopTimer();
      this.workMinutes = workMinutes;
      this.restMinutes = restMinutes;
      this.status = "idle";
      this.remainingSeconds = workMinutes * 60;
      this.consecutiveFocusCount = 0;
    },
    start() {
      if (this.status === "working" || this.status === "resting") {
        return;
      }

      if (this.status === "idle") {
        this.remainingSeconds = this.workMinutes * 60;
      }

      if (this.status === "paused" && this.pausedPhase) {
        this.status = this.pausedPhase;
      } else {
        this.status = "working";
      }

      this.pausedPhase = null;
      this.beginTimer();
    },
    pause() {
      if (this.status !== "working" && this.status !== "resting") {
        return;
      }

      this.stopTimer();
      this.pausedPhase = this.status;
      this.status = "paused";
    },
    reset() {
      this.stopTimer();
      this.status = "idle";
      this.remainingSeconds = this.workMinutes * 60;
      this.pausedPhase = null;
      this.consecutiveFocusCount = 0;
    },
    beginRest() {
      this.stopTimer();
      this.status = "resting";
      this.remainingSeconds = this.restMinutes * 60;
      this.pausedPhase = null;
      this.beginTimer();
    },
    beginTimer() {
      if (this.rafId !== null) {
        return;
      }

      this.lastTickTime = performance.now();
      this.rafId = window.requestAnimationFrame(this.loop.bind(this));
    },
    stopTimer() {
      if (this.rafId !== null) {
        window.cancelAnimationFrame(this.rafId);
        this.rafId = null;
        this.lastTickTime = null;
      }
    },
    loop() {
      if (this.status !== "working" && this.status !== "resting") {
        this.rafId = null;
        this.lastTickTime = null;
        return;
      }

      const now = performance.now();
      const elapsed = now - (this.lastTickTime ?? now);
      const secondsElapsed = Math.floor(elapsed / 1000);

      if (secondsElapsed >= 1) {
        this.lastTickTime = now - (elapsed % 1000);
        for (let i = 0; i < secondsElapsed; i++) {
          this.tick();
          if (this.status !== "working" && this.status !== "resting") {
            break;
          }
        }
      }

      if (this.status === "working" || this.status === "resting") {
        this.rafId = window.requestAnimationFrame(this.loop.bind(this));
      } else {
        this.rafId = null;
        this.lastTickTime = null;
      }
    },
    tick() {
      if (this.remainingSeconds > 1) {
        this.remainingSeconds -= 1;
        return;
      }

      if (this.status === "working") {
        this.completedFocusCount += 1;
        this.consecutiveFocusCount += 1;
        this.beginRest();
        return;
      }

      this.reset();
    },
  },
});
