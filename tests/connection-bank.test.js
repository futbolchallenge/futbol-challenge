
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync('index.html','utf8');
const match=html.match(/DB\.connection=(\[[\s\S]*?\]);\n/);
assert.ok(match,'Conexión futbolera debe tener banco declarado.');
const sandbox={DB:{}};
vm.runInNewContext(`DB.connection=${match[1]}`,sandbox);
const bank=sandbox.DB.connection;
assert.equal(bank.length,37);
const ids=new Set();
for(const q of bank){
 assert.ok(q.id&&!ids.has(q.id)); ids.add(q.id);
 assert.ok(q.prompt&&q.category&&q.trait);
 assert.equal(q.options.length,4);
 assert.equal(new Set(q.options).size,4);
 assert.ok(Number.isInteger(q.answer)&&q.answer>=0&&q.answer<4);
 assert.ok(q.rank>=1&&q.rank<=5);
}
assert.match(html,/data-mode="connection"/);
assert.match(html,/connection:item=>item\.id/);
assert.match(html,/if\(m==='connection'\)return \{sourceMode:m/);
assert.match(html,/connection:'CONEXIÓN FUTBOLERA'/);
console.log(`OK: ${bank.length} conexiones; IDs únicos, cuatro respuestas distintas, respuesta marcada, explicación y dificultad.`);
