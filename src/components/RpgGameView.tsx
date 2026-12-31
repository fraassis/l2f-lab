import React, { useEffect, useRef, useState } from 'react';
import Phaser from 'phaser';
import { RealtimeChannel } from '@supabase/supabase-js';
import { AnimalDef, CHAPTERS, ChapterDef, SUB_ITEMS } from '../data/story';
import { RpgInteractEvent, RpgScene } from '../game/RpgScene';
import { WorldZone } from '../game/mapData';
import { formatSessionTimer, getNextMissionHint, isEpisode2Unlocked, isEpisode3Unlocked } from '../game/episodeEngine';
import { AvatarDir } from '../game/avatarPainter';
import {
  playDoorOpenSound,
  playInteractSound,
  playPickupSound,
  playTone,
  startAmbientMusic,
  stopAmbientMusic,
} from '../lib/sound';
import { supabase } from '../lib/supabase';
import { AvatarConfig } from '../types';
import { PrologueModal } from './PrologueModal';
import { RpgDialogBox } from './RpgDialogBox';
import { VirtualJoystick } from './VirtualJoystick';
import { WorkshopDecorModal } from './WorkshopDecorModal';

interface RpgGameViewProps {
  explorerName: string;
  xp: number;
  animal: AnimalDef;
  robotName: string;
  robotColor: string;
  avatar: AvatarConfig;
  completedKeys: string[];
  collectedSubs: string[];
  soundOn: boolean;
  onSelectChapter: (ch: ChapterDef) => void;
  onCollectSubItem: (subKey: string, xp: number) => void;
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
  explorerName,
  xp,
  animal,
  robotName,
  robotColor,
  avatar,
  completedKeys,
  collectedSubs,
  soundOn,
  onSelectChapter,
  onCollectSubItem,
  onSavePoint,
}) => {
  const shellRef = useRef<HTMLDivElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const sceneRef = useRef<RpgScene | null>(null);
  const channelRef = useRef<RealtimeChannel | null>(null);
  const myPeerIdRef = useRef<string>(crypto.randomUUID());

  const [nearby, setNearby] = useState<RpgInteractEvent | null>(null);
  const [dialog, setDialog] = useState<DialogState | null>(null);
  const [showPrologue, setShowPrologue] = useState<boolean>(
    () => completedKeys.length === 0 && collectedSubs.length === 0
  );
  const [showDecor, setShowDecor] = useState(false);
  const [decorIds, setDecorIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(`l2f_decor_${explorerName}`);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });
  const [showTouchPad, setShowTouchPad] = useState<boolean>(() =>
    typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches
  );
  const [musicOn, setMusicOn] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [sessionSecs, setSessionSecs] = useState(0);
  const [currentZone, setCurrentZone] = useState<WorldZone>('oficina');

  const [coopEnabled, setCoopEnabled] = useState(false);
  const [roomCode, setRoomCode] = useState('OFICINA-01');
  const [peersOnline, setPeersOnline] = useState(0);

  useEffect(() => {
    const t = window.setInterval(() => setSessionSecs((s) => s + 1), 1000);
    return () => window.clearInterval(t);
  }, []);

  useEffect(() => {
    sceneRef.current?.setReducedMotion(reducedMotion);
  }, [reducedMotion]);

  useEffect(() => {
    sceneRef.current?.setDecorIds(decorIds);
    try {
      localStorage.setItem(`l2f_decor_${explorerName}`, JSON.stringify(decorIds));
    } catch {
      // noop
    }
  }, [decorIds, explorerName]);

  useEffect(() => {
    if (musicOn) startAmbientMusic();
    else stopAmbientMusic();
    return () => stopAmbientMusic();
  }, [musicOn]);

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  function toggleFullscreen() {
    const el = shellRef.current;
    if (!el) return;
    if (!document.fullscreenElement) {
      el.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }

  const animalAwake = completedKeys.includes('cap1_robo');
  const bridgeOpen = completedKeys.includes('cap2_binario');
  const ep2Open = isEpisode2Unlocked(completedKeys);
  const ep3Open = isEpisode3Unlocked(completedKeys);
  const caveGateOpen = completedKeys.includes('cap7_coop_gate');

  const nextHint = getNextMissionHint(completedKeys);

  useEffect(() => {
    if (!coopEnabled || !supabase) {
      if (channelRef.current && supabase) {
        supabase.removeChannel(channelRef.current);
        channelRef.current = null;
      }
      setPeersOnline(0);
      sceneRef.current?.updateRemotePlayer(null);
      return;
    }

    const cleanRoom = roomCode.trim().toUpperCase() || 'OFICINA-01';
    const myId = myPeerIdRef.current;
    const ch = supabase.channel(`l2f-coop:${cleanRoom}`, {
      config: { presence: { key: myId } },
    });
    channelRef.current = ch;

    ch.on('presence', { event: 'sync' }, () => {
      const state = ch.presenceState();
      const ids = Object.keys(state);
      const others = ids.filter((id) => id !== myId);
      setPeersOnline(others.length);
      if (others.length === 0) {
        sceneRef.current?.updateRemotePlayer(null);
      }
    });

    ch.on('broadcast', { event: 'pos' }, ({ payload }) => {
      if (!payload || payload.peerId === myId) return;
      sceneRef.current?.updateRemotePlayer({
        name: payload.name || 'Parceiro',
        x: payload.x,
        y: payload.y,
        dir: payload.dir as AvatarDir,
        moving: Boolean(payload.moving),
        zone: payload.zone,
        avatar: payload.avatar,
      });
    });

    ch.on('broadcast', { event: 'emote' }, ({ payload }) => {
      if (!payload || payload.peerId === myId) return;
      playTone(620, 90, soundOn);
      sceneRef.current?.showEmote('remote', payload.emoji);
    });

    ch.subscribe(async (status) => {
      if (status === 'SUBSCRIBED') {
        await ch.track({ name: explorerName, joined_at: Date.now() });
        ch.send({
          type: 'broadcast',
          event: 'pos',
          payload: {
            peerId: myId,
            name: explorerName,
            x: 88,
            y: 120,
            dir: 'down',
            moving: false,
            avatar,
          },
        });
      }
    });

    return () => {
      supabase?.removeChannel(ch);
      channelRef.current = null;
    };
  }, [coopEnabled, roomCode, explorerName, avatar, soundOn]);

  useEffect(() => {
    if (!containerRef.current) return;

    const scene = new RpgScene({
      robotColor,
      animalType: animal.type,
      avatar,
      bridgeOpen,
      animalAwake,
      ep2Open,
      ep3Open,
      caveGateOpen,
      collectedSubs,
      decorIds,
      reducedMotion,
      onNearbyChange: (ev) => setNearby(ev),
      onInteract: (ev) => handleInteract(ev),
      onZoneChange: (z) => setCurrentZone(z),
      onMoveEmit: (st) => {
        channelRef.current?.send({
          type: 'broadcast',
          event: 'pos',
          payload: {
            peerId: myPeerIdRef.current,
            name: explorerName,
            x: st.x,
            y: st.y,
            dir: st.dir,
            moving: st.moving,
            zone: st.zone,
            avatar,
          },
        });
      },
    });
    sceneRef.current = scene;

    const game = new Phaser.Game({
      type: Phaser.AUTO,
      parent: containerRef.current,
      width: 960,
      height: 576,
      pixelArt: false,
      antialias: true,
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
    sceneRef.current?.updateWorldState(bridgeOpen, animalAwake, collectedSubs, ep2Open, ep3Open, caveGateOpen);
  }, [bridgeOpen, animalAwake, collectedSubs, ep2Open, ep3Open, caveGateOpen]);

  function handleInteract(ev: RpgInteractEvent) {
    if (ev.id.startsWith('sub_')) {
      const item = SUB_ITEMS.find((s) => s.key === ev.id);
      if (item && !collectedSubs.includes(item.key)) {
        const wasFirstSub = collectedSubs.length === 0 && !animalAwake;
        if (wasFirstSub) playDoorOpenSound(soundOn);
        else playPickupSound(soundOn);
        sceneRef.current?.playCollectFeedback(item.key, `+${item.xp} ★`);
        onCollectSubItem(item.key, item.xp);
        setDialog({
          speaker: `Sub-quest · ${item.icon} ${item.name}`,
          portrait: item.icon,
          text: `Você encontrou ${item.name} (+${item.xp} ★)! ${item.fact} (O portão da Oficina agora está liberado!)`,
        });
      }
      return;
    }

    playInteractSound(soundOn);

    if (ev.id === 'master') {
      setDialog({
        speaker: 'Mestre da Oficina',
        portrait: '🧑‍🔧',
        text: `Bem-vindo à Oficina de Sucatas L²F! Colete uma peça brilhando para abrir o portão, pegue a Célula de Energia no baú e traga o ${animal.label} (${robotName}) de volta à vida!`,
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
    } else if (ev.id === 'portal_to_vila') {
      if (!ep2Open) {
        const doneCount = ['cap1_robo', 'cap2_binario', 'cap3_logica', 'cap4_pixels'].filter((k) =>
          completedKeys.includes(k)
        ).length;
        setDialog({
          speaker: 'Portal Leste · Vila das Engrenagens',
          portrait: '🌀',
          text: `Este portal leva para o Episódio 2 (Vila das Engrenagens)! Complete as 4 peças do Episódio 1 primeiro (${doneCount}/4 prontas).`,
        });
      } else {
        playDoorOpenSound(soundOn);
        sceneRef.current?.switchZone('vila');
        setDialog({
          speaker: 'Episódio 2 · Vila das Engrenagens',
          portrait: '🏘️',
          text: 'Bem-vindos à Vila das Engrenagens! Os Bugs desligaram a Fonte da Praça e o Moinho de Energia. Conversem com a Guardiã e com a Coruja-Byte!',
        });
      }
    } else if (ev.id === 'portal_to_oficina') {
      playDoorOpenSound(soundOn);
      sceneRef.current?.switchZone('oficina');
    } else if (ev.id === 'village_guardian') {
      setDialog({
        speaker: 'Guardiã da Vila',
        portrait: '🧑‍🌾',
        text: `Que alegria ver você e ${robotName}! Uns insetos digitais chamados Bugs travaram nossa Fonte de Água (no centro da praça) e o Moinho dos Loops (ao norte). Podem ajudar?`,
      });
    } else if (ev.id === 'owl_bot') {
      setDialog({
        speaker: 'Coruja-Byte',
        portrait: '🦉',
        text: 'Uhuu! Eu sou a Coruja-Byte, guardiã dos livros da Vila! Dica: na Fonte você vai praticar Debug (caçar erros), e no Moinho vai usar Loops (repetições inteligentes)!',
      });
    } else if (ev.id === 'fountain_debug') {
      const ch = CHAPTERS[4];
      setDialog({
        speaker: 'Fonte da Vila · Caça aos Bugs',
        portrait: '🐞',
        text: `${ch.techFact[0]} Encontre e conserte os 3 Bugs para a água limpa voltar a correr!`,
        actionLabel: 'Caçar Bugs (Debug) →',
        chapterToOpen: ch,
      });
    } else if (ev.id === 'windmill_loops') {
      const ch = CHAPTERS[5];
      setDialog({
        speaker: 'Moinho dos Loops',
        portrait: '🔁',
        text: `${ch.techFact[0]} Use um único bloco de repetição para guiar ${robotName} até o gerador!`,
        actionLabel: 'Programar Loop →',
        chapterToOpen: ch,
      });
    } else if (ev.id === 'portal_to_caverna') {
      if (!ep3Open) {
        setDialog({
          speaker: 'Portal da Caverna · Episódio 3',
          portrait: '⚡',
          text: 'Complete a Missão 5 (Fonte) e a Missão 6 (Moinho) na Vila para energizar o Portal da Caverna dos Bugs!',
        });
      } else {
        playDoorOpenSound(soundOn);
        sceneRef.current?.switchZone('caverna');
        setDialog({
          speaker: 'Episódio 3 · Caverna dos Bugs',
          portrait: '🦊',
          text: 'Bem-vindos à Caverna dos Bugs! Aqui há placas de pressão Co-op (A e B) e o Grande Núcleo do Megabug. Conversem com a Raposa-Pixel!',
        });
      }
    } else if (ev.id === 'portal_caverna_to_vila') {
      playDoorOpenSound(soundOn);
      sceneRef.current?.switchZone('vila');
    } else if (ev.id === 'fox_bot') {
      setDialog({
        speaker: 'Raposa-Pixel',
        portrait: '🦊',
        text: 'Olá, dupla! A barreira da caverna usa uma Porta Lógica E (AND): em Co-op, um pisa no botão de cima e o outro no de baixo, ou resolvam o Terminal da Porta Dupla!',
      });
    } else if (ev.id === 'coop_gate_terminal') {
      const ch = CHAPTERS[6];
      setDialog({
        speaker: 'Porta Dupla E / OU',
        portrait: '⚡',
        text: `${ch.techFact[0]} Resolva as travas lógicas para abrir a câmara do Grande Núcleo!`,
        actionLabel: 'Abrir Portas E / OU →',
        chapterToOpen: ch,
      });
    } else if (ev.id === 'megabug_core') {
      const ch = CHAPTERS[7];
      setDialog({
        speaker: 'Grande Núcleo · Megabug',
        portrait: '👑',
        text: `${ch.techFact[0]} Chegou a hora de juntar Binário, Loop e Debug para reprogramar o Megabug!`,
        actionLabel: 'Reprogramar Megabug →',
        chapterToOpen: ch,
      });
    }
  }

  function setDir(dx: number, dy: number) {
    sceneRef.current?.setTouchDir(dx, dy);
  }

  return (
    <div ref={shellRef} className="rpg-shell">
      <div className="rpg-topbar-hint">
        <span className="mono-tag">
          {currentZone === 'caverna' ? '💎 CAVERNA · ' : currentZone === 'vila' ? '🏘️ VILA · ' : '🔧 OFICINA · '}
          {nextHint}
        </span>
        <div className="rpg-quick-tools">
          {supabase && (
            <>
              <input
                id="coop-room-code"
                name="coopRoomCode"
                type="text"
                className="coop-room-input"
                value={roomCode}
                maxLength={16}
                disabled={coopEnabled}
                onChange={(e) => setRoomCode(e.target.value)}
                aria-label="Código da Sala Co-op"
                title="Código da Sala Co-op"
              />
              <button
                type="button"
                className={`btn ${coopEnabled ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setCoopEnabled((c) => !c)}
              >
                {coopEnabled
                  ? peersOnline > 0
                    ? `🟢 Co-op (${peersOnline + 1})`
                    : '🟡 Aguardando...'
                  : '🤝 Co-op'}
              </button>
            </>
          )}
          <button
            type="button"
            className={`btn ${musicOn ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setMusicOn((m) => !m)}
          >
            {musicOn ? '🎵 Música: ON' : '🎵 Música'}
          </button>
          <button
            type="button"
            className={`btn ${showTouchPad ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setShowTouchPad((s) => !s)}
          >
            {showTouchPad ? '🕹️ Controle: ON' : '🕹️ Controle'}
          </button>
          <button
            type="button"
            className={`btn ${reducedMotion ? 'btn-secondary' : 'btn-primary'}`}
            onClick={() => setReducedMotion((r) => !r)}
            title="Ativar ou reduzir tremores e flashes visuais"
          >
            {reducedMotion ? '✨ Efeitos: Suave' : '✨ Efeitos: ON'}
          </button>
          <span
            className="mono-tag"
            title={
              sessionSecs >= 1200
                ? 'Pausa saudável recomendada: beba água e descanse os olhos!'
                : 'Tempo da sessão atual (pausa recomendada a cada 20 min)'
            }
          >
            {sessionSecs >= 1200 ? `💧 ${formatSessionTimer(sessionSecs)} · Pausa` : `⏱️ ${formatSessionTimer(sessionSecs)}`}
          </span>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => setShowDecor(true)}
            title="Decorar sua Oficina com estrelas conquistadas"
          >
            🛋️ Decorar
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => setShowPrologue(true)}
            title="Rever a história de introdução"
          >
            📖 Prólogo
          </button>
          <button type="button" className="btn btn-secondary" onClick={toggleFullscreen}>
            {isFullscreen ? '🗗 Sair Tela Cheia' : '⛶ Tela Cheia'}
          </button>
        </div>
      </div>

      <div className="portrait-tip">
        📱 Dica: gire o celular na horizontal (paisagem) para enxergar o mapa com mais conforto!
      </div>

      <div className="rpg-stage-wrap">
        <div ref={containerRef} className="phaser-mount" />
      </div>

      {/* Controles RPG (Joystick Tátil Inteligente + Reações Co-op + Botão A) */}
      <div className="rpg-controls-bar">
        {showTouchPad ? (
          <VirtualJoystick onMove={setDir} />
        ) : (
          <span className="muted-hint">
            Use WASD / Setas para andar e Espaço para interagir (ou ative 🕹️ Controle).
          </span>
        )}

        {coopEnabled && (
          <div className="rpg-dpad" aria-label="Reações Co-op">
            {['👋', '💡', '🎉'].map((emoji) => (
              <button
                key={emoji}
                type="button"
                className="cmd-btn"
                onClick={() => {
                  playTone(580, 70, soundOn);
                  sceneRef.current?.showEmote('local', emoji);
                  channelRef.current?.send({
                    type: 'broadcast',
                    event: 'emote',
                    payload: { peerId: myPeerIdRef.current, emoji },
                  });
                }}
              >
                {emoji}
              </button>
            ))}
          </div>
        )}

        <button
          type="button"
          className={`btn rpg-action-btn ${nearby ? 'btn-primary' : 'btn-secondary'}`}
          disabled={!nearby}
          onClick={() => sceneRef.current?.triggerInteract()}
        >
          {nearby ? `[A] ${nearby.label}` : 'Aproxime-se de um NPC, Baú ou Painel'}
        </button>
      </div>

      {showDecor && (
        <WorkshopDecorModal
          xp={xp}
          unlockedIds={decorIds}
          soundOn={soundOn}
          onToggleDecor={(id) =>
            setDecorIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))
          }
          onClose={() => setShowDecor(false)}
        />
      )}

      {showPrologue && (
        <PrologueModal
          explorerName={explorerName}
          animal={animal}
          robotName={robotName}
          soundOn={soundOn}
          onFinish={() => setShowPrologue(false)}
        />
      )}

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
