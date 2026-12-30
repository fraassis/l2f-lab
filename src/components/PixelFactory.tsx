import React, { useState } from 'react';
import { playTone, playVictory } from '../lib/sound';

interface PixelFactoryProps {
  robotColor: string;
  soundOn: boolean;
  onComplete: (attempts: number) => void;
}

const TEMPLATES: Record<string, number[]> = {
  Carinha: [
    0, 1, 0, 1, 0,
    0, 1, 0, 1, 0,
    0, 0, 0, 0, 0,
    1, 0, 0, 0, 1,
    0, 1, 1, 1, 0,
  ],
  Coração: [
    0, 1, 0, 1, 0,
    1, 1, 1, 1, 1,
    1, 1, 1, 1, 1,
    0, 1, 1, 1, 0,
    0, 0, 1, 0, 0,
  ],
  Foguete: [
    0, 0, 1, 0, 0,
    0, 1, 1, 1, 0,
    0, 1, 1, 1, 0,
    1, 0, 1, 0, 1,
    0, 1, 0, 1, 0,
  ],
};

export const PixelFactory: React.FC<PixelFactoryProps> = ({
  robotColor,
  soundOn,
  onComplete,
}) => {
  const [pixels, setPixels] = useState<number[]>(new Array(25).fill(0));
  const [attempts, setAttempts] = useState(0);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const litCount = pixels.filter((p) => p === 1).length;

  function toggle(idx: number) {
    const next = [...pixels];
    next[idx] = next[idx] === 1 ? 0 : 1;
    setPixels(next);
    setFeedback(null);
    playTone(next[idx] === 1 ? 540 : 320, 45, soundOn);
  }

  function applyTemplate(name: string) {
    setPixels([...TEMPLATES[name]]);
    setFeedback(null);
    playTone(580, 70, soundOn);
  }

  function finishArt() {
    const nextAttempts = attempts + 1;
    setAttempts(nextAttempts);
    if (litCount < 4) {
      playTone(180, 140, soundOn);
      setFeedback({ ok: false, text: 'Acenda pelo menos 4 pixels (1s) para criar a bandeira!' });
      return;
    }
    playVictory(soundOn);
    setFeedback({ ok: true, text: `Bandeira criada com ${litCount} pixels acesos!` });
    onComplete(nextAttempts);
  }

  return (
    <div className="game-box">
      <div className="game-meta">
        <span className="mono-tag">Pixels Acesos: {litCount} / 25</span>
        <span className="mono-tag">0 = Apagado · 1 = Aceso</span>
      </div>

      <div className="pixel-grid">
        {pixels.map((val, idx) => (
          <button
            key={idx}
            type="button"
            className={`pixel-cell ${val === 1 ? 'is-on' : ''}`}
            style={val === 1 ? { backgroundColor: robotColor, borderColor: robotColor } : undefined}
            onClick={() => toggle(idx)}
          >
            {val}
          </button>
        ))}
      </div>

      <div className="action-row" style={{ marginBottom: 12 }}>
        {Object.keys(TEMPLATES).map((name) => (
          <button key={name} type="button" className="btn btn-secondary" onClick={() => applyTemplate(name)}>
            {name}
          </button>
        ))}
        <button type="button" className="btn btn-secondary" onClick={() => setPixels(new Array(25).fill(0))}>
          Limpar
        </button>
      </div>

      <div className="action-row">
        <button type="button" className="btn btn-primary" onClick={finishArt}>
          Salvar Bandeira da Equipe 🚀
        </button>
      </div>

      {feedback && (
        <div className={`feedback-banner ${feedback.ok ? 'is-ok' : 'is-err'}`}>
          {feedback.text}
        </div>
      )}
    </div>
  );
};
