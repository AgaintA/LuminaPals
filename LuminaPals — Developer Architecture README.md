# LuminaPals — Developer Architecture README

## 简约动画风 AI 陪伴专注助手｜Tauri + Vue3 + TypeScript

**Slogan：你专注，她同行；你休息，她陪伴**

---

# 1. 项目概述

LuminaPals 是一款**轻量桌面端专注陪伴工具**，采用简约柔和的 2D 动画风格。

核心体验：

**用户进入番茄专注 → Lumina 同步进入工作状态**，全程安静陪伴、不打扰、不监控。

搭配小宠物 **Fluff**，与专注 / 休息同步动作。

**心流值（Flow Points）** 为专注成就的量化体现，用户可**自主选择**兑换：

宠物形态、宠物动作、场景背景、背景音乐。

所有同类解锁项**等值、无等级、无强制、无自动解锁**，完全由用户自由决定。

**无商店、无货币、无内购、无广告。**

---

# 2. 技术架构

## 2.1 核心技术栈

- 前端：Vue 3 + Vite + TypeScript
- 状态：Pinia（持久化）
- 桌面：Tauri 2.x（Rust）
- 视觉：2D 精灵动画 / 帧动画
- AI：Ollama qwen3:4b（本地）
- 存储：localStorage + Tauri persist-store
- 音频：Web Audio API
- 多语言：zh-CN /en

## 2.2 架构分层

plaintext

```
Rust 主进程
↑ IPC
Vue3 渲染进程
├── Pinia 状态
├── 组件系统
└── 服务层
```

## 2.3 模块依赖

plaintext

```
Pomodoro → Lumina / Fluff 状态同步
Pomodoro → Flow 奖励
Flow → 用户手动兑换解锁内容
Setting → 全局配置
AI → 休息期对话
```

---

# 3. 核心状态机

## 3.1 Pomodoro 状态

typescript

运行

```
type PomodoroStatus = 'idle' | 'working' | 'resting' | 'paused'
```

## 3.2 Lumina 状态

typescript

运行

```
type LuminaStatus = 'idle' | 'working' | 'resting' | 'celebrating' | 'encouraging'
```

## 3.3 Fluff 宠物状态

typescript

运行

```
type FluffStatus = 'idle' | 'working' | 'resting' | 'celebrating'
```

## 3.4 同步规则

- 开始专注 → working → Lumina & Fluff 同步工作
- 专注中（窗口打开）→ 全程安静、不触发提醒
- 窗口失焦 >3 分钟 → Lumina 进入 encouraging
- 专注结束 → celebrating → 进入 resting
- 休息 → 可开启对话

---

# 4. Pinia 状态设计

## 4.1 pomodoroStore

- status
- workDuration
- restDuration
- remaining
- taskType
- streak
- todayCount

## 4.2 luminaStore

- status
- currentSprite
- isMuted
- personality

## 4.3 fluffStore

- currentType: 'cat' | 'dog' | 'parrot' | 'turtle'
- unlockedTypes: string[]
- unlockedActions: string[]
- status

## 4.4 flowStore（核心）

- flow: number
- totalFlow: number
- unlockedPets: string[]
- unlockedActions: string[]
- unlockedScenes: string[]
- unlockedMusics: string[]

## 4.5 activityStore

- lastActiveTime
- isWindowFocused
- idleThreshold

## 4.6 todoListStore

- presetTasks: `{ id, name, completed, flowReward }[]`（预设 3 个，每天刷新）
- customTasks: `{ id, name, completed, flowReward }[]`（用户添加，上限 2 个）
- lastResetDate: string（上次重置日期，用于判断每天刷新）

---

# 5. Flow 心流值系统（最终规则）

## 5.1 定位

Flow 是**专注成就量化值**，非货币、无消费。

用户可**自主选择**用 Flow 兑换外观内容，**系统不自动解锁任何项目**。

## 5.2 获取规则

- 完成一次专注：**+10 Flow**
- 连续专注 Streak：**+2~5 Flow**
- 深度无中断：**+3 Flow**
- 休息 / 暂停：不获得

## 5.3 解锁规则（全部等值、用户自选）

同类解锁项**消耗相同 Flow**，无稀有度、无等级、无先后强制。


可兑换内容：

### 宠物形态（4 种）：50Flow

- Cat
- Dog
- Parrot
- Turtle

### 宠物动作（6 种）20Flow

- Sit
- Sleep
- Play
- Walk
- Stretch
- Happy

### 场景（6种）100Flow

1. **Bright Study** — 明亮日光书房（初始）
2. **Warm Study** — 暖光温馨书房
3. **Minimal Study** — 极简干净书房
4. **Forest Study** — 绿意窗景书房
5. **Night Study** — 静夜灯光书房
6. **Soft Study** — 柔雾治愈书房

