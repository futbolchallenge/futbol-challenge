const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');

const html = fs.readFileSync('index.html', 'utf8');
const match = html.match(/DB\.intruder=(\[[\s\S]*?\]);\n/);
assert.ok(match, 'DB.intruder debe estar disponible');
const sandbox = { DB: {} };
vm.runInNewContext(`DB.intruder=${match[1]}`, sandbox);
const bank = sandbox.DB.intruder;

// Copa Mundial masculina 2026: campeón y máximos goleadores contrastados con FIFA.
const worldCup = bank.filter(q => q.category === 'MUNDIALES' && /2026/.test(q.prompt + q.trait));
assert.ok(worldCup.length >= 5, 'deben existir preguntas actualizadas del Mundial 2026');
for (const q of worldCup.filter(q => /fueron campeonas de la Copa Mundial masculina/.test(q.prompt))) {
  assert.match(q.trait, /España fue campeona en 2026/);
  assert.notEqual(q.players[q.answer], 'España');
}
const goldenBoot = bank.find(q => q.id === 'variety13-wc-008');
assert.ok(goldenBoot, 'falta la pregunta de goleadores del Mundial 2026');
assert.match(goldenBoot.trait, /Mbappé marcó diez goles, Messi ocho y Bellingham siete/);
assert.match(goldenBoot.trait, /Harry Kane anotó seis/);
assert.match(goldenBoot.trait, /Haaland también llegó a siete/);
assert.equal(goldenBoot.players[goldenBoot.answer], 'Harry Kane');

// Campeones 2025/26 contrastados con UEFA, CAF y CONMEBOL.
const latestChampions = [
  { id: 'tournament-history-061', champion: 'Mamelodi Sundowns', year: '2026' },
  { id: 'tournament-history-064', champion: 'Palmeiras', year: '2026' },
  { id: 'europe-africa-history-039', champion: 'Aston Villa', year: '2026' },
  { id: 'europe-africa-history-006', champion: 'Paris Saint-Germain', year: '2026' },
];
for (const expected of latestChampions) {
  const q = bank.find(item => item.id === expected.id);
  assert.ok(q, `falta ${expected.id}`);
  assert.ok(q.trait.includes(expected.champion), `${expected.id}: campeón incorrecto`);
  assert.ok(q.trait.includes(expected.year), `${expected.id}: año incorrecto`);
  assert.notEqual(q.players[q.answer], expected.champion, `${expected.id}: campeón marcado como intruso`);
}

// AFCON 2025: decisión definitiva del TAS/CAS, 24-11-2026.
const afcon = bank.filter(q => q.id.startsWith('afcon-2025-'));
assert.equal(afcon.length, 3);
assert.ok(afcon.every(q => q.trait.includes('Senegal fue confirmada como campeona de 2025')));
assert.ok(afcon.every(q => q.players[q.answer] !== 'Senegal'));

// Balón de Oro masculino 2026.
const ballon = bank.find(q => q.id === 'variety-award-033');
assert.ok(ballon);
assert.match(ballon.trait, /Rodri ganó en 2024, Dembélé en 2025 y Kane en 2026/);
assert.equal(ballon.players[ballon.answer], 'Erling Haaland');

console.log('OK: resultados 2025/26, Mundial 2026, Bota de Oro, Balón de Oro y decisión AFCON 2025 protegidos contra regresiones.');
