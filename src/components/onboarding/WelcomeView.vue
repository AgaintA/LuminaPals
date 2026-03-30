<script setup lang="ts">
const emit = defineEmits<{
  next: []
}>();
</script>

<template>
  <div class="welcome-view">
    <div class="welcome-content">
      <h1 class="app-title">LuminaPals</h1>
      <p class="app-slogan">你专注，她同行</p>
      <button class="start-btn" @click="emit('next')">
        开始认识 Lumina <span class="arrow">→</span>
      </button>
    </div>
  </div>
</template>

<style scoped>
.welcome-view {
  position: fixed;
  inset: 0;
  background: linear-gradient(135deg, #f5f7fa 0%, #e8ecf3 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
}
.welcome-content {
  text-align: center;
}
.app-title {
  font-size: 42px;
  font-weight: 700;
  color: #2c3e50;
  margin: 0 0 12px;
  letter-spacing: -1px;
}
.app-slogan {
  font-size: 18px;
  color: #7f8c8d;
  margin: 0 0 40px;
}
.start-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  background: #4caf50;
  color: white;
  border: none;
  border-radius: 12px;
  padding: 14px 28px;
  font-size: 16px;
  font-weight: 500;
  cursor: pointer;
  transition: background 0.2s;
}
.start-btn:hover {
  background: #43a047;
}
.arrow {
  font-size: 18px;
}
</style>