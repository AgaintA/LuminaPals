// Storage service for LLM API keys
// Uses Tauri store when available, falls back to localStorage

const FALLBACK_KEY = "lumina:llm-api-key";

async function getTauriStore() {
  try {
    const { Store } = await import("@tauri-apps/plugin-store");
    return await Store.load("llm-secure.json");
  } catch {
    return null;
  }
}

export async function saveApiKey(key: string): Promise<void> {
  const store = await getTauriStore();
  if (store) {
    await store.set("apiKey", key);
    await store.save();
  } else {
    localStorage.setItem(FALLBACK_KEY, key);
  }
}

export async function getApiKey(): Promise<string> {
  const store = await getTauriStore();
  if (store) {
    return (await store.get<string>("apiKey")) ?? "";
  } else {
    return localStorage.getItem(FALLBACK_KEY) ?? "";
  }
}

export async function clearApiKey(): Promise<void> {
  const store = await getTauriStore();
  if (store) {
    await store.delete("apiKey");
    await store.save();
  } else {
    localStorage.removeItem(FALLBACK_KEY);
  }
}