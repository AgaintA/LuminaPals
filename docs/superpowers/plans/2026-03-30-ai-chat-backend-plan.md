# AI 对话后端实现计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 实现 Lumina AI 对话后端 — 7 个 LLM provider 支持、流式输出、Settings 配置面板、Tauri secure storage

**Architecture:** LLM Service 封装所有 provider 适配器，ChatStore 支持异步流式消息，SettingsStore 存 provider/model/systemPrompt/maxContextMessages，SettingsPanel 提供 UI，Tauri secure storage 存 API Key

**Tech Stack:** Vue 3 + TypeScript + Tauri store plugin (secure storage)

---

## 文件结构

```
src/
├── services/
│   ├── llm.ts              # LLM service + 7 provider adapters
│   └── secureStorage.ts    # Tauri secure storage wrapper
├── stores/
│   └── settings.ts         # 扩展：LLM config 字段
├── stores/
│   └── chatStore.ts        # 扩展：sendMessageToLumina 流式 action
├── components/
│   └── settings/
│       └── SettingsPanel.vue  # LLM 配置面板
└── App.vue                 # 扩展：Settings 按钮
```

---

## Task 1: LLM Service 基础框架 + SiliconFlow

**Files:**
- Create: `src/services/llm.ts`

- [ ] **Step 1: 创建 llm.ts — 类型定义和 Provider 配置**

```typescript
// src/services/llm.ts

export type Provider =
  | "groq" | "openai"
  | "siliconflow" | "dashscope" | "zhipu"
  | "deepseek" | "volcengine";

export interface LLMOptions {
  provider: Provider;
  apiKey: string;
  model: string;
  systemPrompt: string;
}

export interface LLMMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export interface ProviderConfig {
  name: string;
  endpoint: string;
  defaultModel: string;
  models: string[];
}

export const PROVIDERS: Record<Provider, ProviderConfig> = {
  siliconflow: {
    name: "硅基流动",
    endpoint: "https://api.siliconflow.cn/v1",
    defaultModel: "deepseek-ai/DeepSeek-V3",
    models: [
      "deepseek-ai/DeepSeek-V3",
      "Qwen/Qwen2.5-72B-Instruct",
      "THUDM/glm-4-9b-chat",
      "deepseek-ai/DeepSeek-V2.5",
    ],
  },
  groq: {
    name: "Groq",
    endpoint: "https://api.groq.com/openai/v1",
    defaultModel: "llama-3.3-70b-versatile",
    models: [
      "llama-3.3-70b-versatile",
      "llama-3.1-8b-instant",
      "mixtral-8x7b-32768",
    ],
  },
  openai: {
    name: "OpenAI",
    endpoint: "https://api.openai.com/v1",
    defaultModel: "gpt-4o-mini",
    models: ["gpt-4o", "gpt-4o-mini", "gpt-4-turbo", "gpt-3.5-turbo"],
  },
  dashscope: {
    name: "阿里云 DashScope",
    endpoint: "https://dashscope.aliyuncs.com/compatible-mode/v1",
    defaultModel: "qwen-plus",
    models: ["qwen-plus", "qwen-plus-latest", "qwen-max", "qwen-max-latest"],
  },
  zhipu: {
    name: "智谱 AI",
    endpoint: "https://open.bigmodel.cn/api/paas/v4",
    defaultModel: "glm-4-flash",
    models: ["glm-4-flash", "glm-4-plus", "glm-4"],
  },
  deepseek: {
    name: "DeepSeek",
    endpoint: "https://api.deepseek.com/v1",
    defaultModel: "deepseek-chat",
    models: ["deepseek-chat", "deepseek-coder"],
  },
  volcengine: {
    name: "火山引擎",
    endpoint: "https://ark.cn-beijing.volces.com/api/v3",
    defaultModel: "doubao-pro-32k",
    models: ["doubao-pro-32k", "doubao-pro-128k", "doubao-lite-32k"],
  },
};
```

