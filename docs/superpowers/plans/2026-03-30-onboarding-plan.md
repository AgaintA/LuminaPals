# Onboarding 首次引导实现计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 实现首次打开应用的引导流程：欢迎页 + Lumina 自我介绍，之后进入主页

**Architecture:** 两个全屏 Vue 组件（WelcomeView / LuminaIntroView），通过 `appStore.hasSeenOnboarding` 标志控制显示，使用现有 `persist.ts` localStorage 持久化

**Tech Stack:** Vue 3 + TypeScript + Pinia（现有 persist.ts 体系）

---

## 文件结构

```
src/
├── stores/
│   └── modules/
│       └── app.ts            # 修改：添加 hasSeenOnboarding + finishOnboarding()
├── components/onboarding/
│   ├── WelcomeView.vue       # 欢迎页
│   └── LuminaIntroView.vue   # Lumina 自我介绍
└── App.vue                  # 修改：条件渲染引导流程
```

---

## Task 1: appStore 添加 hasSeenOnboarding

**Files:**
- Modify: `src/stores/modules/app.ts`

- [ ] **Step 1: 修改 appStore**

```typescript
// src/stores/modules/app.ts
import { defineStore } from "pinia";
import { readStorage, writeStorage } from "@/stores/persist";
import type { CollectionTab } from "@/types/domain";

const STORAGE_KEY = "lumina:app";

interface AppState {
  activeCollectionTab: CollectionTab;
  hasSeenOnboarding: boolean;
}

export const useAppStore = defineStore("app", {
  state: (): AppState =>
    readStorage<AppState>(STORAGE_KEY, {
      activeCollectionTab: "pets",
      hasSeenOnboarding: false,
    }),
  actions: {
    setCollectionTab(tab: CollectionTab) {
      this.activeCollectionTab = tab;
      this._persist();
    },
    finishOnboarding() {
      this.hasSeenOnboarding = true;
      this._persist();
    },
    _persist() {
      writeStorage(STORAGE_KEY, {
        activeCollectionTab: this.activeCollectionTab,
        hasSeenOnboarding: this.hasSeenOnboarding,
      });
    },
  },
});
```

- [ ] **Step 2: 验证构建**

Run: `npm run build`
Expected: PASS

- [ ] **Step 3: Commit**

```bash
git add -A
git commit -m "feat(onboarding): add hasSeenOnboarding to appStore"
```

---

## Task 2: WelcomeView 欢迎页

**Files:**
- Create: `src/components/onboarding/WelcomeView.vue`

- [ ] **Step 1: 创建 WelcomeView**

```vue
<!-- src/components/onboarding/WelcomeView.vue -->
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
```

- [ ] **Step 2: 验证构建**

Run: `npm run build`
Expected: PASS

- [ ] **Step 3: Commit**

```bash
git add -A
git commit -m "feat(onboarding): add WelcomeView component"
```

---

## Task 3: LuminaIntroView Lumina 自我介绍

**Files:**
- Create: `src/components/onboarding/LuminaIntroView.vue`

- [ ] **Step 1: 创建 LuminaIntroView**

```vue
<!-- src/components/onboarding/LuminaIntroView.vue -->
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
      <button class="start-btn" @click="emit('complete')">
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
```

- [ ] **Step 2: 验证构建**

Run: `npm run build`
Expected: PASS

- [ ] **Step 3: Commit**

```bash
git add -A
git commit -m "feat(onboarding): add LuminaIntroView component"
```

---

## Task 4: App.vue 集成引导流程

**Files:**
- Modify: `src/App.vue`

- [ ] **Step 1: 修改 App.vue script 部分**

在 `script setup` 开头添加：

```typescript
import { useAppStore } from "@/stores";
import WelcomeView from "@/components/onboarding/WelcomeView.vue";
import LuminaIntroView from "@/components/onboarding/LuminaIntroView.vue";

const app = useAppStore();
const currentStep = ref<"welcome" | "intro" | "main">(
  app.hasSeenOnboarding ? "main" : "welcome",
);

function handleWelcomeNext() {
  currentStep.value = "intro";
}

function handleIntroComplete() {
  app.finishOnboarding();
  currentStep.value = "main";
}
```

- [ ] **Step 2: 修改 App.vue template 部分**

将 `<main class="app-shell">` 整个包裹在条件渲染中：

```vue
<template>
  <!-- Onboarding 引导层 -->
  <WelcomeView v-if="currentStep === 'welcome'" @next="handleWelcomeNext" />
  <LuminaIntroView v-else-if="currentStep === 'intro'" @complete="handleIntroComplete" />

  <!-- 主页 -->
  <main v-else class="app-shell">
    ...
  </main>
</template>
```

- [ ] **Step 3: 验证构建**

Run: `npm run build`
Expected: PASS

- [ ] **Step 4: Commit**

```bash
git add -A
git commit -m "feat(onboarding): integrate onboarding flow in App.vue"
```

---

**Plan 完成。构建验证通过即完成任务，无需单独测试。**