### 音乐（4 种）100Flow

- Lo-fi
- Piano
- Jazz
- Nature

## 5.4 解锁方式

- 用户进入 **Collection / 收藏界面**
- 查看可解锁项
- 手动选择 → 确认消耗 Flow → 永久解锁
- 已解锁可自由切换

---

# 6. Fluff 宠物系统（简约动画）

## 6.1 风格

简约 2D 动画、低动静、不抢视觉。

## 6.2 宠物类型（全部等值）

- Cat（默认）
- Dog
- Parrot
- Turtle

## 6.3 状态同步

- working：安静 / 趴着 / 睡觉
- resting：小幅动作
- celebrating：轻微欢快

---

# 7. Lumina 角色（简约动画）

- 风格：干净、柔和、安静
- 动作：working /resting/celebrating /encouraging

---

# 8. 场景系统（全部等值、自选解锁）

- 所有场景**同等价值**
- 用户自由选择喜欢的风格解锁
- 可随时切换

---

# 9. 音乐系统（全部等值、自选解锁）

- 所有音乐**同等价值**
- 专注 / 休息自动适配氛围
- 可手动切换

---

# 10. 专注保护机制（看书不打扰）

- 窗口保持打开 → 视为正常专注
- 不监听键盘 / 鼠标干扰
- 仅判断窗口焦点
- 0 误判、0 监控、0 隐私风险

---

# 11. 每日 To-Do List 系统

## 11.1 定位

每日任务清单，与番茄钟无直接关系。用于记录日常小目标，完成后获得 Flow 奖励。

## 11.2 预设任务（每天刷新状态）

| 任务 | Flow 奖励 |
|------|-----------|
| 每天喝 3 杯水 | 2 Flow |
| 吃一种果蔬 | 2 Flow |
| 日常锻炼 | 2 Flow |

预设任务每天自动重置为未完成状态。

## 11.3 自定义任务

- 用户可添加最多 2 个自定义任务
- 每个自定义任务奖励 5 Flow
- 需要用户手动确认完成（不同于预设任务的自动检测）
- **没完成的任务保留到第二天**，不清除

## 11.4 完成与复盘

- 每日工作结束后复盘
- 预设任务：根据实际行为打勾完成（例：真的喝了 3 杯水才打勾）
- 自定义任务：用户自行判断是否完成并打勾
- 已完成的任务不可撤销

---

# 12. 项目结构

plaintext

```
LuminaPals/
├── src/
│   ├── assets/
│   │   ├── sprites/lumina/
│   │   ├── sprites/fluff/
│   │   ├── scenes/
│   │   ├── music/
│   │   └── audio/
│   ├── components/
│   │   ├── LuminaSprite.vue
│   │   ├── FluffSprite.vue
│   │   ├── PomodoroTimer.vue
│   │   ├── ChatPanel.vue
│   │   ├── CollectionView.vue   # 自选解锁界面
│   │   ├── SceneView.vue
│   │   └── MusicPlayer.vue
│   │   └── TodoListView.vue
│   ├── stores/
│   │   ├── pomodoroStore.ts
│   │   ├── luminaStore.ts
│   │   ├── fluffStore.ts
│   │   ├── flowStore.ts
│   │   └── activityStore.ts
│   │   └── todoListStore.ts
│   └── services/
│       ├── ollama.ts
│       ├── activity.ts
│       ├── window.ts
│       └── animation.ts
└── src-tauri/
```

---

# 12. 开发路线

## Phase 1 核心

- [ ]  番茄钟
- [ ]  Lumina 同步
- [ ]  Fluff 宠物同步
- [ ]  Flow 系统
- [ ]  窗口焦点监听

## Phase 1.5 每日 To-Do List

- [ ]  预设任务（喝水/果蔬/锻炼）+ 刷新逻辑
- [ ]  自定义任务（上限 2 个）
- [ ]  每日复盘打勾
- [ ]  未完成任务跨天保留
- [ ]  Flow 奖励发放

## Phase 2 收藏与解锁

- [ ]  收藏界面
- [ ]  宠物 / 场景 / 音乐 自选解锁
- [ ]  等值消耗逻辑
- [ ]  切换逻辑

## Phase 3 AI 与体验

- [ ]  本地对话
- [ ]  人格系统
- [ ]  动画优化

## Phase 4 发布

- [ ]  多平台打包
- [ ]  性能优化
- [ ]  稳定持久化

---

# 13. 设计原则

- 专注不打断
- 动画克制、不刺眼
- 隐私优先、不上传数据
- 解锁完全由用户自主决定  