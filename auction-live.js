/* UI conectada del flujo de subasta. */
/* PATCH FC13-RTDB-UNDEFINED-2026-12-02 */
(()=>{
 'use strict';
 const $=id=>document.getElementById(id);
 let api,uid,code,gameRef,unsub,tick=null,lastState=null,processing=false,progressTimer=null,privatePlan=null,privateCategory=null,connectedCode=null,startingGame=false;
 let auctionNameIndex=null,auctionNamePromise=null;
 const playerPhotoCache=new Map();
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 // Firebase RTDB rechaza undefined en cualquier nivel del objeto.
 function cleanFirebaseData(value){
   if(Array.isArray(value))return value.map(cleanFirebaseData);
   if(value&&typeof value==='object'){
     const out={};
     for(const [key,val] of Object.entries(value)){
       if(val!==undefined)out[key]=cleanFirebaseData(val);
     }
     return out;
   }
   return value;
 }
 function status(s){
   const el=$('auctionLiveStatus');if(el)el.textContent=s;
   const lobby=$('auctionStatus');if(lobby){lobby.textContent=s;lobby.style.borderColor=s.startsWith('No se pudo')?'#9c4052':'#385267';}
 }
 function ensureUI(){
   if($('auctionLive'))return;
   const host=$('auctionLobby');
   const box=document.createElement('div');box.id='auctionLive';box.className='au-hidden';
   box.innerHTML=`<div style="height:1px;background:#344c5d;margin:18px 0"></div><div id="auCategoryBanner" class="au-status" style="margin:12px 0;font-weight:800">Categoría de la partida: —</div>
    <div class="au-grid"><div class="au-player"><div class="au-note">RONDA ACTUAL</div><h3 id="auPosition">—</h3><div id="auPortrait" style="width:118px;height:118px;margin:12px auto;border-radius:14px;overflow:hidden;background:#203545;display:flex;align-items:center;justify-content:center;font-size:30px;font-weight:900;color:#d6e2ea">?</div><div id="auPlayerName" style="font-size:22px;font-weight:900">Jugador en subasta</div><div class="au-note" id="auRevealDetails"></div><div class="au-note" id="auCandidateCount"></div></div>
    <div class="au-player"><div class="au-note">PUJA ACTUAL</div><div id="auBid" style="font-size:34px;font-weight:1000;color:#e3b86f">0 M</div><div id="auBidder" class="au-note">Sin ofertas</div><div id="auClock" style="font-size:20px;font-weight:900;margin-top:8px"></div></div></div>
    <div class="au-actions"><input id="auBidAmount" type="number" min="5" step="5" value="5" style="max-width:130px"><button id="auBidBtn" class="au-primary" type="button">Pujar</button><button id="auSkipBtn" class="au-secondary" type="button">Votar SKIP</button><button id="auForceBtn" class="au-secondary" type="button">Asignación forzosa</button></div>
    <div id="auSkipVotes" class="au-note"></div><div id="auPlayersBudget" class="au-players"></div>
    <div id="auVoting" class="au-hidden"><h3>🗳️ Votación final</h3><p class="au-note">11 puestos + mejor entrenador + mejor equipo. Vota antes de que termine el contador; los votos pendientes se asignan automáticamente.</p><div id="auVoteClock" class="au-status" style="margin:8px 0">Tiempo para votar: 10 s</div><div id="auVoteCards" class="au-grid"></div><div id="auVoteResults"></div></div>
    <div id="auctionLiveStatus" class="au-status">Preparando partida…</div>`;
   host.append(box);
   $('auBidBtn').onclick=async()=>{try{const amt=Number($('auBidAmount').value);await transact(s=>window.FC_AUCTION_CORE.placeBidState(s,uid,amt,Date.now()));status('¡Puja enviada!');}catch(e){status(e.message);}};
   $('auSkipBtn').onclick=async()=>{try{await transact(s=>window.FC_AUCTION_CORE.voteSkipState(s,uid,Date.now()));status('Voto SKIP registrado.');}catch(e){status(e.message);}};
   $('auVoteCards').addEventListener('click',async e=>{
     const btn=e.target.closest('[data-vote]');if(!btn)return;
     const id=btn.dataset.vote,sel=$('vote-'+id),target=sel?.value;if(!target)return;
     try{await transact(s=>{const next=window.FC_AUCTION_CORE.castVoteState(s,uid,id,target,Date.now());return window.FC_AUCTION_CORE.isVotingComplete(next)?window.FC_AUCTION_CORE.closeVotingState(next,Date.now()):next;});btn.disabled=true;status('Voto registrado.');}catch(err){status(err.message);}
   });
   $('auForceBtn').onclick=async()=>{try{const missing=activeNeed(lastState);if(!missing.length)return;const chosen=missing[Math.floor(Math.random()*missing.length)];await transact(s=>{const slot=(privatePlan||[]).find(x=>x.slot===s.auction.slot),candidate=slot?.options?.[s.auction.index||0]?.player;if(!candidate)throw Error('No está disponible el candidato privado.');s.auction.player=candidate;return window.FC_AUCTION_CORE.forceAssignState(s,chosen.uid,Date.now());});status(`Asignación forzosa para ${chosen.name}.`);}catch(e){status(e.message);}};
 }
 async function transact(mutator){
   let failure=null;const result=await api.runTransaction(gameRef,current=>{if(!current)return;try{return mutator(current);}catch(e){failure=e;return;}},{applyLocally:false});
   if(failure)throw failure;if(!result.committed)throw Error('No se pudo confirmar el cambio.');return result.snapshot.val();
 }
 function activeNeed(state){const r=state.auction;return Object.values(state.players||{}).filter(p=>p.active!==false&&!p.squad?.some(x=>x.slot===r.slot));}
 async function hostProgress(state){
   if(processing||!state||state.voting||state.hostUid!==uid||!state.auction?.finished)return;
   if(!Array.isArray(privatePlan)||!privatePlan.length){status('Partida pausada: el anfitrión debe recuperar el plan privado.');return;}
   // Mantener visible el jugador adjudicado antes de avanzar al siguiente.
   // El estado cerrado se sincroniza en ambos navegadores durante 5 segundos.
   const closedAt=Number(state.auction.revealedAt||state.auction.soldAt||state.auction.closedAt||state.auction.skipUpdatedAt||0);
   const revealAge=closedAt?Date.now()-closedAt:0;
   if(state.auction.player&&revealAge<5000){
     if(!progressTimer){progressTimer=setTimeout(()=>{progressTimer=null;if(lastState)hostProgress(lastState);},Math.max(50,5000-revealAge));}
     return;
   }
   processing=true;
   try{
     const a=state.auction,need=activeNeed(state);
     const privateSlot=(privatePlan||[]).find(x=>x.slot===a.slot);
     const revealedCandidate=privateSlot?.options?.[a.index||0]?.player;
     if(a.finished&&!a.player&&revealedCandidate){
       await transact(s=>{s.auction.player=revealedCandidate;s.auction.revealedAt=Date.now();return s;});
       // La actualización dispara onValue mientras processing=true. Dejamos
       // tiempo para que ambos jugadores vean el nombre antes de continuar.
       if(progressTimer)clearTimeout(progressTimer);
       progressTimer=setTimeout(()=>{progressTimer=null;if(lastState)hostProgress(lastState);},5000);
       return;
     }
     if(!need.length){
       const nextSlot=(privatePlan||[]).find(x=>x.slot>a.slot);
       if(!nextSlot){
         await transact(s=>window.FC_AUCTION_CORE.beginVotingState(s,Date.now()));
         await api.update(api.ref(api.db,`auctionRooms/${code}`),{status:'voting'});
         status('¡Plantillas y entrenador completados! Votación abierta.');
         return;
       }
       const candidate=nextSlot.options[0];
       await transact(s=>window.FC_AUCTION_CORE.startNextSlotState(s,{slot:nextSlot.slot,position:nextSlot.position,player:null,options:[],index:0,candidateCount:nextSlot.options.length,skipUsed:false,revealMode:s.auction.revealMode==='known'?'known':'secret',publicPlayerName:s.auction.revealMode==='known'?(candidate?.player?.n||candidate?.player?.name||'Jugador'):null}));
       return;
     }
     if(a.status==='sold'||a.status==='forced'||a.status==='skipped'||a.status==='unsold'){
       const nextIndex=(a.index||0)+1, privateSlot=(privatePlan||[]).find(x=>x.slot===a.slot), next=privateSlot?.options?.[nextIndex];
       if(next){
         await transact(s=>{const t=window.FC_AUCTION_CORE.setNextCandidateState(s,{player:null},nextIndex);t.auction.player=null;t.auction.options=[];t.auction.publicPlayerName=t.auction.revealMode==='known'?(next.player?.n||next.player?.name||'Jugador'):null;return t;});
       }else if(a.status==='unsold'||a.status==='skipped'){
         const chosen=need[Math.floor(Math.random()*need.length)];
         await transact(s=>{const slot=(privatePlan||[]).find(x=>x.slot===s.auction.slot),candidate=slot?.options?.[s.auction.index||0]?.player;if(!candidate)throw Error('No está disponible el candidato privado.');s.auction.player=candidate;return window.FC_AUCTION_CORE.forceAssignState(s,chosen.uid,Date.now());});
       }else{
         status('No quedan candidatos para este puesto; hace falta revisar la ronda.');
       }
     }
   }catch(e){status('No se pudo avanzar la ronda: '+e.message);}
   finally{processing=false;}
 }

 async function loadAuctionNameIndex(){
   if(auctionNameIndex)return auctionNameIndex;
   if(!auctionNamePromise)auctionNamePromise=(async()=>{
     const response=await fetch('./football-challenge-13-auction-data.json');
     if(!response.ok)throw Error('No se pudo cargar la base para mostrar los nombres de la votación.');
     const data=await response.json(),index={};
     for(const p of data.players||[])index[String(p.id)]=p.n||p.name||'Jugador';
     for(const c of data.coaches||[])index[String(c.reep_id)]=c.canonical_name||c.name||'Entrenador';
     auctionNameIndex=index;return index;
   })().catch(err=>{auctionNamePromise=null;throw err;});
   return auctionNamePromise;
 }
 async function resolvePlayerPhoto(player){
   if(typeof player.photoUrl==='string'&&/^https:\/\//i.test(player.photoUrl))return player.photoUrl;
   const name=String(player.n||player.name||'').trim();
   if(!name)return '';
   const key=`${player.kind||'player'}:${player.id||name}`;
   if(playerPhotoCache.has(key))return playerPhotoCache.get(key);
   const pending=(async()=>{
     try{
       const query=encodeURIComponent(`${name} football`);
       const url=`https://en.wikipedia.org/w/api.php?action=query&format=json&origin=*&generator=search&gsrnamespace=0&gsrlimit=5&gsrsearch=${query}&prop=pageimages&piprop=thumbnail&pithumbsize=400`;
       const response=await fetch(url);
       if(!response.ok)return '';
       const data=await response.json();
       const pages=Object.values(data.query?.pages||{});
       const normalize=value=>String(value||'').normalize('NFD').replace(/[\\u0300-\\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
       const wanted=normalize(name);
       const match=pages.find(page=>{
         const title=normalize(page.title);
         return title&&title.includes(wanted)&&/^https:\/\//i.test(page.thumbnail?.source||'');
       });
       return match?.thumbnail?.source||'';
     }catch(_){return '';}
   })();
   playerPhotoCache.set(key,pending);
   return pending;
 }
 function voteOptionLabel(player,kind,slot,uidKey){
   const participant=player.name||'Participante';
   if(kind==='team')return participant;
   const signed=(player.squad||[]).find(item=>Number(item.slot)===Number(slot));
   const footballer=auctionNameIndex?.[String(signed?.playerId)]||(kind==='coach'?'Entrenador':'Jugador');
   return `${footballer} — ${participant}`;
 }
 function render(state){
   if(!state)return;lastState=state;ensureUI();$('auctionLive').classList.remove('au-hidden');
   const a=state.auction, player=a.player||{};
   $('auCategoryBanner').textContent=`🌟 Categoría de la partida: ${state.category?.label||state.settings?.categoryLabel||privateCategory?.label||'Sin restricción'}`;
   $('auPosition').textContent=`Ronda ${a.slot}/12 · ${a.position}`;
   const revealed=!!a.finished;
   const playerName=player.n||player.name||'Jugador';
   const publicName=!revealed&&a.revealMode==='known'?(a.publicPlayerName||'Jugador en subasta'):'Jugador en subasta';
   $('auPlayerName').textContent=revealed?(a.winnerName?`¡VENDIDO! ${playerName}`:(a.status==='skipped'?`Descartado: ${playerName}`:'Sin adjudicar')):publicName;
   const portrait=$('auPortrait');
   const photoRevealed=revealed&&(a.status==='sold'||a.status==='forced');
   const initials=(photoRevealed?playerName:'?').split(/\\s+/).filter(Boolean).slice(0,2).map(x=>x[0]).join('').toUpperCase();
   if(!photoRevealed){
     portrait.dataset.photoKey='';
     portrait.innerHTML='<span>?</span>';
   }else{
     const photoKey=`${player.kind||'player'}:${player.id||playerName}`;
     const directPhoto=typeof player.photoUrl==='string'&&/^https:\/\//i.test(player.photoUrl)?player.photoUrl:'';
     if(portrait.dataset.photoKey!==photoKey){
       portrait.dataset.photoKey=photoKey;
       portrait.innerHTML=directPhoto?`<img alt="Retrato de ${esc(playerName)}" src="${esc(directPhoto)}" style="width:100%;height:100%;object-fit:cover">`:`<span>${esc(initials)}</span>`;
       if(!directPhoto)resolvePlayerPhoto(player).then(url=>{
         if(url&&lastState?.auction?.finished&&['sold','forced'].includes(lastState.auction.status)&&$('auPortrait')?.dataset.photoKey===photoKey){
           $('auPortrait').innerHTML=`<img alt="Retrato de ${esc(playerName)}" src="${esc(url)}" style="width:100%;height:100%;object-fit:cover">`;
         }
       });
     }
   }
   $('auRevealDetails').textContent=revealed?[
     a.winnerName?`Comprado por ${a.winnerName} · ${Number(a.currentBid||0).toLocaleString('es-ES')} M`:a.status==='skipped'?'Jugador descartado':'Sin adjudicar',
     player.kind==='coach'?`Entrenador · ${player.country||'País no disponible'}`:[player.t,player.b,Array.isArray(player.p)?player.p.join(', '):''].filter(Boolean).join(' · ')
   ].filter(Boolean).join(' | '):'';
   $('auCandidateCount').textContent=`Candidato ${(a.index||0)+1} de ${a.candidateCount||a.options?.length||1}`;
   $('auBid').textContent=`${Number(a.currentBid||0).toLocaleString('es-ES')} M`;
   $('auBidder').textContent=a.lastBidderName?`Líder: ${a.lastBidderName}`:'Sin ofertas todavía';
   const remaining=a.lastBidAt?Math.max(0,5000-(Date.now()-a.lastBidAt)):null;
   $('auClock').textContent=remaining!==null&&remaining<=2000&&!a.finished?`⏱ ${(remaining/1000).toFixed(1)} s`:a.finished?'Ronda cerrada':'';
   const me=state.players?.[uid],canBid=!!me&&me.active!==false&&!a.finished&&!me.squad?.some(x=>x.slot===a.slot)&&me.budget>=Number(a.currentBid||0)+5;
   $('auBidBtn').disabled=!canBid;$('auSkipBtn').disabled=!me||me.active===false||a.finished||a.skipUsed||!!me.squad?.some(x=>x.slot===a.slot)||!!a.bidderUid;
   $('auForceBtn').style.display=state.hostUid===uid&&a.skipUsed&&!a.finished&&!a.bidderUid?'inline-block':'none';
   $('auBidAmount').min=String(Number(a.currentBid||0)+5);$('auBidAmount').value=String(Number(a.currentBid||0)+5);
   $('auSkipVotes').textContent=`SKIP: ${Object.keys(a.skipVotes||{}).length}/${a.skipRequired||'—'} votos · ${a.skipUsed?'ya utilizado en este puesto':'disponible'}`;
   $('auPlayersBudget').innerHTML=Object.values(state.players||{}).map(p=>`<div class="au-player"><b>${esc(p.name)}</b><div>${Number(p.budget).toLocaleString('es-ES')} M restantes</div><div class="au-note">${(p.squad||[]).length}/11 fichajes</div></div>`).join('');
   const voting=state.voting;
   $('auVoting').classList.toggle('au-hidden',!voting);
   if(voting){
     $('auBidBtn').disabled=true;$('auSkipBtn').disabled=true;$('auForceBtn').style.display='none';
     if($('auVoteCards').dataset.built!==`${voting.startedAt}:${auctionNameIndex?'names':'pending'}`){
       $('auVoteCards').dataset.built=`${voting.startedAt}:${auctionNameIndex?'names':'pending'}`;$('auVoteResults').innerHTML='';
       const labels=[...Array.from({length:11},(_,i)=>({id:'slot:'+(i+1),label:`Puesto ${i+1}`})),{id:'coach',label:'Mejor entrenador'},{id:'team',label:'Mejor equipo'}];
       $('auVoteCards').innerHTML=labels.map(v=>{const kind=v.id==='coach'?'coach':v.id==='team'?'team':'slot',slot=kind==='slot'?Number(v.id.split(':')[1]):kind==='coach'?12:null;const eligible=Object.values(state.players).filter(p=>p.active!==false&&(kind==='team'||p.squad?.some(x=>x.slot===slot)));return `<div class="au-player"><b>${v.label}</b><select id="vote-${v.id}" style="width:100%;margin:8px 0"><option value="">Elige a quién votar…</option>${eligible.map(p=>`<option value="${esc(p.uid)}">${esc(voteOptionLabel(p,kind,slot,p.uid))}</option>`).join('')}</select><button type="button" data-vote="${v.id}" class="au-primary" ${eligible.length?'':'disabled'}>Votar</button><div class="au-note" id="vote-status-${v.id}">${eligible.length?'':'No hay candidatos válidos para este puesto.'}</div></div>`;}).join('');
       
     }
     $('auVoteClock').textContent=voting.closed?'Votación cerrada':`Tiempo para votar: ${Math.max(0,Math.ceil((voting.deadline-Date.now())/1000))} s`;
     for(const v of voting.voteKinds){
       const myVote=voting.votes?.[v.id]?.[uid];
       const btn=$(`vote-status-${v.id}`);if(btn)btn.textContent=myVote?`✓ Voto enviado: ${state.players?.[myVote]?.name||'registrado'}`:voting.closed?'Votación cerrada':'Pendiente de tu voto';
       const control=$(`vote-${v.id}`);if(control)control.disabled=!!myVote||voting.closed;
       const action=$('auVoteCards').querySelector(`[data-vote="${v.id}"]`);if(action)action.disabled=!!myVote||voting.closed;
     }
     if(voting.closed){
       $('auVoteResults').innerHTML=`<h3>🏆 Resultado</h3>${Object.entries(voting.points||{}).map(([id,pts])=>`<div class="au-player">${esc(state.players[id]?.name||id)}: <b>${Number(pts).toFixed(2)} puntos</b></div>`).join('')}<p>Ganador${voting.champions?.length===1?'':'es'}: ${(voting.champions||[]).map(id=>esc(state.players[id]?.name||id)).join(', ')||'—'}</p>`;
     }
   }
   if(voting?.deadline&&Date.now()>=voting.deadline&&!voting.closed&&state.hostUid===uid){
     transact(s=>window.FC_AUCTION_CORE.closeVotingState(s,Date.now())).catch(e=>status(e.message));
   }
   if(a.finished)hostProgress(state);
   if(a.lastBidAt&&remaining>0&&remaining<=2000)status('Últimos segundos para pujar…');
 }
 async function connect(){
   const session=window.FC_AUCTION_STATUS?.session;if(!session)return;
   const ready=window.FC_AUCTION_STATUS.api;if(!ready)return;
   api=ready;uid=api.auth.currentUser?.uid;code=session.code;if(!uid||!code)return;
   if(connectedCode===code&&gameRef)return;
   try{await loadAuctionNameIndex();}catch(e){status(e.message);}
   if(session.role==='host'){try{const secretSnap=await api.get(api.ref(api.db,`auctionPrivate/${code}`));const secret=secretSnap.val();if(secret?.hostUid===uid&&Array.isArray(secret.plan)){privatePlan=secret.plan;privateCategory=secret.category||null;}else if(lastState?.hostUid===uid)status('No se encontró el plan privado. La partida queda pausada para evitar revelar candidatos.');}catch(e){status('No se pudo recuperar el plan privado: '+e.message);return;}}
   if(unsub)unsub();gameRef=api.ref(api.db,`auctionRooms/${code}/game`);
   unsub=api.onValue(gameRef,s=>render(s.val()),e=>status('Error de partida: '+e.message));connectedCode=code;
   if(tick)clearInterval(tick);tick=setInterval(()=>{if(lastState?.hostUid===uid&&lastState.auction&&!lastState.auction.finished&&lastState.auction.lastBidAt&&Date.now()-lastState.auction.lastBidAt>=5000){transact(s=>{const slot=(privatePlan||[]).find(x=>x.slot===s.auction.slot),candidate=slot?.options?.[s.auction.index||0]?.player;if(!candidate)throw Error('El anfitrión perdió el candidato privado; no se puede cerrar esta puja.');s.auction.player=candidate;return window.FC_AUCTION_CORE.closeAuctionState(s,Date.now());}).catch(e=>status(e.message));}else if(lastState)render(lastState);},250);
 }
 async function startGame(){
   if(startingGame)throw Error('La subasta ya se está preparando.');
   startingGame=true;
   try {
   ensureUI();
   const session=window.FC_AUCTION_STATUS?.session,ready=window.FC_AUCTION_STATUS.api;
   if(!session||session.role!=='host')throw Error('Solo el anfitrión puede iniciar.');
   if(!ready)throw Error('Firebase todavía no está listo.');
   api=ready;uid=api.auth.currentUser?.uid;code=session.code;
   if(!uid)throw Error('No hay una sesión autenticada. Sal de la sala y vuelve a entrar.');
   status('Cargando futbolistas y preparando los candidatos…');
   const response=await fetch('./football-challenge-13-auction-data.json');if(!response.ok)throw Error('No se pudo cargar la base de futbolistas.');
   const data=await response.json(),roomSnap=await api.get(api.ref(api.db,`auctionRooms/${code}`)),room=roomSnap.val();
   if(!room||room.status!=='waiting')throw Error('La sala ya no está esperando el inicio.');
   const count=Object.keys(room.players||{}).length,formation=room.settings?.formation;
   if(count<2)throw Error('Se necesitan al menos 2 participantes.');
   if(!formation)throw Error('La sala no tiene una formación válida.');
   if(!window.FC13AuctionDataEngine)throw Error('No se cargó el motor de selección de futbolistas.');
   const viable=window.FC13AuctionDataEngine.viableCategories(data.players,data.coaches,formation,count);
   if(!Array.isArray(viable)||!viable.length)throw Error('No hay categorías compatibles con esta formación y cantidad de participantes.');
   const category=viable[Math.floor(Math.random()*viable.length)];
   const plan=window.FC13AuctionDataEngine.createMatchPlan(data.players,formation,count,category);
   const participants=Object.values(room.players).map(p=>({uid:p.uid,name:p.name,budget:room.settings.budget}));
   const coachPool=data.coaches.slice(),coachOptions=[],coachSurprise=Math.floor(Math.random()*(count+1));
   for(let i=0;i<count+1;i++){const j=Math.floor(Math.random()*coachPool.length);const c=coachPool.splice(j,1)[0];coachOptions.push({player:{id:c.reep_id,n:c.canonical_name,country:c.country,kind:'coach'},isSurprise:i===coachSurprise});}
   plan.slots.push({slot:12,position:'ENTRENADOR',options:coachOptions});
   privatePlan=plan.slots;privateCategory={id:category.id,label:category.label};
   await api.set(api.ref(api.db,`auctionPrivate/${code}`),{hostUid:uid,plan:privatePlan,category:privateCategory,createdAt:Date.now()});
   const first=plan.slots[0],initial=window.FC_AUCTION_CORE.makeInitialState({players:participants,slot:first.slot,position:first.position,options:first.options,hostUid:uid});
   initial.auction.player=null;initial.auction.options=[];initial.auction.index=0;initial.auction.candidateCount=first.options.length;
   initial.auction.revealMode=room.settings?.revealMode==='known'?'known':'secret';
   initial.auction.publicPlayerName=initial.auction.revealMode==='known'?(first.options[0]?.player?.n||first.options[0]?.player?.name||'Jugador'):null;
   delete initial.plan;initial.category={id:category.id,label:category.label};
   await api.set(api.ref(api.db,`auctionRooms/${code}/game`),cleanFirebaseData(initial));
   await api.update(api.ref(api.db,`auctionRooms/${code}`),{status:'playing',startedAt:Date.now(),settings:{...room.settings,categoryId:category.id,categoryLabel:category.label}});
   connect();status(`¡Subasta iniciada! Categoría: ${category.label}`);
   } finally { startingGame=false; }
 }
 // El módulo de sala es el único dueño del clic; este módulo solo expone la acción.
 window.FC_AUCTION_START_GAME=startGame;
 function bind(){
   const originalRender=window.FC_AUCTION_STATUS;
   if(originalRender?.session)connect();
 }
 document.addEventListener('DOMContentLoaded',bind);setTimeout(bind,0);
 const obs=new MutationObserver(()=>{if($('auctionLobby')&&!$('auctionLobby').classList.contains('au-hidden'))bind();});
 obs.observe(document.body,{childList:true,subtree:true});
 window.addEventListener('fc-auction-room',e=>{const session=window.FC_AUCTION_STATUS?.session;if(session?.role==='guest'||e.detail?.status==='playing')connect();});
 window.addEventListener('beforeunload',()=>{if(unsub)unsub();if(tick)clearInterval(tick);if(progressTimer)clearTimeout(progressTimer);});
})();
