const fs=require('fs'),assert=require('assert');
const h=fs.readFileSync('index.html','utf8');
assert.match(h,/function openTikiEntry\(mode\)/);
assert.match(h,/if\(m==='tiki'\)\{openTikiEntry\('ai'\);return;\}/);
assert.match(h,/pendingDuelMode==='tiki'\)\{openTikiEntry\('local'\);return;\}/);
assert.match(h,/pendingDuelMode==='tiki'\)\{openTikiEntry\('online'\);return;\}/);
assert.match(h,/window\.FC_TIKI_OPEN_SETUP=mode=>\{showTikiSetup\(\);if\(mode\)updateModeChoice\(mode\);\}/);
console.log('OK: las tres opciones del menú general de Tiki-Taka abren la configuración real y seleccionan el modo correspondiente.');
