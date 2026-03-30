# AI 对话后端设计

> **For agentic workers:** This is the approved design spec for the LuminaPals AI chat backend feature.

**Goal:** 让 Lumina 能通过 LLM 回复用户消息，支持多 provider、流式输出、用户自定义 system prompt

**Architecture:** LLM Service 封装多 provider 调用，ChatStore 改造支持异步流式消息，Settings 面板配置 provider/API Key/Model/System Prompt

**Tech Stack:** Vue 3 + TypeScript + Tauri secure storage（store plugin）

---

## 页面结构

```
主界面
  └── [消息图标 💬] → ChatPanel
                        ├── 左侧历史列表
                        ├── 右侧对话区（流式气泡）
                        └── 底部输入框

设置界面（新建）
  └── LLM 配置面板
        ├── Provider 选择
        ├── API Key（secure storage）
        ├── Model 选择
        └── System Prompt
```

---

## Provider 列表

| Provider | API Endpoint | 默认 Model |
|----------|-------------|-----------|
| Groq | `https://api.groq.com/openai/v1` | `llama-3.3-70b-versatile` |
| OpenAI | `https://api.openai.com/v1` | `gpt-4o-mini` |
| 硅基流动 (SiliconFlow) | `https://api.siliconflow.cn/v1` | `deepseek-ai/DeepSeek-V3` |
| 阿里云 DashScope | `https://dashscope.aliyuncs.com/compatible-mode/v1` | `qwen-plus` |
| 智谱 AI (Zhipu) | `https://open.bigmodel.cn/api/paas/v4` | `glm-4-flash` |
| DeepSeek | `https://api.deepseek.com/v1` | `deepseek-chat` |
| 火山引擎 (Volcengine) | `https://ark.cn-beijing.volces.com/api/v3` | `doubao-pro-32k` |

---

## 数据模型

### SettingsState（新增字段）

```typescript
interface LLMConfig {
  provider: Provider;       // 当前启用的 provider
  apiKey: string;          // 通过 Tauri secure storage 存储
  model: string;            // 当前选中的模型
  systemPrompt: string;     // 用户自定义 system prompt
  maxContextMessages: number; // 发送给 LLM 的最近 N 条消息，默认 20
}

type Provider =
  | "groq" | "openai"
  | "siliconflow" | "dashscope" | "zhipu"
  | "deepseek" | "volcengine";
```

### localStorage key: `lumina:settings`
- 通过现有 `settingsStore` 扩展
- API Key 单独通过 `lumina:llm-secure` 存 Tauri secure storage

### Message（扩展 role）

```typescript
interface Message {
  id: string;
  role: "user" | "lumina";
  text: string;
  timestamp: number;
  streaming?: boolean;  // true = 正在流式输出中
}
```

---

## API 接口

### LLM Service (`src/services/llm.ts`)

```typescript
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

/**
 * 流式对话，返回 AsyncGenerator 每 yield一个字/词
 */
export async function* streamChat(
  options: LLMOptions,
  messages: LLMMessage[]
): AsyncGenerator<string, void, unknown>
```

### Provider 适配器

每个 provider 一个函数，内部处理各自的 auth header 和 endpoint：

```typescript
// 内部 dispatch
async function groqChat(options, messages)  // Bearer token
async function openaiChat(options, messages) // Bearer token
async function siliconflowChat(options, messages) // Bearer token
async function dashscopeChat(options, messages) // Bearer token
async function zhipuChat(options, messages) // Bearer token
async function deepseekChat(options, messages) // Bearer token
async function volcengineChat(options, messages) // Bearer token
```

流式统一用 `ReadableStream`，统一转换成 `AsyncGenerator<string>` 输出。

---

## ChatStore 改造

### 新增 Action

