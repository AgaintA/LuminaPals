# Collection 收藏界面实现计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 实现收藏界面 UI——用户可查看/解锁/切换宠物和场景，解锁动作和音乐

**Architecture:** Collection 作为独立 Vue 页面视图，通过路由进入。数据由 Pinia stores 管理，UI 组件化拆分（Tab 组件 + ItemCard + ConfirmDialog）。

**Tech Stack:** Vue 3 + TypeScript + Pinia + Vitest（测试）

---

## 文件结构

```
src/
├── components/collection/
│   ├── CollectionView.vue      # 主页面：Header + Tab 导航（内联）+ 内容区
│   ├── CollectionItemCard.vue  # 单个项目卡片
│   └── UnlockConfirmDialog.vue # 解锁确认弹窗
├── stores/
│   ├── flowStore.ts           # Flow 余额、解锁判断、解锁执行
│   ├── fluffStore.ts          # 宠物/动作当前状态、切换
│   └── settingsStore.ts       # 场景/音乐当前选择
├── types/
│   └── collection.ts          # CollectionItem, ItemCategory 等类型定义
├── data/
│   └── collectionItems.ts     # 所有可解锁项目的静态数据（价格、名称）
└── views/
    └── CollectionPage.vue     # 路由入口，引用 CollectionView
```

---

## 数据结构（参考）

```typescript
// types/collection.ts
type ItemCategory = 'pets' | 'actions' | 'scenes' | 'music'

interface CollectionItem {
  id: string
  category: ItemCategory
  name: string
  nameZh: string
  price: number
  defaultUnlocked: boolean
}

// data/collectionItems.ts
// 导出所有 items 常量数组，供组件和 stores 共用
```

---

## Task 1: 项目基础测试配置

**Files:**
- Create: `vitest.config.ts`
- Create: `tests/setup.ts`
- Modify: `package.json`（添加 vitest 依赖和 test 脚本）

- [ ] **Step 1: 创建 vitest.config.ts**

```typescript
import { defineConfig } from 'vitest/config'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  plugins: [vue()],
  test: {
    environment: 'jsdom',
    setupFiles: ['./tests/setup.ts'],
  },
})
```

- [ ] **Step 2: 创建 tests/setup.ts**

```typescript
import { expect, vi } from 'vitest'
import * as matchers from '@testing-library/jest-dom/matchers'
expect.extend(matchers)

global.fetch = vi.fn()
```

- [ ] **Step 3: 添加 package.json test 脚本**

```json
{
  "scripts": {
    "test": "vitest",
    "test:run": "vitest run"
  },
  "devDependencies": {
    "@testing-library/vue": "^8.0.0",
    "@testing-library/jest-dom": "^6.0.0",
    "vitest": "^1.0.0",
    "jsdom": "^24.0.0"
  }
}
```

- [ ] **Step 4: 运行测试确认配置正常**

Run: `npm install && npm run test:run`
Expected: PASS（无测试文件报错）

---

## Task 2: 类型定义和静态数据

**Files:**
- Create: `src/types/collection.ts`
- Create: `src/data/collectionItems.ts`
- Create: `tests/data/collectionItems.test.ts`

- [ ] **Step 1: 创建 Collection 类型定义**

```typescript
// src/types/collection.ts
export type ItemCategory = 'pets' | 'actions' | 'scenes' | 'music'

export interface CollectionItem {
  id: string
  category: ItemCategory
  name: string
  nameZh: string
  price: number
  defaultUnlocked: boolean
}

export interface CollectionState {
  unlockedIds: Set<string>
  activeIds: {
    pets: string | null
    scenes: string | null
  }
}
```

- [ ] **Step 2: 创建所有可解锁项目静态数据**

