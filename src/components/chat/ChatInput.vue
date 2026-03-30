<script setup lang="ts">
import { ref } from "vue";

const props = defineProps<{
  isLoading?: boolean;
}>();

const emit = defineEmits<{
  send: [text: string];
}>();

const inputText = ref("");

function handleSend() {
  const text = inputText.value.trim();
  if (!text || props.isLoading) return;
  emit("send", text);
  inputText.value = "";
}
</script>

<template>
  <div class="chat-input-wrap">
    <input
      v-model="inputText"
      class="chat-input"
      placeholder="输入消息..."
      :disabled="isLoading"
      @keydown.enter="handleSend"
    />
    <button
      type="button"
      class="send-btn"
      :disabled="isLoading"
      @click="handleSend"
    >
      {{ isLoading ? "..." : "发送" }}
    </button>
  </div>
</template>

<style scoped>
.chat-input-wrap {
  display: flex;
  gap: 8px;
  padding: 12px;
  border-top: 1px solid #eee;
  background: #fff;
}
.chat-input {
  flex: 1;
  padding: 10px 14px;
  border: 1px solid #ddd;
  border-radius: 20px;
  font-size: 14px;
  outline: none;
}
.chat-input:focus {
  border-color: #4caf50;
}
.chat-input:disabled {
  background: #f5f5f5;
  cursor: not-allowed;
}
.send-btn {
  padding: 10px 16px;
  background: #4caf50;
  color: white;
  border: none;
  border-radius: 20px;
  cursor: pointer;
  font-size: 14px;
}
.send-btn:hover {
  background: #43a047;
}
.send-btn:disabled {
  background: #a5d6a7;
  cursor: not-allowed;
}
</style>