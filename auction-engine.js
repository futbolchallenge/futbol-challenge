/* Football Challenge 13.0 — motor de selección de Subasta.
   Clasificación estricta: el grupo habitual y un código específico deben coincidir.
   No se usan nombres propios ni códigos genéricos (D/M/F) para inventar puestos. */
(function(global){
 'use strict';
 const POSITION_CODES={
  POR:['G','GK'],
  DFC:['CD','CD-L','CD-R','SW'],
  LD:['RB','DR'],
  LI:['LB','DL'],
  CAD:['RB','DR'],
  CAI:['LB','DL'],
  MCD:['DM','DMC','DML','DMR'],
  MC:['CM','CM-L','CM-R','RCM','MC'],
  MD:['RM','MR'],
  MI:['LM','ML'],
  MCO:['AM','AMC','AM-L','AM-R','AML','AMR'],
  ED:['RF','FWR'],
  EI:['LF','FWL'],
  DC:['CF-L','CF-R','FW','F','DC','RCF']
 };
 const POSITION_GROUPS={
  POR:['goalkeeper'],
  DFC:['defender'],LD:['defender'],LI:['defender'],CAD:['defender'],CAI:['defender'],
  MCD:['midfielder'],MC:['midfielder'],MD:['midfielder'],MI:['midfielder'],MCO:['midfielder'],
  ED:['forward'],EI:['forward'],DC:['forward']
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
  const codes=new Set(POSITION_CODES[position]||[]),groups=POSITION_GROUPS[position]||[];
  if(!codes.size||!groups.length)return [];
  return players.filter(p=>{
   const group=String(p.g||'').trim().toLowerCase();
   if(!groups.includes(group))return false;
   if(!Array.isArray(p.p))return false;
   const playerCodes=new Set(p.p.map(code=>String(code).trim().toUpperCase()));
   // Para laterales/carrileros, una mezcla con roles centrales de mediocampo
   // indica un registro ambiguo: no lo convertimos automáticamente en lateral.
   const fullback=['LD','LI','CAD','CAI'].includes(position);
   const centralMidfield=['CM','CM-L','CM-R','RCM','MC','DM','DMC','DML','DMR','AM','AMC','AM-L','AM-R','AML','AMR'];
   if(fullback&&centralMidfield.some(code=>playerCodes.has(code)))return false;
   return [...playerCodes].some(code=>codes.has(code));
  });
 }
 function makeCategories(players,coaches){
  const cats=[{id:'all',label:'Sin restricción',test:()=>true}];
  const decades=uniq(players.map(p=>p.b&&/^\d{4}/.test(p.b)?Math.floor(Number(p.b.slice(0,4))/10)*10:null).filter(Boolean)).sort((a,b)=>a-b);
  decades.forEach(decade=>cats.push({id:'birth:'+decade,label:`Nacidos en los ${decade}`,test:p=>p.b&&Math.floor(Number(p.b.slice(0,4))/10)*10===decade}));
  const coachCountries=uniq(coaches.map(c=>c.country).filter(Boolean)).sort();
  return {players:cats,coachCountries};
 }
 function eligibleForCategory(players,position,category){
  const pool=eligiblePlayers(players,position);
  return category?.test?pool.filter(category.test):pool;
 }
 function shuffle(items,random){const a=items.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
 function chooseOptions(players,position,participantCount,category,random=Math.random){
  const pool=eligibleForCategory(players,position,category);
  if(pool.length<participantCount+1)throw new Error(`No hay ${participantCount+1} candidatos verificados para ${position} en la categoría seleccionada.`);
  const chosen=shuffle(pool,random).slice(0,participantCount+1),surprise=Math.floor(random()*chosen.length);
  return chosen.map((player,i)=>({player,isSurprise:i===surprise}));
 }
 function buildSlotsPlan(players,slots,participantCount,category,random,strict){
  const needed=participantCount+1,used=new Set();
  const workSlots=slots.map((position,index)=>({
   slot:index+1,position,
   pool:shuffle(eligibleForCategory(players,position,category),random)
  })).sort((a,b)=>a.pool.length-b.pool.length);
  const assigned=new Map();
  for(const item of workSlots){
   const chosen=item.pool.filter(p=>!used.has(p.id)).slice(0,needed);
   if(chosen.length<needed){
    if(strict)throw new Error(`No hay suficientes futbolistas distintos para completar la ronda ${item.position}.`);
    return null;
   }
   chosen.forEach(p=>used.add(p.id));
   assigned.set(item.slot,{slot:item.slot,position:item.position,options:chosen.map((player,i)=>({player,isSurprise:false}))});
  }
  // El candidato sorpresa se elige después de asignar todas las plazas.
  for(const item of assigned.values()){
   const surprise=Math.floor(random()*item.options.length);
   item.options.forEach((option,i)=>option.isSurprise=i===surprise);
  }
  return slots.map((_,i)=>assigned.get(i+1));
 }
 function viableCategories(players,coaches,formation,participantCount){
  const slots=FORMATIONS[formation];if(!slots)throw new Error('Formación no reconocida.');
  return makeCategories(players,coaches).players.filter(category=>
   buildSlotsPlan(players,slots,participantCount,category,()=>0.5,false)!==null
  );
 }
 function createMatchPlan(players,formation,participantCount,category,random=Math.random){
  const slots=FORMATIONS[formation];if(!slots)throw new Error('Formación no reconocida.');
  const plan=buildSlotsPlan(players,slots,participantCount,category,random,true);
  return {formation,participantCount,slots:plan};
 }
 const api={POSITION_CODES,POSITION_GROUPS,FORMATIONS,eligiblePlayers,makeCategories,eligibleForCategory,chooseOptions,viableCategories,createMatchPlan};
 if(typeof module!=='undefined'&&module.exports)module.exports=api;
 global.FC13AuctionDataEngine=api;
})(typeof window!=='undefined'?window:globalThis);
