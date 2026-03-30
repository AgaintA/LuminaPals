# Music Player Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 实现背景音乐播放功能，hover 展开的音乐控制按钮，音乐类型在设置面板选择

**Architecture:** AudioPlayer 单例服务 + MusicControl 组件，Pixabay CDN 音频 URL 存储在 catalog.ts

**Tech Stack:** Vue 3 + TypeScript + Web Audio API (HTMLAudioElement)

---

## File Structure

```
src/
├── services/
│   └── audioPlayer.ts      # AudioPlayer 单例，管理 HTMLAudioElement
├── components/
│   └── MusicControl.vue    # hover 展开的音乐控制按钮
├── data/
│   └── catalog.ts          # MUSIC 条目添加 url 字段
└── stores/modules/
    └── settings.ts        # setMusic 调用 audioPlayer.loadById
```

---

## Task Map

| Task | File | Responsibility |
|------|------|----------------|
| 1 | catalog.ts | MUSIC 条目添加 url 字段 |
| 2 | audioPlayer.ts | 单例 AudioPlayer 服务 |
| 3 | MusicControl.vue | hover 展开的控制按钮组件 |
| 4 | App.vue | 引入 MusicControl 到 header |
| 5 | settings.ts + CollectionSection.vue | 选音乐时触发 audioPlayer |

---

### Task 1: catalog.ts 添加音频 URL

**Files:**
- Modify: `src/data/catalog.ts:85-114`

- [ ] **Step 1: 添加 url 字段到 MUSIC 条目**

```typescript
// src/data/catalog.ts 第 93-98 行，music-lofi 条目添加 url
{
  id: "music-lofi",
  category: "music",
  name: "Lo-fi",
  description: "轻拍点与低存在感和弦，适合进入状态。",
  price: MUSIC_PRICE,
  url: "https://cdn.pixabay.com/audio/2024/11/04/audio_af7e0a7b9c.mp3",
},

// src/data/catalog.ts 第 101-106 行，music-piano 条目添加 url
{
  id: "music-piano",
  category: "music",
  name: "Piano",
  description: "慢速钢琴氛围，适合恢复节奏。",
  price: MUSIC_PRICE,
  url: "https://cdn.pixabay.com/audio/2024/11/14/audio_4e555ab6b2.mp3",
},

// src/data/catalog.ts 第 109-114 行，music-rain 条目添加 url
{
  id: "music-rain",
  category: "music",
  name: "Rain",
  description: "柔和白噪声，适合长时间停留。",
  price: MUSIC_PRICE,
  url: "https://cdn.pixabay.com/audio/2022/10/25/audio_b9f1c1b82b.mp3",
},
```

- [ ] **Step 2: 验证 TypeScript 类型**（catalog.ts 不需要类型修改，url 作为可选扩展字段）

---

### Task 2: AudioPlayer Service

**Files:**
- Create: `src/services/audioPlayer.ts`

- [ ] **Step 1: 创建 audioPlayer.ts**

```typescript
// src/services/audioPlayer.ts
import { MUSIC } from "@/data/catalog";

let audio: HTMLAudioElement | null = null;
let currentIndex = 0;

function getPlaylist(): Array<{ id: string; url: string }> {
  return MUSIC.filter((m) => m.url).map((m) => ({ id: m.id, url: m.url! }));
}

function getTrack(id: string) {
  const playlist = getPlaylist();
  return playlist.find((t) => t.id === id);
}

function createAudio(): HTMLAudioElement {
  const a = new Audio();
  a.loop = true;
  return a;
}

export function play() {
  if (!audio) audio = createAudio();
  const playlist = getPlaylist();
  if (playlist.length === 0) return;
  const track = playlist[currentIndex];
  if (!track) return;
  audio.src = track.url;
  audio.play().catch(() => {});
}

export function pause() {
  audio?.pause();
}

export function toggle() {
  if (!audio || audio.paused) {
    play();
  } else {
    pause();
  }
}

export function prev() {
  const playlist = getPlaylist();
  if (playlist.length === 0) return;
  currentIndex = (currentIndex - 1 + playlist.length) % playlist.length;
  const track = playlist[currentIndex];
  if (audio && track) {
    audio.src = track.url;
    audio.play().catch(() => {});
  }
}

export function next() {
  const playlist = getPlaylist();
  if (playlist.length === 0) return;
  currentIndex = (currentIndex + 1) % playlist.length;
  const track = playlist[currentIndex];
  if (audio && track) {
    audio.src = track.url;
    audio.play().catch(() => {});
  }
}

export function isPlaying(): boolean {
  return audio ? !audio.paused : false;
}

export function loadById(id: string) {
  const playlist = getPlaylist();
  const idx = playlist.findIndex((t) => t.id === id);
  if (idx >= 0) currentIndex = idx;
  if (!audio) audio = createAudio();
  const track = getTrack(id);
  if (track) {
    audio.src = track.url;
    audio.play().catch(() => {});
  } else {
    // 静音或其他无 URL 音乐，停止播放
    audio.pause();
    audio.src = "";
  }
}
```

