import React, { useEffect, useRef, useState } from 'react';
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
  const [typedLen, setTypedLen] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const scenes = [
    {
      badge: 'PRÓLOGO · CENA 1 DE 4',
      title: 'O Grande Apagão dos Circuitos',
      text: `Antes, toda a Cidade L²F brilhava com fontes de água limpa, moinhos girando e robôs ajudando as pessoas. Até que insetos digitais travessos chamados Bugs bagunçaram os códigos e apagaram as luzes!`,
      tip: '💡 Bug é um erro escondido no código que faz o programa se comportar errado.',
    },
    {
      badge: 'PRÓLOGO · CENA 2 DE 4',
      title: 'A Oficina de Sucatas',
      text: `${explorerName}, vocês encontraram uma antiga Oficina Mecânica escondida na floresta! Lá dentro, o Mestre Engenheiro ainda guarda bancadas, ferramentas e peças raras para religar o mundo.`,
      tip: '🧑‍🔧 O Mestre vai guiar seus primeiros passos dentro da Oficina.',
    },
    {
      badge: 'PRÓLOGO · CENA 3 DE 4',
      title: `${robotName} Ainda Pisca!`,
      text: `Entre engrenagens e fios soltos, um ${animal.label} especial chamado ${robotName} ainda pisca uma luz fraquinha! Com uma Célula de Energia, ele volta à vida e vira seu parceiro.`,
      tip: '🔋 Pegue a Célula de Energia no Baú da Oficina para acordá-lo!',
    },
    {
      badge: 'PRÓLOGO · CENA 4 DE 4',
      title: 'Sua Primeira Missão',
      text: `1) Pegue a Engrenagem brilhando para abrir o portão. 2) Abra o Baú de Energia à esquerda. 3) Use o Cristal Save Point para guardar sua aventura!`,
      tip: '🤝 Você pode jogar sozinho ou ativar o Co-op para jogarem juntos em 2 aparelhos!',
    },
  ];

  const cur = scenes[sceneIdx];

  // Efeito maquina de escrever fluido estilo RPG classico
  useEffect(() => {
    setTypedLen(0);
    const timer = window.setInterval(() => {
      setTypedLen((len) => {
        if (len >= cur.text.length) {
          window.clearInterval(timer);
          return len;
        }
        return len + 2;
      });
    }, 24);
    return () => window.clearInterval(timer);
  }, [sceneIdx, cur.text]);

  // Narracao pt-BR
  useEffect(() => {
    if (!soundOn || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(`${cur.title}. ${cur.text}`);
      utter.lang = 'pt-BR';
      utter.rate = 1.02;
      window.speechSynthesis.speak(utter);
    } catch {
      // noop
    }
    return () => {
      try {
        window.speechSynthesis?.cancel();
      } catch {
        // noop
      }
    };
  }, [sceneIdx, soundOn, cur.title, cur.text]);

  // Animacao Pixel Art 60fps em canvas 160x80 (escala inteira nitida!)
  useEffect(() => {
    let raf = 0;
    let t = 0;

    const draw = () => {
      t += 1;
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.imageSmoothingEnabled = false;
          const W = 160;
          const H = 80;

          if (sceneIdx === 0) {
            // Cena 1: Cidade noturna + Bugs apagando luzes
            ctx.fillStyle = '#070B14';
            ctx.fillRect(0, 0, W, H);
            // Estrelas piscando
            for (let i = 0; i < 14; i++) {
              const sx = (i * 23 + 7) % W;
              const sy = (i * 11 + 5) % 34;
              ctx.fillStyle = (t + i * 9) % 40 < 20 ? '#FDE047' : '#334155';
              ctx.fillRect(sx, sy, 1, 1);
            }
            // Predios
            const bldgs = [
              [10, 36, 22, 44], [36, 26, 26, 54], [66, 32, 24, 48],
              [96, 22, 28, 58], [128, 34, 22, 46],
            ];
            const cycle = Math.floor(t / 22) % 6;
            bldgs.forEach(([bx, by, bw, bh], bi) => {
              ctx.fillStyle = '#1E293B';
              ctx.fillRect(bx, by, bw, bh);
              const lit = bi > cycle;
              ctx.fillStyle = lit ? '#FACC15' : '#0F172A';
              for (let wy = by + 6; wy < H - 10; wy += 7) {
                for (let wx = bx + 4; wx < bx + bw - 5; wx += 6) {
                  ctx.fillRect(wx, wy, 3, 4);
                }
              }
            });
            // Bugs voadores vermelhos
            for (let b = 0; b < 3; b++) {
              const fx = ((t * 1.4 + b * 55) % (W + 16)) - 8;
              const fy = 18 + b * 12 + Math.round(Math.sin(t * 0.14 + b) * 4);
              ctx.fillStyle = '#EF4444';
              ctx.fillRect(Math.floor(fx), fy, 5, 4);
              ctx.fillStyle = '#FDE047';
              ctx.fillRect(Math.floor(fx) + 1, fy + 1, 1, 1);
              ctx.fillRect(Math.floor(fx) + 3, fy + 1, 1, 1);
              ctx.fillStyle = '#E2E8F0';
              const wingY = t % 8 < 4 ? fy - 2 : fy - 1;
              ctx.fillRect(Math.floor(fx) + 1, wingY, 3, 2);
            }
          } else if (sceneIdx === 1) {
            // Cena 2: Oficina de Sucatas com engrenagens girando e Mestre
            ctx.fillStyle = '#0F172A';
            ctx.fillRect(0, 0, W, H);
            ctx.fillStyle = '#1E293B';
            ctx.fillRect(0, 56, W, 24);
            // Janela azul
            ctx.fillStyle = '#0EA5E9';
            ctx.fillRect(18, 12, 24, 18);
            ctx.fillStyle = '#0F172A';
            ctx.fillRect(29, 12, 2, 18);
            ctx.fillRect(18, 20, 24, 2);
            // Bancada e monitor piscando
            ctx.fillStyle = '#78350F';
            ctx.fillRect(62, 42, 48, 18);
            ctx.fillStyle = '#334155';
            ctx.fillRect(70, 30, 16, 12);
            ctx.fillStyle = t % 30 < 18 ? '#38BDF8' : '#0284C7';
            ctx.fillRect(72, 32, 12, 8);
            // Engrenagem animada na parede
            const gx = 130;
            const gy = 26;
            ctx.fillStyle = '#F59E0B';
            ctx.fillRect(gx - 6, gy - 6, 12, 12);
            ctx.fillStyle = '#0F172A';
            ctx.fillRect(gx - 2, gy - 2, 4, 4);
            if (t % 16 < 8) {
              ctx.fillStyle = '#FBBF24';
              ctx.fillRect(gx - 8, gy - 1, 2, 2);
              ctx.fillRect(gx + 6, gy - 1, 2, 2);
              ctx.fillRect(gx - 1, gy - 8, 2, 2);
              ctx.fillRect(gx - 1, gy + 6, 2, 2);
            } else {
              ctx.fillStyle = '#FBBF24';
              ctx.fillRect(gx - 7, gy - 7, 2, 2);
              ctx.fillRect(gx + 5, gy - 7, 2, 2);
              ctx.fillRect(gx - 7, gy + 5, 2, 2);
              ctx.fillRect(gx + 5, gy + 5, 2, 2);
            }
            // Mestre acenando
            const bob = t % 24 < 12 ? 0 : -1;
            ctx.fillStyle = '#FED7AA';
            ctx.fillRect(42, 34 + bob, 10, 9);
            ctx.fillStyle = '#38BDF8';
            ctx.fillRect(42, 35 + bob, 10, 3);
            ctx.fillStyle = '#2563EB';
            ctx.fillRect(40, 43 + bob, 14, 14);
            // Braco acenando
            ctx.fillStyle = '#FED7AA';
            ctx.fillRect(36, (t % 20 < 10 ? 39 : 43) + bob, 4, 5);
          } else if (sceneIdx === 2) {
            // Cena 3: Robo entre sucatas com coracao/LED piscando e faiscas
            ctx.fillStyle = '#0A1914';
            ctx.fillRect(0, 0, W, H);
            ctx.fillStyle = '#143326';
            ctx.fillRect(0, 58, W, 22);
            // Sucatas ao redor
            ctx.fillStyle = '#475569';
            ctx.fillRect(24, 50, 18, 10);
            ctx.fillRect(114, 52, 20, 8);
            ctx.fillStyle = '#D97706';
            ctx.fillRect(36, 46, 8, 8);
            ctx.fillRect(108, 48, 7, 7);
            // Robo escolhido no centro
            const rx = 68;
            const ry = 36 + (t % 36 < 18 ? 0 : 1);
            ctx.fillStyle = '#38BDF8';
            ctx.fillRect(rx, ry, 24, 18);
            ctx.fillStyle = '#0F172A';
            ctx.fillRect(rx + 4, ry + 4, 16, 7);
            // Olhos piscando suavemente
            const pulse = Math.sin(t * 0.12) > 0;
            ctx.fillStyle = pulse ? '#38BDF8' : '#0EA5E9';
            ctx.fillRect(rx + 6, ry + 6, 4, 3);
            ctx.fillRect(rx + 14, ry + 6, 4, 3);
            // Antena e LED pulsante
            ctx.fillStyle = '#E2E8F0';
            ctx.fillRect(rx + 11, ry - 6, 2, 6);
            ctx.fillStyle = pulse ? '#FDE047' : '#78350F';
            ctx.fillRect(rx + 10, ry - 9, 4, 4);
            // Faiscas
            if (t % 18 < 9) {
              ctx.fillStyle = '#FDE047';
              ctx.fillRect(rx - 5, ry + 2, 2, 2);
              ctx.fillRect(rx + 27, ry + 6, 2, 2);
            }
          } else {
            // Cena 4: Roteiro animado (Heroi -> Engrenagem -> Portao -> Bau)
            ctx.fillStyle = '#0B1324';
            ctx.fillRect(0, 0, W, H);
            ctx.fillStyle = '#1E293B';
            ctx.fillRect(10, 56, 140, 12);
            // Passo animado do heroi da esquerda ate o bau
            const hx = 18 + ((t * 0.9) % 106);
            const hop = t % 12 < 6 ? 0 : -2;
            ctx.fillStyle = '#FDBA74';
            ctx.fillRect(Math.floor(hx), 36 + hop, 8, 8);
            ctx.fillStyle = '#38BDF8';
            ctx.fillRect(Math.floor(hx), 44 + hop, 8, 10);
            // Engrenagem dourada
            ctx.fillStyle = '#FACC15';
            ctx.fillRect(62, 42 + (t % 20 < 10 ? 0 : -2), 8, 8);
            // Bau de Energia
            ctx.fillStyle = '#B45309';
            ctx.fillRect(126, 42, 16, 14);
            ctx.fillStyle = '#FDE047';
            ctx.fillRect(132, 46, 4, 5);
            // Cristal Save Point
            ctx.fillStyle = t % 24 < 12 ? '#10B981' : '#34D399';
            ctx.fillRect(96, 38, 6, 12);
          }
        }
      }
      raf = window.requestAnimationFrame(draw);
    };

    raf = window.requestAnimationFrame(draw);
    return () => window.cancelAnimationFrame(raf);
  }, [sceneIdx]);

  function handleNext() {
    if (typedLen < cur.text.length) {
      setTypedLen(cur.text.length);
      return;
    }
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
        background: 'rgba(6, 10, 16, 0.88)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px',
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '660px',
          background: '#11161F',
          border: '2px solid #38BDF8',
          padding: '20px',
          color: '#E8EEF5',
          boxShadow: '0 20px 60px rgba(0,0,0,0.7)',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '8px',
            marginBottom: '12px',
          }}
        >
          <span className="mono-tag" style={{ color: '#38BDF8' }}>
            {cur.badge}
          </span>
          <button type="button" className="btn btn-secondary" onClick={onFinish}>
            Pular Prólogo ✕
          </button>
        </div>

        {/* Palco da Cutscene Pixel Art Animada */}
        <div
          style={{
            border: '2px solid #2C384C',
            background: '#070B14',
            marginBottom: '14px',
            overflow: 'hidden',
          }}
        >
          <canvas
            ref={canvasRef}
            width={160}
            height={80}
            style={{
              width: '100%',
              height: 'auto',
              display: 'block',
              imageRendering: 'pixelated',
            }}
          />
        </div>

        <h2 style={{ margin: '0 0 8px', fontSize: '1.3rem', color: '#FFFFFF' }}>{cur.title}</h2>
        <p
          onClick={() => setTypedLen(cur.text.length)}
          style={{
            margin: '0 0 12px',
            minHeight: '66px',
            lineHeight: 1.55,
            color: '#CBD5E1',
            cursor: 'pointer',
          }}
        >
          {cur.text.slice(0, typedLen)}
          {typedLen < cur.text.length && <span style={{ color: '#38BDF8' }}>▌</span>}
        </p>

        <div
          style={{
            padding: '10px 12px',
            background: 'rgba(56, 189, 248, 0.12)',
            borderLeft: '3px solid #38BDF8',
            fontSize: '0.88rem',
            marginBottom: '16px',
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
                  width: idx === sceneIdx ? '24px' : '10px',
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
              {typedLen < cur.text.length
                ? 'Mostrar Texto'
                : sceneIdx + 1 < scenes.length
                  ? 'Continuar →'
                  : '▶ Entrar na Oficina!'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
