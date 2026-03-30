<script setup lang="ts">
import { computed, defineAsyncComponent, onMounted, onUnmounted, shallowRef, watch } from "vue";
import { storeToRefs } from "pinia";

import { COLLECTION_MAP, FOCUS_REWARD } from "@/data/catalog";
import {
  useChatStore,
  useFlowStore,
  useFluffStore,
  useLuminaStore,
  usePomodoroStore,
  useSettingsStore,
} from "@/stores";
import { useAppStore } from "@/stores";
import WelcomeView from "@/components/onboarding/WelcomeView.vue";
import LuminaIntroView from "@/components/onboarding/LuminaIntroView.vue";
import CollectionSection from "@/components/collection/CollectionSection.vue";
import MusicControl from "@/components/MusicControl.vue";

// 懒加载重型组件
const ChatPanel = defineAsyncComponent(() =>
  import("@/components/chat/ChatPanel.vue")
);
const SettingsPanel = defineAsyncComponent(() =>
  import("@/components/settings/SettingsPanel.vue")
);

const app = useAppStore();
const currentStep = shallowRef<"welcome" | "intro" | "main">(
  app.hasSeenOnboarding ? "main" : "welcome",
);

function handleWelcomeNext() {
  currentStep.value = "intro";
}

function handleIntroComplete() {
  app.finishOnboarding();
  currentStep.value = "main";
}

// shallowRef 避免深度追踪，只在重新赋值时触发更新
const pomodoro = usePomodoroStore();
const { status: pomodoroStatus, completedFocusCount, consecutiveFocusCount } = storeToRefs(pomodoro);
const lumina = useLuminaStore();
const fluff = useFluffStore();
const flow = useFlowStore();
const settings = useSettingsStore();
const chat = useChatStore();
const { hasUnread: chatHasUnread } = storeToRefs(chat);

const message = shallowRef("");
const showChat = shallowRef(false);
const showSettings = shallowRef(false);
const isWindowFocused = shallowRef(true);

function handleVisibilityChange() {
  if (document.hidden) {
    isWindowFocused.value = false;
    // 窗口失焦时暂停计时
    if (pomodoroStatus.value === "working" || pomodoroStatus.value === "resting") {
      pomodoro.pause();
      message.value = "窗口失焦已暂停";
    }
  } else {
    isWindowFocused.value = true;
  }
}

onMounted(() => {
  document.addEventListener("visibilitychange", handleVisibilityChange);
});

onUnmounted(() => {
  document.removeEventListener("visibilitychange", handleVisibilityChange);
});

const activePetName = computed(
  () => COLLECTION_MAP.pets.find((item) => item.id === fluff.activePetId)?.name ?? "Fluff",
);

const activeSceneName = computed(
  () =>
    COLLECTION_MAP.scenes.find((item) => item.id === settings.activeSceneId)?.name ??
    "晨光书桌",
);

const activeMusicName = computed(
  () =>
    COLLECTION_MAP.music.find((item) => item.id === settings.activeMusicId)?.name ??
    "静音",
);

watch(
  pomodoroStatus,
  (status) => {
    lumina.syncFromPomodoro(status);
    fluff.syncFromPomodoro(status);
  },
  { immediate: true },
);

watch(
  pomodoroStatus,
  (status, prev) => {
    // 从非休息进入休息 → 触发问候
    if (status === "resting" && prev !== "resting") {
      chat.triggerGreeting();
    }
  },
);

watch(
  completedFocusCount,
  (next, previous) => {
    if (next <= previous) {
      return;
    }

    const CONSECUTIVE_BONUS_THRESHOLD = 3;
    const CONSECUTIVE_BONUS = 15;
    const consecutive = consecutiveFocusCount.value;
    const isConsecutiveBonus = consecutive > 0 && consecutive % CONSECUTIVE_BONUS_THRESHOLD === 0;

    flow.addFlow(FOCUS_REWARD);

    if (isConsecutiveBonus) {
      flow.addFlow(CONSECUTIVE_BONUS);
      message.value = `完成一轮专注，获得 ${FOCUS_REWARD} Flow。连续 3 次，额外奖励 ${CONSECUTIVE_BONUS} Flow！`;
    } else {
      message.value = `完成一轮专注，获得 ${FOCUS_REWARD} Flow。`;
    }
    lumina.celebrate();
    fluff.celebrate();
    window.setTimeout(() => {
      lumina.syncFromPomodoro(pomodoroStatus.value);
      fluff.syncFromPomodoro(pomodoroStatus.value);
    }, 1400);
  },
);

