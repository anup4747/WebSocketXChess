export type SoundEffectName = "tap" | "move" | "capture" | "check" | "gameOver";

const SOUND_PATHS: Record<SoundEffectName, string> = {
  tap: "/sounds/tap.mp3",
  move: "/sounds/move.mp3",
  capture: "/sounds/capture.mp3",
  check: "/sounds/check.mp3",
  gameOver: "/sounds/game-over.mp3",
};

const audioCache: Partial<Record<SoundEffectName, HTMLAudioElement>> = {};

const getAudio = (name: SoundEffectName): HTMLAudioElement | null => {
  if (typeof window === "undefined" || typeof Audio === "undefined") {
    return null;
  }
  if (!audioCache[name]) {
    const audio = new Audio(SOUND_PATHS[name]);
    audio.preload = "auto";
    audioCache[name] = audio;
  }
  return audioCache[name] || null;
};

export const preloadGameSounds = (): void => {
  (Object.keys(SOUND_PATHS) as SoundEffectName[]).forEach((name) => {
    getAudio(name);
  });
};

export const playGameSound = (name: SoundEffectName, volumePercent: number): void => {
  if (volumePercent <= 0) return;
  const baseAudio = getAudio(name);
  if (!baseAudio) return;

  try {
    const volume = Math.min(1, Math.max(0, volumePercent / 100));
    // Clone so rapid consecutive sounds don't cut each other off abruptly
    const instance = baseAudio.cloneNode(true) as HTMLAudioElement;
    instance.volume = volume;
    instance.play().catch(() => {
      // Ignore browser autoplay restrictions until first user gesture
    });
  } catch {
    // Ignore unsupported audio playback errors
  }
};
