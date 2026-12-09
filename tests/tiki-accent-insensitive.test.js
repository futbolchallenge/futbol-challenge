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
  ['Ribéry', 'ribery'],
  ['ribery', 'ribery'],
  ['Franck Ribéry', 'franck ribery'],
  ['Franck Ribery', 'franck ribery'],
  ['RIBÉRY', 'ribery'],
  ['Zinédine Zidane', 'zinedine zidane'],
  ['João Félix', 'joao felix'],
  ['Nwankwo Kanu', 'nwankwo kanu']
]) assert.strictEqual(normalize(input), expected, input);
assert.match(html, /function lookupPlayer\(answer\)\{const k=norm\(answer\);[\s\S]{0,180}norm\(p\.name\)===k/);
assert.ok(html.includes('"name":"Franck Ribéry"'), 'El banco debe contener el caso de prueba de Franck Ribéry.');
assert.ok(html.includes('(p.aliases||[]).some(a=>norm(a)===k)'), 'Los alias también deben compararse sin tildes.');
assert.ok(html.includes('FÚTBOL CHALLENGE 13.0 · Juego de entretenimiento no oficial.'));
assert.ok(!html.includes('FÚTBOL CHALLENGE 12.0 · Lanzamiento oficial'));
console.log('OK: nombres con y sin tilde coinciden; se normalizan también alias; textos visibles actualizados.');
