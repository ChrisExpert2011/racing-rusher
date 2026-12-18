import { CARS, DEFAULT_PROGRESS, DEFAULT_SETTINGS, TRACKS } from "./data";
import type { Progress, Settings } from "./types";

const SETTINGS_KEY = "apex-rush-settings-v1";
const PROGRESS_KEY = "apex-rush-progress-v1";

export function loadSettings(): Settings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return { ...DEFAULT_SETTINGS };
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveSettings(settings: Settings) {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    /* storage unavailable */
  }
}

export function loadProgress(): Progress {
  try {
    const raw = localStorage.getItem(PROGRESS_KEY);
    if (!raw) return { ...DEFAULT_PROGRESS };
    const parsed = JSON.parse(raw) as Partial<Progress>;
    return {
      ...DEFAULT_PROGRESS,
      ...parsed,
      unlockedCars: Array.isArray(parsed.unlockedCars)
        ? parsed.unlockedCars.filter((id) => CARS.some((c) => c.id === id))
        : [...DEFAULT_PROGRESS.unlockedCars],
      unlockedTracks: Array.isArray(parsed.unlockedTracks)
        ? parsed.unlockedTracks.filter((id) => TRACKS.some((t) => t.id === id))
        : [...DEFAULT_PROGRESS.unlockedTracks],
      bestTimes: parsed.bestTimes && typeof parsed.bestTimes === "object" ? parsed.bestTimes : {},
    };
  } catch {
    return { ...DEFAULT_PROGRESS };
  }
}

export function saveProgress(progress: Progress) {
  try {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
  } catch {
    /* storage unavailable */
  }
}