```typescript
// src/data/collectionItems.ts
import type { CollectionItem } from '../types/collection'

export const COLLECTION_ITEMS: CollectionItem[] = [
  // 宠物（50 Flow）
  { id: 'pet-cat',     category: 'pets',   name: 'Cat',     nameZh: '猫咪',     price: 50, defaultUnlocked: true },
  { id: 'pet-dog',     category: 'pets',   name: 'Dog',     nameZh: '狗狗',     price: 50, defaultUnlocked: false },
  { id: 'pet-parrot',  category: 'pets',   name: 'Parrot',  nameZh: '鹦鹉',     price: 50, defaultUnlocked: false },
  { id: 'pet-turtle',  category: 'pets',   name: 'Turtle',  nameZh: '乌龟',     price: 50, defaultUnlocked: false },
  // 动作（20 Flow）
  { id: 'action-sit',      category: 'actions', name: 'Sit',      nameZh: '坐下',      price: 20, defaultUnlocked: false },
  { id: 'action-sleep',    category: 'actions', name: 'Sleep',    nameZh: '睡觉',      price: 20, defaultUnlocked: false },
  { id: 'action-play',     category: 'actions', name: 'Play',     nameZh: '玩耍',      price: 20, defaultUnlocked: false },
  { id: 'action-walk',     category: 'actions', name: 'Walk',     nameZh: '走动',      price: 20, defaultUnlocked: false },
  { id: 'action-stretch',  category: 'actions', name: 'Stretch',  nameZh: '伸展',      price: 20, defaultUnlocked: false },
  { id: 'action-happy',    category: 'actions', name: 'Happy',    nameZh: '开心',      price: 20, defaultUnlocked: false },
  // 场景（100 Flow）
  { id: 'scene-bright',   category: 'scenes', name: 'Bright Study',  nameZh: '明亮书房',   price: 100, defaultUnlocked: true },
  { id: 'scene-warm',      category: 'scenes', name: 'Warm Study',    nameZh: '暖光书房',   price: 100, defaultUnlocked: false },
  { id: 'scene-minimal',   category: 'scenes', name: 'Minimal Study', nameZh: '极简书房',   price: 100, defaultUnlocked: false },
  { id: 'scene-forest',    category: 'scenes', name: 'Forest Study',  nameZh: '森林书房',   price: 100, defaultUnlocked: false },
  { id: 'scene-night',      category: 'scenes', name: 'Night Study',  nameZh: '夜读书房',   price: 100, defaultUnlocked: false },
  { id: 'scene-soft',       category: 'scenes', name: 'Soft Study',    nameZh: '柔雾书房',   price: 100, defaultUnlocked: false },
  // 音乐（100 Flow）
  { id: 'music-lofi',      category: 'music',  name: 'Lo-fi',   nameZh: 'Lo-fi',      price: 100, defaultUnlocked: false },
  { id: 'music-piano',     category: 'music',  name: 'Piano',   nameZh: '钢琴',       price: 100, defaultUnlocked: false },
  { id: 'music-jazz',      category: 'music',  name: 'Jazz',    nameZh: '爵士',       price: 100, defaultUnlocked: false },
  { id: 'music-nature',    category: 'music',  name: 'Nature',  nameZh: '自然',       price: 100, defaultUnlocked: false },
]

export function getItemsByCategory(category: ItemCategory): CollectionItem[] {
  return COLLECTION_ITEMS.filter(item => item.category === category)
}
```

- [ ] **Step 3: 写测试验证静态数据**

```typescript
// tests/data/collectionItems.test.ts
import { describe, it, expect } from 'vitest'
import { COLLECTION_ITEMS, getItemsByCategory } from '../../src/data/collectionItems'

describe('collectionItems', () => {
  it('有 4 个宠物', () => {
    expect(getItemsByCategory('pets').length).toBe(4)
  })

  it('有 6 个动作', () => {
    expect(getItemsByCategory('actions').length).toBe(6)
  })

  it('有 6 个场景', () => {
    expect(getItemsByCategory('scenes').length).toBe(6)
  })

  it('有 4 首音乐', () => {
    expect(getItemsByCategory('music').length).toBe(4)
  })

  it('Cat 和 Bright Study 默认已解锁', () => {
    const cat = COLLECTION_ITEMS.find(i => i.id === 'pet-cat')
    const bright = COLLECTION_ITEMS.find(i => i.id === 'scene-bright')
    expect(cat?.defaultUnlocked).toBe(true)
    expect(bright?.defaultUnlocked).toBe(true)
  })

  it('所有项目价格正确', () => {
    COLLECTION_ITEMS.filter(i => i.category === 'pets').forEach(i => {
      expect(i.price).toBe(50)
    })
    COLLECTION_ITEMS.filter(i => i.category === 'actions').forEach(i => {
      expect(i.price).toBe(20)
    })
    COLLECTION_ITEMS.filter(i => i.category === 'scenes').forEach(i => {
      expect(i.price).toBe(100)
    })
    COLLECTION_ITEMS.filter(i => i.category === 'music').forEach(i => {
      expect(i.price).toBe(100)
    })
  })
})
```

