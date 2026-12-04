/* Football Challenge 13.0 — núcleo transaccional de pujas y rondas.
   La transacción RTDB valida cada puja contra el estado más reciente. */
(function(root){
 'use strict';
 const CLOSE_MS=5000,MIN_INCREMENT=5;
 const clone=x=>JSON.parse(JSON.stringify(x));
 function activePlayers(state){return Object.values(state.players||{}).filter(p=>p.active!==false);}
 function eligibleToBid(state,uid){
   const p=state.players?.[uid],r=state.auction;
   return !!p&&p.active!==false&&!r?.finished&&!r?.winnerUid&&
     (p.budget>=Number(r.currentBid||0)+MIN_INCREMENT)&&
     !p.squad?.some(x=>x.slot===r.slot);
 }
 function placeBidState(state,uid,amount,now){
   const s=clone(state),r=s.auction,p=s.players?.[uid];
   if(!r||r.finished||r.winnerUid)throw Error('La puja ya está cerrada.');
   if(!eligibleToBid(s,uid))throw Error('Ya tienes esa posición, abandonaste o no te alcanza el presupuesto.');
   const bid=Number(amount),minimum=Number(r.currentBid||0)+MIN_INCREMENT;
   if(!Number.isFinite(bid)||bid<minimum||bid%MIN_INCREMENT!==0)throw Error('La puja debe superar la actual en múltiplos de 5 millones.');
   if(bid>p.budget)throw Error('No tienes presupuesto suficiente.');
   r.currentBid=bid;r.bidderUid=uid;r.lastBidAt=now;r.lastBidderName=p.name||'Jugador';
   r.status='bidding';r.version=(r.version||0)+1;
   return s;
 }
 function voteSkipState(state,uid,now){
   const s=clone(state),r=s.auction,p=s.players?.[uid];
   if(!r||r.finished||r.skipUsed||r.winnerUid)throw Error('El SKIP no está disponible.');
   if(!p||p.active===false||p.squad?.some(x=>x.slot===r.slot))throw Error('No puedes votar este SKIP.');
   r.skipVotes=r.skipVotes||{};r.skipVotes[uid]=true;
   const eligible=activePlayers(s).filter(x=>!x.squad?.some(y=>y.slot===r.slot)).length;
   const votes=Object.keys(r.skipVotes).length;
   r.skipVoteCount=votes;r.skipRequired=Math.floor(eligible/2)+1;r.skipUpdatedAt=now;
   if(votes>=r.skipRequired){r.skipUsed=true;r.skipPassed=true;r.finished=true;r.status='skipped';}
   return s;
 }
 function closeAuctionState(state,now){
   const s=clone(state),r=s.auction;
   if(!r||r.finished) return s;
   if(r.lastBidAt&&now-r.lastBidAt<CLOSE_MS)return s;
   if(r.bidderUid){
     const p=s.players[r.bidderUid];
     if(!p||p.active===false||p.budget<r.currentBid)throw Error('El ganador ya no cumple las condiciones de presupuesto.');
     p.budget-=r.currentBid;p.squad=p.squad||[];
     p.squad.push({slot:r.slot,position:r.position,playerId:r.player.id,price:r.currentBid});
     r.winnerUid=r.bidderUid;r.winnerName=p.name;r.finished=true;r.status='sold';r.soldAt=now;
   }else{r.finished=true;r.status='unsold';r.closedAt=now;}
   return s;
 }
 function advanceCandidateState(state,nextCandidate){
   const s=clone(state),old=s.auction;
   if(!old?.finished)throw Error('La ronda actual todavía no ha terminado.');
   const completed=Object.values(s.players||{}).filter(p=>p.active!==false&&p.squad?.some(x=>x.slot===old.slot)).length;
   const active=activePlayers(s).length;
   if(completed>=active||!nextCandidate){old.positionComplete=true;return s;}
   s.auction={...nextCandidate,slot:old.slot,position:old.position,skipUsed:old.skipUsed||false,skipVotes:{},status:'open',currentBid:0,bidderUid:null,lastBidAt:null,finished:false,version:(old.version||0)+1};
   return s;
 }
 function makeInitialState({players,slot,position,options,hostUid}){
   if(!Array.isArray(options)||!options.length)throw Error('La ronda necesita candidatos.');
   const mapped={};players.forEach(p=>mapped[p.uid]={...p,active:true,budget:Number(p.budget),squad:[]});
   return {hostUid,players:mapped,auction:{slot,position,player:options[0].player,options,index:0,currentBid:0,bidderUid:null,lastBidAt:null,skipUsed:false,skipVotes:{},status:'open',finished:false,version:1},updatedAt:Date.now()};
 }
 function forceAssignState(state,uid,now){
   const s=clone(state),r=s.auction,p=s.players?.[uid];
   if(!r||r.winnerUid||(r.finished&&!['unsold','skipped'].includes(r.status))||!p||p.active===false||p.squad?.some(x=>x.slot===r.slot))throw Error('Asignación forzosa no válida.');
   if(!r.player)throw Error('No hay candidato para asignar.');
   p.squad=p.squad||[];p.squad.push({slot:r.slot,position:r.position,playerId:r.player.id,price:0,forced:true});
   r.winnerUid=uid;r.winnerName=p.name;r.currentBid=0;r.finished=true;r.status='forced';r.soldAt=now;
   return s;
 }
 function setNextCandidateState(state,candidate,index){
   const s=clone(state),r=s.auction;
   if(!r?.finished)throw Error('La ronda actual todavía no terminó.');
   // No heredar el ganador ni los datos del candidato anterior: winnerUid
   // hace que eligibleToBid/placeBidState rechacen todas las pujas siguientes.
   const next={...r,player:candidate.player,options:r.options,index,currentBid:0,
     bidderUid:null,lastBidAt:null,lastBidderName:null,skipVotes:{},skipVoteCount:0,
     skipPassed:false,finished:false,status:'open',version:(r.version||0)+1};
   delete next.winnerUid;delete next.winnerName;delete next.soldAt;delete next.closedAt;
   delete next.positionComplete;
   s.auction=next;
   return s;
 }
 function startNextSlotState(state,next){
   const s=clone(state),old=s.auction;
   if(!old?.finished)throw Error('La ronda actual todavía no terminó.');
   s.auction={...next,skipUsed:false,skipVotes:{},status:'open',currentBid:0,bidderUid:null,lastBidAt:null,finished:false,version:(old.version||0)+1};
   return s;
 }

 function beginVotingState(state,now){
   const s=clone(state);
   s.voting={startedAt:now,deadline:now+300000,closed:false,votes:{},voteKinds:[...Array.from({length:11},(_,i)=>({id:'slot:'+ (i+1),kind:'slot',slot:i+1})),{id:'coach',kind:'coach'},{id:'team',kind:'team'}]};
   return s;
 }
 function castVoteState(state,uid,voteId,targetUid,now){
   const s=clone(state),v=s.voting;
   if(!v||v.closed||now>v.deadline)throw Error('La votación está cerrada.');
   // RTDB elimina objetos vacíos ({}) al persistirlos. Recrear el mapa antes
   // de indexar por 'slot:1', 'coach' o 'team' evita el TypeError en el primer voto.
   v.votes=v.votes&&typeof v.votes==='object'?v.votes:{};
   v.voteKinds=Array.isArray(v.voteKinds)?v.voteKinds:[...Array.from({length:11},(_,i)=>({id:'slot:'+(i+1),kind:'slot',slot:i+1})),{id:'coach',kind:'coach'},{id:'team',kind:'team'}];
   const voter=s.players?.[uid],target=s.players?.[targetUid];
   if(!voter||voter.active===false)throw Error('No puedes votar.');
   if(!target||target.active===false)throw Error('Ese participante no está disponible para recibir votos.');
   const kind=v.voteKinds.find(x=>x.id===voteId);
   if(!kind)throw Error('Voto no reconocido.');
   if(kind.kind==='slot'&&!target.squad?.some(x=>x.slot===kind.slot))throw Error('Ese participante no tiene un jugador adjudicado en ese puesto.');
   if(kind.kind==='coach'&&!target.squad?.some(x=>x.slot===12))throw Error('Ese participante no tiene entrenador adjudicado.');
   v.votes[voteId]=v.votes[voteId]||{};
   if(v.votes[voteId][uid])throw Error('Ya has votado en esta categoría.');
   v.votes[voteId][uid]=targetUid;
   return s;
 }
 function isVotingComplete(state){
  const v=state?.voting;if(!v||v.closed)return false;
  const voters=activePlayers(state),kinds=Array.isArray(v.voteKinds)?v.voteKinds:[];
  if(!voters.length||!kinds.length)return false;
  return kinds.every(kind=>{
   const targets=kind.kind==='slot'?voters.filter(p=>p.squad?.some(x=>x.slot===kind.slot)):kind.kind==='coach'?voters.filter(p=>p.squad?.some(x=>x.slot===12)):voters;
   return !targets.length||voters.every(p=>!!v.votes?.[kind.id]?.[p.uid]);
  });
 }
 function closeVotingState(state,now,random=Math.random){
   const s=clone(state),v=s.voting;
   if(!v||v.closed)throw Error('No hay una votación abierta.');
   v.votes=v.votes&&typeof v.votes==='object'?v.votes:{};
   v.voteKinds=Array.isArray(v.voteKinds)?v.voteKinds:[...Array.from({length:11},(_,i)=>({id:'slot:'+(i+1),kind:'slot',slot:i+1})),{id:'coach',kind:'coach'},{id:'team',kind:'team'}];
   if(now<v.deadline&&!isVotingComplete(s))throw Error('Todavía hay tiempo para votar.');
   const voters=activePlayers(s);
   const targets=voters.map(p=>p.uid);
   for(const kind of v.voteKinds){
     v.votes[kind.id]=v.votes[kind.id]||{};
     const eligible=kind.kind==='slot'
       ? voters.filter(p=>p.squad?.some(x=>x.slot===kind.slot))
       : kind.kind==='coach'
         ? voters.filter(p=>p.squad?.some(x=>x.slot===12))
         : voters;
     const eligibleIds=eligible.map(p=>p.uid);
     for(const voter of voters){
       if(!v.votes[kind.id][voter.uid]&&eligibleIds.length){
         v.votes[kind.id][voter.uid]=eligibleIds[Math.floor(random()*eligibleIds.length)];
       }
     }
   }
   const points={};targets.forEach(id=>points[id]=0);
   const results={};
   for(const kind of v.voteKinds){
     const eligibleIds=new Set((kind.kind==='slot'
       ? voters.filter(p=>p.squad?.some(x=>x.slot===kind.slot))
       : kind.kind==='coach'
         ? voters.filter(p=>p.squad?.some(x=>x.slot===12))
         : voters).map(p=>p.uid));
     const tally={};Object.values(v.votes[kind.id]).filter(id=>eligibleIds.has(id)).forEach(id=>{tally[id]=(tally[id]||0)+1;});
     const max=Math.max(0,...Object.values(tally));
     const winners=Object.keys(tally).filter(id=>tally[id]===max&&max>0);
     const share=winners.length?1/winners.length:0;
     winners.forEach(id=>points[id]=(points[id]||0)+share);
     results[kind.id]={tally,winners,pointsEach:share};
   }
   v.closed=true;v.closedAt=now;v.results=results;v.points=points;
   const max=Math.max(0,...Object.values(points));
   v.champions=Object.keys(points).filter(id=>points[id]===max&&max>0);
   return s;
 }

 const api={CLOSE_MS,MIN_INCREMENT,beginVotingState,castVoteState,isVotingComplete,closeVotingState,placeBidState,voteSkipState,closeAuctionState,advanceCandidateState,makeInitialState,eligibleToBid,forceAssignState,setNextCandidateState,startNextSlotState};
 root.FC_AUCTION_CORE=api;
 if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
