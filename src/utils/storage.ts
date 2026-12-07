export interface TimerState {
  timeLeft: number;
  isRunning: boolean;
  lastUpdated: number;
  duration: number;
}

const STORAGE_PREFIX = 'pot-timer-';
const POT_COUNT_KEY = 'pot-count';

export const DEFAULT_DURATION = 600; // 10 minutes in seconds
export const DEFAULT_POT_COUNT = 3;
export const MIN_POT_COUNT = 1;
export const MAX_POT_COUNT = 6;
export const SOUND_COUNT = 3;

export const saveTimerState = (id: number, state: TimerState): void => {
  try {
    localStorage.setItem(`${STORAGE_PREFIX}${id}`, JSON.stringify(state));
  } catch (error) {
    console.error('Error saving timer state:', error);
  }
};

export const loadTimerState = (id: number): TimerState | null => {
  try {
    const stored = localStorage.getItem(`${STORAGE_PREFIX}${id}`);
    if (stored) {
      const parsed = JSON.parse(stored) as Partial<TimerState>;
      if (typeof parsed.timeLeft !== 'number' || !Number.isFinite(parsed.timeLeft)) {
        return null;
      }
      // State saved before durations were configurable has no `duration`.
      const duration =
        typeof parsed.duration === 'number' && parsed.duration > 0
          ? parsed.duration
          : DEFAULT_DURATION;
      return {
        timeLeft: Math.max(0, Math.min(parsed.timeLeft, duration)),
        isRunning: parsed.isRunning === true,
        lastUpdated: typeof parsed.lastUpdated === 'number' ? parsed.lastUpdated : Date.now(),
        duration,
      };
    }
  } catch (error) {
    console.error('Error loading timer state:', error);
  }
  return null;
};

export const clearTimerState = (id: number): void => {
  try {
    localStorage.removeItem(`${STORAGE_PREFIX}${id}`);
  } catch (error) {
    console.error('Error clearing timer state:', error);
  }
};

export const loadPotCount = (): number => {
  try {
    const stored = localStorage.getItem(POT_COUNT_KEY);
    if (stored) {
      const parsed = parseInt(stored, 10);
      if (Number.isFinite(parsed)) {
        return Math.max(MIN_POT_COUNT, Math.min(MAX_POT_COUNT, parsed));
      }
    }
  } catch (error) {
    console.error('Error loading pot count:', error);
  }
  return DEFAULT_POT_COUNT;
};

export const savePotCount = (count: number): void => {
  try {
    localStorage.setItem(POT_COUNT_KEY, String(count));
  } catch (error) {
    console.error('Error saving pot count:', error);
  }
};
