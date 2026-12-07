import { useState, useEffect, useCallback, useRef } from 'react';
import {
  saveTimerState,
  loadTimerState,
  clearTimerState,
  TimerState,
  DEFAULT_DURATION,
} from '../utils/storage';

export const MIN_DURATION = 10; // seconds
export const MAX_DURATION = 5999; // 99:59

interface UseTimerReturn {
  timeLeft: number;
  duration: number;
  isRunning: boolean;
  isFinished: boolean;
  isPristine: boolean;
  progress: number;
  start: () => void;
  pause: () => void;
  reset: () => void;
  setDuration: (seconds: number) => void;
  formattedTime: string;
}

const getInitialState = (
  id: number
): { timeLeft: number; duration: number; isRunning: boolean; isFinished: boolean } => {
  const savedState = loadTimerState(id);
  if (savedState) {
    let calculatedTimeLeft = savedState.timeLeft;

    // If timer was running, calculate elapsed time since last update
    if (savedState.isRunning && savedState.lastUpdated) {
      const elapsedSeconds = Math.floor((Date.now() - savedState.lastUpdated) / 1000);
      calculatedTimeLeft = Math.max(0, savedState.timeLeft - elapsedSeconds);
    }

    return {
      timeLeft: calculatedTimeLeft,
      duration: savedState.duration,
      isRunning: savedState.isRunning && calculatedTimeLeft > 0,
      isFinished: calculatedTimeLeft === 0,
    };
  }
  return {
    timeLeft: DEFAULT_DURATION,
    duration: DEFAULT_DURATION,
    isRunning: false,
    isFinished: false,
  };
};

export const useTimer = (id: number, onComplete: () => void): UseTimerReturn => {
  const initialState = getInitialState(id);
  const [timeLeft, setTimeLeft] = useState<number>(initialState.timeLeft);
  const [duration, setDurationState] = useState<number>(initialState.duration);
  const [isRunning, setIsRunning] = useState<boolean>(initialState.isRunning);
  const [isFinished, setIsFinished] = useState<boolean>(initialState.isFinished);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const onCompleteRef = useRef(onComplete);
  const isInitialMount = useRef(true);

  onCompleteRef.current = onComplete;

  // Trigger alarm if loaded state was finished
  useEffect(() => {
    if (isInitialMount.current && initialState.isFinished) {
      onCompleteRef.current();
    }
    isInitialMount.current = false;
  }, [initialState.isFinished]);

  // Save state to localStorage whenever it changes
  useEffect(() => {
    const state: TimerState = {
      timeLeft,
      isRunning,
      lastUpdated: Date.now(),
      duration,
    };
    saveTimerState(id, state);
  }, [id, timeLeft, isRunning, duration]);

  // Timer countdown logic
  useEffect(() => {
    if (isRunning && timeLeft > 0) {
      intervalRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            setIsRunning(false);
            setIsFinished(true);
            onCompleteRef.current();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isRunning, timeLeft]);

  const start = useCallback(() => {
    if (timeLeft > 0) {
      setIsRunning(true);
      setIsFinished(false);
    }
  }, [timeLeft]);

  const pause = useCallback(() => {
    setIsRunning(false);
  }, []);

  const reset = useCallback(() => {
    setIsRunning(false);
    setIsFinished(false);
    setTimeLeft(duration);
    clearTimerState(id);
  }, [id, duration]);

  // Changing the duration also rewinds the timer, so the new value is what runs.
  const setDuration = useCallback((seconds: number) => {
    const clamped = Math.max(MIN_DURATION, Math.min(MAX_DURATION, Math.round(seconds)));
    setDurationState(clamped);
    setTimeLeft(clamped);
    setIsRunning(false);
    setIsFinished(false);
  }, []);

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const progress = duration > 0 ? (duration - timeLeft) / duration : 0;

  return {
    timeLeft,
    duration,
    isRunning,
    isFinished,
    isPristine: timeLeft === duration,
    progress,
    start,
    pause,
    reset,
    setDuration,
    formattedTime: formatTime(timeLeft),
  };
};