- [ ] **Step 4: 运行测试**

Run: `npm run test:run tests/data/collectionItems.test.ts`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat(collection): add types and static data for collection items"
```

---

## Task 3: CollectionItemCard 组件

**Files:**
- Create: `src/components/collection/CollectionItemCard.vue`
- Create: `tests/components/CollectionItemCard.test.ts`

- [ ] **Step 1: 写 CollectionItemCard 测试**

```typescript
// tests/components/CollectionItemCard.test.ts
import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/vue'
import CollectionItemCard from '../../src/components/collection/CollectionItemCard.vue'

const defaultProps = {
  item: { id: 'pet-dog', category: 'pets', name: 'Dog', nameZh: '狗狗', price: 50, defaultUnlocked: false },
  isUnlocked: false,
  isActive: false,
  onUnlock: vi.fn(),
  onSelect: vi.fn(),
}

describe('CollectionItemCard', () => {
  it('未解锁时显示价格和覆盖层', () => {
    render(CollectionItemCard, { props: defaultProps })
    expect(screen.getByText('50 Flow')).toBeDefined()
    expect(screen.getByRole('button', { name: /解锁/i })).toBeDefined()
  })

  it('已解锁时无覆盖层无价格', () => {
    render(CollectionItemCard, {
      props: { ...defaultProps, isUnlocked: true }
    })
    expect(screen.queryByText('50 Flow')).toBeNull()
  })

  it('激活时显示勾选标记', () => {
    render(CollectionItemCard, {
      props: { ...defaultProps, isUnlocked: true, isActive: true }
    })
    expect(screen.getByText('✓')).toBeDefined()
  })

  it('点击解锁按钮触发 onUnlock', async () => {
    const { getByRole } = render(CollectionItemCard, { props: defaultProps })
    await fireEvent.click(getByRole('button', { name: /解锁/i }))
    expect(defaultProps.onUnlock).toHaveBeenCalledWith('pet-dog')
  })

  it('已解锁时点击卡片触发 onSelect', async () => {
    const { container } = render(CollectionItemCard, {
      props: { ...defaultProps, isUnlocked: true }
    })
    await fireEvent.click(container.querySelector('.item-card')!)
    expect(defaultProps.onSelect).toHaveBeenCalledWith('pet-dog')
  })

  it('未解锁时点击卡片无反应', async () => {
    const { container } = render(CollectionItemCard, { props: defaultProps })
    await fireEvent.click(container.querySelector('.item-card')!)
    expect(defaultProps.onSelect).not.toHaveBeenCalled()
  })
})
```

- [ ] **Step 2: 运行测试验证失败**

Run: `npm run test:run tests/components/CollectionItemCard.test.ts`
Expected: FAIL（组件不存在）

- [ ] **Step 3: 实现 CollectionItemCard**

```vue
<!-- src/components/collection/CollectionItemCard.vue -->
<template>
  <div
    class="item-card"
    :class="{ locked: !isUnlocked, active: isActive }"
    @click="isUnlocked && emit('select', item.id)"
  >
    <!-- 卡片内容 -->
    <div class="card-content">
      <span class="item-name">{{ item.nameZh }}</span>
    </div>

    <!-- 右上角勾选标记（仅宠物/场景激活时显示） -->
    <span v-if="isActive && (item.category === 'pets' || item.category === 'scenes')" class="active-badge">✓</span>

    <!-- 未解锁覆盖层 -->
    <div v-if="!isUnlocked" class="lock-overlay">
      <span class="price">{{ item.price }} Flow</span>
      <button
        class="unlock-btn"
        :disabled="insufficientBalance"
        @click.stop="emit('unlock', item.id)"
      >
        解锁
      </button>
      <span v-if="insufficientBalance" class="insufficient-hint">
        还需 {{ item.price - flowBalance }} Flow
      </span>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { CollectionItem } from '../../types/collection'
