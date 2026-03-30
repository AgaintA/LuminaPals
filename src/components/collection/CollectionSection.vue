<script setup lang="ts">
import { ref, computed } from "vue";

import { COLLECTION_MAP } from "@/data/catalog";
import {
  useFlowStore,
  useFluffStore,
  useSettingsStore,
} from "@/stores";
import type { CollectionTab, UnlockItem } from "@/types/domain";
import UnlockConfirmDialog from "./UnlockConfirmDialog.vue";

const tabs = [
  { id: "pets" as CollectionTab, label: "宠物" },
  { id: "scenes" as CollectionTab, label: "场景" },
  { id: "music" as CollectionTab, label: "音乐" },
  { id: "actions" as CollectionTab, label: "动作" },
];

const flow = useFlowStore();
const fluff = useFluffStore();
const settings = useSettingsStore();

const activeTab = ref<CollectionTab>("pets");
const showConfirm = ref(false);
const confirmingItem = ref<UnlockItem | null>(null);
const unlockError = ref("");

const activeItems = computed(() => COLLECTION_MAP[activeTab.value]);

function isUnlocked(item: UnlockItem): boolean {
  return flow.isUnlocked(item);
}

function isActive(item: UnlockItem): boolean {
  if (item.category === "pets") return fluff.activePetId === item.id;
  if (item.category === "scenes") return settings.activeSceneId === item.id;
  if (item.category === "music") return settings.activeMusicId === item.id;
  if (item.category === "actions") return fluff.activeActionId === item.id;
  return false;
}

function handleUnlockClick(item: UnlockItem) {
  confirmingItem.value = item;
  unlockError.value = "";
  showConfirm.value = true;
}

async function handleConfirm(item: UnlockItem) {
  unlockError.value = "";
  try {
    flow.unlock(item);
    // 自动设为当前使用
    if (item.category === "pets") fluff.setActivePet(item.id);
    if (item.category === "scenes") settings.setScene(item.id);
    if (item.category === "music") settings.setMusic(item.id);
    if (item.category === "actions") fluff.setActiveAction(item.id);
    showConfirm.value = false;
    confirmingItem.value = null;
  } catch (e: unknown) {
    unlockError.value = e instanceof Error ? e.message : "解锁失败，请重试。";
  }
}

function handleCancel() {
  showConfirm.value = false;
  confirmingItem.value = null;
  unlockError.value = "";
}

function handleSelect(item: UnlockItem) {
  if (!flow.isUnlocked(item)) return;

  if (item.category === "pets") fluff.setActivePet(item.id);
  if (item.category === "scenes") settings.setScene(item.id);
  if (item.category === "music") settings.setMusic(item.id);
  if (item.category === "actions") fluff.setActiveAction(item.id);
}
</script>

<template>
  <section class="collection-section">
    <div class="section-head">
      <div>
        <p class="panel-label">Collection</p>
        <h2>手动解锁</h2>
      </div>
      <div class="tab-row">
        <button
          v-for="tab in tabs"
          :key="tab.id"
          class="tab-btn"
          :class="{ active: activeTab === tab.id }"
          @click="activeTab = tab.id"
        >
          {{ tab.label }}
        </button>
      </div>
    </div>

    <div class="collection-grid">
      <article
        v-for="item in activeItems"
        :key="item.id"
        class="collection-card"
        :class="{
          locked: !isUnlocked(item),
          active: isActive(item),
        }"
        @click="handleSelect(item)"
      >
        <div>
          <p class="item-name">{{ item.name }}</p>
          <p class="item-desc">{{ item.description }}</p>
        </div>

        <div class="item-meta">
          <span v-if="isUnlocked(item)" class="state-chip">
            {{ isActive(item) ? "使用中" : "已解锁" }}
          </span>
          <button
            v-else
            class="unlock-btn"
            :disabled="flow.flow < item.price"
            @click.stop="handleUnlockClick(item)"
          >
            {{ item.price }} Flow
            <span v-if="flow.flow < item.price" class="flow-hint">
              还需 {{ item.price - flow.flow }}
            </span>
          </button>
        </div>
      </article>
    </div>

    <UnlockConfirmDialog
      v-if="confirmingItem"
      :item="confirmingItem"
      :show="showConfirm"
      :error="unlockError"
      @confirm="handleConfirm"
      @cancel="handleCancel"
    />
  </section>
</template>

<style scoped>
.collection-section {
  background: #fff;
  border-radius: 16px;
  padding: 20px;
}
.section-head {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 16px;
  gap: 16px;
  flex-wrap: wrap;
}
.panel-label {
  font-size: 12px;
  color: #888;
  margin-bottom: 2px;
}
h2 {
  font-size: 16px;
  margin: 0;
}
.tab-row {
  display: flex;
  gap: 4px;
  flex-wrap: wrap;
}
.tab-btn {
  padding: 6px 12px;
  border: none;
  background: transparent;
  border-radius: 8px;
  cursor: pointer;
  font-size: 13px;
  color: #666;
}
.tab-btn.active {
  background: #4caf50;
  color: white;
}
.collection-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
  gap: 12px;
}
.collection-card {
  border-radius: 12px;
  padding: 14px;
  cursor: pointer;
  transition: box-shadow 0.15s;
  border: 1.5px solid #e8e8e8;
}
.collection-card:hover {
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}
.collection-card.locked {
  cursor: default;
  background: #fafafa;
}
.collection-card.active {
  border-color: #4caf50;
}
.item-name {
  font-weight: 600;
  font-size: 14px;
  margin: 0 0 4px;
}
.item-desc {
  font-size: 12px;
  color: #888;
  margin: 0 0 10px;
}
.item-meta {
  display: flex;
  justify-content: flex-end;
}
.state-chip {
  font-size: 11px;
  background: #e8f5e9;
  color: #4caf50;
  padding: 3px 8px;
  border-radius: 20px;
}
.unlock-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  background: #4caf50;
  color: white;
  border: none;
  border-radius: 8px;
  padding: 6px 12px;
  cursor: pointer;
  font-size: 12px;
  font-weight: 500;
}
.unlock-btn:disabled {
  background: #bbb;
  cursor: not-allowed;
}
.flow-hint {
  font-size: 10px;
  opacity: 0.8;
}
</style>
