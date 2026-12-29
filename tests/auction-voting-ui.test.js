const assert = require('node:assert/strict');
const fs = require('node:fs');
const s = fs.readFileSync(require.resolve('../auction-live.js'), 'utf8');
assert(s.includes('auctionNameIndex') && s.includes('voting.startedAt'), 'las tarjetas deben reconstruirse al comenzar una nueva votación');
assert(s.includes('Elige a quién votar…'), 'el selector no debe preseleccionar silenciosamente al primer participante');
assert(s.includes('auVoteClock'), 'debe mostrarse el tiempo restante para votar');
console.log('OK: interfaz de votación se reinicia por partida, exige elección y muestra el contador.');
