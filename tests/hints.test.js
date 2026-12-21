const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const start = html.indexOf('function buildQuestionHints(q){');
const end = html.indexOf('\nfunction toDuelQuestion(m,raw){', start);
assert(start >= 0 && end > start, 'No se encontró el generador actual de pistas.');
const context = { whoNation: () => null };
vm.runInNewContext(`${html.slice(start, end)}\nglobalThis.buildQuestionHints=buildQuestionHints;`, context);
const buildQuestionHints = context.buildQuestionHints;

const modes = ['quiz', 'career', 'vf', 'badge', 'who', 'stats', 'jersey'];
const data = Object.fromEntries(modes.map(mode => [
  mode,
  JSON.parse(fs.readFileSync(path.join(root, 'data', `${mode}.json`), 'utf8'))
]));
const dbStart = html.indexOf('const DB=') + 'const DB='.length;
const dbEnd = html.indexOf('};', dbStart) + 1;
const embeddedDb = JSON.parse(html.slice(dbStart, dbEnd));
data.photo = embeddedDb.photo;

function makeQuestion(mode, raw) {
  const q = {
    sourceMode: mode,
    raw,
    prompt: mode === 'vf' ? raw[0] : (raw[1] || raw[0]),
    explanation: mode === 'quiz' || mode === 'stats' ? raw[4] : raw[2],
    clues: mode === 'who' ? raw[1] : [],
    options: []
  };
  if (mode === 'quiz' || mode === 'stats') q.options = raw[2].map((label, i) => ({ label, correct: i === raw[3] }));
  if (mode === 'photo') q.options = raw[5].map(label => ({ label, correct: label === raw[4] }));
  if (mode === 'badge' || mode === 'career') q.options = [{ label: raw[0], correct: true }];
  if (mode === 'jersey') q.options = raw[3].map(label => ({ label, correct: label === raw[0] }));
  if (mode === 'vf') q.options = [{ label: raw[1], correct: true }];
  return q;
}

let total = 0;
for (const mode of [...modes, 'photo']) {
  let empty = 0;
  for (const raw of data[mode]) {
    const q = makeQuestion(mode, raw);
    const hints = buildQuestionHints(q);
    if (!hints.length) empty++;
    assert(hints.every(h => typeof h === 'string' && h.trim().length > 8), `${mode}: pista vacía`);
    assert.strictEqual(new Set(hints.map(h => h.toLowerCase())).size, hints.length, `${mode}: pistas repetidas`);
    const answer = q.options.find(option => option.correct)?.label;
    if (answer && !/^\d+(?:[.,]\d+)?$/.test(String(answer))) {
      const escaped = String(answer).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const answerPattern = new RegExp(`(^|[^\\p{L}\\p{N}])${escaped}(?=$|[^\\p{L}\\p{N}])`, 'iu');
      assert(!hints.some(h => answerPattern.test(h)), `${mode}: una pista revela la respuesta ${answer}`);
    }
    total++;
  }
  assert.strictEqual(empty, 0, `${mode}: hay preguntas sin pista`);
}

const matchFact = data.vf.find(raw => /partido entre .+? y .+? por .+? terminó/i.test(raw[0]));
assert(matchFact, 'Falta un caso de marcador para comprobar pistas de verdadero/falso.');
const matchHint = buildQuestionHints(makeQuestion('vf', matchFact))[0];
assert(matchHint.includes('acta del encuentro') && matchHint.includes(matchFact[0].match(/\d{4}-\d{2}-\d{2}/)[0]), 'La pista de marcador no identifica el partido.');

console.log(`OK: ${total.toLocaleString('es-CO')} preguntas revisadas en 8 modos; ninguna sin pista ni con la respuesta exacta expuesta en texto.`);
