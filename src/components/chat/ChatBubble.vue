<script setup lang="ts">
import type { Message } from "@/stores/chatStore";

defineProps<{
  message: Message;
}>();
</script>

<template>
  <div class="bubble-wrap" :class="message.role">
    <div class="bubble">
      <p class="bubble-text">
        {{ message.text }}<span v-if="message.streaming" class="typing-dots">...</span>
      </p>
      <span class="bubble-time">
        {{ new Date(message.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) }}
      </span>
    </div>
  </div>
</template>

<style scoped>
.bubble-wrap {
  display: flex;
  margin-bottom: 10px;
}
.bubble-wrap.user {
  justify-content: flex-end;
}
.bubble {
  max-width: 70%;
  padding: 10px 14px;
  border-radius: 16px;
  position: relative;
}
.bubble-wrap.lumina .bubble {
  background: #e8f5e9;
  color: #2c3e50;
  border-bottom-left-radius: 4px;
}
.bubble-wrap.user .bubble {
  background: #f0f0f0;
  color: #333;
  border-bottom-right-radius: 4px;
}
.bubble-text {
  margin: 0 0 4px;
  font-size: 14px;
  line-height: 1.5;
  white-space: pre-wrap;
}
.bubble-time {
  font-size: 10px;
  color: #999;
  display: block;
  text-align: right;
}
.typing-dots {
  display: inline-block;
  animation: blink 1s step-end infinite;
}
@keyframes blink {
  0%, 100% { opacity: 1; }
  50% { opacity: 0; }
}
</style>