- [ ] **Step 2: 创建 SiliconFlow adapter（OpenAI-compatible 流式）**

```typescript
/**
 * SiliconFlow (OpenAI-compatible) 流式chat
 */
async function* siliconflowChat(
  options: LLMOptions,
  messages: LLMMessage[]
): AsyncGenerator<string, void, unknown> {
  const { apiKey, model } = options;
  const endpoint = `${PROVIDERS.siliconflow.endpoint}/chat/completions`;

  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model,
      messages,
      stream: true,
    }),
  });

  if (!response.ok) {
    const err = await response.text();
    throw new Error(`SiliconFlow error ${response.status}: ${err}`);
  }

  const reader = response.body!.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop() ?? "";

    for (const line of lines) {
      if (!line.startsWith("data: ")) continue;
      const data = line.slice(6);
      if (data === "[DONE]") return;
      try {
        const json = JSON.parse(data);
        const content = json.choices?.[0]?.delta?.content;
        if (content) yield content;
      } catch {}
    }
  }
}
```

- [ ] **Step 3: 创建统一 streamChat 入口**

```typescript
export async function* streamChat(
  options: LLMOptions,
  messages: LLMMessage[]
): AsyncGenerator<string, void, unknown> {
  switch (options.provider) {
    case "siliconflow":
      yield* siliconflowChat(options, messages);
      break;
    // 其他 provider 后续添加
    default:
      throw new Error(`Provider ${options.provider} not implemented yet`);
  }
}

export function toLLMMessages(
  history: Array<{ role: "user" | "lumina"; text: string }>,
  systemPrompt: string
): LLMMessage[] {
  const msgs: LLMMessage[] =
    systemPrompt
      ? [{ role: "system", content: systemPrompt }]
      : [];
  for (const m of history) {
    msgs.push({
      role: m.role === "user" ? "user" : "assistant",
      content: m.text,
    });
  }
  return msgs;
}
```

- [ ] **Step 4: 验证构建**

Run: `npm run build`
Expected: PASS

- [ ] **Step 5: Commit**（无 git 则跳过）

---

## Task 2: ChatStore 流式改造

**Files:**
- Modify: `src/stores/chatStore.ts`

- [ ] **Step 1: 添加流式消息 action**

在 `sendMessage` action 后添加：

```typescript
async sendMessageToLumina(text: string, options: {
  provider: Provider;
  apiKey: string;
  model: string;
  systemPrompt: string;
  maxContextMessages: number;
}) {
  // 1. 同步存用户消息
  this.sendMessage(text, "user");

  // 2. 构造 messages
  const history = this.activeConversation!.messages.slice(-options.maxContextMessages);
  const llmMessages = toLLMMessages(history, options.systemPrompt);

  // 3. 创建 pending 气泡
  const pendingMsg: Message = {
    id: generateId(),
    role: "lumina",
    text: "",
    timestamp: Date.now(),
    streaming: true,
  };
  this.activeConversation!.messages.push(pendingMsg);
  this._persist();

  // 4. 流式更新
  try {
    for await (const chunk of streamChat(options, llmMessages)) {
      pendingMsg.text += chunk;
      this._persist(); // 流式更新气泡内容
    }
  } catch (e) {
    pendingMsg.text = "抱歉，Lumina 现在无法回复...";
    console.error("LLM error:", e);
  } finally {
    pendingMsg.streaming = false;
    this._persist();
  }
}
```

- [ ] **Step 2: 更新 Message interface 添加 streaming 字段**

```typescript
export interface Message {
  id: string;
  role: "user" | "lumina";
  text: string;
  timestamp: number;
  streaming?: boolean; // 新增
}
```

- [ ] **Step 3: 验证构建**

Run: `npm run build`
Expected: PASS

---

## Task 3: SettingsStore — LLM 配置字段

**Files:**
- Modify: `src/stores/modules/settings.ts`

- [ ] **Step 1: 添加 LLM 配置到 state**

