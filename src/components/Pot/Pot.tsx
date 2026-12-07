import React, { useEffect, useMemo, useState } from 'react';
import { useTimer, MIN_DURATION, MAX_DURATION } from '../../hooks/useTimer';
import './Pot.css';

interface PotProps {
  id: number;
  label: string;
  onAlarm: (id: number) => void;
  onStopAlarm: () => void;
}

const Pot: React.FC<PotProps> = ({ id, label, onAlarm, onStopAlarm }) => {
  const {
    timeLeft,
    duration,
    isRunning,
    isFinished,
    isPristine,
    progress,
    start,
    pause,
    reset,
    setDuration,
    formattedTime
  } = useTimer(id, () => onAlarm(id));

  const [isEditing, setIsEditing] = useState(false);
  const [draftMins, setDraftMins] = useState('');
  const [draftSecs, setDraftSecs] = useState('');

  // Keep the draft in sync with the stored duration while the editor is closed.
  useEffect(() => {
    if (!isEditing) {
      setDraftMins(String(Math.floor(duration / 60)));
      setDraftSecs(String(duration % 60).padStart(2, '0'));
    }
  }, [duration, isEditing]);

  const commitDuration = () => {
    const mins = parseInt(draftMins, 10);
    const secs = parseInt(draftSecs, 10);
    const total =
      (Number.isFinite(mins) ? mins : 0) * 60 + (Number.isFinite(secs) ? secs : 0);
    if (total >= MIN_DURATION && total <= MAX_DURATION) {
      setDuration(total);
      onStopAlarm();
      setIsEditing(false);
    }
  };

  const draftTotal =
    (parseInt(draftMins, 10) || 0) * 60 + (parseInt(draftSecs, 10) || 0);
  const isDraftValid = draftTotal >= MIN_DURATION && draftTotal <= MAX_DURATION;

  // Generate random bubbles
  const bubbles = useMemo(() => {
    return Array.from({ length: 8 }, (_, i) => ({
      id: i,
      cx: 30 + Math.random() * 140,
      delay: Math.random() * 2,
      duration: 1.5 + Math.random() * 1,
      size: 3 + Math.random() * 5,
    }));
  }, []);

  // Water level: starts at bottom (180), rises to top (80)
  const waterTop = 180 - (progress * 100);

  return (
    <div className={`pot-container ${isFinished ? 'finished' : ''} ${isRunning ? 'active' : ''}`}>
      <h3 className="pot-label">{label}</h3>

      <div className="pot-visual">
        <svg viewBox="0 0 200 220" className="pot-svg">
          <defs>
            {/* Water gradient */}
            <linearGradient id={`waterGradient-${id}`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#4FC3F7" />
              <stop offset="100%" stopColor="#0288D1" />
            </linearGradient>

            {/* Pot gradient */}
            <linearGradient id={`potGradient-${id}`} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#5D4037" />
              <stop offset="50%" stopColor="#8D6E63" />
              <stop offset="100%" stopColor="#5D4037" />
            </linearGradient>

            {/* Clip path for water */}
            <clipPath id={`potClip-${id}`}>
              <path d="M 30 80 L 30 170 Q 30 190 50 190 L 150 190 Q 170 190 170 170 L 170 80 Z" />
            </clipPath>
          </defs>

          {/* Steam when active */}
          {isRunning && (
            <g className="steam-container">
              <path
                className="steam steam-1"
                d="M 70 75 Q 65 55 75 40 Q 85 25 70 10"
                fill="none"
                stroke="rgba(255,255,255,0.6)"
                strokeWidth="3"
                strokeLinecap="round"
              />
              <path
                className="steam steam-2"
                d="M 100 75 Q 95 50 105 35 Q 115 20 100 5"
                fill="none"
                stroke="rgba(255,255,255,0.6)"
                strokeWidth="3"
                strokeLinecap="round"
              />
              <path
                className="steam steam-3"
                d="M 130 75 Q 125 55 135 40 Q 145 25 130 10"
                fill="none"
                stroke="rgba(255,255,255,0.6)"
                strokeWidth="3"
                strokeLinecap="round"
              />
            </g>
          )}

          {/* Pot body */}
          <path
            d="M 25 80 L 25 170 Q 25 195 50 195 L 150 195 Q 175 195 175 170 L 175 80"
            fill={`url(#potGradient-${id})`}
            stroke="#3E2723"
            strokeWidth="3"
          />

          {/* Pot rim */}
          <ellipse cx="100" cy="80" rx="78" ry="12" fill="#6D4C41" stroke="#3E2723" strokeWidth="2" />
          <ellipse cx="100" cy="80" rx="70" ry="10" fill="#8D6E63" />

          {/* Left handle */}
          <path
            d="M 25 100 Q -5 100 -5 130 Q -5 160 25 160"
            fill="none"
            stroke="#5D4037"
            strokeWidth="8"
            strokeLinecap="round"
          />
          <path
            d="M 25 100 Q 0 100 0 130 Q 0 160 25 160"
            fill="none"
            stroke="#8D6E63"
            strokeWidth="4"
            strokeLinecap="round"
          />

          {/* Right handle */}
          <path
            d="M 175 100 Q 205 100 205 130 Q 205 160 175 160"
            fill="none"
            stroke="#5D4037"
            strokeWidth="8"
            strokeLinecap="round"
          />
          <path
            d="M 175 100 Q 200 100 200 130 Q 200 160 175 160"
            fill="none"
            stroke="#8D6E63"
            strokeWidth="4"
            strokeLinecap="round"
          />

          {/* Water */}
          <g clipPath={`url(#potClip-${id})`}>
            <rect
              x="30"
              y={waterTop}
              width="140"
              height={200 - waterTop}
              fill={`url(#waterGradient-${id})`}
              className="water"
            />

            {/* Water surface wave */}
            {progress > 0 && (
              <ellipse
                cx="100"
                cy={waterTop}
                rx="70"
                ry="5"
                fill="#4FC3F7"
                className={isRunning ? 'water-surface' : ''}
              />
            )}

            {/* Bubbles */}
            {isRunning && progress > 0.1 && bubbles.map((bubble) => (
              <circle
                key={bubble.id}
                className="bubble"
                cx={bubble.cx}
                cy="180"
                r={bubble.size}
                fill="rgba(255, 255, 255, 0.6)"
                style={{
                  animationDelay: `${bubble.delay}s`,
                  animationDuration: `${bubble.duration}s`,
                }}
              />
            ))}
          </g>

          {/* Inner pot shadow */}
          <ellipse cx="100" cy="80" rx="65" ry="8" fill="rgba(0,0,0,0.2)" />
        </svg>
      </div>

      {/* Timer display - between pot and controls */}
      {isEditing ? (
        <div className="duration-editor">
          <div className="duration-fields">
            <input
              type="number"
              min="0"
              max="99"
              value={draftMins}
              onChange={(e) => setDraftMins(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && commitDuration()}
              aria-label={`Minuts de ${label}`}
              className="duration-input"
              autoFocus
            />
            <span className="duration-colon">:</span>
            <input
              type="number"
              min="0"
              max="59"
              value={draftSecs}
              onChange={(e) => setDraftSecs(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && commitDuration()}
              aria-label={`Segons de ${label}`}
              className="duration-input"
            />
          </div>
          <div className="duration-actions">
            <button
              className="btn btn-small btn-start"
              onClick={commitDuration}
              disabled={!isDraftValid}
            >
              Desar
            </button>
            <button
              className="btn btn-small btn-reset"
              onClick={() => setIsEditing(false)}
            >
              Cancel·lar
            </button>
          </div>
          {!isDraftValid && (
            <p className="duration-hint">Entre 00:10 i 99:59</p>
          )}
        </div>
      ) : (
        <button
          type="button"
          className={`timer-display ${isFinished ? 'alarm' : ''}`}
          onClick={() => setIsEditing(true)}
          disabled={isRunning}
          title={isRunning ? 'Atura el temporitzador per canviar el temps' : 'Clic per canviar el temps'}
        >
          {formattedTime}
        </button>
      )}

      {/* Controls */}
      <div className="pot-controls">
        {!isRunning ? (
          <button
            className="btn btn-start"
            onClick={start}
            disabled={isFinished && timeLeft === 0}
          >
            {isPristine ? 'Iniciar' : 'Continuar'}
          </button>
        ) : (
          <button className="btn btn-pause" onClick={pause}>
            Aturar
          </button>
        )}
        <button className="btn btn-reset" onClick={() => { onStopAlarm(); reset(); }}>
          Reiniciar
        </button>
      </div>
    </div>
  );
};

export default Pot;
