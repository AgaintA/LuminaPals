<script setup lang="ts">
import type { UnlockItem } from "@/types/domain";

defineProps<{
  item: UnlockItem;
  show: boolean;
  error?: string;
}>();

const emit = defineEmits<{
  confirm: [item: UnlockItem];
  cancel: [];
}>();
</script>

<template>
  <Teleport to="body">
    <div v-if="show" class="dialog-backdrop" @click.self="emit('cancel')">
      <div class="dialog-panel">
        <p class="dialog-title">确认解锁</p>
        <p class="dialog-content">
          消耗 <strong>{{ item.price }} Flow</strong> 解锁
          <strong>{{ item.name }}</strong>？
        </p>
        <p v-if="error" class="dialog-error">{{ error }}</p>
        <div class="dialog-actions">
          <button class="btn-cancel" @click="emit('cancel')">取消</button>
          <button class="btn-confirm" @click="emit('confirm', item)">确认</button>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.dialog-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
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
.btn-cancel,
.btn-confirm {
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
