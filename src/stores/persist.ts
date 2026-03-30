// Persistent storage using Tauri Store with localStorage fallback
// writeStorage is async but can be called without await (fire-and-forget)

const FALLBACK_PREFIX = "lumina:";
const memoryCache: Record<string, unknown> = {};

interface TauriStore {
  set(key: string, value: unknown): Promise<void>;
  save(): Promise<void>;
}

let tauriStore: TauriStore | null = null;
let tauriStorePromise: Promise<TauriStore | null> | null = null;

async function getTauriStore(): Promise<TauriStore | null> {
  if (tauriStore) return tauriStore;
  if (tauriStorePromise) return tauriStorePromise;

  tauriStorePromise = (async () => {
    try {
      const { Store } = await import("@tauri-apps/plugin-store");
      tauriStore = await Store.load("lumina-data.json");
      return tauriStore;
    } catch {
      return null;
    }
  })();

  return tauriStorePromise;
}

export function readStorage<T>(key: string, fallback: T): T {
  // Try memory cache first (sync)
  if (key in memoryCache) {
    return memoryCache[key] as T;
  }

  // Fallback to localStorage
  if (typeof window !== "undefined") {
    try {
      const fullKey = FALLBACK_PREFIX + key;
      const raw = window.localStorage.getItem(fullKey);
      if (raw) {
        const value = JSON.parse(raw) as T;
        memoryCache[key] = value;
        return value;
      }
    } catch {
      // ignore parse errors
    }
  }

  return fallback;
}

// Fire-and-forget async write - safe to call without await in Pinia actions
export function writeStorage<T>(key: string, value: T): void {
  const fullKey = FALLBACK_PREFIX + key;
  memoryCache[key] = value;

  // Always persist to localStorage synchronously
  if (typeof window !== "undefined") {
    window.localStorage.setItem(fullKey, JSON.stringify(value));
  }

  // Async Tauri store write (fire-and-forget)
  getTauriStore().then((store) => {
    if (store) {
      store.set(key, value).then(() => store.save()).catch(() => {});
    }
  }).catch(() => {});
}

// Sync existing localStorage data to Tauri store on init
export async function syncLocalToTauri(): Promise<void> {
  const store = await getTauriStore();
  if (!store) return;

  if (typeof window === "undefined") return;

  for (let i = 0; i < window.localStorage.length; i++) {
    const key = window.localStorage.key(i);
    if (key && key.startsWith(FALLBACK_PREFIX)) {
      const storageKey = key.slice(FALLBACK_PREFIX.length);
      try {
        const raw = window.localStorage.getItem(key);
        if (raw) {
          const value = JSON.parse(raw);
          await store.set(storageKey, value);
        }
      } catch {
        // skip invalid entries
      }
    }
  }
  await store.save();
}