import { computed } from 'vue'
import { useFlowStore } from '../../stores/flowStore'

const props = defineProps<{
  item: CollectionItem
  isUnlocked: boolean
  isActive: boolean
}>()

const emit = defineEmits<{
  unlock: [id: string]
  select: [id: string]
}>()

const flowStore = useFlowStore()
const flowBalance = computed(() => flowStore.flow)
const insufficientBalance = computed(() => flowBalance.value < props.item.price)
</script>

<style scoped>
.item-card {
  position: relative;
  width: 120px;
  height: 120px;
  border-radius: 12px;
  overflow: hidden;
  cursor: pointer;
  background: #f0f0f0;
}
.item-card.locked {
  cursor: default;
}
.item-card.active .card-content {
  border: 2px solid #4caf50;
}
.active-badge {
  position: absolute;
  top: 6px;
  right: 6px;
  background: #4caf50;
  color: white;
  border-radius: 50%;
  width: 20px;
  height: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
}
.lock-overlay {
  position: absolute;
  inset: 0;
  background: rgba(0,0,0,0.6);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
}
.price {
  color: #fff;
  font-size: 14px;
}
.unlock-btn {
  padding: 6px 12px;
  border-radius: 6px;
  border: none;
  background: #4caf50;
  color: white;
  cursor: pointer;
  font-size: 12px;
}
.unlock-btn:disabled {
  background: #888;
  cursor: not-allowed;
}
.insufficient-hint {
  color: #ffab91;
  font-size: 11px;
}
</style>
```

- [ ] **Step 4: 运行测试验证通过**

Run: `npm run test:run tests/components/CollectionItemCard.test.ts`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat(collection): add CollectionItemCard component"
```

---

## Task 4: UnlockConfirmDialog 组件

**Files:**
- Create: `src/components/collection/UnlockConfirmDialog.vue`
- Create: `tests/components/UnlockConfirmDialog.test.ts`

- [ ] **Step 1: 写测试**

```typescript
// tests/components/UnlockConfirmDialog.test.ts
import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/vue'
import userEvent from '@testing-library/user-event'
import UnlockConfirmDialog from '../../src/components/collection/UnlockConfirmDialog.vue'

const defaultProps = {
  item: { id: 'pet-dog', category: 'pets', name: 'Dog', nameZh: '狗狗', price: 50, defaultUnlocked: false },
  show: true,
  onConfirm: vi.fn(),
  onCancel: vi.fn(),
}

describe('UnlockConfirmDialog', () => {
  it('显示正确文案', () => {
    render(UnlockConfirmDialog, { props: defaultProps })
    expect(screen.getByText('消耗 50 Flow 解锁？')).toBeDefined()
    expect(screen.getByText('狗狗')).toBeDefined()
  })

  it('点击确认触发 onConfirm', async () => {
    render(UnlockConfirmDialog, { props: defaultProps })
    await userEvent.click(screen.getByRole('button', { name: '确认' }))
    expect(defaultProps.onConfirm).toHaveBeenCalledWith('pet-dog')
  })

  it('点击取消触发 onCancel', async () => {
    render(UnlockConfirmDialog, { props: defaultProps })
    await userEvent.click(screen.getByRole('button', { name: '取消' }))
    expect(defaultProps.onCancel).toHaveBeenCalled()
  })

  it('show=false 时不渲染', () => {
    render(UnlockConfirmDialog, { props: { ...defaultProps, show: false } })
    expect(screen.queryByText('消耗 50 Flow 解锁？')).toBeNull()
  })

  it('error prop 显示错误信息', () => {
    render(UnlockConfirmDialog, { props: { ...defaultProps, error: '解锁失败，请重试' } })
    expect(screen.getByText('解锁失败，请重试')).toBeDefined()
  })
})
```

