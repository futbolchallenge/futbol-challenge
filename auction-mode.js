/* Football Challenge 13.0 — Subasta online (sala y configuración inicial) */
(()=>{
 'use strict';
 const $=id=>document.getElementById(id);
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
 const $style=`#auctionEntry{margin:18px 0 28px}#auctionEntry .auction-teaser{display:flex;gap:16px;align-items:center;justify-content:space-between;flex-wrap:wrap;padding:20px;border:1px solid #6a5b36;border-radius:16px;background:linear-gradient(120deg,#342b18,#172b37 75%)}#auctionEntry h2{margin:0 0 5px;font-size:22px}#auctionEntry p{margin:0;color:#c5d0d4}#auctionEntry button,#auctionScreen button{border:0;border-radius:10px;padding:11px 15px;font-weight:850;cursor:pointer}#auctionOpen{background:#e3b86f;color:#211908}#auctionScreen{margin:18px 0;padding:clamp(16px,3vw,28px);border:1px solid #40566a;border-radius:18px;background:#102331}#auctionScreen h2{margin:0 0 8px}#auctionScreen .au-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}#auctionScreen label{display:grid;gap:6px;color:#b7c8ce;font-size:13px;font-weight:700}#auctionScreen input,#auctionScreen select{width:100%;min-width:0;background:#081722;color:#f5f1e8;border:1px solid #40566a;border-radius:9px;padding:11px}#auctionScreen .au-actions{display:flex;gap:9px;flex-wrap:wrap;margin-top:15px}#auctionScreen .au-primary{background:#91b88b;color:#102018}#auctionScreen .au-secondary{background:#20394a;color:#f5f1e8;border:1px solid #496171}#auctionScreen .au-status{margin-top:13px;padding:12px;border-radius:10px;background:#0b1b28;border:1px solid #385267;color:#c9d9e1;min-height:44px}#auctionScreen .au-code{font-size:32px;letter-spacing:.18em;text-align:center;font-weight:1000;color:#e3b86f;padding:12px}#auctionScreen .au-players{display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:8px;margin:12px 0}#auctionScreen .au-player{padding:10px;background:#1b3445;border:1px solid #385267;border-radius:9px}#auctionScreen .au-note{font-size:12px;color:#a9bbc0;margin-top:10px}#auctionScreen .au-hidden{display:none!important}@media(max-width:600px){#auctionScreen .au-grid{grid-template-columns:1fr}#auctionEntry .auction-teaser{align-items:flex-start}}`;
 const style=document.createElement('style');style.textContent=$style;document.head.append(style);
 const formationOptions=Object.keys(FORMATIONS).map(x=>`<option value="${x}">${x}</option>`).join('');
 const home=$('home'); if(!home||$('auctionEntry'))return;
 const entry=document.createElement('section');entry.id='auctionEntry';entry.innerHTML=`<div class="auction-teaser"><div><div class="eyebrow">NUEVO · VERSIÓN 13.0</div><h2>🔨 SUBASTA DE LEYENDAS</h2><p>Construye tu once, compite por cada fichaje y gana la votación final. Solo multijugador online.</p></div><button id="auctionOpen" type="button">Entrar a Subasta ⚽</button></div>`;
 const screen=document.createElement('section');screen.id='auctionScreen';screen.className='hidden';screen.innerHTML=`<div class="gamehead"><div><div class="eyebrow">FOOTBALL CHALLENGE 13.0</div><h2>🔨 Subasta online</h2><p class="muted">Crea una sala privada o entra con el código de tus amigos.</p></div><button id="auctionBack" class="au-secondary" type="button">← Volver</button></div>
 <div id="auctionConfig"><div class="au-grid"><label>Tu nombre<input id="auctionName" maxlength="20" value="Jugador" autocomplete="nickname"></label><label>Formación para todos<select id="auctionFormation">${formationOptions}</select></label><label>Presupuesto inicial<select id="auctionBudget"><option value="1000">1.000 millones</option><option value="2000">2.000 millones</option><option value="5000">5.000 millones</option></select></label><label>Participantes máximos<select id="auctionMax"><option>2</option><option selected>3</option><option>4</option><option>5</option><option>6</option><option>7</option><option>8</option></select></label></div>
 <div class="au-actions"><button id="auctionCreate" class="au-primary" type="button">Crear sala privada</button></div><div style="height:1px;background:#344c5d;margin:18px 0"></div><div class="au-grid"><label>Código de sala<input id="auctionJoinCode" maxlength="8" placeholder="ABC123XY" autocomplete="off"></label><div style="align-self:end"><button id="auctionJoin" class="au-secondary" type="button">Unirme a una sala</button></div></div></div>
 <div id="auctionLobby" class="au-hidden"><div class="au-code" id="auctionRoomCode">--------</div><div id="auctionLobbyTitle" style="text-align:center;font-weight:850">Sala creada</div><div class="au-players" id="auctionPlayers"></div><div class="au-actions"><button id="auctionStart" class="au-primary au-hidden" type="button">Iniciar configuración de subasta</button><button id="auctionLeave" class="au-secondary" type="button">Salir de la sala</button></div><p class="au-note">Comparte el código con tus participantes. El anfitrión iniciará cuando estén todos listos.</p></div>
 <div id="auctionStatus" class="au-status" role="status" aria-live="polite">Conectando con el servicio multijugador…</div>`;
 const modes=home.querySelector('.modes');if(modes)home.insertBefore(entry,modes.nextSibling);else home.append(entry);home.append(screen);
 let session=null,unsub=null,api=null,user=null;
 const status=(msg,kind='')=>{const el=$('auctionStatus');if(el){el.textContent=msg;el.style.borderColor=kind==='bad'?'#9c4052':kind==='good'?'#23885b':'#385267';}};
 const code=()=>Array.from({length:8},()=> 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.floor(Math.random()*32)]).join('');
 async function firebase(){if(api&&user)return;const ready=window.FC_FIREBASE_READY?await window.FC_FIREBASE_READY:await new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(new Error('Firebase tardó demasiado en iniciar.')),15000);window.addEventListener('fc-firebase-ready',()=>{clearTimeout(timer);resolve(window.FC_FIREBASE_READY);},{once:true});});if(!ready)throw new Error('Firebase no está disponible.');api=ready;const auth=await import('https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js');user=api.auth.currentUser;if(!user){const cred=await auth.signInAnonymously(api.auth);user=cred.user;}}
 function lobbyVisible(on){$('auctionConfig').classList.toggle('au-hidden',on);$('auctionLobby').classList.toggle('au-hidden',!on);}
 function render(room){if(!room)return;window.dispatchEvent(new CustomEvent('fc-auction-room',{detail:room}));const people=Object.values(room.players||{});$('auctionPlayers').innerHTML=people.map(p=>`<div class="au-player"><b>${escapeHtml(p.name||'Jugador')}</b><div class="au-note">${p.uid===room.hostUid?'Anfitrión':'Participante'}</div></div>`).join('');$('auctionLobbyTitle').textContent=`${people.length} / ${room.settings?.maxPlayers||'—'} participantes`;const canStart=session?.role==='host'&&people.length>=2&&room.status==='waiting';$('auctionStart').classList.toggle('au-hidden',!canStart);if(room.status==='preparing'){status('Sala lista. Próximo paso: preparación de la subasta.','good');}}
 function escapeHtml(v){return String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
 async function create(){try{ $('auctionCreate').disabled=true;status('Creando sala…');await firebase();const name=$('auctionName').value.trim().slice(0,20)||'Jugador';const settings={formation:$('auctionFormation').value,budget:Number($('auctionBudget').value),maxPlayers:Number($('auctionMax').value),formationSlots:FORMATIONS[$('auctionFormation').value]};let roomCode,ref;for(let i=0;i<8;i++){const candidate=code(),r=api.ref(api.db,`auctionRooms/${candidate}`);const snap=await api.get(r);if(!snap.exists()){roomCode=candidate;ref=r;break;}}if(!ref)throw new Error('No se pudo generar un código libre.');const player={uid:user.uid,name,joinedAt:Date.now()};await api.set(ref,{hostUid:user.uid,status:'waiting',settings,players:{[user.uid]:player},createdAt:Date.now(),version:13});session={role:'host',code:roomCode,ref};$('auctionRoomCode').textContent=roomCode;lobbyVisible(true);status('Sala creada. Comparte el código con tus amigos.','good');subscribe();}catch(e){status('No se pudo crear la sala: '+(e.message||e),'bad');}finally{$('auctionCreate').disabled=false;}}
 async function join(){try{$('auctionJoin').disabled=true;status('Buscando sala…');await firebase();const roomCode=$('auctionJoinCode').value.toUpperCase().replace(/[^A-Z0-9]/g,'');if(roomCode.length!==8)throw new Error('El código debe tener 8 caracteres.');const ref=api.ref(api.db,`auctionRooms/${roomCode}`),snap=await api.get(ref),room=snap.val();if(!room||room.status!=='waiting')throw new Error('La sala no existe o ya comenzó.');const people=Object.values(room.players||{});if(people.some(p=>p.uid===user.uid)){session={role:user.uid===room.hostUid?'host':'guest',code:roomCode,ref};}else{if(people.length>=Number(room.settings?.maxPlayers||2))throw new Error('La sala está completa.');const name=$('auctionName').value.trim().slice(0,20)||'Jugador';await api.update(ref,{[`players/${user.uid}`]:{uid:user.uid,name,joinedAt:Date.now()}});session={role:'guest',code:roomCode,ref};} $('auctionRoomCode').textContent=roomCode;lobbyVisible(true);status('Te has unido a la sala. ¡Esperando al anfitrión!','good');subscribe();}catch(e){status('No se pudo entrar: '+(e.message||e),'bad');}finally{$('auctionJoin').disabled=false;}}
 function subscribe(){if(unsub)unsub();unsub=api.onValue(session.ref,s=>{const room=s.val();if(!room){status('La sala ya no está disponible.','bad');return;}render(room);},e=>status('Error de sincronización: '+e.message,'bad'));}
 async function start(){
   if(!session||session.role!=='host'){status('Solo el anfitrión puede iniciar.','bad');return;}
   const run=window.FC_AUCTION_START_GAME;
   if(typeof run!=='function'){status('No se cargó el módulo de inicio de la subasta. Recarga la página.','bad');return;}
   $('auctionStart').disabled=true;
   status('Iniciando subasta…');
   try{await run();}
   catch(e){status('No se pudo iniciar: '+(e?.message||String(e)),'bad');}
   finally{$('auctionStart').disabled=false;}
 }
 async function leave(){if(unsub){unsub();unsub=null;}if(session&&api&&user){try{if(session.role==='host')await api.update(session.ref,{status:'closed',closedAt:Date.now()});else await api.update(session.ref,{[`players/${user.uid}`]:null});}catch(e){}}session=null;lobbyVisible(false);status('Has salido de la sala.');}
 $('auctionOpen').addEventListener('click',()=>{screen.classList.remove('hidden');entry.scrollIntoView({behavior:'smooth',block:'start'});});$('auctionBack').addEventListener('click',()=>{screen.classList.add('hidden');});$('auctionCreate').addEventListener('click',create);$('auctionJoin').addEventListener('click',join);$('auctionStart').addEventListener('click',start);$('auctionLeave').addEventListener('click',leave);
 window.addEventListener('beforeunload',()=>{if(unsub)unsub();});
 window.FC_AUCTION_FORMATIONS=FORMATIONS;
 window.FC_AUCTION_STATUS={get session(){return session;},get api(){return api;}};
})();
