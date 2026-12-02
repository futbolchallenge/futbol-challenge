const assert = require('node:assert/strict');
const fs = require('node:fs');
const live = fs.readFileSync(require('node:path').join(__dirname, '..', 'auction-live.js'), 'utf8');

// El anfitrión espera usando la marca temporal compartida del cierre/revelado.
assert.match(live, /revealAge\s*<\s*5000/);
assert.match(live, /Math\.max\(50,\s*5000\s*-\s*revealAge\)/);
// Cuando el anfitrión revela un candidato que estaba oculto, también espera 5 s.
assert.match(live, /progressTimer\s*=\s*setTimeout\([\s\S]{0,180}\},5000\)/);
assert.doesNotMatch(live, /revealAge\s*<\s*2200/);
console.log('OK: la revelación permanece 5 segundos y el avance usa la marca de tiempo compartida.');
