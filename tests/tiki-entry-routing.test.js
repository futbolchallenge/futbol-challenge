const fs=require('fs'),assert=require('assert');
const h=fs.readFileSync('index.html','utf8');
assert.match(h,/function openTikiEntry\(mode\)/);
assert.match(h,/window\.FC_TIKI_OPEN_SETUP=mode=>\{showTikiSetup\(\);if\(mode\)updateModeChoice\(mode\);return true;\}/);
assert.match(h,/\[\['playSolo','ai'\],\['playDuel','local'\],\['playOnline','online'\]\]\.forEach/);
assert.match(h,/if\(pendingDuelMode!=='tiki'\)return;\s*event\.preventDefault\(\);event\.stopImmediatePropagation\(\);\s*\$\('gameOptions'\)\.classList\.add\('hidden'\);\s*openTikiEntry\(mode\);/);
console.log('OK: captura las tres opciones de Tiki-Taka y evita que los manejadores antiguos oculten el menú sin abrir la configuración.');
