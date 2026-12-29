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
assert.equal(opened.voting.deadline, 301000, 'la votación debe durar cinco minutos');
const voted = core.castVoteState(opened, 'a', 'slot:1', 'b', 180000);
assert.equal(voted.voting.votes['slot:1'].a, 'b', 'se debe poder votar durante el plazo ampliado');
assert.throws(() => core.castVoteState(opened, 'a', 'slot:1', 'b', 302000), /cerrada/);
console.log('OK: ventana de votación de 300 segundos y voto permitido durante el plazo.');