- [ ] **Step 2: 运行测试验证失败**

Run: `npm run test:run tests/components/UnlockConfirmDialog.test.ts`
Expected: FAIL

- [ ] **Step 3: 实现 UnlockConfirmDialog**

```vue
<!-- src/components/collection/UnlockConfirmDialog.vue -->
<template>
  <Teleport to="body">
    <div v-if="show" class="dialog-backdrop" @click.self="emit('cancel')">
      <div class="dialog-panel">
        <p class="dialog-title">确认解锁</p>
        <p class="dialog-content">
          消耗 <strong>{{ item.price }} Flow</strong> 解锁 <strong>{{ item.nameZh }}</strong>？
        </p>
        <p v-if="error" class="dialog-error">{{ error }}</p>
        <div class="dialog-actions">
          <button class="btn-cancel" @click="emit('cancel')">取消</button>
          <button class="btn-confirm" @click="emit('confirm', item.id)">确认</button>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import type { CollectionItem } from '../../types/collection'

defineProps<{
  item: CollectionItem
  show: boolean
  error?: string
}>()

const emit = defineEmits<{
  confirm: [id: string]
  cancel: []
}>()
</script>

<style scoped>
.dialog-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(0,0,0,0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}
.dialog-panel {
  background: #fff;
  border-radius: 16px;
  padding: 24px;
  min-width: 280px;
  text-align: center;
}
.dialog-title {
  font-size: 18px;
  font-weight: 600;
  margin-bottom: 12px;
}
.dialog-content {
  font-size: 14px;
  color: #666;
  margin-bottom: 8px;
}
.dialog-error {
  font-size: 12px;
  color: #e53935;
  margin-bottom: 12px;
}
.dialog-actions {
  display: flex;
  gap: 12px;
  justify-content: center;
}
.btn-cancel, .btn-confirm {
  padding: 8px 20px;
  border-radius: 8px;
  border: none;
  cursor: pointer;
  font-size: 14px;
}
.btn-cancel {
  background: #e0e0e0;
  color: #333;
}
.btn-confirm {
  background: #4caf50;
  color: white;
}
</style>
```

- [ ] **Step 4: 运行测试验证通过**

Run: `npm run test:run tests/components/UnlockConfirmDialog.test.ts`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat(collection): add UnlockConfirmDialog component"
```

---

## Task 5: CollectionView 主组件

**Files:**
- Create: `src/components/collection/CollectionView.vue`
- Create: `tests/components/CollectionView.test.ts`

- [ ] **Step 1: 写测试**

```typescript
// tests/components/CollectionView.test.ts
import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/vue'
import CollectionView from '../../src/components/collection/CollectionView.vue'
import { createPinia, setActivePinia } from 'pinia'

vi.mock('../../stores/flowStore', () => ({
  useFlowStore: () => ({ flow: 100, unlock: vi.fn() }),
}))

describe('CollectionView', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('显示 Collection 标题和 Flow 余额', () => {
    render(CollectionView)
    expect(screen.getByText('Collection')).toBeDefined()
    expect(screen.getByText('100 Flow')).toBeDefined()
  })

  it('显示 4 个 Tab', () => {
    render(CollectionView)
    expect(screen.getByText('宠物')).toBeDefined()
    expect(screen.getByText('动作')).toBeDefined()
    expect(screen.getByText('场景')).toBeDefined()
    expect(screen.getByText('音乐')).toBeDefined()
  })

  it('默认显示宠物 Tab', () => {
    render(CollectionView)
    expect(screen.getByText('猫咪')).toBeDefined() // Cat 默认已解锁
  })

  it('切换到动作 Tab', async () => {
    render(CollectionView)
    await fireEvent.click(screen.getByText('动作'))
    expect(screen.queryByText('猫咪')).toBeNull()
  })
})
```

- [ ] **Step 2: 运行测试验证失败**

Run: `npm run test:run tests/components/CollectionView.test.ts`
Expected: FAIL

- [ ] **Step 3: 实现 CollectionView**

```vue
<!-- src/components/collection/CollectionView.vue -->
<template>
  <div class="collection-view">
    <!-- Header -->
    <div class="header">
      <h1 class="title">Collection</h1>
      <span class="flow-balance">{{ flowBalance }} Flow</span>
    </div>

    <!-- Tabs -->
    <div class="tabs">
      <button
        v-for="tab in tabs"
        :key="tab.id"
        :class="['tab', { active: activeTab === tab.id }]"
        @click="activeTab = tab.id"
      >
        {{ tab.label }}
      </button>
    </div>

    <!-- Content -->
    <div class="content">
      <div class="items-grid">
        <CollectionItemCard
          v-for="item in currentItems"
          :key="item.id"
          :item="item"
          :is-unlocked="isUnlocked(item.id)"
          :is-active="isActive(item.id)"
          @unlock="handleUnlock"
          @select="handleSelect"
        />
      </div>
    </div>

    <!-- Confirm Dialog -->
    <UnlockConfirmDialog
      v-if="confirmingItem"
      :item="confirmingItem"
      :show="showConfirmDialog"
      :error="unlockError"
      @confirm="handleConfirmUnlock"
      @cancel="showConfirmDialog = false"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import type { ItemCategory, CollectionItem } from '../../types/collection'
