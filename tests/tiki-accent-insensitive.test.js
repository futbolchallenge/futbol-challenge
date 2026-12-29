const fs = require('fs');
const assert = require('assert');
const vm = require('vm');
const html = fs.readFileSync('index.html', 'utf8');
const match = html.match(/function fcNormalizeTikiPlayerName\(value\)\s*\{[\s\S]*?\n \}/);
assert(match, 'Debe existir el normalizador compartido de nombres Tiki-Taka.');
const context = {};
vm.runInNewContext(match[0] + '\nthis.normalizeName = fcNormalizeTikiPlayerName;', context);
const normalize = context.normalizeName;
for (const [input, expected] of [
  ['Ribéry', 'ribery'], ['ribery', 'ribery'], ['Franck Ribéry', 'franck ribery'],
  ['Franck Ribery', 'franck ribery'], ['RIBÉRY', 'ribery'],
  ['Zé Roberto', 'ze roberto'], ['Ze Roberto', 'ze roberto'],
  ['  ZE   ROBERTO  ', 'ze roberto'], ['Zinédine Zidane', 'zinedine zidane'],
  ['João Félix', 'joao felix'], ['Luís Figo', 'luis figo'], ['Ángel Di María', 'angel di maria'],
  ['Radamel Falcão', 'radamel falcao'], ['Håland', 'haland'],
  ['Muñoz', 'muñoz'], ['Munoz', 'munoz']
]) assert.strictEqual(normalize(input), expected, input);
assert.notStrictEqual(normalize('Muñoz'), normalize('Munoz'), 'La ñ debe seguir siendo distinta de la n.');

const playersMatch = html.match(/const TIKI_PLAYERS=(\[.*?\]);\n/s);
assert(playersMatch, 'Debe existir el banco de futbolistas de Tiki-Taka.');
const players = JSON.parse(playersMatch[1]);
const exactNames = new Map(), exactAliases = new Map(), normalizedNames = new Map(), normalizedAliases = new Map();
for (const player of players) {
  const name = player.name.toLocaleLowerCase('es').trim();
  if (!exactNames.has(name)) exactNames.set(name, player);
  const nk = normalize(player.name); if (!normalizedNames.has(nk)) normalizedNames.set(nk, player);
  for (const alias of player.aliases || []) {
    const ak = alias.toLocaleLowerCase('es').trim(); if (!exactAliases.has(ak)) exactAliases.set(ak, player);
    const ank = normalize(alias); if (!normalizedAliases.has(ank)) normalizedAliases.set(ank, player);
  }
}
const lookup = input => {
  const key = normalize(input), raw = String(input ?? '').trim().toLocaleLowerCase('es');
  if (!key) return null;
  return exactNames.get(raw) || exactAliases.get(raw) || normalizedNames.get(key) || normalizedAliases.get(key) || null;
};

for (const [input, expected] of [
  ['Zé Roberto', 'Zé Roberto'], ['Ze Roberto', 'Zé Roberto'], ['ze roberto', 'Zé Roberto'],
  ['Ribery', 'Franck Ribéry'], ['Ribéry', 'Franck Ribéry'],
  ['Angel Di Maria', 'Ángel Di María'], ['Ángel Di María', 'Ángel Di María'],
  ['Radamel Falcao', 'Radamel Falcao'], ['Falcao', 'Radamel Falcao'], ['Falcão', 'Falcão']
]) assert.strictEqual(lookup(input)?.name, expected, `lookup(${input})`);

// Verifica todos los nombres del banco: quitar marcas diacríticas no debe impedir encontrarlos.
const stripMarks = value => value.normalize('NFD').replace(/n\u0303/gi, '\uE000').replace(/\p{M}/gu, '').replace(/\uE000/g, 'ñ');
let checked = 0;
const normalizedNameCounts = new Map();
for (const player of players) {
  for (const key of [player.name, ...(player.aliases || [])].map(normalize)) normalizedNameCounts.set(key, (normalizedNameCounts.get(key) || 0) + 1);
}
for (const player of players) {
  if (/\p{M}/u.test(player.name.normalize('NFD')) && normalizedNameCounts.get(normalize(player.name)) === 1) {
    const plain = stripMarks(player.name);
    assert.strictEqual(lookup(plain)?.name, player.name, `Debe encontrar ${player.name} escribiendo ${plain}`);
    checked++;
  }
}
assert.ok(checked > 100, `Se esperaba comprobar una cantidad significativa de nombres con diacríticos; se comprobaron ${checked}.`);
assert.match(html, /function lookupPlayer\(answer\)\{/);
assert.ok(html.includes('<title>Fútbol Challenge 14.0 — Subasta online</title>'));
assert.ok(html.includes('EDICIÓN 14.0 · SUBASTA ONLINE'));
assert.ok(html.includes('FÚTBOL CHALLENGE 14.0 · Juego de entretenimiento no oficial.'));
console.log(`OK: búsqueda insensible a diacríticos validada con casos concretos y ${checked} nombres reales del banco; ñ preservada; edición 14.0.`);
