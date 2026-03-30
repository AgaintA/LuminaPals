export type PomodoroStatus = "idle" | "working" | "resting" | "paused";
export type LuminaStatus =
  | "idle"
  | "working"
  | "resting"
  | "encouraging"
  | "celebrating";
export type FluffStatus = "idle" | "working" | "resting" | "celebrating";
export type CollectionTab = "pets" | "scenes" | "music" | "actions";

export interface UnlockItem {
  id: string;
  category: CollectionTab;
  name: string;
  description: string;
  price: number;
  url?: string;
}
