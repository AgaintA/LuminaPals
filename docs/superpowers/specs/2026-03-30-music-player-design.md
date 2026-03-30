# Music Player Design

> **For agentic workers:** This is the approved design spec for the LuminaPals music player feature.

**Goal:** 实现背景音乐播放功能，用户可手动控制播放/暂停/切歌，音乐类型在设置面板选择

**Architecture:** 单例 AudioPlayer 服务 + Hover 展开的 MusicControl 组件，音乐 URL 存储在 catalog.ts

**Tech Stack:** Vue 3 + TypeScript + Web Audio API (HTMLAudioElement)

---

## 音频来源

使用 Pixabay 免费可商用音频 URL，音质稳定且无需认证。

| Music ID | Name | Pixabay URL |
|----------|------|-------------|
| music-silence | 静音 | (无 URL，停止播放) |
| music-lofi | Lo-fi | https://cdn.pixabay.com/audio/2024/11/04/audio_af7e0a7b9c.mp3 |
| music-piano | Piano | https://cdn.pixabay.com/audio/2024/11/14/audio_4e555ab6b2.mp3 |
| music-rain | Rain | https://cdn.pixabay.com/audio/2022/10/25/audio_b9f1c1b82b.mp3 |

---

## 数据模型

### catalog.ts 扩展

```typescript
export interface UnlockItem {
  id: string;
  category: "pets" | "scenes" | "music" | "actions";
  name: string;
  description: string;
  price: number;
  url?: string;  // 新增：音乐音频 URL
}

export const MUSIC: UnlockItem[] = [
  {
    id: "music-silence",
    category: "music",
    name: "静音",
    description: "保留空间感，不播放任何背景音乐。",
    price: 0,
    // 无 url
  },
  {
    id: "music-lofi",
    category: "music",
    name: "Lo-fi",
    description: "轻拍点与低存在感和弦，适合进入状态。",
    price: MUSIC_PRICE,
    url: "https://cdn.pixabay.com/audio/2024/11/04/audio_af7e0a7b9c.mp3",
  },
  {
    id: "music-piano",
    category: "music",
    name: "Piano",
    description: "慢速钢琴氛围，适合恢复节奏。",
    price: MUSIC_PRICE,
    url: "https://cdn.pixabay.com/audio/2024/11/14/audio_4e555ab6b2.mp3",
  },
  {
    id: "music-rain",
    category: "music",
    name: "Rain",
    description: "柔和白噪声，适合长时间停留。",
    price: MUSIC_PRICE,
    url: "https://cdn.pixabay.com/audio/2022/10/25/audio_b9f1c1b82b.mp3",
  },
];
```

---

## AudioPlayer Service

### `src/services/audioPlayer.ts`

```typescript
import { MUSIC } from "@/data/catalog";

let audio: HTMLAudioElement | null = null;
let currentIndex = 0;

function getPlaylist(): Array<{ id: string; url: string }> {
  return MUSIC.filter((m) => m.url).map((m) => ({ id: m.id, url: m.url! }));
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
  if (audio) {
    const track = playlist[currentIndex];
    if (track) {
      audio.src = track.url;
      audio.play().catch(() => {});
    }
  }
}
```

---

## MusicControl Component

### `src/components/MusicControl.vue`

**位置：** App.vue header 区，和 💬、⚙️ 按钮并排

**交互：**
- 默认状态：显示当前音乐类型图标（🔇/🎵）
- Hover 时：按钮横向展开，显示 3 个控制按钮
  - ⏮ 上一首
  - ▶️ / ⏸ 播放暂停
  - ⏭ 下一首
- 展开动画：按钮宽度从 36px 扩展到 120px（300ms ease）
- 音量由系统控制（不暴露音量滑块）

**视觉：**
```
[🔇]                    ← 默认（静音模式）
[🎵][⏮][▶️][⏭]        ← Hover 展开（播放模式）
```

**样式：** 简洁圆形按钮，hover 展开，点击触发对应操作

---

## Settings 面板

沿用现有的 CollectionSection 音乐 Tab，无需改动。

用户选择音乐类型 → `settings.setMusic(id)` → `audioPlayer.loadById(id)`

---

## 错误处理

| 场景 | 处理 |
|------|------|
| 音频 URL 加载失败 | `.catch(() => {})` 静默忽略 |
| 当前音乐无 URL（静音） | 暂停播放，显示静音图标 |
| 切歌时上一首/下一首无歌 | 循环回到 playlist 首位/末位 |

---

## 实施顺序

1. `catalog.ts` — 给 MUSIC 条目添加 url 字段
2. `src/services/audioPlayer.ts` — 播放器服务
3. `src/components/MusicControl.vue` — hover 展开的控制按钮
4. `App.vue` — 引入 MusicControl 放在 header 区
5. `CollectionSection.vue` / `settings.ts` — 选音乐时调用 `audioPlayer.loadById`
