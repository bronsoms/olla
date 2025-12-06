import React, { useCallback, useRef } from 'react';
import Pot from './components/Pot/Pot';
import './App.css';

const App: React.FC = () => {
  const audioContextRef = useRef<AudioContext | null>(null);

  const playAlarm = useCallback(() => {
    // Create audio context on first use (required for browser autoplay policies)
    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    }

    const audioContext = audioContextRef.current;
    const currentTime = audioContext.currentTime;

    // Play alarm sound pattern
    const playBeep = (startTime: number, frequency: number, duration: number) => {
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);

      oscillator.frequency.value = frequency;
      oscillator.type = 'sine';

      gainNode.gain.setValueAtTime(0.5, startTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, startTime + duration);

      oscillator.start(startTime);
      oscillator.stop(startTime + duration);
    };

    // Alarm pattern: 3 beeps
    for (let i = 0; i < 3; i++) {
      playBeep(currentTime + i * 0.3, 880, 0.2);
    }

    // Second set of beeps after a pause
    setTimeout(() => {
      if (audioContextRef.current) {
        const ctx = audioContextRef.current;
        const time = ctx.currentTime;
        for (let i = 0; i < 3; i++) {
          playBeep(time + i * 0.3, 1047, 0.2);
        }
      }
    }, 1000);
  }, []);

  return (
    <div className="App">
      <header className="App-header">
        <h1>Control de Cocció</h1>
        <p className="subtitle">Temporitzadors per a les teves olles</p>
      </header>

      <main className="pots-container">
        <Pot id={0} label="Olla 1" onAlarm={playAlarm} />
        <Pot id={1} label="Olla 2" onAlarm={playAlarm} />
        <Pot id={2} label="Olla 3" onAlarm={playAlarm} />
      </main>

      <footer className="App-footer">
        <p>Fes clic a "Iniciar" per començar el compte enrere</p>
      </footer>
    </div>
  );
};

export default App;