```typescript
import type { Provider } from "@/services/llm";

interface SettingsState {
  activeSceneId: string;
  activeMusicId: string;
  // 新增 LLM 字段
  llmProvider: Provider;
  llmModel: string;
  llmSystemPrompt: string;
  llmMaxContextMessages: number;
}
```

- [ ] **Step 2: 添加 LLM actions**

```typescript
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
  this.llmMaxContextMessages = n;
  this._persist();
},
```

- [ ] **Step 3: 更新 _persist 和默认值**

默认值：
```typescript
llmProvider: "siliconflow",
llmModel: "deepseek-ai/DeepSeek-V3",
llmSystemPrompt: "你是 Lumina，一个温柔安静的专注陪伴者。你不会主动给建议或评判，只是在旁边安静陪着。回复简短温柔，不超过50字。当用户分享感受时，安静倾听并给予轻柔回应。",
llmMaxContextMessages: 20,
```

- [ ] **Step 4: 验证构建**

Run: `npm run build`
Expected: PASS

---

## Task 4: Tauri Secure Storage

**Files:**
- Create: `src/services/secureStorage.ts`

- [ ] **Step 1: 创建 secureStorage.ts**

```typescript
// src/services/secureStorage.ts
import { Store } from "@tauri-apps/plugin-store";

const store = new Store("llm-secure.json");

export async function saveApiKey(key: string): Promise<void> {
  await store.set("apiKey", key);
  await store.save();
}

export async function getApiKey(): Promise<string> {
  return (await store.get<string>("apiKey")) ?? "";
}

export async function clearApiKey(): Promise<void> {
  await store.delete("apiKey");
  await store.save();
}
```

- [ ] **Step 2: 验证 Tauri plugin 配置**

检查 `src-tauri/Cargo.toml` 是否包含：
```toml
[dependencies]
tauri-plugin-store = "2"
```

检查 `src-tauri/src/main.rs` 是否注册 plugin：
```rust
plugin::Builder::new()
    .plugin(tauri_plugin_store::Builder::new().build())
```

**注意：** 如果 Tauri 侧未配置，先跳过此 task，直接在 SettingsStore 用 localStorage 存 API Key。

- [ ] **Step 3: 验证构建**

Run: `npm run build`
Expected: PASS

---

## Task 5: SettingsPanel UI

**Files:**
- Create: `src/components/settings/SettingsPanel.vue`

- [ ] **Step 1: 创建 SettingsPanel 组件**

```vue
<!-- src/components/settings/SettingsPanel.vue -->
<script setup lang="ts">
import { computed, ref } from "vue";
import { PROVIDERS, type Provider } from "@/services/llm";
import { useSettingsStore } from "@/stores";
import { saveApiKey, getApiKey } from "@/services/secureStorage";

const settings = useSettingsStore();
const apiKeyInput = ref("");
const isSaving = ref(false);

// 加载已有 API Key
getApiKey().then((key) => {
  apiKeyInput.value = key;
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
    <div class="settings-overlay" @click.self="$emit('close')">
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
              :value="settings.llmSystemPrompt"
              rows="4"
              @input="
                settings.setLlmSystemPrompt(
                  ($event.target as HTMLTextAreaElement).value
                )
              "
            />
          </div>

          <!-- Max Context -->
          <div class="field">
            <label class="field-label">上下文消息数: {{ settings.llmMaxContextMessages }}</label>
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
```

- [ ] **Step 2: 验证构建**

Run: `npm run build`
Expected: PASS

---

## Task 6: App.vue — Settings 按钮集成

**Files:**
- Modify: `src/App.vue`

- [ ] **Step 1: 添加 Settings 按钮到 header**

在 `.hero-meta` 中消息按钮旁边添加：

```vue
<button type="button" class="settings-btn" @click="showSettings = true">
  ⚙️
</button>
```

- [ ] **Step 2: 引入 SettingsPanel**

```typescript
import SettingsPanel from "@/components/settings/SettingsPanel.vue";
const showSettings = ref(false);
```

