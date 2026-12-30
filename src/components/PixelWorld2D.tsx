import React, { useEffect, useRef, useState } from 'react';
import { AnimalDef, CHAPTERS, ChapterDef } from '../data/story';

interface PixelWorld2DProps {
  animal: AnimalDef;
  robotName: string;
  robotColor: string;
  completedKeys: string[];
  onSelectChapter: (chapter: ChapterDef) => void;
}

interface NodePos {
  x: number;
  y: number;
  chapterIdx: number;
}

const ARTIFACT_NODES: NodePos[] = [
  { x: 110, y: 90, chapterIdx: 0 },
  { x: 520, y: 90, chapterIdx: 1 },
  { x: 120, y: 270, chapterIdx: 2 },
  { x: 510, y: 270, chapterIdx: 3 },
];

export const PixelWorld2D: React.FC<PixelWorld2DProps> = ({
  animal,
  robotName,
  robotColor,
  completedKeys,
  onSelectChapter,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const playerRef = useRef({ x: 320, y: 230, targetX: 320, targetY: 230, stepPhase: 0 });
  const keysRef = useRef<Record<string, boolean>>({});

  const [nearbyChapter, setNearbyChapter] = useState<ChapterDef | null>(null);
  const [factIndex, setFactIndex] = useState(0);

  const activeCount = completedKeys.length;
  const allAwake = activeCount >= CHAPTERS.length;

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      const k = e.key.toLowerCase();
      if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'w', 'a', 's', 'd'].includes(k)) {
        keysRef.current[k] = true;
      }
    }
    function onKeyUp(e: KeyboardEvent) {
      keysRef.current[e.key.toLowerCase()] = false;
    }
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, []);

  useEffect(() => {
    let rafId = 0;
    let tick = 0;

    function updateAndDraw() {
      tick += 1;
      const p = playerRef.current;
      const keys = keysRef.current;
      const speed = 3.2;

      let vx = 0;
      let vy = 0;
      if (keys['arrowleft'] || keys['a']) vx -= speed;
      if (keys['arrowright'] || keys['d']) vx += speed;
      if (keys['arrowup'] || keys['w']) vy -= speed;
      if (keys['arrowdown'] || keys['s']) vy += speed;

      if (vx !== 0 || vy !== 0) {
        p.x = Math.max(28, Math.min(612, p.x + vx));
        p.y = Math.max(28, Math.min(332, p.y + vy));
        p.targetX = p.x;
        p.targetY = p.y;
        p.stepPhase += 0.25;
      } else {
        const dx = p.targetX - p.x;
        const dy = p.targetY - p.y;
        const dist = Math.hypot(dx, dy);
        if (dist > 3) {
          p.x += (dx / dist) * speed;
          p.y += (dy / dist) * speed;
          p.stepPhase += 0.25;
        } else {
          p.stepPhase = 0;
        }
      }

      let found: ChapterDef | null = null;
      for (const node of ARTIFACT_NODES) {
        if (Math.hypot(p.x - node.x, p.y - node.y) < 46) {
          found = CHAPTERS[node.chapterIdx];
          break;
        }
      }
      setNearbyChapter((prev) => {
        if (prev?.key !== found?.key) {
          if (found) setFactIndex(Math.floor(Math.random() * found.techFact.length));
          return found;
        }
        return prev;
      });

      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.imageSmoothingEnabled = false;
          // Fundo do bioma
          ctx.fillStyle = animal.groundColor;
          ctx.fillRect(0, 0, 640, 360);

          // Grade pixelada sutil + blocos de terreno
          ctx.fillStyle = animal.accentTerrain;
          for (let gx = 0; gx < 640; gx += 32) {
            for (let gy = 0; gy < 360; gy += 32) {
              if (((gx / 32 + gy / 32) % 5) === 0) {
                ctx.fillRect(gx + 4, gy + 4, 12, 12);
              }
            }
          }

          // Trilhas ligando a oficina central aos 4 artigos
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
          ctx.lineWidth = 8;
          ctx.setLineDash([8, 8]);
          ARTIFACT_NODES.forEach((node) => {
            ctx.beginPath();
            ctx.moveTo(320, 180);
            ctx.lineTo(node.x, node.y);
            ctx.stroke();
          });
          ctx.setLineDash([]);

          // Base central do Animal Robotico
          ctx.fillStyle = '#0F172A';
          ctx.fillRect(276, 136, 88, 88);
          ctx.strokeStyle = allAwake ? robotColor : '#475569';
          ctx.lineWidth = 3;
          ctx.strokeRect(276, 136, 88, 88);

          ctx.font = '34px sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          const floatOffset = allAwake ? Math.sin(tick * 0.08) * 3 : 0;
          ctx.fillText(animal.icon, 320, 174 + floatOffset);

          ctx.font = '600 10px "IBM Plex Mono", monospace';
          ctx.fillStyle = allAwake ? robotColor : '#94A3B8';
          ctx.fillText(
            allAwake ? `${robotName} ATIVO!` : `${robotName} (${activeCount}/4)`,
            320,
            212
          );

          // 4 Artigos Tecnologicos no cenario
          ARTIFACT_NODES.forEach((node) => {
            const ch = CHAPTERS[node.chapterIdx];
            const done = completedKeys.includes(ch.key);
            const pulse = done ? 0 : Math.sin(tick * 0.1 + node.chapterIdx) * 3;

            ctx.fillStyle = done ? 'rgba(16, 185, 129, 0.22)' : 'rgba(56, 189, 248, 0.18)';
            ctx.fillRect(node.x - 24, node.y - 24, 48, 48);
            ctx.strokeStyle = done ? '#10B981' : robotColor;
            ctx.lineWidth = 2;
            ctx.strokeRect(node.x - 24, node.y - 24, 48, 48);

            ctx.font = '24px sans-serif';
            ctx.fillText(ch.artifactIcon, node.x, node.y + pulse);

            ctx.font = '600 10px "IBM Plex Mono", monospace';
            ctx.fillStyle = '#E2E8F0';
            ctx.fillText(done ? 'OK' : ch.artifactName.split(' ')[0], node.x, node.y + 34);
          });

          // Personagem Explorador em Pixel Art (cabeca + corpo + pernas animadas)
          const px = Math.round(p.x);
          const py = Math.round(p.y);
          const bob = p.stepPhase > 0 ? Math.sin(p.stepPhase) * 2 : 0;

          // Sombra
          ctx.fillStyle = 'rgba(0,0,0,0.4)';
          ctx.fillRect(px - 10, py + 12, 20, 5);
          // Corpo
          ctx.fillStyle = robotColor;
          ctx.fillRect(px - 8, py - 4 + bob, 16, 14);
          // Cabeca
          ctx.fillStyle = '#F8FAFC';
          ctx.fillRect(px - 7, py - 16 + bob, 14, 12);
          // Olhos
          ctx.fillStyle = '#0F172A';
          ctx.fillRect(px - 4, py - 12 + bob, 3, 3);
          ctx.fillRect(px + 2, py - 12 + bob, 3, 3);
        }
      }

      rafId = window.requestAnimationFrame(updateAndDraw);
    }

    rafId = window.requestAnimationFrame(updateAndDraw);
    return () => window.cancelAnimationFrame(rafId);
  }, [animal, robotName, robotColor, completedKeys, activeCount, allAwake]);

  function handleCanvasPointer(e: React.PointerEvent<HTMLCanvasElement>) {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const scaleX = 640 / rect.width;
    const scaleY = 360 / rect.height;
    playerRef.current.targetX = Math.max(28, Math.min(612, (e.clientX - rect.left) * scaleX));
    playerRef.current.targetY = Math.max(28, Math.min(332, (e.clientY - rect.top) * scaleY));
  }

  function nudge(dx: number, dy: number) {
    const p = playerRef.current;
    p.targetX = Math.max(28, Math.min(612, p.x + dx));
    p.targetY = Math.max(28, Math.min(332, p.y + dy));
  }

  return (
    <div className="world-wrap">
      <div className="world-header">
        <div>
          <span className="mono-tag">BIOMA: {animal.biomeName}</span>
          <p className="muted-hint" style={{ margin: '4px 0 0' }}>
            {animal.startStory}
          </p>
        </div>
        <span className="mono-tag">Toque no mapa ou use WASD / Setas</span>
      </div>

      <canvas
        ref={canvasRef}
        width={640}
        height={360}
        className="pixel-canvas"
        onPointerDown={handleCanvasPointer}
      />

      {/* Controles Touch (Celular/Tablet) + Acao rapida */}
      <div className="world-controls">
        <div className="dpad-touch" aria-label="Controles de Movimento">
          <button type="button" className="cmd-btn" onClick={() => nudge(0, -48)}>⬆️</button>
          <button type="button" className="cmd-btn" onClick={() => nudge(-48, 0)}>⬅️</button>
          <button type="button" className="cmd-btn" onClick={() => nudge(0, 48)}>⬇️</button>
          <button type="button" className="cmd-btn" onClick={() => nudge(48, 0)}>➡️</button>
        </div>

        <div className="artifact-callout">
          {nearbyChapter ? (
            <>
              <div>
                <span className="mono-tag">
                  {nearbyChapter.artifactIcon} ARTIGO ENCONTRADO: {nearbyChapter.artifactName}
                </span>
                <p style={{ margin: '4px 0 8px', fontSize: '0.92rem' }}>
                  <strong>Curiosidade Tech:</strong> {nearbyChapter.techFact[factIndex]}
                </p>
              </div>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => onSelectChapter(nearbyChapter)}
              >
                {completedKeys.includes(nearbyChapter.key) ? 'Jogar Novamente' : 'Reativar Peça →'}
              </button>
            </>
          ) : (
            <span className="muted-hint">
              Caminhe até uma das 4 peças brilhando no cenário para descobrir uma curiosidade tecnológica e reativar {robotName}!
            </span>
          )}
        </div>
      </div>
    </div>
  );
};
