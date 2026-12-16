const fs=require('node:fs');
const vm=require('node:vm');
const assert=require('node:assert/strict');
const html=fs.readFileSync('index.html','utf8');
const match=html.match(/DB\.intruder=(\[[\s\S]*?\]);/);
assert.ok(match,'DB.intruder debe estar disponible');
const sandbox={DB:{}};
vm.runInNewContext(`DB.intruder=${match[1]}`,sandbox);
const expanded=sandbox.DB.intruder.filter(q=>q.id.startsWith('nationality-expanded-'));
const manifest=JSON.parse(fs.readFileSync('data/nationality-player-audit-294.json','utf8'));
assert.equal(expanded.length,452,'deben existir 452 retos internacionales');
assert.equal(manifest.question_count,452);
assert.equal(manifest.country_count,25);
assert.equal(manifest.unique_player_count,294);
assert.equal(manifest.players.length,294,'el inventario debe incluir a los 294 futbolistas');
const pools=new Map();
for(const q of expanded){
  const country=q.prompt.match(/selección (?:absoluta )?de (.+?)\./)?.[1];
  assert.ok(country,`${q.id}: país no identificable`);
  assert.match(q.prompt,/selección absoluta de/,'la pregunta debe distinguir selección absoluta de categorías juveniles');
  if(!pools.has(country))pools.set(country,new Set());
  q.players.forEach((player,i)=>{if(i!==q.answer)pools.get(country).add(player)});
}
assert.equal(pools.size,25);
const manifestByCountry=new Map();
for(const p of manifest.players){
  assert.equal(p.status,'confirmed_senior_A_team',`${p.player}: estado documental`);
  assert.ok(/^https:\/\//.test(p.evidence_url),`${p.player}: falta fuente de internacionalidades`);
  if(!manifestByCountry.has(p.country))manifestByCountry.set(p.country,new Set());
  assert.ok(!manifestByCountry.get(p.country).has(p.player),`${p.player}: duplicado en inventario`);
  manifestByCountry.get(p.country).add(p.player);
}
assert.equal(manifestByCountry.size,25);
for(const [country,players] of pools){
  const documented=manifestByCountry.get(country);
  assert.ok(documented,`${country}: falta inventario documental`);
  assert.equal(documented.size,players.size,`${country}: recuento documental no coincide`);
  for(const player of players)assert.ok(documented.has(player),`${country}: ${player} sin registro individual en inventario`);
}
for(const [country,players] of pools){
  for(const player of players){
    for(const [otherCountry,otherPlayers] of pools){
      if(otherCountry!==country)assert.ok(!otherPlayers.has(player),`${player}: asignado como correcto a ${country} y ${otherCountry}`);
    }
  }
}
const special=new Map(manifest.players.filter(p=>p.review_note).map(p=>[p.player,p.review_note]));
for(const name of ['Wilfried Zaha','Robert Prosinečki','Miroslav Klose','Patrick Vieira','Pepe','Deco','Luis Suárez Miramontes'])
  assert.ok(special.has(name),`${name}: falta nota de revisión especial`);
console.log('OK: 452 retos, 25 selecciones y los 294 futbolistas del banco tienen entrada documental individual; selección absoluta explícita y casos especiales anotados.');
