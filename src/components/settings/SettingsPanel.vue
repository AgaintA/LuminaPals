<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { PROVIDERS, type Provider } from "@/services/llm";
import { useSettingsStore } from "@/stores";
import { saveApiKey, getApiKey } from "@/services/llmStorage"; // NOTE: renamed from secureStorage to llmStorage

const settings = useSettingsStore();
const apiKeyInput = ref("");
const systemPromptInput = ref(settings.llmSystemPrompt);
const isSaving = ref(false);

// Load existing API key
getApiKey().then((key) => {
  apiKeyInput.value = key;
}).catch(() => {});

// Watch system prompt changes and sync to store
watch(systemPromptInput, (val) => {
  settings.setLlmSystemPrompt(val);
});

const currentModels = computed(() => {
  return PROVIDERS[settings.llmProvider]?.models ?? [];
});

function handleProviderChange(e: Event) {
  const provider = (e.target as HTMLSelectElement).value as Provider;
  const defaultModel = PROVIDERS[provider]?.defaultModel ?? "";
  settings.setLlmProvider(provider, defaultModel);
}

function handleModelChange(e: Event) {
  const model = (e.target as HTMLSelectElement).value;
  settings.setLlmModel(model);
}

async function handleSaveApiKey() {
  isSaving.value = true;
  try {
    await saveApiKey(apiKeyInput.value);
  } finally {
    isSaving.value = false;
  }
}
</script>

<template>
  <Teleport to="body">
    <div class="settings-overlay" @click.self="$emit('close')" @keydown.esc="$emit('close')">
      <div class="settings-panel">
        <div class="panel-header">
          <span class="panel-title">LLM 设置</span>
          <button type="button" class="close-btn" @click="$emit('close')">×</button>
        </div>

        <div class="panel-body">
          <!-- Provider -->
          <div class="field">
            <label class="field-label">Provider</label>
            <select
              class="field-select"
              :value="settings.llmProvider"
              @change="handleProviderChange"
            >
              <option
                v-for="(cfg, key) in PROVIDERS"
                :key="key"
                :value="key"
              >
                {{ cfg.name }}
              </option>
            </select>
          </div>

          <!-- Model -->
          <div class="field">
            <label class="field-label">Model</label>
            <select
              class="field-select"
              :value="settings.llmModel"
              @change="handleModelChange"
            >
              <option v-for="m in currentModels" :key="m" :value="m">
                {{ m }}
              </option>
            </select>
          </div>

          <!-- API Key -->
          <div class="field">
            <label class="field-label">API Key</label>
            <div class="api-key-row">
              <input
                v-model="apiKeyInput"
                type="password"
                class="field-input"
                placeholder="输入 API Key..."
              />
              <button
                type="button"
                class="save-btn"
                :disabled="isSaving"
                @click="handleSaveApiKey"
              >
                {{ isSaving ? "保存中..." : "保存" }}
              </button>
            </div>
          </div>

          <!-- System Prompt -->
          <div class="field">
            <label class="field-label">System Prompt</label>
            <textarea
              class="field-textarea"
              v-model="systemPromptInput"
              rows="4"
            />
          </div>

          <!-- Max Context -->
          <div class="field">
            <label class="field-label">
              上下文消息数: {{ settings.llmMaxContextMessages }}
            </label>
            <input
              type="range"
              min="5"
              max="50"
              :value="settings.llmMaxContextMessages"
              @input="
                settings.setLlmMaxContextMessages(
                  Number(($event.target as HTMLInputElement).value)
                )
              "
            />
          </div>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.settings-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.4);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}
.settings-panel {
  width: 90%;
  max-width: 480px;
  background: #fff;
  border-radius: 16px;
  overflow: hidden;
}
.panel-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  border-bottom: 1px solid #eee;
}
.panel-title {
  font-size: 16px;
  font-weight: 600;
}
.close-btn {
  width: 28px;
  height: 28px;
  border: none;
  background: #f0f0f0;
  border-radius: 50%;
  font-size: 18px;
  cursor: pointer;
}
.panel-body {
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.field {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.field-label {
  font-size: 13px;
  color: #666;
  font-weight: 500;
}
.field-select,
.field-input,
.field-textarea {
  padding: 10px 12px;
  border: 1px solid #ddd;
  border-radius: 8px;
  font-size: 14px;
  outline: none;
}
.field-select:focus,
.field-input:focus,
.field-textarea:focus {
  border-color: #4caf50;
}
.field-textarea {
  resize: vertical;
  min-height: 80px;
}
.api-key-row {
  display: flex;
  gap: 8px;
}
.api-key-row .field-input {
  flex: 1;
}
.save-btn {
  padding: 10px 16px;
  background: #4caf50;
  color: white;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-size: 14px;
  white-space: nowrap;
}
.save-btn:disabled {
  background: #bbb;
  cursor: not-allowed;
}
</style>