const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync('index.html','utf8');const match=html.match(/DB\.lineup=(\[[\s\S]*?\]);\n/);assert.ok(match);
const sandbox={DB:{}};vm.runInNewContext(`DB.lineup=${match[1]}`,sandbox);const bank=sandbox.DB.lineup;assert.equal(bank.length,18);
const ids=new Set();for(const q of bank){assert.ok(q.id&&!ids.has(q.id));ids.add(q.id);assert.equal(q.lineup.flat().length,11);const missing=q.lineup.flat().filter(x=>x.includes('¿?'));assert.equal(missing.length,1);assert.equal(missing[0].split('·').slice(1).join('·').trim(), '¿?');assert.equal(q.options.length,4);assert.equal(new Set(q.options).size,4);assert.ok(q.answer>=0&&q.answer<4);assert.equal(q.options[q.answer],q.trait.match(/falta es ([^,\.]+)/)?.[1]||q.options[q.answer]);assert.ok(!q.lineup.flat().some(slot=>slot.includes(q.options[q.answer])),`la respuesta ya aparece en el once: ${q.id}`);}
const brazil=bank.find(q=>q.id==='lineup-005');assert.equal(brazil.options[brazil.answer],'Ronaldinho');
assert.ok(brazil.lineup.flat().includes('DEF · Edmílson'));
assert.ok(!brazil.lineup.flat().includes('DEL · Ronaldinho'));
const ajax=bank.find(q=>q.id==='lineup-015');assert.ok(ajax.lineup.flat().includes('MED · Ronald de Boer'));assert.equal(ajax.options[ajax.answer],'Finidi George');assert.ok(!ajax.lineup.flat().includes('DEL · Patrick Kluivert'));
const manU=bank.find(q=>q.id==='lineup-014');assert.ok(manU.lineup.flat().includes('MED · Jesper Blomqvist'));assert.equal(manU.options[manU.answer],'Dwight Yorke');
const argentina=bank.find(q=>q.id==='lineup-001');assert.ok(argentina.lineup.flat().includes('DEF · Nicolás Tagliafico'));assert.ok(!argentina.lineup.flat().includes('DEF · Marcos Acuña'));
// Respuestas verificadas contra las actas de las 18 finales incluidas en el banco.
const expectedMissing = {
  'lineup-001': 'Lionel Messi',
  'lineup-002': 'Blaise Matuidi',
  'lineup-003': 'Andrés Iniesta',
  'lineup-004': 'Simone Perrotta',
  'lineup-005': 'Ronaldinho',
  'lineup-006': 'Marcel Desailly',
  'lineup-007': 'Andrés Iniesta',
  'lineup-008': 'Karim Benzema',
  'lineup-009': 'Thomas Müller',
  'lineup-010': 'Maicon',
  'lineup-011': 'Steven Gerrard',
  'lineup-012': 'Didier Drogba',
  'lineup-013': 'Gennaro Gattuso',
  'lineup-014': 'Dwight Yorke',
  'lineup-015': 'Finidi George',
  'lineup-016': 'Nani',
  'lineup-017': 'Gerald Vanenburg',
  'lineup-018': 'Diego Pérez'
};
assert.equal(Object.keys(expectedMissing).length, bank.length);
for (const [id, expected] of Object.entries(expectedMissing)) {
  const q = bank.find(item => item.id === id);
  assert.ok(q, `falta la alineación ${id}`);
  assert.equal(q.options[q.answer], expected, `${id}: respuesta no coincide con el acta contrastada`);
}

console.log(`OK: ${bank.length} alineaciones; un hueco por once, respuesta coherente y las 18 respuestas contrastadas.`);

const brazil2002 = bank.find(q => q.id === 'lineup-005');
assert.ok(brazil2002);
assert.equal(brazil2002.lineup[1].length, 3, 'Brasil 2002 debe mostrar tres centrales');
assert.equal(brazil2002.lineup[2].length, 4, 'Brasil 2002 debe mostrar cuatro centrocampistas/carrileros');
assert.equal(brazil2002.lineup[3].length, 3, 'Brasil 2002 debe mostrar dos mediapuntas y un delantero');
assert.match(brazil2002.trait, /tres centrales/);
assert.equal(brazil2002.options[brazil2002.answer], 'Ronaldinho');
assert.ok(brazil2002.lineup.flat().includes('DEF · Edmílson'));
assert.ok(!brazil2002.lineup.flat().includes('DEL · Ronaldinho'));
