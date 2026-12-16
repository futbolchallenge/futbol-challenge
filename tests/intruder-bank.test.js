const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync('index.html','utf8');
const match=html.match(/DB\.intruder=(\[[\s\S]*?\]);\n/);assert.ok(match);
const sandbox={DB:{}};vm.runInNewContext(`DB.intruder=${match[1]}`,sandbox);
const bank=sandbox.DB.intruder;assert.equal(bank.length,1009);
const ids=new Set();for(const q of bank){assert.ok(q.id&&!ids.has(q.id));ids.add(q.id);assert.ok(q.prompt&&q.trait);assert.equal(q.players.length,4);assert.equal(new Set(q.players).size,4);assert.ok(q.answer>=0&&q.answer<4);assert.ok(q.rank>=1&&q.rank<=5);}
const deco=bank.find(q=>q.id==='nationality-04');assert.deepEqual(Array.from(deco.players),['Cristiano Ronaldo','Nani','Luís Figo','Kaká']);assert.equal(deco.answer,3);
const france98=bank.find(q=>q.id==='worldcup-03');assert.equal(france98.players[france98.answer],'Karim Benzema');assert.match(france98.trait,/19 de diciembre de 1987/);assert.doesNotMatch(france98.trait,/nació después de aquel Mundial/);
const expanded=bank.filter(q=>q.id.startsWith('nationality-expanded-'));assert.equal(expanded.length,452);
assert.ok(expanded.every(q=>! /\b(?:Germany|Brazil|Spain|France|Italy|Netherlands|England|Belgium|Japan|Morocco|Denmark|Norway|Sweden|Turkey|Poland|Mexico|Cameroon)\b/.test(q.prompt+' '+q.trait)));
const trioKeys=new Set();for(const q of expanded){const country=q.prompt.match(/selección (?:absoluta )?de (.+?)\./)?.[1];assert.ok(country);const trio=q.players.filter((_,i)=>i!==q.answer).slice().sort().join('|');const key=country+'|'+trio;assert.ok(!trioKeys.has(key),`trío repetido: ${q.id}`);trioKeys.add(key);}

// La misma persona no puede formar parte de dos grupos nacionales de respuestas correctas.
const correctPools=new Map();
for(const q of expanded){
  const country=q.prompt.match(/selección (?:absoluta )?de (.+?)\./)?.[1];
  const correct=q.players.filter((_,i)=>i!==q.answer);
  if(!correctPools.has(country))correctPools.set(country,new Set());
  for(const player of correct)correctPools.get(country).add(player);
}
const playerCountries=new Map();
for(const [country,players] of correctPools){
  for(const player of players){
    if(!playerCountries.has(player))playerCountries.set(player,[]);
    playerCountries.get(player).push(country);
  }
}
for(const [player,countries] of playerCountries){
  assert.equal(countries.length,1,`${player} aparece como respuesta correcta en varias selecciones: ${countries.join(', ')}`);
}
for(const q of expanded){
  const country=q.prompt.match(/selección (?:absoluta )?de (.+?)\./)?.[1];
  assert.ok(!correctPools.get(country).has(q.players[q.answer]),`${q.id}: el intruso pertenece al grupo correcto de ${country}`);
}
const competitionHistory=bank.filter(q=>q.id.startsWith('competition-history-')||q.id.startsWith('tournament-history-')||q.id.startsWith('europe-africa-history-')||q.id.startsWith('duplicate-repair-'));assert.equal(competitionHistory.length,374);assert.ok(competitionHistory.every(q=>q.prompt&&q.trait&&q.players.length===4));const tournamentHistory=bank.filter(q=>q.id.startsWith('tournament-history-'));assert.equal(tournamentHistory.length,176);assert.equal(tournamentHistory.filter(q=>q.category==='COPA ASIÁTICA').length,17);assert.equal(tournamentHistory.filter(q=>q.category==='COPA LIBERTADORES').length,24);
assert.equal(tournamentHistory.filter(q=>q.category==='CAF CHAMPIONS LEAGUE').length,3);assert.equal(tournamentHistory.filter(q=>q.category==='MUNDIAL DE CLUBES').length,21);
console.log(`OK: ${bank.length} preguntas; 452 variantes de selecciones y 377 preguntas históricas y de competiciones, cuatro opciones, respuesta y explicación.`);

// Additional official club-competition history batch
const euroAfrica = bank.filter(q => q.id.startsWith('europe-africa-history-'));
assert.equal(euroAfrica.length, 89);
assert.equal(euroAfrica.filter(q => q.category === 'UEFA CHAMPIONS LEAGUE').length, 30);
assert.equal(euroAfrica.filter(q => q.category === 'UEFA EUROPA LEAGUE').length, 30);
assert.equal(euroAfrica.filter(q => q.category === 'CAF CHAMPIONS LEAGUE').length, 29);

