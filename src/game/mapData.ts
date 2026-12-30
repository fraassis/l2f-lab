export const TILE_SIZE = 16;
export const MAP_COLS = 32;
export const MAP_ROWS = 20;

// Legenda dos tiles:
// 0 = Grama | 1 = Caminho de Terra | 2 = Agua | 3 = Arvore (bloqueia)
// 4 = Parede Oficina (bloqueia) | 5 = Piso Oficina | 6 = Ponte de Madeira
export type TileId = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export function buildWorldMap(bridgeOpen: boolean, gateOpen = true): TileId[][] {
  const map: TileId[][] = Array.from({ length: MAP_ROWS }, () =>
    Array.from({ length: MAP_COLS }, () => 0 as TileId)
  );

  // Bordas de arvores ao redor do mapa
  for (let r = 0; r < MAP_ROWS; r++) {
    for (let c = 0; c < MAP_COLS; c++) {
      if (r === 0 || r === MAP_ROWS - 1 || c === 0 || c === MAP_COLS - 1) {
        map[r][c] = 3;
      }
    }
  }

  // Oficina L2F no lado oeste (cols 2..8, rows 3..9)
  for (let r = 3; r <= 9; r++) {
    for (let c = 2; c <= 8; c++) {
      const isBorder = r === 3 || r === 9 || c === 2 || c === 8;
      map[r][c] = isBorder ? 4 : 5;
    }
  }
  // Porta da oficina (so abre apos pegar o primeiro item ou energia!)
  map[9][5] = gateOpen ? 1 : 4;

  // Caminho principal da oficina ate a clareira e ate o rio
  for (let r = 9; r <= 12; r++) map[r][5] = 1;
  for (let c = 5; c <= 19; c++) map[12][c] = 1;

  // Ramificacao para a Clareira do Animal (centro-norte)
  for (let r = 5; r <= 12; r++) map[r][13] = 1;
  for (let c = 11; c <= 15; c++) {
    for (let r = 4; r <= 6; r++) {
      map[r][c] = 1;
    }
  }

  // Rio vertical separando o lado Leste (cols 19..20)
  for (let r = 1; r < MAP_ROWS - 1; r++) {
    map[r][19] = 2;
    map[r][20] = 2;
  }

  // Ponte levadica na linha 11..12 (so abre quando Cap 2 / Ponte for resolvido)
  if (bridgeOpen) {
    map[11][19] = 6;
    map[11][20] = 6;
    map[12][19] = 6;
    map[12][20] = 6;
  }

  // Caminho na Ilha Leste apos a ponte
  for (let c = 21; c <= 27; c++) map[12][c] = 1;
  for (let r = 6; r <= 15; r++) map[r][25] = 1;

  // Algumas arvores decorativas internas
  const trees: [number, number][] = [
    [2, 11], [2, 17], [3, 17], [7, 17], [15, 4], [16, 4],
    [15, 10], [16, 15], [4, 23], [5, 28], [16, 23], [16, 28],
  ];
  trees.forEach(([r, c]) => {
    map[r][c] = 3;
  });

  return map;
}

export function isTileSolid(tile: TileId): boolean {
  return tile === 2 || tile === 3 || tile === 4;
}