import { COLLECTION_ITEMS, getItemsByCategory } from '../../data/collectionItems'
import { useFlowStore } from '../../stores/flowStore'
import { useFluffStore } from '../../stores/fluffStore'
import { useSettingsStore } from '../../stores/settingsStore'
import CollectionItemCard from './CollectionItemCard.vue'
import UnlockConfirmDialog from './UnlockConfirmDialog.vue'

const tabs: { id: ItemCategory; label: string }[] = [
  { id: 'pets', label: '宠物' },
  { id: 'actions', label: '动作' },
  { id: 'scenes', label: '场景' },
  { id: 'music', label: '音乐' },
]

const flowStore = useFlowStore()
const fluffStore = useFluffStore()
const settingsStore = useSettingsStore()

const activeTab = ref<ItemCategory>('pets')
const showConfirmDialog = ref(false)
const confirmingItem = ref<CollectionItem | null>(null)

const flowBalance = computed(() => flowStore.flow)
const unlockError = ref('')

const currentItems = computed(() => getItemsByCategory(activeTab.value))

function isUnlocked(id: string): boolean {
  if (flowStore.isUnlocked(id)) return true
  const item = COLLECTION_ITEMS.find(i => i.id === id)
  return item?.defaultUnlocked ?? false
}

function isActive(id: string): boolean {
  if (activeTab.value === 'pets') return fluffStore.currentPetId === id
  if (activeTab.value === 'scenes') return settingsStore.currentSceneId === id
  return false
}

function handleUnlock(id: string) {
  const item = COLLECTION_ITEMS.find(i => i.id === id)!
  confirmingItem.value = item
  showConfirmDialog.value = true
}

async function handleConfirmUnlock(id: string) {
  unlockError.value = ''
  try {
    await flowStore.unlock(id)
    // 解锁后宠物/场景自动设为当前使用
    if (activeTab.value === 'pets') {
      fluffStore.setCurrentPet(id)
    } else if (activeTab.value === 'scenes') {
      settingsStore.setCurrentScene(id)
    }
    showConfirmDialog.value = false
    confirmingItem.value = null
  } catch (e: any) {
    // 保持弹窗，显示错误提示
    unlockError.value = e?.message || '解锁失败，请重试'
  }
}

function handleSelect(id: string) {
  if (activeTab.value === 'pets') {
    fluffStore.setCurrentPet(id)
  } else if (activeTab.value === 'scenes') {
    settingsStore.setCurrentScene(id)
  }
}
</script>

<style scoped>
.collection-view {
  padding: 24px;
  max-width: 800px;
  margin: 0 auto;
}
.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}
.title {
  font-size: 24px;
  font-weight: 600;
}
.flow-balance {
  color: #4caf50;
  font-weight: 500;
}
.tabs {
  display: flex;
  gap: 8px;
  margin-bottom: 24px;
  border-bottom: 1px solid #e0e0e0;
}
.tab {
  padding: 8px 16px;
  border: none;
  background: none;
  cursor: pointer;
  font-size: 14px;
  color: #666;
  border-bottom: 2px solid transparent;
}
.tab.active {
  color: #4caf50;
  border-bottom-color: #4caf50;
}
.items-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
}
</style>
```

- [ ] **Step 4: 运行测试验证通过**

Run: `npm run test:run tests/components/CollectionView.test.ts`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat(collection): add CollectionView main component"
```