```typescript
async sendMessageToLumina(text: string) {
  // 1. 同步存用户消息
  this.sendMessage(text, "user");

  // 2. 构造 messages 数组（取最近 N 条，节省 token）
  // maxMessages 从 settings.maxContextMessages 取（默认 20，可配置）
  const maxMessages = settings.maxContextMessages;
  const history = this.activeConversation.messages.slice(-maxMessages);
  const llmMessages = toLLMMessages(history, options.systemPrompt);

  // 3. 创建 pending 气泡
  const pendingId = generateId();
  const pendingMsg: Message = {
    id: pendingId,
    role: "lumina",
    text: "",
    timestamp: Date.now(),
    streaming: true,
  };
  this.activeConversation.messages.push(pendingMsg);
  this._persist();

  // 4. 流式调用 LLM，逐字更新 pending 消息
  try {
    for await (const chunk of streamChat(options, llmMessages)) {
      pendingMsg.text += chunk;
      this._persist(); // 更新气泡内容
    }
  } catch (e) {
    pendingMsg.text = "抱歉，Lumina 现在无法回复...";
  } finally {
    pendingMsg.streaming = false;
  }
}
```

---

## 设置面板

### 入口
- 在 App.vue 的 header 或 CollectionSection 附近加一个"设置"按钮
- 点击弹出设置浮层（或直接跳到 Settings Tab）

### 配置内容

| 字段 | 类型 | 默认值 |
|------|------|--------|
| Provider | 下拉选择 | `siliconflow` |
| API Key | 密码输入 | `""` |
| Model | 下拉选择（根据 provider 动态） | provider 默认 model |
| System Prompt | 多行文本框 | 默认陪伴 prompt |

### Model 列表（按 provider）

```
groq:        llama-3.3-70b-versatile, llama-3.1-8b-instant, mixtral-8x7b-32768
openai:      gpt-4o, gpt-4o-mini, gpt-4-turbo, gpt-3.5-turbo
siliconflow: deepseek-ai/DeepSeek-V3, Qwen/Qwen2.5-72B-Instruct, THUDM/glm-4-9b-chat
dashscope:   qwen-plus, qwen-plus-latest, qwen-max, qwen-max-latest
zhipu:       glm-4-flash, glm-4-plus, glm-4
deepseek:    deepseek-chat, deepseek-coder
volcengine:  doubao-pro-32k, doubao-pro-128k, doubao-lite-32k
```

### System Prompt 默认值

```
你是 Lumina，一个温柔安静的专注陪伴者。你不会主动给建议或评判，只是在旁边安静陪着。回复简短温柔，不超过50字。当用户分享感受时，安静倾听并给予轻柔回应。
```

---

## Tauri Secure Storage

API Key 不存 localStorage，通过 Tauri store plugin 存系统安全存储。

```typescript
// src/services/secureStorage.ts
import { Store } from "@tauri-apps/plugin-store";

const store = new Store("llm-secure.json");

export async function saveApiKey(key: string) {
  await store.set("apiKey", key);
  await store.save();
}

export async function getApiKey(): Promise<string> {
  return (await store.get<string>("apiKey")) ?? "";
}
```

注意：需要安装 `@tauri-apps/plugin-store` 并在 Tauri 侧配置 `store` plugin。

---

## 错误处理

| 场景 | 处理 |
|------|------|
| API Key 未配置 | 提示用户去设置配置 |
| API 调用失败（网络/服务端错误） | 气泡显示 "抱歉，Lumina 现在无法回复..." |
| 余额不足 / 限流 (429) | 显示具体错误信息，提示检查账户余额 |
| 网络超时（>30s） | 重试 1 次，指数 backoff（1s → 2s），仍失败显示错误 |
| 认证失败 (401/403) | 提示检查 API Key 是否正确 |

---

## 依赖

- `@tauri-apps/api` + `@tauri-apps/plugin-store` — secure storage
- 其他 provider 用原生 `fetch` 即可

---

## 实施顺序

1. LLM Service 基础框架 + SiliconFlow provider（最简单先跑通）
2. ChatStore 流式改造
3. 接入其余 6 个 provider
4. Settings 面板 UI
5. Tauri secure storage 集成
6. System prompt 自定义
