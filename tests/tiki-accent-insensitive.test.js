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
  ['João Félix', 'joao felix'], ['Nwankwo Kanu', 'nwankwo kanu']
]) assert.strictEqual(normalize(input), expected, input);

const playersMatch = html.match(/const TIKI_PLAYERS=(\[.*?\]);\n/s);
assert(playersMatch, 'Debe existir el banco de futbolistas de Tiki-Taka.');
const players = JSON.parse(playersMatch[1]);
const zeRoberto = players.find(p => p.name === 'Zé Roberto');
assert(zeRoberto, 'Zé Roberto debe existir en el banco de Tiki-Taka.');
assert(zeRoberto.aliases.includes('Ze Roberto'), 'Debe existir el alias sin tilde de Zé Roberto.');
const lookup = input => {
  const key = normalize(input);
  if (!key) return null;
  return players.find(p => normalize(p.name) === key || p.aliases.some(a => normalize(a) === key)) || null;
};
assert.strictEqual(lookup('Zé Roberto').name, 'Zé Roberto');
assert.strictEqual(lookup('Ze Roberto').name, 'Zé Roberto');
assert.strictEqual(lookup('ze roberto').name, 'Zé Roberto');
assert.strictEqual(lookup('Ribery').name, 'Franck Ribéry');
assert.strictEqual(lookup('Ribéry').name, 'Franck Ribéry');
assert.match(html, /function lookupPlayer\(answer\)\{const k=norm\(answer\);/);
assert.ok(html.includes('<title>Fútbol Challenge 14.0 — Subasta online</title>'));
assert.ok(html.includes('EDICIÓN 14.0 · SUBASTA ONLINE'));
assert.ok(html.includes('FÚTBOL CHALLENGE 14.0 · Juego de entretenimiento no oficial.'));
console.log('OK: lookup real del banco acepta Zé Roberto/Ze Roberto y Ribéry/Ribery; edición visible 14.0.');
