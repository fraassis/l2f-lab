import Phaser from 'phaser';
import { AnimalType } from '../types';

function makeCanvas(
  scene: Phaser.Scene,
  key: string,
  w: number,
  h: number,
  draw: (ctx: CanvasRenderingContext2D) => void,
  force = false
): void {
  if (scene.textures.exists(key)) {
    if (!force) return;
    scene.textures.remove(key);
  }
  const tex = scene.textures.createCanvas(key, w, h);
  if (!tex) return;
  const ctx = tex.getContext();
  draw(ctx);
  tex.refresh();
}

export function registerWorldArtHD(
  scene: Phaser.Scene,
  robotColor: string,
  animal: AnimalType
): void {
  const S = 48;

  // 1. Grama HD (4 variantes sutis)
  for (let v = 0; v < 4; v++) {
    makeCanvas(scene, `hd_grass_${v}`, S, S, (ctx) => {
      const grad = ctx.createLinearGradient(0, 0, 0, S);
      grad.addColorStop(0, '#1e4d38');
      grad.addColorStop(1, '#19402e');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, S, S);

      // Textura organica de folhinhas
      ctx.fillStyle = '#276347';
      const tufts = [
        [8, 12], [28, 8], [18, 30], [38, 34], [10, 40],
      ];
      tufts.forEach(([tx, ty], i) => {
        const ox = (tx + v * 7) % 42;
        const oy = (ty + v * 5) % 42;
        ctx.fillRect(ox, oy, 2, 5);
        ctx.fillRect(ox + 3, oy + 1, 2, 4);
        if ((i + v) % 2 === 0) {
          ctx.fillStyle = '#307856';
          ctx.fillRect(ox - 2, oy + 2, 2, 3);
          ctx.fillStyle = '#276347';
        }
      });

      // Florzinhas na variante 2 e 3
      if (v === 2) {
        ctx.fillStyle = '#fde047';
        ctx.beginPath();
        ctx.arc(16, 18, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(15, 17, 2, 2);
      } else if (v === 3) {
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath();
        ctx.arc(33, 25, 2.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#f472b6';
        ctx.beginPath();
        ctx.arc(14, 34, 2.4, 0, Math.PI * 2);
        ctx.fill();
      }
    });
  }

  // 2. Caminho de Terra / Pedra Batida HD
  makeCanvas(scene, 'hd_path', S, S, (ctx) => {
    ctx.fillStyle = '#7c5d43';
    ctx.fillRect(0, 0, S, S);
    ctx.fillStyle = '#8b6a4e';
    ctx.fillRect(2, 2, S - 4, S - 4);

    // Pedrinhas arredondadas e textura
    const stones = [
      [10, 11, 7, 5, '#9d7a5b'],
      [28, 9, 9, 6, '#6e5139'],
      [18, 25, 10, 6, '#a58262'],
      [34, 33, 8, 5, '#6e5139'],
      [9, 36, 7, 5, '#9d7a5b'],
    ] as const;
    stones.forEach(([x, y, w, h, col]) => {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, 2);
      ctx.fill();
    });
  });

  // 3. Agua Animada HD (3 frames)
  for (let f = 0; f < 3; f++) {
    makeCanvas(scene, `hd_water_${f}`, S, S, (ctx) => {
      const grad = ctx.createLinearGradient(0, 0, S, S);
      grad.addColorStop(0, '#0284c7');
      grad.addColorStop(1, '#0369a1');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, S, S);

      // Margem sutil de brilho e ondas animadas
      ctx.strokeStyle = 'rgba(186, 230, 253, 0.55)';
      ctx.lineWidth = 2;
      ctx.lineCap = 'round';
      const shift = f * 6;
      for (let row = 0; row < 3; row++) {
        const y = 10 + row * 14;
        const x = ((row * 13 + shift) % 24) + 4;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.quadraticCurveTo(x + 7, y - 3, x + 14, y);
        ctx.stroke();
      }
    });
  }

  // 4. Piso da Oficina Mecanica HD
  makeCanvas(scene, 'hd_floor', S, S, (ctx) => {
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(0, 0, S, S);
    ctx.fillStyle = '#263348';
    ctx.fillRect(2, 2, S - 4, S - 4);
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(0.75, 0.75, S - 1.5, S - 1.5);

    // Parafusos nos cantos da placa metalica
    ctx.fillStyle = '#475569';
    ctx.fillRect(4, 4, 2, 2);
    ctx.fillRect(S - 6, 4, 2, 2);
    ctx.fillRect(4, S - 6, 2, 2);
    ctx.fillRect(S - 6, S - 6, 2, 2);
  });

  // 5. Parede da Oficina HD (industrial madeira + aco + janela azul)
  makeCanvas(scene, 'hd_wall', S, S, (ctx) => {
    ctx.fillStyle = '#334155';
    ctx.fillRect(0, 0, S, S);
    // Faixa superior metalica
    ctx.fillStyle = '#475569';
    ctx.fillRect(0, 0, S, 14);
    ctx.fillStyle = '#64748b';
    ctx.fillRect(0, 0, S, 3);
    // Revestimento inferior escuro
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(0, 34, S, 14);
    // Detalhe neon L2F
    ctx.fillStyle = '#0ea5e9';
    ctx.fillRect(8, 20, S - 16, 6);
    ctx.fillStyle = '#bae6fd';
    ctx.fillRect(10, 21, S - 20, 2);
  });

  // 6. Portao trancado da Oficina (com listras amarelas)
  makeCanvas(scene, 'hd_wall_gate', S, S, (ctx) => {
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(0, 0, S, S);
    ctx.fillStyle = '#f59e0b';
    for (let i = -S; i < S * 2; i += 14) {
      ctx.beginPath();
      ctx.moveTo(i, S);
      ctx.lineTo(i + 7, S);
      ctx.lineTo(i + 22, 0);
      ctx.lineTo(i + 15, 0);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(14, 14, 20, 20);
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.arc(24, 22, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(22, 24, 4, 6);
  });

  // 7. Ponte de Madeira & Luzes LED HD
  makeCanvas(scene, 'hd_bridge', S, S, (ctx) => {
    ctx.fillStyle = '#0284c7';
    ctx.fillRect(0, 0, S, S);
    // Trilhos laterais
    ctx.fillStyle = '#451a03';
    ctx.fillRect(0, 0, S, 6);
    ctx.fillRect(0, S - 6, S, 6);
    // Tabuas
    for (let x = 2; x < S; x += 11) {
      ctx.fillStyle = '#92400e';
      ctx.fillRect(x, 4, 9, S - 8);
      ctx.fillStyle = '#b45309';
      ctx.fillRect(x + 1, 6, 7, S - 12);
    }
    // Fita LED ciano indicando ponte ativada (binario 1)
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(0, 5, S, 2);
    ctx.fillRect(0, S - 7, S, 2);
  });

  // 8. Arvore Luxuosa HD (72x84)
  makeCanvas(scene, 'hd_tree', 72, 84, (ctx) => {
    // Sombra no chao
    ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
    ctx.beginPath();
    ctx.ellipse(36, 74, 24, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    // Tronco
    ctx.fillStyle = '#5c3a21';
    ctx.beginPath();
    ctx.roundRect(28, 46, 16, 28, 4);
    ctx.fill();
    ctx.fillStyle = '#784c2c';
    ctx.fillRect(31, 48, 5, 24);

    // Copa multicamadas
    ctx.fillStyle = '#14532d';
    ctx.beginPath();
    ctx.arc(36, 36, 26, 0, Math.PI * 2);
    ctx.arc(20, 42, 16, 0, Math.PI * 2);
    ctx.arc(52, 42, 16, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#166534';
    ctx.beginPath();
    ctx.arc(36, 30, 22, 0, Math.PI * 2);
    ctx.arc(22, 36, 13, 0, Math.PI * 2);
    ctx.arc(50, 36, 13, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#22c55e';
    ctx.beginPath();
    ctx.arc(32, 22, 13, 0, Math.PI * 2);
    ctx.arc(44, 26, 9, 0, Math.PI * 2);
    ctx.fill();
  });

  // 9. Bancada de Trabalho da Oficina (96x48)
  makeCanvas(scene, 'hd_workbench', 96, 48, (ctx) => {
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.fillRect(4, 38, 88, 8);
    // Mesa
    ctx.fillStyle = '#78350f';
    ctx.beginPath();
    ctx.roundRect(4, 14, 88, 26, 4);
    ctx.fill();
    ctx.fillStyle = '#92400e';
    ctx.fillRect(6, 16, 84, 16);
    // Monitor azul
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(14, 4, 26, 18);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(17, 7, 20, 11);
    // Planta / blueprint
    ctx.fillStyle = '#0284c7';
    ctx.fillRect(48, 19, 22, 12);
    ctx.strokeStyle = '#bae6fd';
    ctx.lineWidth = 1;
    ctx.strokeRect(51, 21, 16, 8);
    // Chave inglesa
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(76, 20, 10, 4);
  });

  // 10. Sucata de Robos HD (48x48)
  makeCanvas(scene, 'hd_scrap', S, S, (ctx) => {
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.beginPath();
    ctx.ellipse(24, 36, 18, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    // Chapa metalica quebrada
    ctx.fillStyle = '#475569';
    ctx.beginPath();
    ctx.roundRect(8, 22, 22, 14, 3);
    ctx.fill();
    // Engrenagem enferrujada
    ctx.fillStyle = '#d97706';
    ctx.beginPath();
    ctx.arc(30, 24, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.arc(30, 24, 3, 0, Math.PI * 2);
    ctx.fill();
    // Fios de cobre
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(12, 32);
    ctx.quadraticCurveTo(20, 40, 34, 34);
    ctx.stroke();
  });

  // 11. Bau de Energia HD (fechado e aberto)
  [false, true].forEach((opened) => {
    makeCanvas(scene, opened ? 'hd_chest_open' : 'hd_chest_closed', S, S, (ctx) => {
      ctx.fillStyle = 'rgba(0,0,0,0.28)';
      ctx.beginPath();
      ctx.ellipse(24, 40, 18, 6, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#78350f';
      ctx.beginPath();
      ctx.roundRect(8, opened ? 18 : 14, 32, opened ? 22 : 26, 4);
      ctx.fill();

      ctx.fillStyle = opened ? '#38bdf8' : '#b45309';
      ctx.beginPath();
      ctx.roundRect(10, opened ? 14 : 16, 28, 10, 3);
      ctx.fill();

      // Moldura dourada
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(9, opened ? 19 : 15, 30, opened ? 20 : 24);

      if (!opened) {
        ctx.fillStyle = '#fde047';
        ctx.fillRect(21, 23, 6, 7);
      }
    });
  });

  // 12. Terminal Tecnologico HD (48x48)
  makeCanvas(scene, 'hd_terminal', S, S, (ctx) => {
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.beginPath();
    ctx.ellipse(24, 42, 16, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    // Pedestal
    ctx.fillStyle = '#334155';
    ctx.beginPath();
    ctx.roundRect(12, 8, 24, 34, 4);
    ctx.fill();
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(12, 8, 24, 34);
    // Tela brilhante
    ctx.fillStyle = '#0ea5e9';
    ctx.fillRect(15, 12, 18, 14);
    ctx.fillStyle = '#bae6fd';
    ctx.fillRect(17, 15, 10, 2);
    ctx.fillRect(17, 19, 14, 2);
    // Botoes
    ctx.fillStyle = '#22c55e';
    ctx.fillRect(16, 30, 5, 4);
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(24, 30, 5, 4);
  });

  // 13. Cristal Save Point HD (48x48)
  makeCanvas(scene, 'hd_save', S, S, (ctx) => {
    ctx.fillStyle = 'rgba(16, 185, 129, 0.25)';
    ctx.beginPath();
    ctx.arc(24, 26, 20, 0, Math.PI * 2);
    ctx.fill();
    // Cristal losango
    ctx.fillStyle = '#10b981';
    ctx.beginPath();
    ctx.moveTo(24, 6);
    ctx.lineTo(36, 24);
    ctx.lineTo(24, 42);
    ctx.lineTo(12, 24);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#a7f3d0';
    ctx.beginPath();
    ctx.moveTo(24, 10);
    ctx.lineTo(30, 24);
    ctx.lineTo(24, 34);
    ctx.lineTo(18, 24);
    ctx.closePath();
    ctx.fill();
  });

  // 14. Sub-item colecionavel (36x36)
  makeCanvas(scene, 'hd_subitem', 36, 36, (ctx) => {
    ctx.fillStyle = 'rgba(250, 204, 21, 0.28)';
    ctx.beginPath();
    ctx.arc(18, 18, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.arc(18, 18, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ca8a04';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#fef9c3';
    ctx.beginPath();
    ctx.arc(15, 15, 3, 0, Math.PI * 2);
    ctx.fill();
  });

  // 15. Mestre da Oficina HD (48x48)
  makeCanvas(scene, 'hd_npc_master', S, S, (ctx) => {
    // Cabeca
    ctx.fillStyle = '#fed7aa';
    ctx.beginPath();
    ctx.arc(24, 16, 9, 0, Math.PI * 2);
    ctx.fill();
    // Oculos de solda
    ctx.fillStyle = '#334155';
    ctx.fillRect(14, 10, 20, 6);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(16, 11, 6, 4);
    ctx.fillRect(26, 11, 6, 4);
    // Macacao azul
    ctx.fillStyle = '#2563eb';
    ctx.beginPath();
    ctx.roundRect(14, 25, 20, 16, 4);
    ctx.fill();
    // Barba branca/cinza
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(18, 20, 12, 5);
    // Chave na mao
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(34, 26, 5, 12);
  });

  // 16. Animal Robotico HD (48x48, muda com animal e robotColor)
  makeCanvas(
    scene,
    'hd_animal_bot',
    S,
    S,
    (ctx) => {
      // Corpo base
      ctx.fillStyle = robotColor;
      ctx.beginPath();
      ctx.roundRect(12, 18, 24, 20, 6);
      ctx.fill();
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Orelhas / asas especificas
      ctx.fillStyle = '#cbd5e1';
      if (animal === 'dog') {
        ctx.fillRect(9, 14, 5, 10);
        ctx.fillRect(34, 14, 5, 10);
      } else if (animal === 'cat') {
        ctx.beginPath();
        ctx.moveTo(13, 18); ctx.lineTo(17, 9); ctx.lineTo(21, 18);
        ctx.moveTo(27, 18); ctx.lineTo(31, 9); ctx.lineTo(35, 18);
        ctx.fill();
      } else if (animal === 'mouse') {
        ctx.beginPath();
        ctx.arc(14, 14, 6, 0, Math.PI * 2);
        ctx.arc(34, 14, 6, 0, Math.PI * 2);
        ctx.fill();
      } else if (animal === 'frog') {
        ctx.fillStyle = robotColor;
        ctx.beginPath();
        ctx.arc(16, 15, 5, 0, Math.PI * 2);
        ctx.arc(32, 15, 5, 0, Math.PI * 2);
        ctx.fill();
      } else if (animal === 'bird') {
        ctx.fillStyle = '#f59e0b';
        ctx.beginPath();
        ctx.moveTo(21, 24); ctx.lineTo(27, 24); ctx.lineTo(24, 30);
        ctx.fill();
      }

      // Visor e olhos brilhantes
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.roundRect(15, 21, 18, 8, 3);
      ctx.fill();
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(18, 23, 4, 4);
      ctx.fillRect(26, 23, 4, 4);

      // Antena
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(24, 18);
      ctx.lineTo(24, 10);
      ctx.stroke();
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(24, 9, 3, 0, Math.PI * 2);
      ctx.fill();
    },
    true
  );

  // 17. Sombra suave, Balao (!) e Faisca
  makeCanvas(scene, 'hd_shadow', 34, 14, (ctx) => {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.34)';
    ctx.beginPath();
    ctx.ellipse(17, 7, 15, 6, 0, 0, Math.PI * 2);
    ctx.fill();
  });

  makeCanvas(scene, 'hd_alert', 28, 28, (ctx) => {
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.roundRect(4, 2, 20, 20, 6);
    ctx.fill();
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(12, 5, 4, 9);
    ctx.fillRect(12, 16, 4, 3);
  });

  makeCanvas(scene, 'hd_spark', 10, 10, (ctx) => {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(5, 5, 4, 0, Math.PI * 2);
    ctx.fill();
  });

  // 18. Calcamento da Vila das Engrenagens (48x48)
  makeCanvas(scene, 'hd_cobble', S, S, (ctx) => {
    ctx.fillStyle = '#475569';
    ctx.fillRect(0, 0, S, S);
    const tiles = [
      [2, 2, 20, 20, '#64748b'],
      [25, 2, 21, 20, '#526075'],
      [2, 25, 21, 21, '#526075'],
      [26, 25, 20, 21, '#64748b'],
    ] as const;
    tiles.forEach(([x, y, w, h, col]) => {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, 4);
      ctx.fill();
    });
  });

  // 19. Portal Episodio 2 (Trancado vs Aberto)
  [false, true].forEach((open) => {
    makeCanvas(scene, open ? 'hd_portal_open' : 'hd_portal_locked', S, S, (ctx) => {
      ctx.fillStyle = open ? 'rgba(56, 189, 248, 0.28)' : 'rgba(100, 116, 139, 0.22)';
      ctx.beginPath();
      ctx.arc(24, 24, 22, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = open ? '#38bdf8' : '#94a3b8';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(24, 24, 16, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = open ? '#0ea5e9' : '#334155';
      ctx.beginPath();
      ctx.arc(24, 24, 11, 0, Math.PI * 2);
      ctx.fill();

      if (open) {
        ctx.fillStyle = '#e0f2fe';
        ctx.beginPath();
        ctx.arc(24, 24, 5, 0, Math.PI * 2);
        ctx.fill();
      }
    });
  });

  // 20. Fonte de Agua da Vila (96x96)
  makeCanvas(scene, 'hd_fountain', 96, 96, (ctx) => {
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.beginPath();
    ctx.ellipse(48, 56, 40, 28, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#94a3b8';
    ctx.beginPath();
    ctx.arc(48, 48, 36, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#0284c7';
    ctx.beginPath();
    ctx.arc(48, 48, 28, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.arc(48, 46, 14, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#e0f2fe';
    ctx.beginPath();
    ctx.arc(48, 44, 6, 0, Math.PI * 2);
    ctx.fill();
  });

  // 21. Moinho / Torre de Energia (72x84)
  makeCanvas(scene, 'hd_windmill', 72, 84, (ctx) => {
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.beginPath();
    ctx.ellipse(36, 76, 24, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    // Base da torre
    ctx.fillStyle = '#cbd5e1';
    ctx.beginPath();
    ctx.moveTo(22, 24);
    ctx.lineTo(50, 24);
    ctx.lineTo(56, 74);
    ctx.lineTo(16, 74);
    ctx.closePath();
    ctx.fill();

    // Telhado
    ctx.fillStyle = '#0284c7';
    ctx.beginPath();
    ctx.moveTo(36, 6);
    ctx.lineTo(54, 26);
    ctx.lineTo(18, 26);
    ctx.closePath();
    ctx.fill();

    // Pas do moinho
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(12, 16);
    ctx.lineTo(60, 56);
    ctx.moveTo(60, 16);
    ctx.lineTo(12, 56);
    ctx.stroke();

    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.arc(36, 36, 5, 0, Math.PI * 2);
    ctx.fill();
  });

  // 22. Casa da Vila (96x84)
  makeCanvas(scene, 'hd_house', 96, 84, (ctx) => {
    ctx.fillStyle = 'rgba(0,0,0,0.26)';
    ctx.fillRect(8, 72, 80, 10);
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(14, 34, 68, 42);
    ctx.fillStyle = '#b45309';
    ctx.beginPath();
    ctx.moveTo(48, 6);
    ctx.lineTo(88, 36);
    ctx.lineTo(8, 36);
    ctx.closePath();
    ctx.fill();
    // Porta e janelas
    ctx.fillStyle = '#78350f';
    ctx.fillRect(40, 50, 16, 26);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(22, 46, 12, 12);
    ctx.fillRect(62, 46, 12, 12);
  });

  // 23. Coruja-Byte (2o Animal Robotico na Vila) e Guardia da Vila
  makeCanvas(scene, 'hd_owl_bot', S, S, (ctx) => {
    ctx.fillStyle = '#a78bfa';
    ctx.beginPath();
    ctx.roundRect(12, 14, 24, 24, 8);
    ctx.fill();
    ctx.fillStyle = '#4c1d95';
    ctx.fillRect(15, 19, 18, 9);
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.arc(20, 23, 3, 0, Math.PI * 2);
    ctx.arc(28, 23, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.moveTo(22, 26); ctx.lineTo(26, 26); ctx.lineTo(24, 31);
    ctx.fill();
  });

  makeCanvas(scene, 'hd_npc_guardian', S, S, (ctx) => {
    ctx.fillStyle = '#fed7aa';
    ctx.beginPath();
    ctx.arc(24, 15, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#10b981';
    ctx.beginPath();
    ctx.roundRect(14, 24, 20, 18, 4);
    ctx.fill();
    ctx.fillStyle = '#065f46';
    ctx.fillRect(15, 8, 18, 5);
  });

  makeCanvas(scene, 'hd_apple', 36, 36, (ctx) => {
    ctx.fillStyle = 'rgba(239, 68, 68, 0.24)';
    ctx.beginPath();
    ctx.arc(18, 19, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.arc(18, 20, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#22c55e';
    ctx.fillRect(17, 7, 5, 4);
  });

  // 24. Halos de Luz, Sombra de Nuvens e Pas Animadas do Moinho
  [
    { key: 'hd_glow_cyan', inner: 'rgba(56, 189, 248, 0.34)', outer: 'rgba(56, 189, 248, 0)' },
    { key: 'hd_glow_warm', inner: 'rgba(250, 204, 21, 0.28)', outer: 'rgba(250, 204, 21, 0)' },
  ].forEach(({ key, inner, outer }) => {
    makeCanvas(scene, key, 140, 140, (ctx) => {
      const g = ctx.createRadialGradient(70, 70, 6, 70, 70, 68);
      g.addColorStop(0, inner);
      g.addColorStop(1, outer);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 140, 140);
    });
  });

  makeCanvas(scene, 'hd_cloud_shadow', 260, 120, (ctx) => {
    const g = ctx.createRadialGradient(130, 60, 18, 130, 60, 120);
    g.addColorStop(0, 'rgba(6, 16, 24, 0.16)');
    g.addColorStop(1, 'rgba(6, 16, 24, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 260, 120);
  });

  makeCanvas(scene, 'hd_windmill_blades', 76, 76, (ctx) => {
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(38, 6);
    ctx.lineTo(38, 70);
    ctx.moveTo(6, 38);
    ctx.lineTo(70, 38);
    ctx.stroke();

    ctx.fillStyle = 'rgba(254, 240, 138, 0.75)';
    ctx.fillRect(40, 10, 10, 22);
    ctx.fillRect(26, 44, 10, 22);
    ctx.fillRect(10, 26, 22, 10);
    ctx.fillRect(44, 40, 22, 10);

    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.arc(38, 38, 6, 0, Math.PI * 2);
    ctx.fill();
  });

  // 25. Caverna dos Bugs HD (piso, parede rochosa, cristal, Raposa-Pixel, Megabug, botoes)
  makeCanvas(scene, 'hd_cave_floor', S, S, (ctx) => {
    ctx.fillStyle = '#1e1b2e';
    ctx.fillRect(0, 0, S, S);
    ctx.fillStyle = '#26223a';
    ctx.fillRect(2, 2, S - 4, S - 4);
    ctx.fillStyle = '#312b4b';
    ctx.beginPath();
    ctx.roundRect(10, 14, 12, 8, 3);
    ctx.roundRect(28, 30, 10, 7, 3);
    ctx.fill();
  });

  makeCanvas(scene, 'hd_cave_wall', S, S, (ctx) => {
    ctx.fillStyle = '#0f0d1a';
    ctx.fillRect(0, 0, S, S);
    ctx.fillStyle = '#3b3355';
    ctx.beginPath();
    ctx.roundRect(2, 4, S - 4, S - 8, 8);
    ctx.fill();
    ctx.fillStyle = '#524778';
    ctx.fillRect(8, 8, S - 16, 10);
  });

  makeCanvas(scene, 'hd_crystal', 36, 36, (ctx) => {
    ctx.fillStyle = 'rgba(167, 139, 250, 0.28)';
    ctx.beginPath();
    ctx.arc(18, 18, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#a78bfa';
    ctx.beginPath();
    ctx.moveTo(18, 4);
    ctx.lineTo(28, 18);
    ctx.lineTo(18, 32);
    ctx.lineTo(8, 18);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ede9fe';
    ctx.beginPath();
    ctx.moveTo(18, 8);
    ctx.lineTo(23, 18);
    ctx.lineTo(18, 25);
    ctx.lineTo(13, 18);
    ctx.closePath();
    ctx.fill();
  });

  makeCanvas(scene, 'hd_fox_bot', S, S, (ctx) => {
    ctx.fillStyle = '#f97316';
    ctx.beginPath();
    ctx.roundRect(12, 16, 24, 22, 6);
    ctx.fill();
    // Orelhas de raposa
    ctx.beginPath();
    ctx.moveTo(12, 18); ctx.lineTo(16, 7); ctx.lineTo(21, 16);
    ctx.moveTo(27, 16); ctx.lineTo(32, 7); ctx.lineTo(36, 18);
    ctx.fill();
    ctx.fillStyle = '#fef3c7';
    ctx.fillRect(17, 27, 14, 8);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(17, 21, 4, 4);
    ctx.fillRect(27, 21, 4, 4);
  });

  makeCanvas(scene, 'hd_megabug', 64, 64, (ctx) => {
    ctx.fillStyle = 'rgba(239, 68, 68, 0.25)';
    ctx.beginPath();
    ctx.arc(32, 34, 28, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.ellipse(32, 34, 20, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(20, 26, 24, 10);
    ctx.fillStyle = '#fde047';
    ctx.fillRect(23, 29, 6, 5);
    ctx.fillRect(35, 29, 6, 5);
    // Antenas
    ctx.strokeStyle = '#f87171';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(24, 20); ctx.lineTo(16, 10);
    ctx.moveTo(40, 20); ctx.lineTo(48, 10);
    ctx.stroke();
  });

  [false, true].forEach((on) => {
    makeCanvas(scene, on ? 'hd_plate_on' : 'hd_plate_off', S, S, (ctx) => {
      ctx.fillStyle = '#334155';
      ctx.beginPath();
      ctx.roundRect(6, 6, 36, 36, 6);
      ctx.fill();
      ctx.fillStyle = on ? '#10b981' : '#f59e0b';
      ctx.beginPath();
      ctx.roundRect(12, 12, 24, 24, 4);
      ctx.fill();
    });
  });

  // 26. Decoracoes da Oficina Viva (Tapete, Caminha do Robo, Luminaria, Trofeu)
  makeCanvas(scene, 'hd_decor_rug', 96, 64, (ctx) => {
    ctx.fillStyle = '#1d4ed8';
    ctx.beginPath();
    ctx.roundRect(4, 4, 88, 56, 12);
    ctx.fill();
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.arc(48, 32, 10, 0, Math.PI * 2);
    ctx.fill();
  });

  makeCanvas(scene, 'hd_decor_petbed', S, S, (ctx) => {
    ctx.fillStyle = '#7c2d12';
    ctx.beginPath();
    ctx.ellipse(24, 30, 18, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.ellipse(24, 29, 13, 8, 0, 0, Math.PI * 2);
    ctx.fill();
  });

  makeCanvas(scene, 'hd_decor_lamp', S, S, (ctx) => {
    ctx.fillStyle = '#475569';
    ctx.fillRect(21, 20, 6, 22);
    ctx.fillRect(15, 40, 18, 4);
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.arc(24, 15, 10, 0, Math.PI * 2);
    ctx.fill();
  });

  makeCanvas(scene, 'hd_decor_trophy', S, S, (ctx) => {
    ctx.fillStyle = '#78350f';
    ctx.fillRect(16, 36, 16, 6);
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.roundRect(14, 12, 20, 18, 4);
    ctx.fill();
    ctx.fillRect(21, 28, 6, 8);
  });
}
