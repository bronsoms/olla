import React, { useCallback, useEffect, useRef, useState } from 'react';
import Pot from './components/Pot/Pot';
import {
  loadPotCount,
  savePotCount,
  clearTimerState,
  MIN_POT_COUNT,
  MAX_POT_COUNT,
  SOUND_COUNT,
} from './utils/storage';
import './App.css';

const App: React.FC = () => {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [potCount, setPotCount] = useState<number>(loadPotCount);

  useEffect(() => {
    savePotCount(potCount);
  }, [potCount]);

  const stopAlarm = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
  }, []);

  const playAlarm = useCallback((id: number) => {
    // Stop any existing alarm first
    stopAlarm();

    // Only SOUND_COUNT files exist, so pots beyond that reuse them in a cycle
    const soundNumber = (id % SOUND_COUNT) + 1;
    const audio = new Audio(`${process.env.PUBLIC_URL}/olla${soundNumber}.wav`);
    audio.loop = true;
    audio.play().catch(() => {
      // Browsers block autoplay until the user interacts with the page
    });
    audioRef.current = audio;
  }, [stopAlarm]);

  const addPot = useCallback(() => {
    setPotCount((prev) => Math.min(MAX_POT_COUNT, prev + 1));
  }, []);

  const removePot = useCallback(() => {
    setPotCount((prev) => {
      if (prev <= MIN_POT_COUNT) {
        return prev;
      }
      // Drop the removed pot's saved state so it starts fresh if added back
      clearTimerState(prev - 1);
      stopAlarm();
      return prev - 1;
    });
  }, [stopAlarm]);

  return (
    <div className="App">
      <header className="App-header">
        <h1>Control de Cocció</h1>
        <p className="subtitle">Temporitzadors per a les teves olles</p>

        <div className="pot-count-controls">
          <button
            className="btn btn-count"
            onClick={removePot}
            disabled={potCount <= MIN_POT_COUNT}
            aria-label="Treure una olla"
          >
            −
          </button>
          <span className="pot-count-label">
            {potCount} {potCount === 1 ? 'olla' : 'olles'}
          </span>
          <button
            className="btn btn-count"
            onClick={addPot}
            disabled={potCount >= MAX_POT_COUNT}
            aria-label="Afegir una olla"
          >
            +
          </button>
        </div>
      </header>

      <main className="pots-container">
        {Array.from({ length: potCount }, (_, i) => (
          <Pot
            key={i}
            id={i}
            label={`Olla ${i + 1}`}
            onAlarm={playAlarm}
            onStopAlarm={stopAlarm}
          />
        ))}
      </main>

      <footer className="App-footer">
        <p>Fes clic al temps per canviar-lo i a "Iniciar" per començar el compte enrere</p>
      </footer>
    </div>
  );
};

export default App;
