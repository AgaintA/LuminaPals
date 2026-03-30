<script setup lang="ts">
const emit = defineEmits<{
  complete: []
}>();
</script>

<template>
  <div class="intro-view">
    <div class="intro-content">
      <!-- Lumina 角色 -->
      <div class="lumina-figure">
        <div class="lumina-core"></div>
        <span class="lumina-name">Lumina</span>
      </div>

      <!-- 自我介绍文案 -->
      <div class="speech-bubble">
        <p class="intro-text">你好，我是 Lumina。</p>
        <p class="intro-text">
          我会在这里，安静地陪着你学习、工作。希望我的存在，能让每一段专注的时光，
          都变得更温暖、更有力量。
        </p>
        <p class="intro-text">今后的日子，请多指教啦。</p>
      </div>

      <!-- 开始使用按钮 -->
      <button type="button" class="start-btn" @click="emit('complete')">
        开始使用
      </button>
    </div>
  </div>
</template>

<style scoped>
.intro-view {
  position: fixed;
  inset: 0;
  background: linear-gradient(135deg, #f5f7fa 0%, #e8ecf3 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
}
.intro-content {
  text-align: center;
  max-width: 420px;
  padding: 24px;
}
.lumina-figure {
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-bottom: 28px;
}
.lumina-core {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  background: radial-gradient(circle at 40% 35%, #b8e6b8, #4caf50);
  box-shadow: 0 4px 20px rgba(76, 175, 80, 0.4);
  margin-bottom: 10px;
}
.lumina-name {
  font-size: 16px;
  font-weight: 600;
  color: #4caf50;
}
.speech-bubble {
  background: white;
  border-radius: 16px;
  padding: 24px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
  margin-bottom: 32px;
  text-align: left;
}
.intro-text {
  font-size: 15px;
  line-height: 1.8;
  color: #555;
  margin: 0 0 12px;
}
.intro-text:last-child {
  margin-bottom: 0;
}
.start-btn {
  background: #4caf50;
  color: white;
  border: none;
  border-radius: 12px;
  padding: 14px 36px;
  font-size: 16px;
  font-weight: 500;
  cursor: pointer;
  transition: background 0.2s;
}
.start-btn:hover {
  background: #43a047;
}
</style>