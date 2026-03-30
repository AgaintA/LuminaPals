# Collection 收藏界面设计

> **For agentic workers:** This is the approved design spec. Use this when implementing the Collection feature.

**Goal:** 用户可在收藏界面查看/解锁/切换所有外观内容（宠物、动作、场景、音乐）

**Architecture:** 单页面 Vue 组件 + Pinia 状态，Collection 作为独立视图通过路由进入

**Tech Stack:** Vue 3 + TypeScript + Pinia

---

## 导航结构

```
主界面
  └── [Collection 按钮] → Collection 页面
                          ├── Header: "Collection" 标题 + Flow 余额
                          └── Tab 导航: 宠物 | 动作 | 场景 | 音乐
```

- Collection 是一个独立页面视图，不是弹窗或抽屉
- 4 个 Tab 对应 4 个分类，内容即时切换（无动画）

---

## 项目卡片展示

### 已解锁项目
- 全彩显示
- 无覆盖层
- 无价格标签
- **宠物/场景**：右上角 ✓ 勾选标记（当前使用中）
- **动作/音乐**：无勾选标记（仅表示已解锁可用）

### 未解锁项目
- 半透明深色覆盖层（覆盖整卡）
- 居中显示所需 Flow 价格（如 "50 Flow"）
- 覆盖层底部居中放置解锁按钮

---

## 交互逻辑

### 互斥规则：每类只能有一个生效
- **宠物**：同一时间只能有 1 个生效，Collection 内切换 + ✓ 标记
- **场景**：同一时间只能有 1 个生效，Collection 内切换 + ✓ 标记
- **动作**：同一时间只能有 1 个生效，但 Collection 不标记"使用中"；解锁后在主界面自由切换
- **音乐**：同一时间只能有 1 首播放，但 Collection 不标记"使用中"；解锁后在主界面自由切换

**宠物和场景**：切换时自动取消上一项的 ✓ 标记。
**动作和音乐**：解锁即表示可用，不在 Collection 标记"使用中"。

### 点击解锁按钮（未解锁）
1. 弹出确认对话框
2. 内容："消耗 {X} Flow 解锁？"
3. 确认 → 调用解锁 API → 成功：关闭弹窗
   - **宠物/场景**：自动设为当前使用 + ✓ 勾选
   - **动作/音乐**：仅解锁，不标记 ✓（表示可用）
4. 确认 → 调用解锁 API → **失败：保持弹窗 + 显示错误提示**（如"解锁失败，请重试"）
5. 取消 → 关闭弹窗

### Flow 余额不足
- 解锁按钮显示为禁用状态（灰色）
- 按钮旁显示 "还需 {X} Flow"

### 点击卡片（已解锁）
- **宠物/场景**：设为当前使用 + ✓ 标记，自动取消上一项 ✓
- **动作/音乐**：无操作（切换在主界面完成）
- 卡片本身响应点击区域

### 点击卡片（未解锁）
- 无反应

---

## Tab 分类内容

### 宠物（4 种，各 50 Flow）
- Cat（默认已解锁并使用）
- Dog
- Parrot
- Turtle

### 动作（6 种，各 20 Flow）
- Sit、Sleep、Play、Walk、Stretch、Happy

### 场景（6 种，各 100 Flow）
- Bright Study（初始已解锁）
- Warm Study
- Minimal Study
- Forest Study
- Night Study
- Soft Study

### 音乐（4 种，各 100 Flow）
- Lo-fi
- Piano
- Jazz
- Nature

---

## 状态设计

### CollectionView 组件状态
- `activeTab`: 'pets' | 'actions' | 'scenes' | 'music'
- `selectedItem`: string | null（当前查看/操作的项目）

### 弹窗状态
- `showConfirmDialog`: boolean
- `confirmingItem`: ItemData | null

---

## 依赖

- `flowStore`: 读取 flow 余额、判断是否已解锁、执行解锁
- `fluffStore`: 宠物类型、动作的状态读写
- `settingsStore`: 场景、音乐的当前选择
- `pomodoroStore`: 专注状态（收藏界面可随时进入，不依赖专注状态）