const optionSets=bank.map(q=>q.players.slice().sort().join('|'));assert.equal(new Set(optionSets).size,1009,'no deben repetirse combinaciones de opciones');
const categories=bank.map(q=>q.category);assert.ok(!categories.includes('RECORDS DEL MUNDIAL'));assert.ok(!categories.includes('CHAMPIONS LEAGUE'));assert.ok(!categories.includes('MUNDIAL 2026'));
const repaired=bank.filter(q=>q.id.startsWith('duplicate-repair-'));assert.equal(repaired.length,31);

// Limpieza editorial global: evita explicaciones con doble punto, espacios sobrantes
// y la contracción incorrecta «de el» en el nombre del torneo.
for (const q of bank) {
  for (const field of ['prompt', 'trait']) {
    assert.ok(!q[field].includes('..'), `${q.id}: doble punto en ${field}`);
    assert.equal(q[field], q[field].trim(), `${q.id}: espacio sobrante en ${field}`);
    assert.ok(!/\bde el Mundial\b/.test(q[field]), `${q.id}: contracción incorrecta en ${field}`);
  }
}

// AFCON 2025: el laudo definitivo del TAS/CAS confirma a Senegal como campeón.
const afcon2025=bank.filter(q=>q.id.startsWith('afcon-2025-'));
assert.equal(afcon2025.length,3);
assert.deepEqual(Array.from(afcon2025,q=>q.players[q.answer]),['Marruecos','Nigeria','Marruecos']);
assert.ok(afcon2025.every(q=>q.category==='COPA AFRICANA DE NACIONES' && /Senegal fue confirmada como campeona de 2025 por el TAS\/CAS/.test(q.trait)));

// Actualización de campeones 2026: CAF Champions League y Copa Libertadores.
const caf2026=bank.filter(q=>/^tournament-history-06[123]$/.test(q.id));
assert.equal(caf2026.length,3);
assert.ok(caf2026.every(q=>q.category==='CAF CHAMPIONS LEAGUE' && q.players[q.answer] !== 'Mamelodi Sundowns' && /Mamelodi Sundowns fue campeón de 2026/.test(q.trait)));
const lib2026=bank.filter(q=>/^tournament-history-06[456]$/.test(q.id));
assert.equal(lib2026.length,3);
assert.ok(lib2026.every(q=>q.category==='COPA LIBERTADORES' && q.players[q.answer] !== 'Palmeiras' && /Palmeiras fue campeón de 2026/.test(q.trait)));

// Regression: club aliases must not appear as separate options in the same question.
const clubAlias = value => {
  const normalized = value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
    .replace(/[^a-z0-9]+/g,' ').trim().replace(/\s+/g,' ');
  const aliases = {
    'marseille':'olympique de marseille',
    'olympique de marseille':'olympique de marseille',
    'inter':'inter de milan',
    'inter de milan':'inter de milan',
    'paris':'paris saint germain',
    'psg':'paris saint germain',
    'paris saint germain':'paris saint germain',
    'bayern':'bayern munich',
    'bayern munich':'bayern munich',
    'bayern munchen':'bayern munich',
    'tottenham':'tottenham hotspur',
    'tottenham hotspur':'tottenham hotspur',
    'dortmund':'borussia dortmund',
    'borussia dortmund':'borussia dortmund',
    'man united':'manchester united',
    'manchester united':'manchester united',
    'ac milan':'ac milan',
    'milan':'ac milan',
    'sporting':'sporting cp',
    'sporting cp':'sporting cp'
  };
  return aliases[normalized] || normalized;
};
for (const q of bank.filter(q => ['UEFA CHAMPIONS LEAGUE','UEFA EUROPA LEAGUE','CAF CHAMPIONS LEAGUE'].includes(q.category))) {
  const canonical = q.players.map(clubAlias);
  assert.equal(new Set(canonical).size, 4, `${q.id}: opciones duplicadas por alias: ${q.players.join(' / ')}`);
}
const marseilleRepair = bank.find(q => q.id === 'europe-africa-history-003');
assert.deepEqual(Array.from(marseilleRepair.players), ['AC Milan','Benfica','Olympique de Marseille','Liverpool']);
assert.equal(marseilleRepair.players[marseilleRepair.answer], 'Benfica');
assert.match(marseilleRepair.trait, /Benfica no ganó ninguna de esas tres ediciones/);
