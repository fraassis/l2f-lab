import React from 'react';
import { playPickupSound } from '../lib/sound';

export interface DecorItem {
  id: 'rug' | 'petbed' | 'lamp' | 'trophy';
  icon: string;
  name: string;
  costXp: number;
  desc: string;
}

export const WORKSHOP_DECORS: DecorItem[] = [
  { id: 'rug', icon: '🛸', name: 'Tapete Espacial', costXp: 50, desc: 'Um tapete azul brilhante no centro da Oficina!' },
  { id: 'petbed', icon: '🛏️', name: 'Caminha do Robô', costXp: 75, desc: 'Um cantinho aconchegante para o robô descansar.' },
  { id: 'lamp', icon: '💡', name: 'Luminária Neon', costXp: 100, desc: 'Ilumina a oficina com luz quente!' },
  { id: 'trophy', icon: '🏆', name: 'Troféu L²F', costXp: 150, desc: 'Troféu dourado da dupla na bancada!' },
];

interface WorkshopDecorModalProps {
  xp: number;
  unlockedIds: string[];
  soundOn: boolean;
  onToggleDecor: (id: string) => void;
  onClose: () => void;
}

export const WorkshopDecorModal: React.FC<WorkshopDecorModalProps> = ({
  xp,
  unlockedIds,
  soundOn,
  onToggleDecor,
  onClose,
}) => {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Decorar Oficina Viva"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 1200,
        background: 'rgba(6, 10, 16, 0.84)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px',
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '580px',
          background: '#11161F',
          border: '2px solid #38BDF8',
          padding: '22px',
          color: '#E8EEF5',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
          <div>
            <span className="mono-tag" style={{ color: '#38BDF8' }}>
              OFICINA VIVA · {xp} ★ CONQUISTADAS
            </span>
            <h2 style={{ margin: '4px 0 0', fontSize: '1.25rem' }}>🛋️ Decorar sua Oficina</h2>
          </div>
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Fechar ✕
          </button>
        </div>

        <p style={{ margin: '0 0 14px', fontSize: '0.9rem', color: '#9AA8BC' }}>
          Suas estrelas (★) conquistadas nas missões liberam móveis e enfeites para deixar a Oficina com a cara da dupla (sem gastar seu nível!).
        </p>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: '10px' }}>
          {WORKSHOP_DECORS.map((item) => {
            const canUnlock = xp >= item.costXp;
            const active = unlockedIds.includes(item.id);
            return (
              <div
                key={item.id}
                style={{
                  padding: '12px',
                  background: '#0A0D12',
                  border: active ? '2px solid #10B981' : '1px solid #2C384C',
                }}
              >
                <div style={{ fontSize: '1.6rem', marginBottom: '4px' }}>{item.icon}</div>
                <strong style={{ display: 'block', marginBottom: '4px' }}>{item.name}</strong>
                <p style={{ margin: '0 0 10px', fontSize: '0.82rem', color: '#9AA8BC' }}>{item.desc}</p>
                <button
                  type="button"
                  className={`btn ${active ? 'btn-primary' : 'btn-secondary'}`}
                  disabled={!canUnlock}
                  onClick={() => {
                    playPickupSound(soundOn);
                    onToggleDecor(item.id);
                  }}
                >
                  {!canUnlock
                    ? `Precisa de ${item.costXp} ★`
                    : active
                      ? '✅ Na Oficina (Remover)'
                      : `✨ Colocar na Oficina (${item.costXp} ★)`}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
