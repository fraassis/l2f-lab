import React, { useEffect, useState } from 'react';
import { AnimalDef } from '../data/story';
import { playInteractSound, playPickupSound } from '../lib/sound';

interface PrologueModalProps {
  explorerName: string;
  animal: AnimalDef;
  robotName: string;
  soundOn: boolean;
  onFinish: () => void;
}

export const PrologueModal: React.FC<PrologueModalProps> = ({
  explorerName,
  animal,
  robotName,
  soundOn,
  onFinish,
}) => {
  const [sceneIdx, setSceneIdx] = useState(0);

  const scenes = [
    {
      badge: 'PRÓLOGO · CENA 1 DE 4',
      icon: '🌃',
      title: 'O Grande Apagão dos Circuitos',
      bg: 'linear-gradient(135deg, #0B1B3D 0%, #0A0D12 100%)',
      text: `Antes, toda a Cidade L²F brilhava com fontes de água limpa, moinhos girando e robôs ajudando as pessoas. Mas um dia, insetos digitais travessos chamados Bugs bagunçaram os códigos e desligaram tudo!`,
      tip: '💡 Bug é como chamamos um erro escondido em um programa de computador.',
    },
    {
      badge: 'PRÓLOGO · CENA 2 DE 4',
      icon: '🔧',
      title: 'A Oficina de Sucatas',
      bg: 'linear-gradient(135deg, #1E293B 0%, #0F172A 100%)',
      text: `${explorerName}, vocês encontraram uma antiga Oficina Mecânica escondida na floresta! Lá dentro, o velho Mestre Engenheiro ainda guarda ferramentas, bancadas e peças raras para religar o mundo.`,
      tip: '🧑‍🔧 O Mestre vai guiar vocês nos primeiros passos dentro da Oficina.',
    },
    {
      badge: 'PRÓLOGO · CENA 3 DE 4',
      icon: animal.icon,
      title: `${robotName} Ainda Pisca!`,
      bg: 'linear-gradient(135deg, #14532D 0%, #0A0D12 100%)',
      text: `Entre engrenagens e fios soltos, um ${animal.label} especial chamado ${robotName} ainda pisca uma luz fraquinha! ${animal.startStory}`,
      tip: '🔋 Com a Célula de Energia do Baú, ele volta à vida e passa a seguir você!',
    },
    {
      badge: 'PRÓLOGO · CENA 4 DE 4',
      icon: '🎯',
      title: 'Sua Primeira Missão na Oficina',
      bg: 'linear-gradient(135deg, #0B1B3D 0%, #1E293B 100%)',
      text: `Tudo pronto para começar! Siga estes 3 passos simples dentro da Oficina:\n1) Pegue a Engrenagem brilhando (⚙️) para destravar o portão.\n2) Abra o Baú da Célula de Energia (🔋) à esquerda.\n3) Use o Save Point (✨) sempre que quiser guardar a aventura!`,
      tip: '🤝 Dica: você pode jogar sozinho ou ativar o botão Co-op para jogarem juntos em 2 aparelhos!',
    },
  ];

  const cur = scenes[sceneIdx];

  useEffect(() => {
    if (!soundOn || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(`${cur.title}. ${cur.text.replace(/\n/g, ' ')}`);
      utter.lang = 'pt-BR';
      utter.rate = 1.02;
      window.speechSynthesis.speak(utter);
    } catch {
      // Ignora bloqueio de fala antes de interacao
    }
    return () => {
      try {
        window.speechSynthesis?.cancel();
      } catch {
        // noop
      }
    };
  }, [sceneIdx, soundOn, cur.title, cur.text]);

  function handleNext() {
    if (sceneIdx + 1 < scenes.length) {
      playInteractSound(soundOn);
      setSceneIdx((i) => i + 1);
    } else {
      playPickupSound(soundOn);
      onFinish();
    }
  }

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Prólogo da Aventura"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 1200,
        background: 'rgba(6, 10, 16, 0.86)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px',
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '640px',
          background: cur.bg,
          border: '2px solid #38BDF8',
          padding: '24px',
          color: '#E8EEF5',
          boxShadow: '0 20px 60px rgba(0,0,0,0.65)',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '8px',
            marginBottom: '14px',
          }}
        >
          <span className="mono-tag" style={{ color: '#38BDF8' }}>
            {cur.badge}
          </span>
          <button type="button" className="btn btn-secondary" onClick={onFinish}>
            Pular Prólogo ✕
          </button>
        </div>

        <div style={{ display: 'flex', gap: '18px', alignItems: 'center', marginBottom: '16px' }}>
          <div
            style={{
              width: '76px',
              height: '76px',
              flexShrink: 0,
              background: '#0A0D12',
              border: '2px solid #38BDF8',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '2.5rem',
            }}
          >
            {cur.icon}
          </div>
          <div>
            <h2 style={{ margin: '0 0 6px', fontSize: '1.35rem', color: '#FFFFFF' }}>{cur.title}</h2>
            <p style={{ margin: 0, whiteSpace: 'pre-line', lineHeight: 1.55, color: '#CBD5E1' }}>
              {cur.text}
            </p>
          </div>
        </div>

        <div
          style={{
            padding: '10px 12px',
            background: 'rgba(56, 189, 248, 0.12)',
            borderLeft: '3px solid #38BDF8',
            fontSize: '0.88rem',
            marginBottom: '18px',
          }}
        >
          {cur.tip}
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '10px',
            flexWrap: 'wrap',
          }}
        >
          <div style={{ display: 'flex', gap: '6px' }}>
            {scenes.map((s, idx) => (
              <span
                key={s.badge}
                style={{
                  width: idx === sceneIdx ? '22px' : '10px',
                  height: '10px',
                  background: idx <= sceneIdx ? '#38BDF8' : '#334155',
                  transition: 'width 0.2s ease',
                }}
              />
            ))}
          </div>

          <div style={{ display: 'flex', gap: '8px' }}>
            {sceneIdx > 0 && (
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setSceneIdx((i) => i - 1)}
              >
                ← Voltar
              </button>
            )}
            <button type="button" className="btn btn-primary" onClick={handleNext}>
              {sceneIdx + 1 < scenes.length ? 'Continuar →' : '▶ Entrar na Oficina!'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
