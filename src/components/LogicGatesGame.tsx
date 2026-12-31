import React, { useState } from 'react';
import { playPickupSound, playVictory } from '../lib/sound';

interface LogicGatesGameProps {
  robotName: string;
  soundOn: boolean;
  onComplete: (attempts: number) => void;
}

interface GatePuzzle {
  title: string;
  rule: string;
  gateType: 'AND' | 'OR';
  goalDesc: string;
  expectedA: boolean;
  expectedB: boolean;
  anyOne?: boolean;
}

const GATE_PUZZLES: GatePuzzle[] = [
  {
    title: 'Trava 1 · Porta "E" (AND)',
    rule: 'Na porta E (AND), a energia só passa se o Botão A E o Botão B estiverem LIGADOS juntos!',
    gateType: 'AND',
    goalDesc: 'Ligue os dois botões para abrir a primeira trava da caverna!',
    expectedA: true,
    expectedB: true,
  },
  {
    title: 'Trava 2 · Porta "OU" (OR)',
    rule: 'Na porta OU (OR), basta PELO MENOS UM botão ligado para a energia passar!',
    gateType: 'OR',
    goalDesc: 'Ligue pelo menos 1 botão (ou os dois!) para acender o cristal.',
    expectedA: true,
    expectedB: false,
    anyOne: true,
  },
];

export const LogicGatesGame: React.FC<LogicGatesGameProps> = ({
  robotName,
  soundOn,
  onComplete,
}) => {
  const [step, setStep] = useState(0);
  const [btnA, setBtnA] = useState(false);
  const [btnB, setBtnB] = useState(false);
  const [attempts, setAttempts] = useState(1);
  const [feedback, setFeedback] = useState('');
  const [solved, setSolved] = useState(false);

  const cur = GATE_PUZZLES[step];
  const isPowerOn = cur.gateType === 'AND' ? btnA && btnB : btnA || btnB;

  function testGate() {
    if (solved) return;
    if (isPowerOn) {
      setSolved(true);
      setFeedback(`✅ Energia ligada! A porta ${cur.gateType === 'AND' ? 'E (AND)' : 'OU (OR)'} abriu com ${robotName}!`);
      playVictory(soundOn);
    } else {
      setAttempts((a) => a + 1);
      setFeedback(
        cur.gateType === 'AND'
          ? '❌ Na porta E (AND), os DOIS botões precisam estar ligados ao mesmo tempo!'
          : '❌ Ligue pelo menos um dos botões para a porta OU (OR) deixar passar energia!'
      );
    }
  }

  function nextStep() {
    if (step + 1 < GATE_PUZZLES.length) {
      setStep((s) => s + 1);
      setBtnA(false);
      setBtnB(false);
      setSolved(false);
      setFeedback('');
    } else {
      onComplete(attempts);
    }
  }

  return (
    <div className="game-box">
      <div className="game-header">
        <span className="mono-tag">
          DESAFIO {step + 1} DE {GATE_PUZZLES.length} · {cur.title}
        </span>
        <span className="mono-tag">TENTATIVAS: {attempts}</span>
      </div>

      <p style={{ margin: '10px 0 8px', lineHeight: 1.5 }}>{cur.rule}</p>
      <p style={{ margin: '0 0 14px', color: 'var(--accent)', fontSize: '0.9rem' }}>
        {cur.goalDesc}
      </p>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr auto 1fr',
          gap: '12px',
          alignItems: 'center',
          padding: '14px',
          background: '#0A0D12',
          border: '1px solid var(--border-strong)',
          marginBottom: '14px',
        }}
      >
        <button
          type="button"
          className={`btn ${btnA ? 'btn-primary' : 'btn-secondary'}`}
          disabled={solved}
          onClick={() => {
            playPickupSound(soundOn);
            setBtnA((v) => !v);
          }}
        >
          Botão A: {btnA ? '1 (LIGADO)' : '0 (DESLIGADO)'}
        </button>

        <div
          style={{
            padding: '10px 14px',
            border: `2px solid ${isPowerOn ? '#10B981' : '#475569'}`,
            background: isPowerOn ? 'rgba(16,185,129,0.16)' : '#11161F',
            fontFamily: 'var(--font-mono)',
            fontSize: '0.85rem',
            textAlign: 'center',
          }}
        >
          {cur.gateType === 'AND' ? 'PORTA E (AND)' : 'PORTA OU (OR)'}
          <div style={{ fontSize: '1.2rem', marginTop: '4px' }}>
            {isPowerOn ? '⚡ LIGADA!' : '🌑 APAGADA'}
          </div>
        </div>

        <button
          type="button"
          className={`btn ${btnB ? 'btn-primary' : 'btn-secondary'}`}
          disabled={solved}
          onClick={() => {
            playPickupSound(soundOn);
            setBtnB((v) => !v);
          }}
        >
          Botão B: {btnB ? '1 (LIGADO)' : '0 (DESLIGADO)'}
        </button>
      </div>

      <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginBottom: '12px' }}>
        <button type="button" className="btn btn-primary" disabled={solved} onClick={testGate}>
          ▶ Testar Trava Lógica
        </button>
        {solved && (
          <button type="button" className="btn btn-primary" onClick={nextStep}>
            {step + 1 < GATE_PUZZLES.length ? 'Próxima Trava →' : 'Abrir Câmara do Grande Núcleo ★'}
          </button>
        )}
      </div>

      {feedback && <div className="story-banner">{feedback}</div>}
    </div>
  );
};
