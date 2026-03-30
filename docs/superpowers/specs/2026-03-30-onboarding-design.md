# 首次打开引导（Onboarding）设计

> **For agentic workers:** This is the approved design spec for the LuminaPals first-time user onboarding flow.

**Goal:** 首次打开应用时，展示欢迎页 + Lumina 自我介绍，之后直接进入主页

**Architecture:** Onboarding 作为独立全屏视图组件，退出后标记 `hasSeenOnboarding: true`

**Tech Stack:** Vue 3 + TypeScript + Pinia（现有 persist.ts 体系）

---

## 页面流程

```
应用启动
  ↓
hasSeenOnboarding === true ?
  ├─ Yes → 直接进入主页
  └─ No  → 显示引导流程
              Step 1: 欢迎页（WelcomeView）
              Step 2: Lumina 自我介绍（LuminaIntroView）
              ↓ 完成
          设置 hasSeenOnboarding = true → 进入主页
```

---

## Step 1: 欢迎页（WelcomeView）

**内容：**
- 主标题：LuminaPals
- 副标题：你专注，她同行
- 一个"开始认识 Lumina →"按钮

**样式：**
- 全屏居中布局，背景和主页一致
- 简洁克制，不过度装饰

---

## Step 2: Lumina 自我介绍（LuminaIntroView）

**内容：**
- Lumina 角色居中展示（使用现有 luminaFigure 样式）
- 展示预设自我介绍文案：
  > 你好，我是 Lumina。
  > 我会在这里，安静地陪着你学习、工作。希望我的存在，能让每一段专注的时光，都变得更温暖、更有力量。
  > 今后的日子，请多指教啦。
- 底部一个"开始使用"按钮

**交互：**
- 点击"开始使用" → 设置 `hasSeenOnboarding = true` → 进入主页

---

## 判断机制

**存储：**
- `appStore.hasSeenOnboarding: boolean`
- 通过现有 `persist.ts`（localStorage）持久化
- Key: `lumina:app`

**启动判断（App.vue 或路由守卫）：**
```ts
if (!appStore.hasSeenOnboarding) {
  showOnboarding()
} else {
  showMainApp()
}
```

---

## 依赖

- `appStore` 新增字段 `hasSeenOnboarding: boolean`
- 现有 `App.vue` 结构不变，Onboarding 作为条件渲染覆盖层
