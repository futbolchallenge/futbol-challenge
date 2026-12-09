const fs=require('fs'),assert=require('assert');
const h=fs.readFileSync('index.html','utf8');
const moduleStart=h.indexOf('/* TIKI-TAKA TOE · subsistema aislado');
const route=h.indexOf('function routeLegacyTikiChoice');
const moduleEnd=h.indexOf('window.FutbolChallengeTiki=');
assert(moduleStart>=0&&route>moduleStart&&route<moduleEnd,'routing is installed inside the Tiki module');
assert.match(h,/function routeLegacyTikiChoice\(event,mode\)[\s\S]*?pendingDuelMode!=='tiki'[\s\S]*?event\.stopImmediatePropagation\(\)[\s\S]*?showTikiSetup\(\)[\s\S]*?updateModeChoice\(mode\)/);
assert.match(h,/\[\['playSolo','ai'\],\['playDuel','local'\],\['playOnline','online'\]\]\.forEach/);
console.log('OK: los tres botones se interceptan dentro del propio módulo Tiki-Taka antes de los manejadores generales.');
