<script setup lang="ts">
import { computed, nextTick, ref, watch } from "vue";
import { useChatStore } from "@/stores/chatStore";
import { useSettingsStore } from "@/stores/modules/settings";
import { getApiKey } from "@/services/llmStorage";
import ChatBubble from "./ChatBubble.vue";
import ChatInput from "./ChatInput.vue";

defineProps<{
  onClose: () => void;
}>();

const chat = useChatStore();
const settings = useSettingsStore();
const messagesEndRef = ref<HTMLElement | null>(null);

const messages = computed(() => chat.activeConversation?.messages ?? []);
const isLoading = computed(() => chat.isLlmResponding);

watch(messages, async () => {
  await nextTick();
  messagesEndRef.value?.scrollIntoView({ behavior: "smooth" });
});

async function handleSend(text: string) {
  const apiKey = await getApiKey();
  if (!apiKey) {
    alert("请先在设置中配置 API Key");
    return;
  }
  await chat.sendMessageToLumina(text, {
    provider: settings.llmProvider,
    apiKey,
    model: settings.llmModel,
    systemPrompt: settings.llmSystemPrompt,
    maxContextMessages: settings.llmMaxContextMessages,
  });
}

function handleNewConversation() {
  chat.createConversation();
}

function handleSwitch(id: string) {
  chat.switchConversation(id);
}
</script>

<template>
  <Teleport to="body">
    <div class="chat-overlay" @click.self="$emit('close')">
      <div class="chat-panel">
        <!-- Header -->
        <div class="panel-header">
          <span class="panel-title">消息</span>
          <button type="button" class="close-btn" @click="$emit('close')">×</button>
        </div>

        <div class="panel-body">
          <!-- 左侧历史列表 -->
          <aside class="history-list">
            <button class="new-chat-btn" @click="handleNewConversation">
              + 新对话
            </button>
            <div
              v-for="conv in chat.conversations"
              :key="conv.id"
              class="history-item"
              :class="{ active: chat.activeConversationId === conv.id }"
              @click="handleSwitch(conv.id)"
            >
              <span class="history-title">{{ conv.title }}</span>
              <span class="history-date">
                {{ new Date(conv.updatedAt).toLocaleDateString() }}
              </span>
            </div>
          </aside>

          <!-- 右侧对话区 -->
          <main class="chat-area">
            <div class="messages-list">
              <ChatBubble
                v-for="msg in messages"
                :key="msg.id"
                :message="msg"
              />
              <div ref="messagesEndRef" />
            </div>
            <ChatInput :is-loading="isLoading" @send="handleSend" />
          </main>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.chat-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.4);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}
.chat-panel {
  width: 90%;
  max-width: 700px;
  height: 70vh;
  background: #fff;
  border-radius: 16px;
  display: flex;
  flex-direction: column;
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
  display: flex;
  align-items: center;
  justify-content: center;
}
.panel-body {
  flex: 1;
  display: flex;
  overflow: hidden;
}
.history-list {
  width: 160px;
  border-right: 1px solid #eee;
  padding: 12px;
  overflow-y: auto;
  flex-shrink: 0;
}
.new-chat-btn {
  width: 100%;
  padding: 8px;
  background: #4caf50;
  color: white;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-size: 12px;
  margin-bottom: 12px;
}
.history-item {
  padding: 8px;
  border-radius: 8px;
  cursor: pointer;
  margin-bottom: 4px;
}
.history-item:hover {
  background: #f5f5f5;
}
.history-item.active {
  background: #e8f5e9;
}
.history-title {
  display: block;
  font-size: 12px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.history-date {
  font-size: 10px;
  color: #999;
}
.chat-area {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}
.messages-list {
  flex: 1;
  overflow-y: auto;
  padding: 16px;
}
</style>
