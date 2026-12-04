const assert = require('node:assert/strict');
const data = require('../football-challenge-13-auction-data.json');
const engine = require('../auction-engine.js');
for (const formation of Object.keys(engine.FORMATIONS)) {
  for (const participants of [2, 3, 4]) {
    const plan = engine.createMatchPlan(data.players, formation, participants, { id: 'all', label: 'Todos los futbolistas' }, () => 0.37);
    for (const slot of plan.slots) {
      assert.equal(slot.options.length, participants + 1, `${formation} ${participants}p slot ${slot.slot}: cantidad de candidatos`);
      assert.equal(slot.options.filter(x => x.isSurprise).length, 1, `${formation} ${participants}p slot ${slot.slot}: exactamente un sorpresa`);
      const regular = slot.options.filter(x => !x.isSurprise);
      assert.equal(regular.length, participants);
      assert(regular.every(x => x.player.q), `${formation} ${participants}p: los candidatos normales deben tener posición principal verificada`);
    }
    const allIds = plan.slots.flatMap(s => s.options.map(o => String(o.player.id)));
    assert.equal(new Set(allIds).size, allIds.length, `${formation} ${participants}p: no repetir futbolistas entre puestos`);
  }
}
console.log('OK: las 20 formaciones y salas de 2, 3 y 4 participantes usan candidatos con posición principal verificada + exactamente un sorpresa por puesto, sin repetir futbolistas.');
