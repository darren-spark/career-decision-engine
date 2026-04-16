import type { AppState } from '../types';

const STORAGE_KEY = 'career-mc-state';

/** Save application state to localStorage. */
export function saveState(state: AppState): void {
  try {
    const serialized = JSON.stringify(state);
    localStorage.setItem(STORAGE_KEY, serialized);
  } catch {
    // Silently fail — localStorage may be full or unavailable
  }
}

/** Load application state from localStorage. Returns null if not found or invalid. */
export function loadState(): AppState | null {
  try {
    const serialized = localStorage.getItem(STORAGE_KEY);
    if (!serialized) return null;
    return JSON.parse(serialized) as AppState;
  } catch {
    return null;
  }
}
