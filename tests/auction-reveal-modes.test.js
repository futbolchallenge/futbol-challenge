const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const mode=fs.readFileSync(path.join(__dirname,'..','auction-mode.js'),'utf8');
const live=fs.readFileSync(path.join(__dirname,'..','auction-live.js'),'utf8');

// La elección existe al crear la sala y la opción secreta es la predeterminada.
assert.match(mode,/<select id="auctionRevealMode"><option value="secret" selected>/);
assert.match(mode,/<option value="known">Revelada · nombre visible<\/option>/);
assert.match(mode,/revealMode:\$\('auctionRevealMode'\)\.value==='known'\?'known':'secret'/);

// El primer candidato permanece privado en el objeto del juego; solo se comparte su nombre
// cuando el anfitrión eligió expresamente el modo revelado.
assert.match(live,/initial\.auction\.player=null;initial\.auction\.options=\[\]/);
assert.match(live,/initial\.auction\.revealMode=room\.settings\?\.revealMode==='known'\?'known':'secret'/);
assert.match(live,/initial\.auction\.publicPlayerName=initial\.auction\.revealMode==='known'/);

// El modo se conserva al cambiar de puesto y al pasar al siguiente candidato.
assert.match(live,/revealMode:s\.auction\.revealMode==='known'\?'known':'secret'/);
assert.match(live,/t\.auction\.publicPlayerName=t\.auction\.revealMode==='known'/);

// El nombre solo se muestra antes del cierre en modo conocido.
// La foto se resuelve únicamente dentro de la rama de jugador revelado.
assert.match(live,/const publicName=!revealed&&a\.revealMode==='known'/);
assert.match(live,/a\.status==='skipped'\?`Descartado: \$\{playerName\}`:'Sin adjudicar'/);
assert.match(live,/if\(!photoRevealed\)\s*\{\s*portrait\.dataset\.photoKey='';\s*portrait\.innerHTML='<span>\?<\/span>';\s*\}\s*else\s*\{/);
assert.match(live,/const photoRevealed=revealed&&\(a\.status==='sold'\|\|a\.status==='forced'\)/);
assert.match(live,/if\(!directPhoto\)resolvePlayerPhoto\(player\)/);
assert.match(live,/https:\/\/en\.wikipedia\.org\/w\/api\.php/);

console.log('OK: modo secreto/revelado, nombre visible solo en modo revelado y foto solicitada después de la revelación.');
