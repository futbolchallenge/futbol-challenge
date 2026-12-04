/* Football Challenge 13.0 — motor de selección de Subasta.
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
   return players.filter(p=>Array.isArray(p.p)&&p.p.some(c=>codes.has(c)));
 }
 function makeCategories(players,coaches){
   const cats=[{id:'all',label:'Sin restricción',test:()=>true}];
   const clubs=uniq(players.map(p=>p.t).filter(Boolean)).sort();
   clubs.forEach(club=>cats.push({id:'club:'+club,label:club,test:p=>p.t===club}));
   const decades=uniq(players.map(p=>p.b&&/^\d{4}/.test(p.b)?Math.floor(Number(p.b.slice(0,4))/10)*10:null).filter(Boolean)).sort((a,b)=>a-b);
   decades.forEach(decade=>cats.push({id:'birth:'+decade,label:`Nacidos en los ${decade}`,test:p=>p.b&&Math.floor(Number(p.b.slice(0,4))/10)*10===decade}));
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
 function viableCategories(players,coaches,formation,participantCount){
   const slots=FORMATIONS[formation];if(!slots)throw new Error('Formación no reconocida.');
   const all=makeCategories(players,coaches).players;
   return all.filter(category=>slots.every(position=>eligibleForCategory(players,position,category).length>=participantCount+1));
 }
 function createMatchPlan(players,formation,participantCount,category,random=Math.random){
   const slots=FORMATIONS[formation];if(!slots)throw new Error('Formación no reconocida.');
   const used=new Set(),plan=[];
   for(let index=0;index<slots.length;index++){
     const position=slots[index],pool=eligibleForCategory(players,position,category).filter(p=>!used.has(p.id));
     if(pool.length<participantCount+1)throw new Error(`No hay suficientes futbolistas distintos para completar la ronda ${position}.`);
     const shuffled=pool.slice();
     for(let i=shuffled.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[shuffled[i],shuffled[j]]=[shuffled[j],shuffled[i]];}
     const chosen=shuffled.slice(0,participantCount+1),surprise=Math.floor(random()*chosen.length);
     chosen.forEach(p=>used.add(p.id));
     plan.push({slot:index+1,position,options:chosen.map((player,i)=>({player,isSurprise:i===surprise}))});
   }
   return {formation,participantCount,slots:plan};
 }
 const api={POSITION_CODES,FORMATIONS,eligiblePlayers,makeCategories,eligibleForCategory,chooseOptions,viableCategories,createMatchPlan};
 if(typeof module!=='undefined'&&module.exports)module.exports=api;
 global.FC13AuctionDataEngine=api;
})(typeof window!=='undefined'?window:globalThis);
