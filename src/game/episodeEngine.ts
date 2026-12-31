export function isWorkshopGateOpen(animalAwake: boolean, collectedSubs: string[]): boolean {
  return animalAwake || collectedSubs.length > 0;
}

export function getNextMissionHint(completedKeys: string[]): string {
  const animalAwake = completedKeys.includes('cap1_robo');
  const bridgeOpen = completedKeys.includes('cap2_binario');
  const logicDone = completedKeys.includes('cap3_logica');
  const pixelDone = completedKeys.includes('cap4_pixels');

  if (!animalAwake) {
    return '🎯 Missão atual: Pegue a Célula de Energia no Baú da Oficina (esquerda)!';
  }
  if (!bridgeOpen) {
    return '🎯 Missão atual: Vá para Leste e acione o Painel da Ponte (0/1)!';
  }
  if (!logicDone) {
    return '🎯 Missão atual: Atravesse a ponte e acesse o Terminal Lógico!';
  }
  if (!pixelDone) {
    return '🎯 Missão atual: Desenhe a bandeira na Fábrica de Pixels!';
  }
  return '🏆 Todas as 4 peças ativas! Explore o mapa ou leia o Diário!';
}

export function computeExplorerLevel(xp: number): { level: number; title: string } {
  const safeXp = Math.max(0, Math.floor(xp));
  const level = Math.floor(safeXp / 100) + 1;
  const titles = ['Aprendiz', 'Explorador', 'Inventor', 'Engenheiro', 'Mestre L²F'];
  const title = titles[Math.min(level - 1, titles.length - 1)];
  return { level, title };
}

export function formatSessionTimer(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const mm = String(Math.floor(s / 60)).padStart(2, '0');
  const ss = String(s % 60).padStart(2, '0');
  return `${mm}:${ss}`;
}
