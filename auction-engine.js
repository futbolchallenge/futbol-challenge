/* Football Challenge 14.0 — motor de selección de Subasta.
   Datos permitidos: 11footy players.csv + posiciones observadas en match_players.csv;
   Reep entities.csv.gz. No inventa nacionalidades, fotos ni historial de entrenadores. */
(function(global){
 'use strict';
 const POSITION_CODES={
  POR:['G','GK'],
  DFC:['CD','CD-L','CD-R','SW','D'],
  LD:['RB','DR'],
  LI:['LB','DL'],
  CAD:['RB','RM'],
  CAI:['LB','LM'],
  MCD:['DM','DMC','DML','DMR'],
  MC:['CM','CM-L','CM-R','RCM','M'],
  MD:['RM','MR'],
  MI:['LM','ML'],
  MCO:['AM','AMC','AM-L','AM-R'],
  ED:['RF','RCF','AM-R'],
  EI:['LF','AM-L'],
  DC:['CF-L','CF-R','FW','F','RCF']
 };
 const FORMATIONS={
 '4-3-3':['POR','LD','DFC','DFC','LI','MC','MC','MC','ED','DC','EI'],
 '4-4-2':['POR','LD','DFC','DFC','LI','MD','MC','MC','MI','DC','DC'],
 '4-2-3-1':['POR','LD','DFC','DFC','LI','MCD','MCD','ED','MCO','EI','DC'],
 '3-5-2':['POR','DFC','DFC','DFC','MD','MC','MCD','MC','MI','DC','DC'],
 '4-1-4-1':['POR','LD','DFC','DFC','LI','MCD','MD','MC','MC','MI','DC'],
 '3-4-3':['POR','DFC','DFC','DFC','MD','MC','MC','MI','ED','DC','EI'],
 '5-3-2':['POR','CAD','DFC','DFC','DFC','CAI','MC','MC','MC','DC','DC'],
 '5-4-1':['POR','CAD','DFC','DFC','DFC','CAI','MD','MC','MC','MI','DC'],
 '4-4-1-1':['POR','LD','DFC','DFC','LI','MD','MC','MC','MI','MCO','DC'],
 '4-5-1':['POR','LD','DFC','DFC','LI','MD','MC','MC','MC','MI','DC'],
 '3-4-2-1':['POR','DFC','DFC','DFC','MD','MC','MC','MI','MCO','MCO','DC'],
 '4-3-1-2':['POR','LD','DFC','DFC','LI','MC','MC','MC','MCO','DC','DC'],
 '3-4-1-2':['POR','DFC','DFC','DFC','MD','MC','MC','MI','MCO','DC','DC'],
 '4-3-2-1':['POR','LD','DFC','DFC','LI','MC','MC','MC','MCO','MCO','DC'],
 '3-1-4-2':['POR','DFC','DFC','DFC','MCD','MD','MC','MC','MI','DC','DC'],
 '4-1-3-2':['POR','LD','DFC','DFC','LI','MCD','MC','MCO','MC','DC','DC'],
 '4-2-2-2':['POR','LD','DFC','DFC','LI','MCD','MCD','MCO','MCO','DC','DC'],
 '4-2-4':['POR','LD','DFC','DFC','LI','MCD','MC','ED','DC','DC','EI'],
 '5-2-3':['POR','CAD','DFC','DFC','DFC','CAI','MC','MC','ED','DC','EI'],
 '4-6-0':['POR','LD','DFC','DFC','LI','MC','MC','MC','MCO','MCO','MCO']
 };
 const uniq=a=>[...new Set(a)];
 function eligiblePlayers(players,position){
   const codes=new Set(POSITION_CODES[position]||[]);
   return players.filter(p=>{
   // q = posición específica con más minutos reales en las competiciones incluidas.
   // Si el registro trae q, no usar la lista histórica p: incluye posiciones ocasionales.
   if(Object.prototype.hasOwnProperty.call(p,'q'))return !!p.q&&codes.has(p.q);
   return Array.isArray(p.p)&&p.p.some(c=>codes.has(c));
  });
 }
 // Lista blanca de figuras ampliamente reconocibles. Se usa para los candidatos normales;
 // el único candidato sorpresa de cada puesto se toma del resto de la base de datos.
 const KNOWN_NAMES=new Set((`const KNOWN_NAMES=new Set((`).split('|').map(x=>x.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()));
 const normName=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 function makeCategories(players,coaches){
  // Evitar categorías aleatorias basadas en clubes de segunda/tercera línea
  // que resultan desconocidos. Agrupamos únicamente clubes de reconocimiento global.
  const famousFragments=[
   'real madrid','barcelona','manchester city','manchester united','liverpool','arsenal','chelsea','tottenham',
   'bayern','borussia dortmund','juventus','inter','internazionale','milan','paris saint-germain','atletico madrid',
   'ajax','benfica','porto','sporting cp','celtic','rangers','galatasaray','fenerbahce','olympiacos',
   'boca juniors','river plate','flamengo','palmeiras','santos'
  ];
  const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
  const cats=[{id:'all',label:'Todos los futbolistas',test:()=>true}];
  const famous=players.filter(p=>famousFragments.some(fragment=>norm(p.t).includes(norm(fragment))));
  if(famous.length)cats.push({id:'famous-clubs',label:'Clubes gigantes: Madrid, Barça, City, United, Liverpool…',test:p=>famousFragments.some(fragment=>norm(p.t).includes(norm(fragment)))});
  const decades=uniq(players.map(p=>p.b&&/^\d{4}/.test(p.b)?Math.floor(Number(p.b.slice(0,4))/10)*10:null).filter(Boolean)).sort((a,b)=>b-a);
  decades.forEach(decade=>cats.push({id:'birth:'+decade,label:`Nacidos entre ${decade} y ${decade+9}`,test:p=>p.b&&Math.floor(Number(p.b.slice(0,4))/10)*10===decade}));
  const coachCountries=uniq(coaches.map(c=>c.country).filter(Boolean)).sort();
  return {players:cats,coachCountries};
 }
 function eligibleForCategory(players,position,category){
   const pool=eligiblePlayers(players,position);
   return category?.test?pool.filter(category.test):pool;
 }
 function chooseOptions(players,position,participantCount,category,random=Math.random){
   const pool=eligibleForCategory(players,position,category);
   if(pool.length<participantCount+1)throw new Error(`No hay ${participantCount+1} candidatos verificados para ${position} en la categoría seleccionada.`);
   const shuffled=pool.slice();
   for(let i=shuffled.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[shuffled[i],shuffled[j]]=[shuffled[j],shuffled[i]];}
   const chosen=shuffled.slice(0,participantCount+1);
   const trollIndex=Math.floor(random()*chosen.length);
   return chosen.map((p,i)=>({player:p,isSurprise:i===trollIndex}));
 }
 function shuffleCopy(items,random=Math.random){
   const out=items.slice();
   for(let i=out.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[out[i],out[j]]=[out[j],out[i]];}
   return out;
 }
 function allocateFromPools(slots,basePools,category,needed,random=Math.random){
   const pools=slots.map((position,index)=>({index,position,pool:category?.test?basePools.get(position).filter(category.test):basePools.get(position)}));
   // Las posiciones con menos candidatos se reservan primero. Así los puestos
   // repetidos (por ejemplo, tres MC en 4-3-3) no agotan el mismo grupo.
   pools.sort((a,b)=>a.pool.length-b.pool.length || a.index-b.index);
   const used=new Set(),allocated=new Array(slots.length);
   for(const entry of pools){
     const available=entry.pool.filter(p=>!used.has(String(p.id)));
     if(available.length<needed)return null;
     const known=available.filter(p=>KNOWN_NAMES.has(normName(p.n||p.name)));
     const surprisePool=available.filter(p=>!KNOWN_NAMES.has(normName(p.n||p.name)));
     let chosen, surpriseId=null;
     if(known.length>=needed-1&&surprisePool.length){
       const regular=shuffleCopy(known,random).slice(0,needed-1);
       const surprise=shuffleCopy(surprisePool,random)[0];
       chosen=[...regular,surprise];surpriseId=String(surprise.id);
       chosen=shuffleCopy(chosen,random);
     }else{
       chosen=shuffleCopy(available,random).slice(0,needed);
       // Mantener un único candidato sorpresa, incluso cuando el filtro es escaso.
       const surprise=chosen.find(p=>!KNOWN_NAMES.has(normName(p.n||p.name)))||chosen[chosen.length-1];
       surpriseId=surprise?String(surprise.id):null;
     }
     chosen.forEach(p=>used.add(String(p.id)));
     allocated[entry.index]={position:entry.position,chosen,surpriseId};
   }
   return allocated;
 }
 function allocateUniquePools(players,slots,category,needed,random=Math.random){
   const basePools=new Map();
   for(const position of new Set(slots))basePools.set(position,eligiblePlayers(players,position));
   return allocateFromPools(slots,basePools,category,needed,random);
 }
 function viableCategories(players,coaches,formation,participantCount){
   const slots=FORMATIONS[formation];if(!slots)throw new Error('Formación no reconocida.');
   const needed=participantCount+1;
   const all=makeCategories(players,coaches).players;
   const basePools=new Map();
   for(const position of new Set(slots))basePools.set(position,eligiblePlayers(players,position));
   return all.filter(category=>allocateFromPools(slots,basePools,category,needed,()=>0)!==null);
 }
 function createMatchPlan(players,formation,participantCount,category,random=Math.random){
   const slots=FORMATIONS[formation];if(!slots)throw new Error('Formación no reconocida.');
   const needed=participantCount+1;
   const allocated=allocateUniquePools(players,slots,category,needed,random);
   if(!allocated){
     // Da un diagnóstico concreto de la posición repetida o más escasa.
     const counts=slots.map(position=>({position,count:eligibleForCategory(players,position,category).length}));
     const scarce=counts.sort((a,b)=>a.count-b.count)[0];
     throw new Error(`La categoría «${category?.label||'seleccionada'}» no permite reunir ${needed} candidatos únicos por puesto. El puesto más limitado es ${scarce.position} (${scarce.count} disponibles).`);
   }
   const plan=allocated.map((entry,index)=>{
     return {slot:index+1,position:entry.position,options:entry.chosen.map(player=>({player,isSurprise:String(player.id)===entry.surpriseId}))};
   });
   return {formation,participantCount,slots:plan};
 }
 const api={POSITION_CODES,FORMATIONS,KNOWN_NAMES,eligiblePlayers,makeCategories,eligibleForCategory,chooseOptions,viableCategories,createMatchPlan};
 if(typeof module!=='undefined'&&module.exports)module.exports=api;
 global.FC13AuctionDataEngine=api;
})(typeof window!=='undefined'?window:globalThis);
