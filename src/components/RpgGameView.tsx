import React, { useEffect, useRef, useState } from 'react';
import Phaser from 'phaser';
import { AnimalDef, CHAPTERS, ChapterDef } from '../data/story';
import { RpgInteractEvent, RpgScene } from '../game/RpgScene';
import { AvatarConfig } from '../types';
import { RpgDialogBox } from './RpgDialogBox';

interface RpgGameViewProps {
  animal: AnimalDef;
  robotName: string;
  robotColor: string;
  avatar: AvatarConfig;
  completedKeys: string[];
  soundOn: boolean;
  onSelectChapter: (ch: ChapterDef) => void;
  onSavePoint: () => void;
}

interface DialogState {
  speaker: string;
  portrait: string;
  text: string;
  actionLabel?: string;
  chapterToOpen?: ChapterDef;
}

export const RpgGameView: React.FC<RpgGameViewProps> = ({
  animal,
  robotName,
  robotColor,
  avatar,
  completedKeys,
  soundOn,
  onSelectChapter,
  onSavePoint,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const sceneRef = useRef<RpgScene | null>(null);

  const [nearby, setNearby] = useState<RpgInteractEvent | null>(null);
  const [dialog, setDialog] = useState<DialogState | null>(null);

  const animalAwake = completedKeys.includes('cap1_robo');
  const bridgeOpen = completedKeys.includes('cap2_binario');
  const logicDone = completedKeys.includes('cap3_logica');
  const pixelDone = completedKeys.includes('cap4_pixels');

  const nextHint = !animalAwake
    ? '🎯 Missão atual: Pegue a Célula de Energia no Baú da Oficina (esquerda)!'
    : !bridgeOpen
      ? '🎯 Missão atual: Vá para Leste e acione o Painel da Ponte (0/1)!'
      : !logicDone
        ? '🎯 Missão atual: Atravesse a ponte e acesse o Terminal Lógico!'
        : !pixelDone
          ? '🎯 Missão atual: Desenhe a bandeira na Fábrica de Pixels!'
          : '🏆 Todas as 4 peças ativas! Explore o mapa ou leia o Diário!';

  useEffect(() => {
    if (!containerRef.current) return;

    const scene = new RpgScene({
      robotColor,
      animalType: animal.type,
      avatar,
      bridgeOpen,
      animalAwake,
      onNearbyChange: (ev) => setNearby(ev),
      onInteract: (ev) => handleInteract(ev),
    });
    sceneRef.current = scene;

    const game = new Phaser.Game({
      type: Phaser.AUTO,
      parent: containerRef.current,
      width: 640,
      height: 384,
      pixelArt: true,
      backgroundColor: '#0A0D12',
      scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH,
      },
      scene: [scene],
    });

    return () => {
      sceneRef.current = null;
      game.destroy(true);
    };
    // Recria apenas se mudar o animal, cor ou avatar
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [animal.type, robotColor, avatar]);

  useEffect(() => {
    sceneRef.current?.updateWorldState(bridgeOpen, animalAwake);
  }, [bridgeOpen, animalAwake]);

  function handleInteract(ev: RpgInteractEvent) {
    if (ev.id === 'master') {
      setDialog({
        speaker: 'Mestre da Oficina',
        portrait: '🧑‍🔧',
        text: `Bem-vindo à Oficina L²F! Procure o baú aqui perto para pegar a Célula de Energia, depois vá ao Norte acordar o ${animal.label} (${robotName}) e abra a Ponte dos 0 e 1 a Leste!`,
      });
    } else if (ev.id === 'save_point') {
      onSavePoint();
      setDialog({
        speaker: 'Ponto de Salvamento (Save Point)',
        portrait: '✨',
        text: 'Progresso guardado com segurança! Nos jogos, chamamos isso de Save Point ("ponto de salvamento"): assim você nunca perde suas conquistas.',
      });
    } else if (ev.id === 'chest_energy') {
      const ch = CHAPTERS[0];
      setDialog({
        speaker: 'Baú da Oficina',
        portrait: '🔋',
        text: `${ch.techFact[0]} Complete o desafio de sequência para ativar a Célula de Energia e acordar ${robotName}!`,
        actionLabel: 'Abrir Desafio da Energia →',
        chapterToOpen: ch,
      });
    } else if (ev.id === 'animal_bot') {
      setDialog({
        speaker: robotName,
        portrait: animal.icon,
        text: animalAwake
          ? `${robotName} está ativo e seguindo você pela aventura!`
          : `${animal.startStory} Pegue a Célula de Energia no baú da oficina para acordá-lo!`,
      });
    } else if (ev.id === 'bridge_panel') {
      const ch = CHAPTERS[1];
      setDialog({
        speaker: 'Painel da Ponte Levadiça',
        portrait: '💡',
        text: `${ch.techFact[0]} Resolva o código 0 e 1 das lâmpadas para baixar a ponte e atravessar o rio!`,
        actionLabel: 'Acionar Alavancas 0/1 →',
        chapterToOpen: ch,
      });
    } else if (ev.id === 'logic_terminal') {
      const ch = CHAPTERS[2];
      setDialog({
        speaker: 'Terminal Lógico',
        portrait: '🧭',
        text: `${ch.techFact[1]} Resolva os desafios de lógica e uso de computador para calibrar o sensor!`,
        actionLabel: 'Acessar Terminal →',
        chapterToOpen: ch,
      });
    } else if (ev.id === 'pixel_terminal') {
      const ch = CHAPTERS[3];
      setDialog({
        speaker: 'Fábrica de Pixels',
        portrait: '🎨',
        text: `${ch.techFact[0]} Desenhe a bandeira da dupla em 0 e 1 para completar o visor do ${robotName}!`,
        actionLabel: 'Abrir Matriz de Pixels →',
        chapterToOpen: ch,
      });
    }
  }

  function setDir(dx: number, dy: number) {
    sceneRef.current?.setTouchDir(dx, dy);
  }

  return (
    <div className="rpg-shell">
      <div className="rpg-topbar-hint">
        <span className="mono-tag">{nextHint}</span>
        <span className="mono-tag">
          {animalAwake ? `${animal.icon} ${robotName} SEGUINDO VOCÊ` : `${animal.icon} ${robotName} COM FAÍSCAS`} · {bridgeOpen ? 'PONTE ABERTA' : 'PONTE TRAVADA'}
        </span>
      </div>

      <div className="rpg-stage-wrap">
        <div ref={containerRef} className="phaser-mount" />
      </div>

      {/* Controles RPG (Teclado ou Touch para Celular/Tablet) */}
      <div className="rpg-controls-bar">
        <div className="rpg-dpad" aria-label="Direcional">
          <button
            type="button"
            className="cmd-btn"
            onPointerDown={() => setDir(-1, 0)}
            onPointerUp={() => setDir(0, 0)}
            onPointerLeave={() => setDir(0, 0)}
          >
            ⬅️
          </button>
          <button
            type="button"
            className="cmd-btn"
            onPointerDown={() => setDir(0, -1)}
            onPointerUp={() => setDir(0, 0)}
            onPointerLeave={() => setDir(0, 0)}
          >
            ⬆️
          </button>
          <button
            type="button"
            className="cmd-btn"
            onPointerDown={() => setDir(0, 1)}
            onPointerUp={() => setDir(0, 0)}
            onPointerLeave={() => setDir(0, 0)}
          >
            ⬇️
          </button>
          <button
            type="button"
            className="cmd-btn"
            onPointerDown={() => setDir(1, 0)}
            onPointerUp={() => setDir(0, 0)}
            onPointerLeave={() => setDir(0, 0)}
          >
            ➡️
          </button>
        </div>

        <button
          type="button"
          className={`btn ${nearby ? 'btn-primary' : 'btn-secondary'}`}
          disabled={!nearby}
          onClick={() => sceneRef.current?.triggerInteract()}
        >
          {nearby ? `[A] ${nearby.label}` : 'Aproxime-se de um NPC, Baú ou Painel'}
        </button>
      </div>

      {dialog && (
        <RpgDialogBox
          speaker={dialog.speaker}
          portrait={dialog.portrait}
          text={dialog.text}
          soundOn={soundOn}
          actionLabel={dialog.actionLabel}
          onAction={
            dialog.chapterToOpen
              ? () => {
                  const ch = dialog.chapterToOpen!;
                  setDialog(null);
                  onSelectChapter(ch);
                }
              : undefined
          }
          onClose={() => setDialog(null)}
        />
      )}
    </div>
  );
};
