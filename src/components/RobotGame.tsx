import React, { useState } from 'react';
import { playTone, playVictory } from '../lib/sound';

interface RobotGameProps {
  robotName: string;
  robotColor: string;
  soundOn: boolean;
  onComplete: (attempts: number) => void;
}

const LEVELS = [
  {
    name: 'Treino 1: Caminho Direto',
    start: { r: 2, c: 0 },
    goal: { r: 2, c: 4 },
    walls: ['1,2', '3,2'],
  },
  {
    name: 'Treino 2: Desvie do Muro!',
    start: { r: 4, c: 0 },
    goal: { r: 0, c: 4 },
    walls: ['2,0', '2,1', '2,2', '2,3'],
  },
];

type Dir = 'U' | 'D' | 'L' | 'R';
const DIR_ICON: Record<Dir, string> = { U: '⬆️', D: '⬇️', L: '⬅️', R: '➡️' };

export const RobotGame: React.FC<RobotGameProps> = ({
  robotName,
  robotColor,
  soundOn,
  onComplete,
}) => {
  const [stage, setStage] = useState(0);
  const [pos, setPos] = useState(LEVELS[0].start);
  const [queue, setQueue] = useState<Dir[]>([]);
  const [running, setRunning] = useState(false);
  const [attempts, setAttempts] = useState(0);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const level = LEVELS[stage];

  function addStep(dir: Dir) {
    if (running || queue.length >= 16) return;
    playTone(440, 45, soundOn);
    setQueue((prev) => [...prev, dir]);
  }

  function resetStage(nextStage = stage) {
    if (running) return;
    setQueue([]);
    setPos(LEVELS[nextStage].start);
    setFeedback(null);
  }

  function execute() {
    if (running || queue.length === 0) return;
    setRunning(true);
    setFeedback(null);
    const currentAttempt = attempts + 1;
    setAttempts(currentAttempt);

    let current = { ...level.start };
    setPos(current);

    let step = 0;
    const timer = window.setInterval(() => {
      if (step >= queue.length) {
        window.clearInterval(timer);
        setRunning(false);
        playTone(200, 140, soundOn);
        setFeedback({ ok: false, text: `${robotName} parou antes da bateria! Tente mais passos.` });
        return;
      }

      const dir = queue[step];
      const nr = current.r + (dir === 'U' ? -1 : dir === 'D' ? 1 : 0);
      const nc = current.c + (dir === 'L' ? -1 : dir === 'R' ? 1 : 0);
      const hitWall =
        nr < 0 || nr >= 5 || nc < 0 || nc >= 5 || level.walls.includes(`${nr},${nc}`);

      if (hitWall) {
        window.clearInterval(timer);
        setRunning(false);
        playTone(170, 180, soundOn);
        setFeedback({ ok: false, text: `Ops! ${robotName} bateu no muro 🧱. Limpe e tente outro caminho!` });
        return;
      }

      current = { r: nr, c: nc };
      setPos(current);
      playTone(360 + step * 25, 60, soundOn);

      if (current.r === level.goal.r && current.c === level.goal.c) {
        window.clearInterval(timer);
        setRunning(false);
        playVictory(soundOn);
        if (stage < LEVELS.length - 1) {
          setFeedback({ ok: true, text: `Boa! ${robotName} pegou a bateria! Agora vamos para o Treino 2!` });
          setTimeout(() => {
            const next = stage + 1;
            setStage(next);
            setQueue([]);
            setPos(LEVELS[next].start);
            setFeedback(null);
          }, 1100);
        } else {
          setFeedback({ ok: true, text: `Missão completa! ${robotName} está 100% carregado!` });
          onComplete(currentAttempt);
        }
        return;
      }

      step += 1;
    }, 280);
  }

  return (
    <div className="game-box">
      <div className="game-meta">
        <span className="mono-tag">{level.name}</span>
        <span className="mono-tag">Tentativas: {attempts}</span>
      </div>

      <div className="robot-board">
        {Array.from({ length: 25 }).map((_, idx) => {
          const r = Math.floor(idx / 5);
          const c = idx % 5;
          const isRobot = pos.r === r && pos.c === c;
          const isGoal = level.goal.r === r && level.goal.c === c;
          const isWall = level.walls.includes(`${r},${c}`);

          return (
            <div
              key={idx}
              className={`board-cell ${isRobot ? 'is-robot' : ''} ${isGoal ? 'is-goal' : ''} ${isWall ? 'is-wall' : ''}`}
              style={isRobot ? { borderColor: robotColor, boxShadow: `inset 0 0 0 2px ${robotColor}` } : undefined}
            >
              {isRobot ? '🤖' : isGoal ? '🔋' : isWall ? '🧱' : ''}
            </div>
          );
        })}
      </div>

      <div className="cmd-pad">
        <button type="button" className="cmd-btn" onClick={() => addStep('U')}>⬆️ Cima</button>
        <button type="button" className="cmd-btn" onClick={() => addStep('D')}>⬇️ Baixo</button>
        <button type="button" className="cmd-btn" onClick={() => addStep('L')}>⬅️ Esq</button>
        <button type="button" className="cmd-btn" onClick={() => addStep('R')}>➡️ Dir</button>
      </div>

      <div className="queue-box">
        {queue.length === 0 ? (
          <span className="muted-hint">Monte a sequência clicando nas setas acima...</span>
        ) : (
          queue.map((d, i) => <span key={i}>{DIR_ICON[d]}</span>)
        )}
      </div>

      <div className="action-row">
        <button type="button" className="btn btn-primary" onClick={execute} disabled={running || queue.length === 0}>
          ▶ Executar
        </button>
        <button type="button" className="btn btn-secondary" onClick={() => resetStage(stage)} disabled={running}>
          Limpar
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
