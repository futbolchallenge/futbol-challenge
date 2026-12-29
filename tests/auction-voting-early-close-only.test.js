const assert=require('node:assert/strict');
const core=require('../auction-core.js');
const squad=()=>Array.from({length:12},(_,i)=>({slot:i+1}));
const base={players:{a:{uid:'a',name:'A',active:true,squad:squad()},b:{uid:'b',name:'B',active:true,squad:squad()}},auction:{finished:true}};
let state=core.beginVotingState(base,1000);
assert.equal(state.voting.deadline,301000);
assert.equal(core.isVotingComplete(state),false);
for(const kind of state.voting.voteKinds){
 state=core.castVoteState(state,'a',kind.id,'b',2000);
 assert.equal(core.isVotingComplete(state),false);
 state=core.castVoteState(state,'b',kind.id,'a',2000);
}
assert.equal(core.isVotingComplete(state),true);
const closed=core.closeVotingState(state,3000);
assert.equal(closed.voting.closed,true);
assert.equal(closed.voting.deadline,301000);
const incomplete=core.beginVotingState(base,1000);
assert.throws(()=>core.closeVotingState(incomplete,3000),/Todavía hay tiempo/);
assert.equal(core.isVotingComplete(incomplete),false);
console.log('OK: cierre inmediato solo con todos los votos; conserva el límite original de 5 minutos.');
