import type { UnlockItem } from "@/types/domain";

export const UNLOCK_PRICE = 100;
export const ACTION_PRICE = 20;
export const SCENE_PRICE = 100;
export const MUSIC_PRICE = 50;
export const FOCUS_REWARD = 10;

export const PETS: UnlockItem[] = [
  {
    id: "pet-cat",
    category: "pets",
    name: "奶油猫",
    description: "安静蜷着，陪你把时间过得很柔和。",
    price: 0,
  },
  {
    id: "pet-dog",
    category: "pets",
    name: "云朵狗",
    description: "轻轻摇尾，像一个不催促的陪伴提醒。",
    price: UNLOCK_PRICE,
  },
  {
    id: "pet-parrot",
    category: "pets",
    name: "薄荷鹦鹉",
    description: "在休息时轻轻晃动，给空间一点呼吸感。",
    price: UNLOCK_PRICE,
  },
  {
    id: "pet-turtle",
    category: "pets",
    name: "小石龟",
    description: "动作很慢，适合长期心流的桌面节奏。",
    price: UNLOCK_PRICE,
  },
];

export const SCENES: UnlockItem[] = [
  {
    id: "scene-bright-study",
    category: "scenes",
    name: "Bright Study",
    description: "明亮日光书房 — 干净明亮，留出足够多的空气感。",
    price: 0,
  },
  {
    id: "scene-warm-study",
    category: "scenes",
    name: "Warm Study",
    description: "暖光温馨书房 — 偏暖光，适合晚间安静工作。",
    price: SCENE_PRICE,
  },
  {
    id: "scene-minimal-study",
    category: "scenes",
    name: "Minimal Study",
    description: "极简干净书房 — 留白更多，让注意力更少分散。",
    price: SCENE_PRICE,
  },
  {
    id: "scene-forest-study",
    category: "scenes",
    name: "Forest Study",
    description: "绿意窗景书房 — 有一点绿意，节奏更缓更柔。",
    price: SCENE_PRICE,
  },
  {
    id: "scene-night-study",
    category: "scenes",
    name: "Night Study",
    description: "静夜灯光书房 — 低饱和蓝灰，适合深夜沉浸。",
    price: SCENE_PRICE,
  },
  {
    id: "scene-soft-study",
    category: "scenes",
    name: "Soft Study",
    description: "柔雾治愈书房 — 柔和模糊的边缘，适合放松和恢复。",
    price: SCENE_PRICE,
  },
];

export const MUSIC: UnlockItem[] = [
  {
    id: "music-silence",
    category: "music",
    name: "静音",
    description: "保留空间感，不播放任何背景音乐。",
    price: 0,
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

export const ACTIONS: UnlockItem[] = [
  {
    id: "action-sit",
    category: "actions",
    name: "坐下",
    description: "安静坐好，专注陪伴。",
    price: 0,
  },
  {
    id: "action-sleep",
    category: "actions",
    name: "睡觉",
    description: "蜷缩休息，静音模式。",
    price: ACTION_PRICE,
  },
  {
    id: "action-play",
    category: "actions",
    name: "玩耍",
    description: "轻松晃动，休息时使用。",
    price: ACTION_PRICE,
  },
  {
    id: "action-walk",
    category: "actions",
    name: "走动",
    description: "小幅踱步，不打扰专注。",
    price: ACTION_PRICE,
  },
  {
    id: "action-stretch",
    category: "actions",
    name: "伸展",
    description: "舒展身体，恢复节奏。",
    price: ACTION_PRICE,
  },
  {
    id: "action-happy",
    category: "actions",
    name: "开心",
    description: "满足摇尾，完成庆祝。",
    price: ACTION_PRICE,
  },
];

export const COLLECTION_MAP = {
  pets: PETS,
  scenes: SCENES,
  music: MUSIC,
  actions: ACTIONS,
} as const;

export const DEFAULT_PET_ID = "pet-cat";
export const DEFAULT_SCENE_ID = "scene-bright-study";
export const DEFAULT_MUSIC_ID = "music-silence";
export const DEFAULT_ACTION_ID = "action-sit";
