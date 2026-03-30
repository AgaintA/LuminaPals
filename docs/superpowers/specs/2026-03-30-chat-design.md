# AI 聊天对话框设计

> **For agentic workers:** This is the approved design spec for the LuminaPals chat dialog feature.

**Goal:** 实现 Lumina 聊天对话框——手机信息气泡风格，Lumina 在休息期主动问候，用户随时可聊天，消息图标 + 红点提示，点击弹出对话框

**Architecture:** 聊天对话框作为全屏/浮层展示，消息图标按钮在主界面固定位置。聊天数据存 localStorage，支持多对话历史。

**Tech Stack:** Vue 3 + TypeScript + Pinia + localStorage

---

## 页面结构

```
主界面
  └── [消息图标按钮] ← 固定在 header 或侧边栏
        ↓ 点击（有未读时弹出）
      [ChatPanel 对话框]
        ├── Header: 对话列表标题 + 关闭按钮
        ├── 左侧：历史对话列表（点击切换）
        └── 右侧：对话气泡区 + 输入框
```

---

## 消息图标按钮

**位置：** 主界面 header 右侧，或 Pomodoro timer 附近

**状态：**
- 无未读：普通消息图标（无红点）
- 有未读（Lumina 发了消息但用户未打开）：显示红点 badge

**交互：**
- 点击 → 弹出 ChatPanel，对话框覆盖层
- 弹出时清除未读红点

---

## ChatPanel 对话框

**布局：** 左侧边历史列表（窄） + 右侧对话区（宽） + 底部输入框

**左侧历史列表：**
- 每条记录显示首行预览 + 时间
- 点击切换到该对话
- "新对话" 按钮创建空白对话

**右侧对话区：**
- 消息气泡左对齐（Lumina 绿色气泡 / 用户灰色气泡）
- 内部向上滚动显示历史消息
- **底部固定输入框**（在右侧面板内，不遮挡气泡）
- 发送按钮在输入框右侧

**行为：**
- 打开时：自动滚动到底部最新消息
- 关闭时：对话框隐藏，不销毁状态
- 历史消息：localStorage 一次性加载全部（聊天记录量级小，无需分页）

---

## 触发机制

### 休息期自动问候
- 番茄钟进入休息状态时
- LuminaStore 自动发送一条问候消息（固定文案）
- 同时设置 `hasUnread: true` → 消息图标显示红点
- 用户打开 ChatPanel 时清除未读标记

### 用户主动聊天
- 底部输入框输入文字
- 回车或点击发送按钮
- 用户消息立即显示在气泡中
- 等待 Lumina 回复（Ollama API）

---

## 数据模型

```typescript
interface Message {
  id: string
  role: 'user' | 'lumina'
  text: string
  timestamp: number
}

interface Conversation {
  id: string
  title: string          // 自动生成：首条消息前20字预览；空对话显示"新对话"
  messages: Message[]
  createdAt: number
  updatedAt: number
}

interface ChatState {
  conversations: Conversation[]
  activeConversationId: string | null
  hasUnread: boolean
}
```

**localStorage key:** `lumina:chat`

---

## Lumina 问候文案

```typescript
const GREETING_MESSAGES = [
  "休息一下吧，你已经做得很好了。",
  "这个时候可以让眼睛休息一下。",
  "轻轻呼吸，慢慢回到当下。",
  "身体记得它需要什么，给它一点时间。",
]
```

---

## 组件结构

```
src/
├── components/chat/
│   ├── ChatPanel.vue      # 主对话框浮层
│   ├── ChatBubble.vue     # 单条消息气泡
│   └── ChatInput.vue      # 底部输入框
├── stores/
│   └── chatStore.ts       # 聊天状态管理
└── App.vue               # 消息图标按钮
```

---

## 依赖

- `luminaStore.status === 'resting'` — 进入休息状态时触发问候（最小契约：store 有 `status` 字段）
- `persist.ts` — localStorage 读写（复用现有）
- `ollama.ts` — AI 回复生成（后续接入，本期只实现 UI 和本地消息存储）

---

## 初始状态

- `hasUnread: false`
- `conversations: []`
- 首次进入休息期时：创建新对话 → 发送 Lumina 问候 → 设置 hasUnread