---

## Task 6: Stores 实现

**Files:**
- Create: `src/stores/flowStore.ts`
- Create: `src/stores/fluffStore.ts`
- Create: `src/stores/settingsStore.ts`
- Create: `tests/stores/flowStore.test.ts`
- Create: `tests/stores/fluffStore.test.ts`
- Create: `tests/stores/settingsStore.test.ts`

### Step 1: flowStore

```typescript
// src/stores/flowStore.ts
import { defineStore } from 'pinia'
import { persistStore } from 'tauri-plugin-store'
import { COLLECTION_ITEMS } from '../data/collectionItems'

const STORE_PATH = 'flow.json'

export const useFlowStore = defineStore('flow', {
  state: () => ({
    flow: 0,
    unlockedIds: ['pet-cat', 'scene-bright'] as string[], // 默认已解锁
    _persist: null as any,
  }),
  actions: {
    isUnlocked(id: string): boolean {
      return this.unlockedIds.includes(id)
    },
    async unlock(id: string): Promise<void> {
      const item = COLLECTION_ITEMS.find(i => i.id === id)
      if (!item) throw new Error('Item not found')
      if (this.isUnlocked(id)) throw new Error('Already unlocked')
      if (this.flow < item.price) throw new Error('Insufficient flow')

      this.flow -= item.price
      this.unlockedIds.push(id)
      await this._save()
    },
    async addFlow(amount: number) {
      this.flow += amount
      await this._save()
    },
    async _save() {
      const store = await persistStore(STORE_PATH)
      await store.set('flow', this.flow)
      await store.set('unlockedIds', this.unlockedIds)
    },
    async load() {
      const store = await persistStore(STORE_PATH)
      this.flow = (await store.get<number>('flow')) ?? 0
      this.unlockedIds = (await store.get<string[]>('unlockedIds')) ?? ['pet-cat', 'scene-bright']
    },
  },
})
```

### Step 2: fluffStore

```typescript
// src/stores/fluffStore.ts
import { defineStore } from 'pinia'

export const useFluffStore = defineStore('fluff', {
  state: () => ({
    currentPetId: 'pet-cat',
    currentActionId: 'action-sit',
  }),
  actions: {
    setCurrentPet(id: string) {
      this.currentPetId = id
    },
    setCurrentAction(id: string) {
      this.currentActionId = id
    },
  },
})
```

### Step 3: settingsStore

```typescript
// src/stores/settingsStore.ts
import { defineStore } from 'pinia'

export const useSettingsStore = defineStore('settings', {
  state: () => ({
    currentSceneId: 'scene-bright',
    currentMusicId: null as string | null,
  }),
  actions: {
    setCurrentScene(id: string) {
      this.currentSceneId = id
    },
    setCurrentMusic(id: string | null) {
      this.currentMusicId = id
    },
  },
})
```

### Step 4: 修复 CollectionView 中静默错误

CollectionView 的 `handleConfirmUnlock` 中将 `catch (e) {}` 改为：

```typescript
async function handleConfirmUnlock(id: string) {
  try {
    await flowStore.unlock(id)
    if (activeTab.value === 'pets') {
      fluffStore.setCurrentPet(id)
    } else if (activeTab.value === 'scenes') {
      settingsStore.setCurrentScene(id)
    }
    showConfirmDialog.value = false
    confirmingItem.value = null
  } catch (e: any) {
    // 保持弹窗，显示错误（通过临时 state 渲染错误文案）
    unlockError.value = e.message || '解锁失败，请重试'
  }
}

// 在 script 中添加：
const unlockError = ref('')
```

模板中添加错误提示（在按钮旁显示 `unlockError`）。

### Step 5: 测试 stores

