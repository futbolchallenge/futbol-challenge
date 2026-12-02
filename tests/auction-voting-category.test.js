const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const core = require('../auction-core.js');
const engine = require('../auction-engine.js');
const live = fs.readFileSync(path.join(__dirname, '..', 'auction-live.js'), 'utf8');

const state = {
  players: {
    a: { uid: 'a', name: 'Anfitrión', active: true, squad: [{ slot: 1 }, { slot: 12 }] },
    b: { uid: 'b', name: 'Invitado', active: true, squad: [{ slot: 1 }, { slot: 12 }] }
  },
  auction: { slot: 12, position: 'ENTRENADOR', finished: true }
};
const started = core.beginVotingState(state, 1000);
assert.equal(started.voting.voteKinds.length, 13);
const voted = core.castVoteState(started, 'a', 'slot:1', 'b', 1001);
assert.equal(voted.voting.votes['slot:1'].a, 'b');
assert.match(live, /voting\.votes\?\.\[v\.id\]\?\.\[uid\]/, 'la UI debe leer el voto desde voting.votes');
assert.match(live, /Voto enviado:/, 'la UI debe confirmar a quién se envió el voto');
assert.match(live, /id="auCategoryBanner"/, 'la categoría debe estar visible en la pantalla de juego');
assert.match(live, /Categoría de la partida:/);

const players = [
  { id: 1, n: 'Jugador Real Madrid', t: 'Real Madrid', b: '1994-01-01', p: ['G'] },
  { id: 2, n: 'Jugador Millwall', t: 'Millwall', b: '1994-01-01', p: ['G'] }
];
const categories = engine.makeCategories(players, [] ).players;
assert(categories.some(c => c.id === 'famous-clubs'));
assert(!categories.some(c => c.id === 'club:Millwall'), 'no debe crear categorías individuales para clubes poco conocidos');
assert(categories.some(c => c.id === 'birth:1990'));
console.log('OK: votos se leen y confirman desde el estado compartido; categoría visible; se eliminan categorías de clubes desconocidos.');
