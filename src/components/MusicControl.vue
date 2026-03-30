<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { useSettingsStore } from "@/stores/modules/settings";
import { toggle, prev, next, isPlaying } from "@/services/audioPlayer";

const settings = useSettingsStore();
const isExpanded = ref(false);
const isCurrentlyPlaying = ref(false);

const activeMusicId = computed(() => settings.activeMusicId);
const isSilence = computed(() => activeMusicId.value === "music-silence");

// 同步播放状态：当用户从 settings 选音乐时，loadById 会自动播放
watch(activeMusicId, (id) => {
  if (id !== "music-silence") {
    isCurrentlyPlaying.value = true;
  } else {
    isCurrentlyPlaying.value = false;
  }
});

function handleToggle() {
  if (isSilence.value) return;
  toggle();
  isCurrentlyPlaying.value = isPlaying();
}

function handlePrev() {
  prev();
  isCurrentlyPlaying.value = isPlaying();
}

function handleNext() {
  next();
  isCurrentlyPlaying.value = isPlaying();
}

function onMouseLeave() {
  isExpanded.value = false;
}
</script>

<template>
  <div class="music-control" @mouseenter="isExpanded = true" @mouseleave="onMouseLeave">
    <div class="music-icon">
      <span v-if="isSilence">🔇</span>
      <span v-else>🎵</span>
    </div>

    <Transition name="expand">
      <div v-if="!isSilence && isExpanded" class="btn-group">
        <button type="button" class="ctrl-btn" title="上一首" @click="handlePrev">
          ⏮
        </button>
        <button type="button" class="ctrl-btn play-btn" title="播放/暂停" @click="handleToggle">
          {{ isCurrentlyPlaying ? "⏸" : "▶️" }}
        </button>
        <button type="button" class="ctrl-btn" title="下一首" @click="handleNext">
          ⏭
        </button>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
.music-control {
  display: flex;
  align-items: center;
  gap: 4px;
  background: #f5f5f5;
  border-radius: 24px;
  padding: 4px 8px;
  cursor: pointer;
  user-select: none;
}

.music-icon {
  font-size: 18px;
  width: 28px;
  text-align: center;
}

.btn-group {
  display: flex;
  gap: 2px;
}

.ctrl-btn {
  width: 28px;
  height: 28px;
  border: none;
  background: transparent;
  border-radius: 50%;
  font-size: 14px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background 0.15s;
}

.ctrl-btn:hover {
  background: #e0e0e0;
}

.play-btn {
  font-size: 13px;
}

/* 展开动画 */
.expand-enter-active,
.expand-leave-active {
  transition: opacity 0.3s, width 0.3s;
  overflow: hidden;
  width: 100px;
}

.expand-enter-from,
.expand-leave-to {
  opacity: 0;
  width: 0;
}
</style>