```typescript
// tests/stores/flowStore.test.ts
import { describe, it, expect, beforeEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useFlowStore } from '../../src/stores/flowStore'
import { COLLECTION_ITEMS } from '../../src/data/collectionItems'

describe('flowStore', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('默认已解锁 pet-cat 和 scene-bright', () => {
    const store = useFlowStore()
    expect(store.isUnlocked('pet-cat')).toBe(true)
    expect(store.isUnlocked('scene-bright')).toBe(true)
    expect(store.isUnlocked('pet-dog')).toBe(false)
  })

  it('余额不足时 unlock 抛出错误', async () => {
    const store = useFlowStore()
    store.flow = 10
    await expect(store.unlock('pet-dog')).rejects.toThrow('Insufficient flow')
  })

  it('解锁成功扣除 Flow', async () => {
    const store = useFlowStore()
    store.flow = 100
    await store.unlock('pet-dog')
    expect(store.flow).toBe(50)
    expect(store.isUnlocked('pet-dog')).toBe(true)
  })
})
```

Run: `npm run test:run tests/stores/`
Expected: PASS

```typescript
// tests/stores/fluffStore.test.ts
import { describe, it, expect } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useFluffStore } from '../../src/stores/fluffStore'

describe('fluffStore', () => {
  beforeEach(() => { setActivePinia(createPinia()) })
  it('默认宠物是 cat', () => {
    expect(useFluffStore().currentPetId).toBe('pet-cat')
  })
  it('setCurrentPet 切换宠物', () => {
    const store = useFluffStore()
    store.setCurrentPet('pet-dog')
    expect(store.currentPetId).toBe('pet-dog')
  })
  it('setCurrentAction 切换动作', () => {
    const store = useFluffStore()
    store.setCurrentAction('action-sleep')
    expect(store.currentActionId).toBe('action-sleep')
  })
})
```

```typescript
// tests/stores/settingsStore.test.ts
import { describe, it, expect } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useSettingsStore } from '../../src/stores/settingsStore'

describe('settingsStore', () => {
  beforeEach(() => { setActivePinia(createPinia()) })
  it('默认场景是 bright', () => {
    expect(useSettingsStore().currentSceneId).toBe('scene-bright')
  })
  it('setCurrentScene 切换场景', () => {
    const store = useSettingsStore()
    store.setCurrentScene('scene-night')
    expect(store.currentSceneId).toBe('scene-night')
  })
  it('setCurrentMusic 设置音乐', () => {
    const store = useSettingsStore()
    store.setCurrentMusic('music-piano')
    expect(store.currentMusicId).toBe('music-piano')
  })
  it('setCurrentMusic(null) 停止音乐', () => {
    const store = useSettingsStore()
    store.setCurrentMusic('music-lofi')
    store.setCurrentMusic(null)
    expect(store.currentMusicId).toBeNull()
  })
})
```

### Step 6: Commit

```bash
git add -A
git commit -m "feat(collection): add flowStore, fluffStore, settingsStore"
```

---

## Task 7: 路由入口

**Files:**
- Create: `src/views/CollectionPage.vue`
- Modify: `src/router/index.ts`（添加 `/collection` 路由）

### Step 1: 创建 CollectionPage

```vue
<!-- src/views/CollectionPage.vue -->
<template>
  <CollectionView />
</template>

<script setup lang="ts">
import CollectionView from '../components/collection/CollectionView.vue'
import { onMounted } from 'vue'
import { useFlowStore } from '../stores/flowStore'

onMounted(async () => {
  // 从持久化存储加载 Flow 余额和已解锁状态
  await useFlowStore().load()
})
</script>
```

### Step 2: 添加路由

```typescript
// src/router/index.ts
import { createRouter, createWebHistory } from 'vue-router'
import CollectionPage from '../views/CollectionPage.vue'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/collection', component: CollectionPage },
    // 其他路由...
  ],
})
```

### Step 3: 测试路由

Run: `npm run test:run`
Expected: PASS

### Step 4: Commit

```bash
git add -A
git commit -m "feat(collection): add CollectionPage route entry"
```

---

**Plan 完成。所有任务采用 TDD 流程，先写测试再实现。**
