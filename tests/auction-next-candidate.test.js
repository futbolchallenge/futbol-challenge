const assert = require('node:assert/strict');
const core = require('../auction-core.js');

const players = [
  { uid: 'host', name: 'Anfitrión', budget: 1000 },
  { uid: 'guest', name: 'Invitado', budget: 1000 }
];
const options = [
  { player: { id: 'p1', n: 'Jugador Uno' } },
  { player: { id: 'p2', n: 'Jugador Dos' }, isSurprise: false },
  { player: { id: 'p3', n: 'Jugador Tres' }, isSurprise: true }
];

let state = core.makeInitialState({ players, slot: 1, position: 'POR', options, hostUid: 'host' });
state = core.placeBidState(state, 'host', 50, 1000);
state = core.closeAuctionState(state, 7000);
assert.equal(state.players.host.budget, 950);
assert.equal(state.auction.winnerUid, 'host');
assert.equal(state.auction.player.n, 'Jugador Uno');

// El candidato siguiente no debe heredar el winnerUid del anterior.
state = core.setNextCandidateState(state, { player: null }, 1);
state.auction.player = null; // el nombre sigue privado durante la puja
assert.equal(state.auction.finished, false);
assert.equal(state.auction.winnerUid, undefined);
assert.equal(state.auction.winnerName, undefined);
assert.equal(state.auction.bidderUid, null);
assert.equal(state.auction.lastBidderName, null);
assert.equal(core.eligibleToBid(state, 'guest'), true);
state = core.placeBidState(state, 'guest', 5, 8000);
assert.equal(state.auction.bidderUid, 'guest');

// El SKIP también vuelve a estar disponible en el siguiente candidato.
state.auction.finished = false;
state.auction.bidderUid = null;
state.auction.currentBid = 0;
state.auction.lastBidAt = null;
state = core.voteSkipState(state, 'guest', 9000);
assert.equal(state.auction.skipVotes.guest, true);

console.log('OK: el siguiente candidato acepta pujas y SKIP; no hereda ganador ni cierre anterior.');
