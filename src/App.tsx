import React, { useCallback, useRef } from 'react';
import Pot from './components/Pot/Pot';
import './App.css';

const App: React.FC = () => {
  const audioRef = useRef<HTMLAudioElement | null>(null);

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

    // Play the corresponding WAV file
    const audio = new Audio(`${process.env.PUBLIC_URL}/olla${id + 1}.wav`);
    audio.loop = true;
    audio.play();
    audioRef.current = audio;
  }, [stopAlarm]);

  return (
    <div className="App">
      <header className="App-header">
        <h1>Control de Cocció</h1>
        <p className="subtitle">Temporitzadors per a les teves olles</p>
      </header>

      <main className="pots-container">
        <Pot id={0} label="Olla 1" onAlarm={playAlarm} onStopAlarm={stopAlarm} />
        <Pot id={1} label="Olla 2" onAlarm={playAlarm} onStopAlarm={stopAlarm} />
        <Pot id={2} label="Olla 3" onAlarm={playAlarm} onStopAlarm={stopAlarm} />
      </main>

      <footer className="App-footer">
        <p>Fes clic a "Iniciar" per començar el compte enrere</p>
      </footer>
    </div>
  );
};

export default App;
