const assert = require('node:assert/strict');
const fs = require('node:fs');
const live = fs.readFileSync(require('node:path').join(__dirname, '..', 'auction-live.js'), 'utf8');
const core = require('../auction-core.js');

// El anfitrión espera usando la marca temporal compartida del cierre/revelado.
assert.match(live, /revealAge\s*<\s*5000/);
assert.match(live, /Math\.max\(50,\s*5000\s*-\s*revealAge\)/);
// Cuando el anfitrión revela un candidato que estaba oculto, también espera 5 s.
assert.match(live, /progressTimer\s*=\s*setTimeout\([\s\S]{0,180}\},5000\)/);
assert.doesNotMatch(live, /revealAge\s*<\s*2200/);
const forced = core.forceAssignState({players:{p:{uid:'p',name:'Jugador',active:true,squad:[]}},auction:{slot:1,position:'POR',player:{id:99,n:'Portero'}}}, 'p', 12345);
assert.equal(forced.auction.soldAt,12345,'la asignación forzosa debe guardar una marca temporal compartida para revelar 5 segundos');
assert.equal(forced.auction.finished,true);
console.log('OK: la venta y la asignación forzosa guardan la marca temporal compartida para mostrar el jugador durante 5 segundos.');