- [ ] **Step 3: 添加条件渲染**

```vue
<SettingsPanel v-if="showSettings" @close="showSettings = false" />
```

- [ ] **Step 4: 添加样式**

```css
.settings-btn {
  background: none;
  border: none;
  cursor: pointer;
  font-size: 18px;
  padding: 6px;
}
```

- [ ] **Step 5: 验证构建**

Run: `npm run build`
Expected: PASS

---

## Task 7: 接入其余 6 个 Provider

**Files:**
- Modify: `src/services/llm.ts`

依次添加以下 adapter。全部都是 OpenAI-compatible（Bearer token），复用 SiliconFlow 的流式解析模式。

- [ ] **Step 1: Groq adapter**

```typescript
async function* groqChat(
  options: LLMOptions,
  messages: LLMMessage[]
): AsyncGenerator<string, void, unknown> {
  const { apiKey, model } = options;
  const endpoint = `${PROVIDERS.groq.endpoint}/chat/completions`;

  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: model || PROVIDERS.groq.defaultModel,
      messages,
      stream: true,
    }),
  });

  if (!response.ok) {
    const err = await response.text();
    throw new Error(`Groq error ${response.status}: ${err}`);
  }

  yield* parseOpenAIStream(response.body!);
}
```

- [ ] **Step 2: OpenAI adapter**

```typescript
async function* openaiChat(
  options: LLMOptions,
  messages: LLMMessage[]
): AsyncGenerator<string, void, unknown> {
  const { apiKey, model } = options;
  const endpoint = `${PROVIDERS.openai.endpoint}/chat/completions`;

  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: model || PROVIDERS.openai.defaultModel,
      messages,
      stream: true,
    }),
  });

  if (!response.ok) {
    const err = await response.text();
    throw new Error(`OpenAI error ${response.status}: ${err}`);
  }

  yield* parseOpenAIStream(response.body!);
}
```

- [ ] **Step 3: DashScope adapter**

```typescript
async function* dashscopeChat(
  options: LLMOptions,
  messages: LLMMessage[]
): AsyncGenerator<string, void, unknown> {
  const { apiKey, model } = options;
  const endpoint = `${PROVIDERS.dashscope.endpoint}/chat/completions`;

  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: model || PROVIDERS.dashscope.defaultModel,
      messages,
      stream: true,
    }),
  });

  if (!response.ok) {
    const err = await response.text();
    throw new Error(`DashScope error ${response.status}: ${err}`);
  }

  yield* parseOpenAIStream(response.body!);
}
```

- [ ] **Step 4: Zhipu adapter**

```typescript
async function* zhipuChat(
  options: LLMOptions,
  messages: LLMMessage[]
): AsyncGenerator<string, void, unknown> {
  const { apiKey, model } = options;
  const endpoint = `${PROVIDERS.zhipu.endpoint}/chat/completions`;

  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: model || PROVIDERS.zhipu.defaultModel,
      messages,
      stream: true,
    }),
  });

  if (!response.ok) {
    const err = await response.text();
    throw new Error(`Zhipu error ${response.status}: ${err}`);
  }

  yield* parseOpenAIStream(response.body!);
}
```

- [ ] **Step 5: DeepSeek adapter**

```typescript
async function* deepseekChat(
  options: LLMOptions,
  messages: LLMMessage[]
): AsyncGenerator<string, void, unknown> {
  const { apiKey, model } = options;
  const endpoint = `${PROVIDERS.deepseek.endpoint}/chat/completions`;

  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: model || PROVIDERS.deepseek.defaultModel,
      messages,
      stream: true,
    }),
  });

  if (!response.ok) {
    const err = await response.text();
    throw new Error(`DeepSeek error ${response.status}: ${err}`);
  }

  yield* parseOpenAIStream(response.body!);
}
```

- [ ] **Step 6: Volcengine adapter**

