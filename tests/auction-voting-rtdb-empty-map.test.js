const assert = require('node:assert/strict');
const core = require('../auction-core.js');
const state = {
  players: {
    a: { uid: 'a', name: 'Anfitrión', active: true, squad: [{ slot: 1 }, { slot: 12 }] },
    b: { uid: 'b', name: 'Invitado', active: true, squad: [{ slot: 1 }, { slot: 12 }] }
  },
  auction: { slot: 12, position: 'ENTRENADOR', finished: true }
};
const opened = core.beginVotingState(state, 1000);
// Simula RTDB: los objetos vacíos no sobreviven a la persistencia.
delete opened.voting.votes;
const first = core.castVoteState(opened, 'a', 'slot:1', 'b', 1001);
assert.equal(first.voting.votes['slot:1'].a, 'b');
const second = core.castVoteState(first, 'b', 'slot:1', 'a', 1002);
assert.equal(second.voting.votes['slot:1'].b, 'a');
assert.throws(() => core.castVoteState(second, 'a', 'slot:1', 'a', 1003), /Ya has votado/);
// También debe cerrar aunque RTDB haya eliminado un mapa vacío en alguna categoría.
delete second.voting.votes.team;
const closed = core.closeVotingState(second, 301000, () => 0);
assert.equal(closed.voting.closed, true);
assert.ok(closed.voting.results['slot:1']);
assert.equal(Object.keys(closed.voting.votes.coach||{}).length, 0, 'no debe inventar votos pendientes en entrenador');
console.log('OK: primer voto crea votes si RTDB omitió el objeto vacío; segundo voto y cierre correctos.');
