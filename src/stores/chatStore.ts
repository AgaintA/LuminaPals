import { defineStore } from "pinia";
import { readStorage, writeStorage } from "@/stores/persist";
import { streamChat, toLLMMessages, type Provider } from "@/services/llm";

const STORAGE_KEY = "lumina:chat";
let currentController: AbortController | null = null;

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2);
}

function makeTitle(firstMessage: string): string {
  if (!firstMessage) return "新对话";
  return firstMessage.slice(0, 20) + (firstMessage.length > 20 ? "…" : "");
}

export interface Message {
  id: string;
  role: "user" | "lumina";
  text: string;
  timestamp: number;
  streaming?: boolean;
}

export interface Conversation {
  id: string;
  title: string;
  messages: Message[];
  createdAt: number;
  updatedAt: number;
}

interface ChatState {
  conversations: Conversation[];
  activeConversationId: string | null;
  hasUnread: boolean;
  isLlmResponding: boolean;
}

const GREETING_MESSAGES = [
  "休息一下吧，你已经做得很好了。",
  "这个时候可以让眼睛休息一下。",
  "轻轻呼吸，慢慢回到当下。",
  "身体记得它需要什么，给它一点时间。",
];

export const useChatStore = defineStore("chat", {
  state: (): ChatState =>
    readStorage<ChatState>(STORAGE_KEY, {
      conversations: [],
      activeConversationId: null,
      hasUnread: false,
      isLlmResponding: false,
    }),
  getters: {
    activeConversation(): Conversation | null {
      return (
        this.conversations.find((c) => c.id === this.activeConversationId) ?? null
      );
    },
    isResponding(): boolean {
      return this.isLlmResponding;
    },
  },
  actions: {
    _persist() {
      writeStorage(STORAGE_KEY, {
        conversations: this.conversations,
        activeConversationId: this.activeConversationId,
        hasUnread: this.hasUnread,
      });
    },

    createConversation(): Conversation {
      const conv: Conversation = {
        id: generateId(),
        title: "新对话",
        messages: [],
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };
      this.conversations.unshift(conv);
      this.activeConversationId = conv.id;
      this._persist();
      return conv;
    },

    sendMessage(text: string, role: "user" | "lumina") {
      let conv = this.activeConversation;
      if (!conv) {
        conv = this.createConversation();
      }

      const msg: Message = {
        id: generateId(),
        role,
        text,
        timestamp: Date.now(),
      };
      conv.messages.push(msg);
      conv.updatedAt = Date.now();

      // 更新标题为第一条用户消息的前20字
      if (role === "user" && conv.messages.filter((m) => m.role === "user").length === 1) {
        conv.title = makeTitle(text);
      }

      this._persist();
    },

    async sendMessageToLumina(text: string, options: {
      provider: Provider;
      apiKey: string;
      model: string;
      systemPrompt: string;
      maxContextMessages: number;
    }) {
      // Cancel any in-progress stream
      if (currentController) {
        currentController.abort();
      }
      currentController = new AbortController();

      this.isLlmResponding = true;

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
        for await (const chunk of streamChat({ ...options, signal: currentController.signal }, llmMessages)) {
          pendingMsg.text += chunk;
          this._persist(); // 流式更新气泡内容
        }
      } catch (e) {
        pendingMsg.text = "抱歉，Lumina 现在无法回复...";
        console.error("LLM error:", e);
      } finally {
        pendingMsg.streaming = false;
        this.isLlmResponding = false;
        currentController = null;
        this._persist();
      }
    },

    switchConversation(id: string) {
      this.activeConversationId = id;
      this.hasUnread = false;
      this._persist();
    },

    markAsRead() {
      this.hasUnread = false;
      this._persist();
    },

    triggerGreeting() {
      // 进入休息期时调用
      const greeting =
        GREETING_MESSAGES[Math.floor(Math.random() * GREETING_MESSAGES.length)];
      this.sendMessage(greeting, "lumina");
      this.hasUnread = true;
      this._persist();
    },
  },
});