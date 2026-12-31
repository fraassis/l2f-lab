import assert from 'node:assert/strict';
import test from 'node:test';
import {
  computeExplorerLevel,
  formatSessionTimer,
  getNextMissionHint,
  isWorkshopGateOpen,
} from '../src/game/episodeEngine.ts';

test('portao da oficina abre com sub-item ou robo acordado', () => {
  assert.equal(isWorkshopGateOpen(false, []), false);
  assert.equal(isWorkshopGateOpen(false, ['sub_gear']), true);
  assert.equal(isWorkshopGateOpen(true, []), true);
});

test('dica de missao avanca na ordem dos 4 capitulos', () => {
  assert.match(getNextMissionHint([]), /Célula de Energia/);
  assert.match(getNextMissionHint(['cap1_robo']), /Ponte/);
  assert.match(getNextMissionHint(['cap1_robo', 'cap2_binario']), /Terminal Lógico/);
  assert.match(getNextMissionHint(['cap1_robo', 'cap2_binario', 'cap3_logica']), /Pixels/);
  assert.match(
    getNextMissionHint(['cap1_robo', 'cap2_binario', 'cap3_logica', 'cap4_pixels']),
    /Todas as 4 peças/
  );
});

test('calculo de nivel e timer de sessao saudavel', () => {
  assert.deepEqual(computeExplorerLevel(0), { level: 1, title: 'Aprendiz' });
  assert.deepEqual(computeExplorerLevel(125), { level: 2, title: 'Explorador' });
  assert.equal(formatSessionTimer(0), '00:00');
  assert.equal(formatSessionTimer(125), '02:05');
});