- [ ] **Step 2: 验证文件创建成功**

---

### Task 3: MusicControl 组件

**Files:**
- Create: `src/components/MusicControl.vue`

- [ ] **Step 1: 创建 MusicControl.vue**

```vue
<script setup lang="ts">
import { computed, ref } from "vue";
import { useSettingsStore } from "@/stores/modules/settings";
import { toggle, prev, next, isPlaying } from "@/services/audioPlayer";
import { COLLECTION_MAP } from "@/data/catalog";

const settings = useSettingsStore();
const isExpanded = ref(false);
const isCurrentlyPlaying = ref(false);

const activeMusicId = computed(() => settings.activeMusicId);
const activeMusicName = computed(() => {
  const item = COLLECTION_MAP.music.find((m) => m.id === activeMusicId.value);
  return item?.name ?? "静音";
});
const isSilence = computed(() => activeMusicId.value === "music-silence");

function handleToggle() {
  if (isSilence.value) return;
  toggle();
  isCurrentlyPlaying.value = isPlaying();
}

function handlePrev() {
  prev();
  isCurrentlyPlaying.value = true;
}

function handleNext() {
  next();
  isCurrentlyPlaying.value = true;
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
  transition: opacity 0.2s, width 0.2s;
  overflow: hidden;
  width: 100px;
}

.expand-enter-from,
.expand-leave-to {
  opacity: 0;
  width: 0;
}
</style>
```

> **Note:** audioPlayer.ts 使用 named function exports（`export function toggle()` 等），MusicControl.vue 用 named imports（`import { toggle, prev, next, isPlaying } from "@/services/audioPlayer"`）。

---

### Task 4: App.vue 引入 MusicControl

**Files:**
- Modify: `src/App.vue`

- [ ] **Step 1: 添加 MusicControl 到 header 区**

在 `src/App.vue` 第 5-17 行 import 区域添加：
```typescript
import MusicControl from "@/components/MusicControl.vue";
```

在 `src/App.vue` 第 164-166 行 settings-btn 之后添加：
```html
<MusicControl />
```

---

### Task 5: 选音乐时触发播放

**Files:**
- Modify: `src/stores/modules/settings.ts`
- Modify: `src/components/collection/CollectionSection.vue`

- [ ] **Step 1: settings.ts 的 setMusic 调用 audioPlayer.loadById**

在 `src/stores/modules/settings.ts` import 区域添加：
```typescript
import { loadById } from "@/services/audioPlayer";
```

在 `src/stores/modules/settings.ts` 第 48-51 行 `setMusic` action 内改为：
```typescript
setMusic(id: string) {
  this.activeMusicId = id;
  loadById(id);
  this._persist();
},
```

- [ ] **Step 2: 验证 CollectionSection 已调用 setMusic**

`src/components/collection/CollectionSection.vue` 第 76 行已有点击选音乐时调用 `settings.setMusic(item.id)`，无需修改。

---

## 实施顺序

1. Task 1: catalog.ts 添加 url
2. Task 2: audioPlayer.ts
3. Task 3: MusicControl.vue
4. Task 4: App.vue 引入
5. Task 5: settings + audioPlayer 联动
