export type Provider =
  | "groq" | "openai"
  | "siliconflow" | "dashscope" | "zhipu"
  | "deepseek" | "volcengine";

export interface LLMOptions {
  provider: Provider;
  apiKey: string;
  model: string;
  systemPrompt: string;
  signal?: AbortSignal;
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
    const lines = buffer.split(/\r?\n/);
    buffer = lines.pop() ?? "";

    for (const line of lines) {
      if (!line.startsWith("data: ")) continue;
      const data = line.slice(6);
      if (data === "[DONE]") return;
      try {
        const json = JSON.parse(data);
        const content = json.choices?.[0]?.delta?.content;
        if (content) yield content;
      } catch {
        /* skip malformed lines */
      }
    }
  }
}

function createProviderChat(provider: Provider) {
  return async function* (
    options: LLMOptions,
    messages: LLMMessage[]
  ): AsyncGenerator<string, void, unknown> {
    const { apiKey, model } = options;
    const config = PROVIDERS[provider];
    const resolvedModel = model || config.defaultModel;
    const endpoint = `${config.endpoint}/chat/completions`;

    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: resolvedModel,
        messages,
        stream: true,
      }),
      signal: options.signal,
    });

    if (!response.ok) {
      const err = await response.text();
      throw new Error(`${config.name} error ${response.status}: ${err}`);
    }

    const body = response.body;
    if (!body) throw new Error(`${config.name}: response body is null`);

    yield* parseOpenAIStream(body);
  };
}

const siliconflowChat = createProviderChat("siliconflow");
const groqChat = createProviderChat("groq");
const openaiChat = createProviderChat("openai");
const dashscopeChat = createProviderChat("dashscope");
const zhipuChat = createProviderChat("zhipu");
const deepseekChat = createProviderChat("deepseek");
const volcengineChat = createProviderChat("volcengine");

export async function* streamChat(
  options: LLMOptions,
  messages: LLMMessage[]
): AsyncGenerator<string, void, unknown> {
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
