import { useState, useEffect, useCallback, useRef } from 'react';
import { saveTimerState, loadTimerState, clearTimerState, TimerState } from '../utils/storage';

const INITIAL_TIME = 600; // 10 minutes in seconds

interface UseTimerReturn {
  timeLeft: number;
  isRunning: boolean;
  isFinished: boolean;
  progress: number;
  start: () => void;
  pause: () => void;
  reset: () => void;
  formattedTime: string;
}

const getInitialState = (id: number): { timeLeft: number; isRunning: boolean; isFinished: boolean } => {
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
      isRunning: savedState.isRunning && calculatedTimeLeft > 0,
      isFinished: calculatedTimeLeft === 0,
    };
  }
  return { timeLeft: INITIAL_TIME, isRunning: false, isFinished: false };
};

export const useTimer = (id: number, onComplete: () => void): UseTimerReturn => {
  const initialState = getInitialState(id);
  const [timeLeft, setTimeLeft] = useState<number>(initialState.timeLeft);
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
    };
    saveTimerState(id, state);
  }, [id, timeLeft, isRunning]);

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
    setTimeLeft(INITIAL_TIME);
    clearTimerState(id);
  }, [id]);

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const progress = (INITIAL_TIME - timeLeft) / INITIAL_TIME;

  return {
    timeLeft,
    isRunning,
    isFinished,
    progress,
    start,
    pause,
    reset,
    formattedTime: formatTime(timeLeft),
  };
};
