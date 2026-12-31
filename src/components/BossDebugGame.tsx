import React, { useState } from 'react';
import { playPickupSound, playVictory } from '../lib/sound';

interface BossDebugGameProps {
  robotName: string;
  soundOn: boolean;
  onComplete: (attempts: number) => void;
}

export const BossDebugGame: React.FC<BossDebugGameProps> = ({
  robotName,
  soundOn,
  onComplete,
}) => {
  const [stage, setStage] = useState<1 | 2 | 3>(1);
  const [attempts, setAttempts] = useState(1);
  const [bits, setBits] = useState<[number, number, number]>([0, 0, 0]);
  const [loopVal, setLoopVal] = useState(1);
  const [feedback, setFeedback] = useState('');
  const [finished, setFinished] = useState(false);

  // Fase 1: Binario 5 (4 + 0 + 1 -> 101)
  function checkStage1() {
    const sum = bits[0] * 4 + bits[1] * 2 + bits[2] * 1;
    if (sum === 5) {
      playVictory(soundOn);
      setStage(2);
      setFeedback('✅ Fase 1 pronta! Código binário 101 (5) destravou o escudo do Megabug!');
    } else {
      setAttempts((a) => a + 1);
      setFeedback(`Você formou ${sum}, mas o escudo pede o número 5 (4 + 1).`);
    }
  }

  // Fase 2: Loop de 3 pulsos de amizade
  function checkStage2() {
    if (loopVal === 3) {
      playVictory(soundOn);
      setStage(3);
      setFeedback('✅ Fase 2 pronta! O Loop de 3 pulsos acalmou o Megabug!');
    } else {
      setAttempts((a) => a + 1);
      setFeedback('O Grande Núcleo precisa de exatamente 3 pulsos (Repetir 3×)!');
    }
  }

  // Fase 3: Escolha final de programacao
  function checkStage3(correct: boolean) {
    if (correct) {
      playVictory(soundOn);
      setFinished(true);
      setFeedback(
        `👑 Incrível! ${robotName} e você reprogramaram o Megabug em Mega-Bot Amigo e religaram toda a Cidade L²F!`
      );
    } else {
      setAttempts((a) => a + 1);
      setFeedback('❌ Cuidado! Se desligar tudo, a cidade continua no escuro. Tente outra ordem!');
    }
  }

  return (
    <div className="game-box">
      <div className="game-header">
        <span className="mono-tag">GRANDE NÚCLEO · ETAPA {stage} DE 3</span>
        <span className="mono-tag">TENTATIVAS: {attempts}</span>
      </div>

      {stage === 1 && (
        <div>
          <p style={{ margin: '10px 0 12px' }}>
            <strong>1. Escudo Binário:</strong> Forme o número <strong>5</strong> ligando os blocos (4, 2, 1):
          </p>
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginBottom: '14px' }}>
            {[4, 2, 1].map((peso, i) => (
              <button
                key={peso}
                type="button"
                className={`btn ${bits[i] ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => {
                  playPickupSound(soundOn);
                  const next = [...bits] as [number, number, number];
                  next[i] = next[i] ? 0 : 1;
                  setBits(next);
                }}
              >
                Peso {peso}: {bits[i]}
              </button>
            ))}
          </div>
          <button type="button" className="btn btn-primary" onClick={checkStage1}>
            ⚡ Enviar Código Binário
          </button>
        </div>
      )}

      {stage === 2 && (
        <div>
          <p style={{ margin: '10px 0 12px' }}>
            <strong>2. Onda de Amizade (Loop):</strong> Envie exatamente <strong>3</strong> pulsos de energia para acalmar o Megabug:
          </p>
          <div className="pill-row" style={{ marginBottom: '14px' }}>
            {[1, 2, 3, 4].map((n) => (
              <button
                key={n}
                type="button"
                className={`tab-pill ${loopVal === n ? 'is-active' : ''}`}
                onClick={() => setLoopVal(n)}
              >
                🔁 Repetir {n}×
              </button>
            ))}
          </div>
          <button type="button" className="btn btn-primary" onClick={checkStage2}>
            ▶ Rodar Loop de Energia
          </button>
        </div>
      )}

      {stage === 3 && (
        <div>
          <p style={{ margin: '10px 0 12px' }}>
            <strong>3. Debug Final do Núcleo:</strong> Qual comando transforma o Megabug em amigo e ilumina a cidade?
          </p>
          <div className="pill-row" style={{ marginBottom: '14px' }}>
            <button
              type="button"
              className="btn btn-secondary"
              disabled={finished}
              onClick={() => checkStage3(false)}
            >
              SE (erro) → DESLIGAR CIDADE
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              disabled={finished}
              onClick={() => checkStage3(true)}
            >
              SE (amigo) → LIGAR NÚCLEO = 1
            </button>
          </div>
          {finished && (
            <button type="button" className="btn btn-primary" onClick={() => onComplete(attempts)}>
              Concluir Aventura e Salvar no Diário 👑
            </button>
          )}
        </div>
      )}

      {feedback && (
        <div className="story-banner" style={{ marginTop: '12px' }}>
          {feedback}
        </div>
      )}
    </div>
  );
};
