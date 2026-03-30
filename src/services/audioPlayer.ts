import { MUSIC } from "@/data/catalog";

let audio: HTMLAudioElement | null = null;
let currentIndex = 0;

function getPlaylist(): Array<{ id: string; url: string }> {
  return MUSIC.filter((m) => m.url).map((m) => ({ id: m.id, url: m.url! }));
}

function getTrack(id: string) {
  const playlist = getPlaylist();
  return playlist.find((t) => t.id === id);
}

function createAudio(): HTMLAudioElement {
  const a = new Audio();
  a.loop = true;
  return a;
}

export function play() {
  if (!audio) audio = createAudio();
  const playlist = getPlaylist();
  if (playlist.length === 0) return;
  const track = playlist[currentIndex];
  if (!track) return;
  audio.src = track.url;
  audio.play().catch(() => {});
}

export function pause() {
  audio?.pause();
}

export function toggle() {
  if (!audio || audio.paused) {
    play();
  } else {
    pause();
  }
}

export function prev() {
  const playlist = getPlaylist();
  if (playlist.length === 0) return;
  currentIndex = (currentIndex - 1 + playlist.length) % playlist.length;
  const track = playlist[currentIndex];
  if (audio && track) {
    audio.src = track.url;
    audio.play().catch(() => {});
  }
}

export function next() {
  const playlist = getPlaylist();
  if (playlist.length === 0) return;
  currentIndex = (currentIndex + 1) % playlist.length;
  const track = playlist[currentIndex];
  if (audio && track) {
    audio.src = track.url;
    audio.play().catch(() => {});
  }
}

export function isPlaying(): boolean {
  return audio ? !audio.paused : false;
}

export function loadById(id: string) {
  const playlist = getPlaylist();
  const idx = playlist.findIndex((t) => t.id === id);
  if (idx >= 0) currentIndex = idx;
  if (!audio) audio = createAudio();
  const track = getTrack(id);
  if (track) {
    audio.src = track.url;
    audio.play().catch(() => {});
  } else {
    // 静音或其他无 URL 音乐，停止播放
    audio.pause();
    audio.src = "";
  }
}