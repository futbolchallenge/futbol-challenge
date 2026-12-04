const assert=require('node:assert/strict');const fs=require('node:fs');const core=require('../auction-core.js');const live=fs.readFileSync(require.resolve('../auction-live.js'),'utf8');const coreSource=fs.readFileSync(require.resolve('../auction-core.js'),'utf8');
const squad=name=>Array.from({length:12},(_,i)=>({slot:i+1,playerName:i===11?'DT '+name:'Jugador '+(i+1)+' '+name}));
const state={players:{a:{uid:'a',name:'Ana',active:true,squad:squad('A')},b:{uid:'b',name:'Luis',active:true,squad:squad('B')}},auction:{finished:true}};
let s=core.beginVotingState(state,1000);assert.equal(core.isVotingComplete(s),false);
for(const kind of s.voting.voteKinds){s=core.castVoteState(s,'a',kind.id,'b',2000);s=core.castVoteState(s,'b',kind.id,'a',2000);}
assert.equal(core.isVotingComplete(s),true);assert.equal(core.closeVotingState(s,3000).voting.closed,true);
assert.match(live,/isVotingComplete\(state\)/);assert.match(live,/playerName/);assert.match(live,/— '\+p\.name/);
assert.doesNotMatch(coreSource,/eligibleIds\[Math\.floor\(random\(\)\*eligibleIds\.length\)\]/);
console.log('OK: cierre anticipado, sin votos inventados y opciones con jugador + comprador.');
