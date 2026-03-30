import { defineStore } from "pinia";

import {
  DEFAULT_MUSIC_ID,
  DEFAULT_SCENE_ID,
} from "@/data/catalog";
import type { Provider } from "@/services/llm";
import { readStorage, writeStorage } from "@/stores/persist";
import { loadById } from "@/services/audioPlayer";

const STORAGE_KEY = "lumina:settings";

interface SettingsState {
  activeSceneId: string;
  activeMusicId: string;
  // LLM fields
  llmProvider: Provider;
  llmModel: string;
  llmSystemPrompt: string;
  llmMaxContextMessages: number;
}

export const useSettingsStore = defineStore("settings", {
  state: (): SettingsState =>
    readStorage<SettingsState>(STORAGE_KEY, {
      activeSceneId: DEFAULT_SCENE_ID,
      activeMusicId: DEFAULT_MUSIC_ID,
      llmProvider: "siliconflow",
      llmModel: "deepseek-ai/DeepSeek-V3",
      llmSystemPrompt:
        "你是 Lumina，一个温柔安静的专注陪伴者。你不会主动给建议或评判，只是在旁边安静陪着。回复简短温柔，不超过50字。当用户分享感受时，安静倾听并给予轻柔回应。",
      llmMaxContextMessages: 20,
    }),
  actions: {
    _persist() {
      writeStorage(STORAGE_KEY, {
        activeSceneId: this.activeSceneId,
        activeMusicId: this.activeMusicId,
        llmProvider: this.llmProvider,
        llmModel: this.llmModel,
        llmSystemPrompt: this.llmSystemPrompt,
        llmMaxContextMessages: this.llmMaxContextMessages,
      });
    },
    setScene(id: string) {
      this.activeSceneId = id;
      this._persist();
    },
    setMusic(id: string) {
      this.activeMusicId = id;
      loadById(id);
      this._persist();
    },
    setLlmProvider(provider: Provider, model: string) {
      this.llmProvider = provider;
      this.llmModel = model;
      this._persist();
    },
    setLlmModel(model: string) {
      this.llmModel = model;
      this._persist();
    },
    setLlmSystemPrompt(prompt: string) {
      this.llmSystemPrompt = prompt;
      this._persist();
    },
    setLlmMaxContextMessages(n: number) {
      this.llmMaxContextMessages = Math.max(5, Math.min(50, n)); // clamp to 5-50
      this._persist();
    },
  },
});