function togglePomodoro() {
  if (pomodoroStatus.value === "working" || pomodoroStatus.value === "resting") {
    pomodoro.pause();
    message.value = "已暂停，Lumina 会继续安静陪你。";
    return;
  }

  pomodoro.start();
  message.value = "进入专注中，Lumina 与 Fluff 已同步工作状态。";
}

function applyPreset(workMinutes: number, restMinutes: number) {
  pomodoro.setPreset(workMinutes, restMinutes);
  message.value = `已切换到 ${workMinutes}/${restMinutes} 番茄钟。`;
}

function statusLabel() {
  if (pomodoroStatus.value === "working") {
    return "专注中";
  }

  if (pomodoroStatus.value === "resting") {
    return "休息中";
  }

  if (pomodoroStatus.value === "paused") {
    return "已暂停";
  }

  return "待开始";
}

function actionLabel() {
  return pomodoroStatus.value === "working" || pomodoroStatus.value === "resting"
    ? "暂停"
    : "开始";
}
</script>

<template>
  <!-- Onboarding 引导层 -->
  <WelcomeView v-if="currentStep === 'welcome'" @next="handleWelcomeNext" />
  <LuminaIntroView v-else-if="currentStep === 'intro'" @complete="handleIntroComplete" />

  <!-- 主页 -->
  <main v-else class="app-shell">
    <header class="hero">
      <div>
        <p class="eyebrow">LuminaPals</p>
        <h1>专注陪伴工具</h1>
        <p class="subtitle">
          Lumina 与 Fluff 同步番茄钟状态，Flow 只用于手动解锁宠物、场景与音乐。
        </p>
      </div>
      <div class="hero-meta">
        <span class="badge">{{ statusLabel() }}</span>
        <span class="badge badge-accent">{{ flow.flow }} Flow</span>
        <button
          type="button"
          class="msg-btn"
          :class="{ unread: chatHasUnread }"
          @click="showChat = true; chat.markAsRead()"
        >
          💬
          <span v-if="chatHasUnread" class="unread-dot" />
        </button>
        <MusicControl />
        <button type="button" class="settings-btn" @click="showSettings = true">
          ⚙️
        </button>
      </div>
    </header>

    <section class="stage-grid">
      <article class="stage-card" :data-scene="settings.activeSceneId">
        <div class="scene-glow"></div>
        <div class="companion-wrap">
          <div class="lumina-figure" :data-state="lumina.status">
            <div class="lumina-core"></div>
            <span>Lumina</span>
          </div>

          <div class="fluff-figure" :data-state="fluff.status">
            <div class="fluff-core"></div>
            <span>{{ activePetName }}</span>
          </div>
        </div>

        <footer class="stage-caption">
          <strong>{{ activeSceneName }}</strong>
          <span>{{ activeMusicName }}</span>
        </footer>
      </article>

      <article class="panel">
        <p class="panel-label">Pomodoro</p>
        <div class="timer">{{ pomodoro.formattedRemaining }}</div>

        <div class="preset-row">
          <button class="ghost-btn" @click="applyPreset(25, 5)">25 / 5</button>
          <button class="ghost-btn" @click="applyPreset(50, 10)">50 / 10</button>
          <button class="ghost-btn" @click="applyPreset(15, 3)">15 / 3</button>
        </div>

        <div class="action-row">
          <button class="primary-btn" @click="togglePomodoro()">
            {{ actionLabel() }}
          </button>
          <button class="ghost-btn" @click="pomodoro.reset()">重置</button>
        </div>

        <p class="panel-note">{{ lumina.speech }}</p>
      </article>
    </section>

    <CollectionSection />

    <footer class="status-bar">
      <span>已完成 {{ completedFocusCount }} 轮专注</span>
      <span>{{ message || "保持节奏，Flow 会随专注自然累积。" }}</span>
    </footer>
  </main>

  <ChatPanel v-if="showChat" :on-close="() => (showChat = false)" />
  <SettingsPanel v-if="showSettings" :on-close="() => (showSettings = false)" />
</template>

<style scoped>
.msg-btn {
  position: relative;
  background: none;
  border: none;
  cursor: pointer;
  font-size: 18px;
  padding: 6px;
}
.unread-dot {
  position: absolute;
  top: 4px;
  right: 4px;
  width: 8px;
  height: 8px;
  background: #e53935;
  border-radius: 50%;
}
.settings-btn {
  background: none;
  border: none;
  cursor: pointer;
  font-size: 18px;
  padding: 6px;
}
</style>
