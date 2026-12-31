import React, { useEffect, useRef, useState } from 'react';
import { ANIMALS, ROBOT_COLORS } from '../data/story';
import { AvatarDir, HAIR_COLORS, OUTFIT_COLORS, SKIN_TONES, drawIllustratedAvatarFrame } from '../game/avatarPainter';
import { AnimalType, AvatarConfig, BackpackStyle, EyeStyle, HairStyle, HatStyle, OutfitStyle } from '../types';

interface AvatarCreatorProps {
  name: string;
  robotName: string;
  robotColor: string;
  animalType: AnimalType;
  avatar: AvatarConfig;
  onNameChange: (v: string) => void;
  onRobotNameChange: (v: string) => void;
  onRobotColorChange: (v: string) => void;
  onAnimalChange: (t: AnimalType) => void;
  onAvatarChange: (next: AvatarConfig) => void;
  onSave: (e: React.FormEvent) => void;
}

const HAIR_STYLES: { id: HairStyle; label: string }[] = [
  { id: 'short', label: 'Curto' },
  { id: 'spiky', label: 'Espetado' },
  { id: 'long', label: 'Longo' },
  { id: 'curly', label: 'Cacheado' },
  { id: 'ponytail', label: 'Rabo' },
];

const HAT_STYLES: { id: HatStyle; label: string }[] = [
  { id: 'none', label: 'Nenhum' },
  { id: 'cap', label: '🧢 Boné' },
  { id: 'headphones', label: '🎧 Fones' },
  { id: 'crown', label: '👑 Coroa' },
  { id: 'visor', label: '🤖 Visor' },
  { id: 'star', label: '⭐ Estrela' },
];

const EYE_STYLES: { id: EyeStyle; label: string }[] = [
  { id: 'happy', label: '😊 Brilhante' },
  { id: 'star', label: '🤩 Estrela' },
  { id: 'wink', label: '😉 Piscando' },
  { id: 'cool', label: '😎 Descolado' },
];

const OUTFIT_STYLES: { id: OutfitStyle; label: string }[] = [
  { id: 'hoodie', label: '🧥 Moletom' },
  { id: 'jacket', label: '⚡ Jaqueta L²F' },
  { id: 'overalls', label: '👖 Jardineira' },
  { id: 'tshirt', label: '👕 Camiseta' },
];

const BACKPACK_STYLES: { id: BackpackStyle; label: string }[] = [
  { id: 'none', label: 'Nenhuma' },
  { id: 'jetpack', label: '🚀 Jetpack' },
  { id: 'cape', label: '🦸 Capa' },
  { id: 'wings', label: '🦋 Asinhas' },
];