```typescript
async function* volcengineChat(
  options: LLMOptions,
  messages: LLMMessage[]
): AsyncGenerator<string, void, unknown> {
  const { apiKey, model } = options;
  const endpoint = `${PROVIDERS.volcengine.endpoint}/chat/completions`;

  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: model || PROVIDERS.volcengine.defaultModel,
      messages,
      stream: true,
    }),
  });

  if (!response.ok) {
    const err = await response.text();
    throw new Error(`Volcengine error ${response.status}: ${err}`);
  }

  yield* parseOpenAIStream(response.body!);
}
```

- [ ] **Step 7: 抽取通用 OpenAI 流式解析**

```typescript
async function* parseOpenAIStream(
  body: ReadableStream<Uint8Array>
): AsyncGenerator<string, void, unknown> {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop() ?? "";

    for (const line of lines) {
      if (!line.startsWith("data: ")) continue;
      const data = line.slice(6);
      if (data === "[DONE]") return;
      try {
        const json = JSON.parse(data);
        const content = json.choices?.[0]?.delta?.content;
        if (content) yield content;
      } catch {}
    }
  }
}
```

- [ ] **Step 8: 更新 streamChat switch**

```typescript
switch (options.provider) {
  case "siliconflow":
    yield* siliconflowChat(options, messages);
    break;
  case "groq":
    yield* groqChat(options, messages);
    break;
  case "openai":
    yield* openaiChat(options, messages);
    break;
  case "dashscope":
    yield* dashscopeChat(options, messages);
    break;
  case "zhipu":
    yield* zhipuChat(options, messages);
    break;
  case "deepseek":
    yield* deepseekChat(options, messages);
    break;
  case "volcengine":
    yield* volcengineChat(options, messages);
    break;
  default:
    throw new Error(`Provider ${options.provider} not implemented`);
}
```

- [ ] **Step 9: 验证构建**

Run: `npm run build`
Expected: PASS

---

## Task 8: ChatPanel — 对接 LLM

**Files:**
- Modify: `src/components/chat/ChatPanel.vue`
- Modify: `src/stores/chatStore.ts`

- [ ] **Step 1: ChatPanel 调用 LLM**

在 `handleSend` 中，用户发送消息后调用 LLM：

```typescript
import { getApiKey } from "@/services/secureStorage";
import { useSettingsStore } from "@/stores";

async function handleSend(text: string) {
  chat.sendMessage(text, "user"); // 存用户消息

  // 从 settingsStore 获取 LLM 配置
  const settings = useSettingsStore();
  const apiKey = await getApiKey();

  if (!apiKey) {
    chat.sendMessage("请先在设置中配置 LLM API Key。", "lumina");
    return;
  }

  chat.sendMessageToLumina(text, {
    provider: settings.llmProvider,
    apiKey,
    model: settings.llmModel,
    systemPrompt: settings.llmSystemPrompt,
    maxContextMessages: settings.llmMaxContextMessages,
  });
}
```

- [ ] **Step 2: chatStore 引入 settings**

在 `chatStore.ts` 顶部添加 `getLlmOptions` 辅助函数（后续 `sendMessageToLumina` 内部会用到）：

```typescript
import { useSettingsStore } from "./modules/settings";

function getLlmOptions(apiKey: string) {
  const settings = useSettingsStore();
  return {
    provider: settings.llmProvider,
    apiKey,
    model: settings.llmModel,
    systemPrompt: settings.llmSystemPrompt,
    maxContextMessages: settings.llmMaxContextMessages,
  };
}
```

- [ ] **Step 3: 验证构建**

Run: `npm run build`
Expected: PASS

---

**Plan 完成。实施顺序：**
1. LLM Service (Task 1)
2. ChatStore 流式改造 (Task 2)
3. SettingsStore LLM 字段 (Task 3)
4. Tauri Secure Storage (Task 4)
5. SettingsPanel UI (Task 5)
6. App.vue Settings 按钮 (Task 6)
7. 其余 6 个 Provider (Task 7)
8. ChatPanel 对接 LLM (Task 8)
