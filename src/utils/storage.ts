export interface TimerState {
  timeLeft: number;
  isRunning: boolean;
  lastUpdated: number;
}

const STORAGE_PREFIX = 'pot-timer-';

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
      return JSON.parse(stored) as TimerState;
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
