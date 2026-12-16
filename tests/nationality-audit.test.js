const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync('index.html','utf8');
const match=html.match(/DB\.intruder=(\[[\s\S]*?\]);\n/);assert.ok(match,'DB.intruder debe estar disponible');
const sandbox={DB:{}};vm.runInNewContext(`DB.intruder=${match[1]}`,sandbox);
const expanded=sandbox.DB.intruder.filter(q=>q.id.startsWith('nationality-expanded-'));
assert.equal(expanded.length,452,'deben existir las 452 variantes internacionales');
const pools=new Map();
for(const q of expanded){
  const country=q.prompt.match(/selección (?:absoluta )?de (.+?)\./)?.[1];
  assert.ok(country,`${q.id}: falta país en el enunciado`);
  assert.equal(q.players.length,4);
  assert.equal(new Set(q.players).size,4);
  assert.ok(Number.isInteger(q.answer)&&q.answer>=0&&q.answer<4);
  const correct=q.players.filter((_,i)=>i!==q.answer);
  assert.equal(correct.length,3);
  if(!pools.has(country))pools.set(country,new Set());
  for(const p of correct)pools.get(country).add(p);
}
assert.equal(pools.size,25,'deben existir exactamente 25 selecciones');
const globalPlayers=new Set();
for(const [country,players] of pools){
  assert.ok(players.size>=6,`${country}: grupo demasiado pequeño`);
  for(const p of players){
    assert.ok(!globalPlayers.has(p),`${p}: asignado como correcto a más de una selección`);
    globalPlayers.add(p);
  }
}
assert.equal(globalPlayers.size,294,'deben existir 294 futbolistas únicos en los grupos correctos');
for(const q of expanded){
  const country=q.prompt.match(/selección (?:absoluta )?de (.+?)\./)[1];
  assert.ok(!pools.get(country).has(q.players[q.answer]),`${q.id}: el intruso forma parte del grupo correcto`);
}
const combos=new Set();
for(const q of expanded){
  const country=q.prompt.match(/selección (?:absoluta )?de (.+?)\./)[1];
  const trio=q.players.filter((_,i)=>i!==q.answer).sort().join('|');
  const key=country+'|'+trio;
  assert.ok(!combos.has(key),`${q.id}: trío repetido`);combos.add(key);
}
console.log('OK: 452 retos, 25 selecciones, 294 futbolistas únicos; sin solapamientos de nacionalidad, intrusos dentro del trío correcto ni tríos repetidos.');
