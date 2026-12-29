const fs=require('node:fs');
const html=fs.readFileSync(require('node:path').join(__dirname,'..','index.html'),'utf8');
const easy=html.match(/const TIKI_EASY_CLUBS=new Set\(\[([\s\S]*?)\]\.map\(norm\)\);/);
if(!easy)throw new Error('No se encontró la lista de clubes fáciles.');
const clubs=[...easy[1].matchAll(/'([^']+)'/g)].map(x=>x[1]);
const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const set=new Set(clubs.map(norm));
for(const name of ['Real Madrid','Barcelona','Manchester United','Liverpool','Chelsea','Arsenal','Manchester City','Bayern Múnich','Juventus','AC Milan','Inter de Milán','PSG','Atlético de Madrid','Borussia Dortmund','Sevilla','Valencia','Napoli','Roma']){
  if(!set.has(norm(name)))throw new Error(`Falta club reconocible en fácil: ${name}`);
}
for(const name of ['Genoa','Sampdoria']){
  if(set.has(norm(name)))throw new Error(`Club que debe permanecer fuera de fácil: ${name}`);
}
const allowed=html.match(/function conditionAllowed\(c,level,cfg\)\{([\s\S]*?)\n \}/);
if(!allowed||!allowed[1].includes("level==='easy'&&!isEasy"))throw new Error('La dificultad fácil no filtra clubes mediante la lista.');
if(!html.includes('const board=generateBoard(s.difficulty,s.history);'))throw new Error('No se encontró el generador compartido de tableros.');
console.log('OK: clubes fáciles ampliados; Genoa y Sampdoria siguen fuera; el filtro está en el generador común.');
