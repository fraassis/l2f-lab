import React, { useState } from 'react';
import { playTone, playVictory } from '../lib/sound';

interface LogicMazeProps {
  soundOn: boolean;
  onComplete: (attempts: number) => void;
}

const QUESTIONS = [
  {
    prompt: 'Qual cor completa o padrão? 🔵  🟡  🔵  🟡  🔵  ___',
    options: ['🔵 Azul', '🟡 Amarelo', '🟢 Verde'],
    answer: 1,
    tip: 'Padrões repetidos ajudam o computador a usar Repetições (Loops — fazer algo várias vezes)!',
  },
  {
    prompt: 'SE estiver chovendo muito, ENTÃO o robô precisa de...',
    options: ['☂️ Guarda-chuva', '🕶️ Óculos de sol', '🛹 Skate'],
    answer: 0,
    tip: 'Isso é uma decisão SE / ENTÃO (if / else)!',
  },
  {
    prompt: 'Para o foguete decolar precisa de COMBUSTÍVEL e PILOTO. Sem piloto ele decola?',
    options: ['Sim, decola sozinho', 'Não, faltou uma condição obrigatória'],
    answer: 1,
    tip: 'Na porta lógica E (AND), tudo precisa ser verdadeiro!',
  },
  {
    prompt: 'Quando você apaga uma palavra sem querer no computador, qual comando mágico volta atrás?',
    options: ['Desfazer (Ctrl + Z)', 'Desligar a tomada'],
    answer: 0,
    tip: 'O Desfazer (Ctrl + Z) é um superpoder de quem usa computador!',
  },
];

export const LogicMaze: React.FC<LogicMazeProps> = ({ soundOn, onComplete }) => {
  const [step, setStep] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const q = QUESTIONS[step];

  function choose(idx: number) {
    const nextAttempts = attempts + 1;
    setAttempts(nextAttempts);

    if (idx === q.answer) {
      playVictory(soundOn);
      if (step < QUESTIONS.length - 1) {
        setFeedback({ ok: true, text: `Acertou! ${q.tip}` });
        setTimeout(() => {
          setStep(step + 1);
          setFeedback(null);
        }, 1000);
      } else {
        setFeedback({ ok: true, text: `Labirinto vencido! ${q.tip}` });
        onComplete(nextAttempts);
      }
    } else {
      playTone(180, 140, soundOn);
      setFeedback({ ok: false, text: 'Quase! Leia com calma e tente outra opção.' });
    }
  }

  return (
    <div className="game-box">
      <div className="game-meta">
        <span className="mono-tag">Porta {step + 1} de {QUESTIONS.length}</span>
        <span className="mono-tag">Tentativas: {attempts}</span>
      </div>

      <p className="game-prompt">{q.prompt}</p>

      <div className="options-stack">
        {q.options.map((opt, idx) => (
          <button key={idx} type="button" className="option-btn" onClick={() => choose(idx)}>
            {opt}
          </button>
        ))}
      </div>

      {feedback && (
        <div className={`feedback-banner ${feedback.ok ? 'is-ok' : 'is-err'}`}>
          {feedback.text}
        </div>
      )}
    </div>
  );
};
