# LuminaPals

专注陪伴工具。Lumina 与 Fluff 同步番茄钟状态，Flow 只用于手动解锁宠物、场景与音乐。

## 功能

### 番茄钟
- 预设 25/5、50/10、15/3 番茄钟
- 专注期间 Lumina 保持安静陪伴
- 完成一轮专注获得 10 Flow

### Lumina 角色
- 根据番茄钟状态自动切换姿态（idle / working / resting / encouraging / celebrating）
- 休息期开始时主动发送问候消息
- 消息图标 + 红点提示

### Fluff 宠物
- 默认：奶油猫
- 可解锁：云朵狗、薄荷鹦鹉、小石龟
- 支持动作切换：坐下、睡觉、玩耍、走动、伸展、开心

### 收藏（Collection）
手动解锁宠物、场景、音乐、动作。Flow 随专注累积。

| 分类 | 价格 |
|------|------|
| 宠物 | 100 Flow |
| 场景 | 100 Flow |
| 音乐 | 50 Flow |
| 动作 | 20 Flow |

### 聊天对话框
- 点击 💬 图标打开聊天面板
- 多会话历史，自动保存至 localStorage
- 左侧切换历史，右侧气泡对话

### AI 对话（Lumina 智能回复）
- 点击 ⚙️ 进入设置，配置 LLM Provider、API Key、Model、System Prompt
- 支持 7 个 Provider：硅基流动、Groq、OpenAI、阿里云 DashScope、智谱 AI、DeepSeek、火山引擎
- 流式输出，逐字显示回复
- API Key 通过 Tauri secure storage 安全存储
- 自定义 System Prompt，可配置发送给 LLM 的上下文消息数量

## 技术栈

- Tauri 2 + Vue 3 + TypeScript
- Pinia 状态管理
- localStorage 持久化
- @tauri-apps/plugin-store（API Key 安全存储）

## 开发

```bash
# 安装依赖
npm install

# 开发模式
npm run dev

# 构建
npm run build

# Tauri 开发
npm run tauri:dev

# Tauri 构建
npm run tauri:build
```

## 项目结构

```
src/
├── components/
│   ├── chat/           # 聊天对话框组件
│   ├── collection/      # 收藏界面组件
│   ├── onboarding/     # 首次引导组件
│   └── settings/       # 设置面板组件
├── services/
│   ├── llm.ts         # LLM 服务（7 个 provider）
│   └── llmStorage.ts  # API Key 安全存储
├── stores/
│   └── modules/        # Pinia stores
│       ├── app.ts
│       ├── chatStore.ts
│       ├── flow.ts
│       ├── fluff.ts
│       ├── lumina.ts
│       ├── pomodoro.ts
│       └── settings.ts
├── data/
│   └── catalog.ts      # 可解锁物品数据
└── types/
    └── domain.ts       # 类型定义
```