export const AvatarCreator: React.FC<AvatarCreatorProps> = ({
  name,
  robotName,
  robotColor,
  animalType,
  avatar,
  onNameChange,
  onRobotNameChange,
  onRobotColorChange,
  onAnimalChange,
  onAvatarChange,
  onSave,
}) => {
  const previewRef = useRef<HTMLCanvasElement | null>(null);
  const [previewDir, setPreviewDir] = useState<AvatarDir>('down');

  useEffect(() => {
    let idx = 0;
    const seq: (0 | 1 | 2)[] = [0, 1, 0, 2];
    const render = () => {
      const canvas = previewRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.imageSmoothingEnabled = true;
      drawIllustratedAvatarFrame(ctx, avatar, seq[idx % seq.length], 192, previewDir);
    };
    render();
    const timer = window.setInterval(() => {
      idx += 1;
      render();
    }, 240);
    return () => window.clearInterval(timer);
  }, [avatar, previewDir]);

  function randomize() {
    const pick = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];
    onAvatarChange({
      skin: pick(SKIN_TONES).hex,
      hairStyle: pick(HAIR_STYLES).id,
      hairColor: pick(HAIR_COLORS).hex,
      outfitColor: pick(OUTFIT_COLORS).hex,
      hat: pick(HAT_STYLES).id,
      glasses: Math.random() > 0.65,
      eyeStyle: pick(EYE_STYLES).id,
      outfitStyle: pick(OUTFIT_STYLES).id,
      backpack: pick(BACKPACK_STYLES).id,
    });
  }

  return (
    <form className="avatar-studio" onSubmit={onSave}>
      <div className="avatar-preview-col">
        <p className="eyebrow">ESTÚDIO DE AVATAR</p>
        <h2 style={{ margin: '0 0 14px' }}>Monte Seu Personagem</h2>

        <div className="avatar-stage">
          <canvas ref={previewRef} width={192} height={192} className="avatar-canvas" />
        </div>

        <div className="pill-row" style={{ marginTop: 10, justifyContent: 'center' }}>
          {(
            [
              { d: 'down', l: 'Frente' },
              { d: 'left', l: 'Lado' },
              { d: 'up', l: 'Costas' },
            ] as const
          ).map((item) => (
            <button
              key={item.d}
              type="button"
              className={`tab-pill ${previewDir === item.d ? 'is-active' : ''}`}
              onClick={() => setPreviewDir(item.d)}
            >
              {item.l}
            </button>
          ))}
        </div>

        <button type="button" className="btn btn-secondary" style={{ width: '100%', marginTop: 12 }} onClick={randomize}>
          🎲 Sortear Visual
        </button>

        <label className="field-label" htmlFor="exp-name">Nome do Explorador</label>
        <input
          id="exp-name"
          className="field-input"
          maxLength={40}
          required
          value={name}
          onChange={(e) => onNameChange(e.target.value)}
        />

        <label className="field-label" htmlFor="rob-name">Nome do Animal Robô</label>
        <input
          id="rob-name"
          className="field-input"
          maxLength={24}
          required
          value={robotName}
          onChange={(e) => onRobotNameChange(e.target.value)}
        />

        <span className="field-label">Cor do Robô</span>
        <div className="color-dots">
          {ROBOT_COLORS.map((c) => (
            <button
              key={c.hex}
              type="button"
              title={c.name}
              className={`color-dot ${robotColor === c.hex ? 'is-active' : ''}`}
              style={{ backgroundColor: c.hex }}
              onClick={() => onRobotColorChange(c.hex)}
            />
          ))}
        </div>
      </div>

      <div className="avatar-controls-col">
        <span className="field-label" style={{ marginTop: 0 }}>Tom de Pele</span>
        <div className="color-dots">
          {SKIN_TONES.map((s) => (
            <button
              key={s.hex}
              type="button"
              title={s.name}
              className={`color-dot ${avatar.skin === s.hex ? 'is-active' : ''}`}
              style={{ backgroundColor: s.hex }}
              onClick={() => onAvatarChange({ ...avatar, skin: s.hex })}
            />
          ))}
        </div>

        <span className="field-label">Estilo de Cabelo</span>
        <div className="pill-row">
          {HAIR_STYLES.map((h) => (
            <button
              key={h.id}
              type="button"
              className={`tab-pill ${avatar.hairStyle === h.id ? 'is-active' : ''}`}
              onClick={() => onAvatarChange({ ...avatar, hairStyle: h.id })}
            >
              {h.label}
            </button>
          ))}
        </div>

        <span className="field-label">Cor do Cabelo</span>
        <div className="color-dots">
          {HAIR_COLORS.map((c) => (
            <button
              key={c.hex}
              type="button"
              title={c.name}
              className={`color-dot ${avatar.hairColor === c.hex ? 'is-active' : ''}`}
              style={{ backgroundColor: c.hex }}
              onClick={() => onAvatarChange({ ...avatar, hairColor: c.hex })}
            />
          ))}
        </div>

        <span className="field-label">Olhos & Expressão</span>
        <div className="pill-row">
          {EYE_STYLES.map((e) => (
            <button
              key={e.id}
              type="button"
              className={`tab-pill ${(avatar.eyeStyle || 'happy') === e.id ? 'is-active' : ''}`}
              onClick={() => onAvatarChange({ ...avatar, eyeStyle: e.id })}
            >
              {e.label}
            </button>
          ))}
        </div>

        <span className="field-label">Estilo da Roupa</span>
        <div className="pill-row">
          {OUTFIT_STYLES.map((o) => (
            <button
              key={o.id}
              type="button"
              className={`tab-pill ${(avatar.outfitStyle || 'hoodie') === o.id ? 'is-active' : ''}`}
              onClick={() => onAvatarChange({ ...avatar, outfitStyle: o.id })}
            >
              {o.label}
            </button>
          ))}
        </div>

        <span className="field-label">Cor da Roupa</span>
        <div className="color-dots">
          {OUTFIT_COLORS.map((c) => (
            <button
              key={c.hex}
              type="button"
              title={c.name}
              className={`color-dot ${avatar.outfitColor === c.hex ? 'is-active' : ''}`}
              style={{ backgroundColor: c.hex }}
              onClick={() => onAvatarChange({ ...avatar, outfitColor: c.hex })}
            />
          ))}
        </div>

        <span className="field-label">Chapéu / Capacete</span>
        <div className="pill-row">
          {HAT_STYLES.map((h) => (
            <button
              key={h.id}
              type="button"
              className={`tab-pill ${avatar.hat === h.id ? 'is-active' : ''}`}
              onClick={() => onAvatarChange({ ...avatar, hat: h.id })}
            >
              {h.label}
            </button>
          ))}
        </div>

        <span className="field-label">Mochila / Capa</span>
        <div className="pill-row">
          {BACKPACK_STYLES.map((b) => (
            <button
              key={b.id}
              type="button"
              className={`tab-pill ${(avatar.backpack || 'none') === b.id ? 'is-active' : ''}`}
              onClick={() => onAvatarChange({ ...avatar, backpack: b.id })}
            >
              {b.label}
            </button>
          ))}
        </div>

        <span className="field-label">Óculos</span>
        <div className="pill-row">
          <button
            type="button"
            className={`tab-pill ${!avatar.glasses ? 'is-active' : ''}`}
            onClick={() => onAvatarChange({ ...avatar, glasses: false })}
          >
            Sem Óculos
          </button>
          <button
            type="button"
            className={`tab-pill ${avatar.glasses ? 'is-active' : ''}`}
            onClick={() => onAvatarChange({ ...avatar, glasses: true })}
          >
            🕶️ Com Óculos
          </button>
        </div>

        <span className="field-label">Animal Robótico Companheiro (Início da História)</span>
        <div className="animal-grid">
          {ANIMALS.map((a) => (
            <button
              key={a.type}
              type="button"
              className={`animal-card ${animalType === a.type ? 'is-selected' : ''}`}
              onClick={() => onAnimalChange(a.type)}
            >
              <span style={{ fontSize: '1.35rem', marginRight: 6 }}>{a.icon}</span>
              <strong>{a.label}</strong>
              <div className="muted-hint" style={{ fontSize: '0.72rem' }}>{a.biomeName}</div>
            </button>
          ))}
        </div>

        <div className="action-row" style={{ marginTop: 20, justifyContent: 'flex-start' }}>
          <button type="submit" className="btn btn-primary">
            Salvar Personagem e Jogar →
          </button>
        </div>
      </div>
    </form>
  );
};
