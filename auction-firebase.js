/* Firebase adapter for FC_AUCTION_CORE. Requires api.runTransaction. */
(function(root){
 'use strict';
 function create(api,roomCode,uid){
   if(!api?.runTransaction)throw new Error('La versión de Firebase no expone runTransaction.');
   const gameRef=api.ref(api.db,`auctionRooms/${roomCode}/game`);
   async function transact(mutator){
     let failure=null;
     const result=await api.runTransaction(gameRef,current=>{
       if(!current){failure=new Error('La partida no está inicializada.');return;}
       try{return mutator(current);}catch(e){failure=e;return;}
     },{applyLocally:false});
     if(failure)throw failure;
     if(!result.committed)throw new Error('No se pudo confirmar el cambio. Inténtalo de nuevo.');
     return result.snapshot.val();
   }
   return {
     ref:gameRef,
     bid:amount=>transact(s=>root.FC_AUCTION_CORE.placeBidState(s,uid,amount,Date.now())),
     voteSkip:()=>transact(s=>root.FC_AUCTION_CORE.voteSkipState(s,uid,Date.now())),
     closeDue:()=>transact(s=>{
       if(s.hostUid!==uid)throw new Error('Solo el anfitrión puede cerrar la puja.');
       return root.FC_AUCTION_CORE.closeAuctionState(s,Date.now());
     }),
     advance:next=>transact(s=>{
       if(s.hostUid!==uid)throw new Error('Solo el anfitrión puede avanzar la ronda.');
       return root.FC_AUCTION_CORE.advanceCandidateState(s,next);
     }),
     initialize:initial=>transact(s=>{
       if(s)throw new Error('La partida ya fue inicializada.');
       if(initial.hostUid!==uid)throw new Error('Solo el anfitrión puede iniciar.');
       return initial;
     })
   };
 }
 root.FC_AUCTION_FIREBASE={create};
 if(typeof module!=='undefined'&&module.exports)module.exports={create};
})(typeof window!=='undefined'?window:globalThis);
