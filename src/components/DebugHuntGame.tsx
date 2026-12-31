import React, { useState } from 'react';
import { playVictory } from '../lib/sound';

interface DebugHuntGameProps {
  robotName: string;
  soundOn: boolean;
  onComplete: (attempts: number) => void;
}

interface BugCase {
  title: string;
  story: string;
  codeLines: string[];
  bugLineIndex: number;
  options: { label: string; isFix: boolean }[];
  successMsg: string;
}

const BUG_CASES: BugCase[] = [
  {
    title: 'Circuito 1 · Sensor da Fonte',
    story: 'A fonte não liga porque o robô mandou fechar a torneira em vez de abrir!',
    codeLines: [
      '1. Ligar filtro de água',
      '2. FECHAR válvula principal  ← 🐞 BUG!',
      '3. Encher o reservatório',
    ],
    bugLineIndex: 1,
    options: [
      { label: '2. ABRIR válvula principal', isFix: true },
      { label: '2. DESLIGAR a fonte', isFix: false },
      { label: '2. PULAR para trás', isFix: false },
    ],
    successMsg: 'Isso! Ao trocar FECHAR por ABRIR, a água voltou a passar pelo filtro!',
  },
  {
    title: 'Circuito 2 · Código da Luz',
    story: 'No código binário, 1 significa LIGADO e 0 significa DESLIGADO. A luz da praça está apagada!',
    codeLines: [
      '1. Verificar bateria = 100%',
      '2. Luz da Praça = 0 (Desligado)  ← 🐞 BUG!',
      '3. Mostrar sorriso no visor',
    ],
    bugLineIndex: 1,
    options: [
      { label: '2. Luz da Praça = 00', isFix: false },
      { label: '2. Luz da Praça = 1 (Ligado)', isFix: true },
      { label: '2. Apagar toda a vila', isFix: false },
    ],
    successMsg: 'Perfeito! 1 significa LIGADO — você tirou o Bug da luz da praça!',
  },
  {
    title: 'Circuito 3 · Caminho do Filtro',
    story: 'O robô precisa dar 3 passos para frente para encaixar o filtro, mas o código mandou parar no 1!',
    codeLines: [
      '1. Pegar filtro limpo',
      '2. Andar só 1 passo e parar  ← 🐞 BUG!',
      '3. Encaixar no cano da fonte',
    ],
    bugLineIndex: 1,
    options: [
      { label: '2. Andar 3 passos para frente', isFix: true },
      { label: '2. Dormir no chão', isFix: false },
      { label: '2. Girar sem sair do lugar', isFix: false },
    ],
    successMsg: 'Excelente trabalho de detetive (Debug)! Os 3 circuitos estão sem Bugs!',
  },
];

export const DebugHuntGame: React.FC<DebugHuntGameProps> = ({
  robotName,
  soundOn,
  onComplete,
}) => {
  const [step, setStep] = useState(0);
  const [attempts, setAttempts] = useState(1);
  const [feedback, setFeedback] = useState<string>('');
  const [fixed, setFixed] = useState(false);

  const current = BUG_CASES[step];

  function handlePick(isFix: boolean) {
    if (fixed) return;
    if (isFix) {
      setFixed(true);
      setFeedback(`✅ ${current.successMsg}`);
      playVictory(soundOn);
    } else {
      setAttempts((a) => a + 1);
      setFeedback('❌ Esse comando ainda deixa o Bug! Leia a dica e tente outra linha.');
    }
  }

  function handleNext() {
    if (step + 1 < BUG_CASES.length) {
      setStep((s) => s + 1);
      setFixed(false);
      setFeedback('');
    } else {
      onComplete(attempts);
    }
  }

  return (
    <div className="game-box">
      <div className="game-header">
        <span className="mono-tag">
          CASO {step + 1} DE {BUG_CASES.length} · {current.title}
        </span>
        <span className="mono-tag">TENTATIVAS: {attempts}</span>
      </div>

      <p style={{ margin: '10px 0 14px', lineHeight: 1.5 }}>{current.story}</p>

      <div
        style={{
          background: '#0A0D12',
          border: '1px solid var(--border-strong)',
          padding: '14px',
          fontFamily: 'var(--font-mono)',
          fontSize: '0.88rem',
          marginBottom: '14px',
        }}
      >
        {current.codeLines.map((line, idx) => (
          <div
            key={line}
            style={{
              padding: '6px 8px',
              color: idx === current.bugLineIndex ? (fixed ? '#10B981' : '#F59E0B') : '#E8EEF5',
              background: idx === current.bugLineIndex ? 'rgba(245, 158, 11, 0.08)' : 'transparent',
            }}
          >
            {idx === current.bugLineIndex && fixed ? '2. ✅ BUG CONSERTADO!' : line}
          </div>
        ))}
      </div>

      <div className="pill-row" style={{ marginBottom: '14px' }}>
        {current.options.map((opt) => (
          <button
            key={opt.label}
            type="button"
            className="btn btn-secondary"
            disabled={fixed}
            onClick={() => handlePick(opt.isFix)}
          >
            {opt.label}
          </button>
        ))}
      </div>

      {feedback && (
        <div className="story-banner" style={{ marginBottom: '12px' }}>
          {feedback}
        </div>
      )}

      {fixed && (
        <button type="button" className="btn btn-primary" onClick={handleNext}>
          {step + 1 < BUG_CASES.length
            ? `Próximo Circuito com ${robotName} →`
            : 'Concluir Caça aos Bugs e Ativar Fonte ★'}
        </button>
      )}
    </div>
  );
};
