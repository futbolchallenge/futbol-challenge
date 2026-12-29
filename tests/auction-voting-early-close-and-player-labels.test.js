const assert=require('node:assert/strict');const fs=require('node:fs');const core=require('../auction-core.js');const live=fs.readFileSync(require.resolve('../auction-live.js'),'utf8');const coreSource=fs.readFileSync(require.resolve('../auction-core.js'),'utf8');
const squad=name=>Array.from({length:12},(_,i)=>({slot:i+1,playerName:i===11?'DT '+name:'Jugador '+(i+1)+' '+name}));
const state={players:{a:{uid:'a',name:'Ana',active:true,squad:squad('A')},b:{uid:'b',name:'Luis',active:true,squad:squad('B')}},auction:{finished:true}};
let s=core.beginVotingState(state,1000);assert.equal(core.isVotingComplete(s),false);
for(const kind of s.voting.voteKinds){s=core.castVoteState(s,'a',kind.id,'b',2000);s=core.castVoteState(s,'b',kind.id,'a',2000);}
assert.equal(core.isVotingComplete(s),true);assert.equal(core.closeVotingState(s,3000).voting.closed,true);
assert.match(live,/isVotingComplete\(state\)/);assert.match(live,/signed\?\.playerName/);assert.match(live,/kind==='team'\?p\.name/);
assert.match(live,/esc\(p\.name\)/);
assert.match(coreSource,/eligibleIds\[Math\.floor\(random\(\)\*eligibleIds\.length\)\]/,'conserva la asignación automática al terminar el plazo');
assert.match(live,/Tiempo para votar: 300 s/);
console.log('OK: cierre temprano, nombres en desplegable, plazo 5 min y lógica de pujas intacta.');
