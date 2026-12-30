import React, { useState } from 'react';
import { playTone, playVictory } from '../lib/sound';

interface BinaryBridgeProps {
  soundOn: boolean;
  onComplete: (attempts: number) => void;
}

const TARGETS = [5, 10];
const WEIGHTS = [8, 4, 2, 1];

export const BinaryBridge: React.FC<BinaryBridgeProps> = ({ soundOn, onComplete }) => {
  const [round, setRound] = useState(0);
  const [lamps, setLamps] = useState<number[]>([0, 0, 0, 0]);
  const [attempts, setAttempts] = useState(0);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const target = TARGETS[round];
  const currentSum = lamps.reduce((acc, bit, idx) => acc + (bit ? WEIGHTS[idx] : 0), 0);
  const code = lamps.join('');

  function toggleLamp(idx: number) {
    const next = [...lamps];
    next[idx] = next[idx] === 1 ? 0 : 1;
    setLamps(next);
    setFeedback(null);
    playTone(next[idx] === 1 ? 500 : 300, 55, soundOn);
  }

  function checkAnswer() {
    const nextAttempts = attempts + 1;
    setAttempts(nextAttempts);

    if (currentSum === target) {
      playVictory(soundOn);
      if (round < TARGETS.length - 1) {
        setFeedback({ ok: true, text: `Código ${code} = ${target}! Agora abra a segunda trava da ponte!` });
        setTimeout(() => {
          setRound(round + 1);
          setLamps([0, 0, 0, 0]);
          setFeedback(null);
        }, 1000);
      } else {
        setFeedback({ ok: true, text: `Ponte aberta! Vocês dominaram os códigos 0 e 1!` });
        onComplete(nextAttempts);
      }
    } else {
      playTone(180, 140, soundOn);
      setFeedback({
        ok: false,
        text: `A soma deu ${currentSum}, mas precisamos de ${target}. Tente ligar ou desligar outra lâmpada!`,
      });
    }
  }

  return (
    <div className="game-box">
      <div className="game-meta">
        <span className="mono-tag">Trava {round + 1} de {TARGETS.length} · Alvo: {target}</span>
        <span className="mono-tag">Tentativas: {attempts}</span>
      </div>

      <p className="game-prompt">
        Acenda as lâmpadas certas para somar exatamente <strong>{target}</strong>:
      </p>

      <div className="lamp-grid">
        {lamps.map((bit, idx) => (
          <button
            key={idx}
            type="button"
            className={`bit-btn ${bit === 1 ? 'is-on' : ''}`}
            onClick={() => toggleLamp(idx)}
          >
            <span className="bit-val">{bit === 1 ? '💡 1' : '⚫ 0'}</span>
            <span className="bit-weight">Vale {WEIGHTS[idx]}</span>
          </button>
        ))}
      </div>

      <div className="readout-strip">
        <span>SOMA: <strong>{currentSum}</strong></span>
        <span>CÓDIGO SECRETO: <strong>{code}</strong></span>
      </div>

      <div className="action-row" style={{ marginTop: 16 }}>
        <button type="button" className="btn btn-primary" onClick={checkAnswer}>
          Abrir Trava 🔓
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
