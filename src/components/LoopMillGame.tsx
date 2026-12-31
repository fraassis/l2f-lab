import React, { useState } from 'react';
import { playPickupSound, playVictory } from '../lib/sound';

interface LoopMillGameProps {
  robotName: string;
  soundOn: boolean;
  onComplete: (attempts: number) => void;
}

const TARGET_STEPS = 4;

export const LoopMillGame: React.FC<LoopMillGameProps> = ({
  robotName,
  soundOn,
  onComplete,
}) => {
  const [repeatCount, setRepeatCount] = useState(2);
  const [robotPos, setRobotPos] = useState(0);
  const [running, setRunning] = useState(false);
  const [attempts, setAttempts] = useState(1);
  const [feedback, setFeedback] = useState('');
  const [won, setWon] = useState(false);

  function runLoop() {
    if (running || won) return;
    setRunning(true);
    setRobotPos(0);
    setFeedback('');

    let step = 0;
    const timer = window.setInterval(() => {
      step += 1;
      setRobotPos(step);
      playPickupSound(soundOn);

      if (step >= repeatCount) {
        window.clearInterval(timer);
        setRunning(false);
        if (repeatCount === TARGET_STEPS) {
          setWon(true);
          setFeedback(
            `🎉 Perfeito! Com apenas 1 bloco "Repetir ${TARGET_STEPS}x", ${robotName} chegou certinho ao Moinho!`
          );
          playVictory(soundOn);
        } else {
          setAttempts((a) => a + 1);
          setFeedback(
            repeatCount < TARGET_STEPS
              ? `Faltaram passos! ${robotName} parou na casa ${repeatCount}, mas o Moinho fica na casa ${TARGET_STEPS}.`
              : `Passou do ponto! O Moinho fica na casa ${TARGET_STEPS}, tente diminuir o número do Loop.`
          );
        }
      }
    }, 340);
  }

  return (
    <div className="game-box">
      <div className="game-header">
        <span className="mono-tag">DESAFIO DE LOOPS · REPETIÇÃO INTELIGENTE</span>
        <span className="mono-tag">TENTATIVAS: {attempts}</span>
      </div>

      <p style={{ margin: '10px 0 14px', lineHeight: 1.5 }}>
        O Gerador do Moinho está na <strong>casa 4</strong>. Em vez de clicar "Andar" 4 vezes,
        escolha quantas vezes o <strong>Loop</strong> deve repetir o passo!
      </p>

      {/* Pista visual de 0 a 5 */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(6, 1fr)',
          gap: '8px',
          marginBottom: '16px',
        }}
      >
        {[0, 1, 2, 3, 4, 5].map((idx) => {
          const isRobot = robotPos === idx;
          const isMill = idx === TARGET_STEPS;
          return (
            <div
              key={idx}
              style={{
                padding: '14px 6px',
                textAlign: 'center',
                border: isMill ? '2px solid #38BDF8' : '1px solid var(--border-strong)',
                background: isRobot ? 'var(--accent-dim)' : 'var(--bg-base)',
                fontFamily: 'var(--font-mono)',
                fontSize: '0.9rem',
              }}
            >
              <div style={{ fontSize: '1.35rem' }}>
                {isRobot ? '🤖' : isMill ? '⚙️' : '▫️'}
              </div>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                {isMill ? 'MOINHO (4)' : `Casa ${idx}`}
              </div>
            </div>
          );
        })}
      </div>

      {/* Bloco de Loop */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          gap: '10px',
          padding: '12px',
          background: '#0B1B3D',
          border: '1px solid #38BDF8',
          marginBottom: '14px',
        }}
      >
        <span className="mono-tag" style={{ color: '#38BDF8' }}>
          🔁 REPETIR
        </span>
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            className={`tab-pill ${repeatCount === n ? 'is-active' : ''}`}
            disabled={running || won}
            onClick={() => setRepeatCount(n)}
          >
            {n}×
          </button>
        ))}
        <span className="mono-tag" style={{ color: '#E8EEF5' }}>
          [ ➡️ ANDAR 1 CASA ]
        </span>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginBottom: '12px' }}>
        <button
          type="button"
          className="btn btn-primary"
          disabled={running || won}
          onClick={runLoop}
        >
          {running ? 'Executando Loop...' : '▶ Testar Loop'}
        </button>

        {won && (
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => onComplete(attempts)}
          >
            Ligar Moinho da Vila e Receber XP ★
          </button>
        )}
      </div>

      {feedback && <div className="story-banner">{feedback}</div>}
    </div>
  );
};
