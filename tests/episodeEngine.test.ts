import assert from 'node:assert/strict';
import test from 'node:test';
import {
  computeExplorerLevel,
  formatSessionTimer,
  getNextMissionHint,
  isEpisode2Unlocked,
  isEpisode3Unlocked,
  isWorkshopGateOpen,
} from '../src/game/episodeEngine.ts';

test('portao da oficina abre com sub-item ou robo acordado', () => {
  assert.equal(isWorkshopGateOpen(false, []), false);
  assert.equal(isWorkshopGateOpen(false, ['sub_gear']), true);
  assert.equal(isWorkshopGateOpen(true, []), true);
});

test('dica de missao avanca na ordem dos 8 capitulos e libera Episodios 2 e 3', () => {
  assert.match(getNextMissionHint([]), /Célula de Energia/);
  assert.match(getNextMissionHint(['cap1_robo']), /Ponte/);
  assert.match(getNextMissionHint(['cap1_robo', 'cap2_binario']), /Terminal Lógico/);
  assert.match(getNextMissionHint(['cap1_robo', 'cap2_binario', 'cap3_logica']), /Pixels/);
  const ep1 = ['cap1_robo', 'cap2_binario', 'cap3_logica', 'cap4_pixels'];
  assert.equal(isEpisode2Unlocked(ep1), true);
  assert.match(getNextMissionHint(ep1), /Portal Leste/);
  assert.match(getNextMissionHint([...ep1, 'cap5_debug']), /Moinho/);
  const ep2 = [...ep1, 'cap5_debug', 'cap6_loops'];
  assert.equal(isEpisode3Unlocked(ep2), true);
  assert.match(getNextMissionHint(ep2), /Caverna/);
  assert.match(getNextMissionHint([...ep2, 'cap7_coop_gate']), /Megabug/);
  assert.match(getNextMissionHint([...ep2, 'cap7_coop_gate', 'cap8_boss_bug']), /Campanha completa/);
});

test('calculo de nivel e timer de sessao saudavel', () => {
  assert.deepEqual(computeExplorerLevel(0), { level: 1, title: 'Aprendiz' });
  assert.deepEqual(computeExplorerLevel(125), { level: 2, title: 'Explorador' });
  assert.equal(formatSessionTimer(0), '00:00');
  assert.equal(formatSessionTimer(125), '02:05');
});
