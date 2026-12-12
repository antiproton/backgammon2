(function(root){
'use strict';
function run(){
const M=root.BackgammonMatch,r=[],check=(name,ok)=>r.push({name,ok:!!ok});
const c={botsPaused:false,doublingEnabled:true,opening:false,awaitingFirstRoll:false,finished:false,doublePending:false,remaining:[],crawfordGame:false,cubeValue:1,cubeOwner:0,player:1};
let g={...c};
for(let v=1;v<64;v*=2){
check('Offer '+v,M.canDouble(g));Object.assign(g,M.offer(g));check('Pending '+v,g.doublePending&&!M.canDouble(g));
const a=M.accept(g);check('Accept '+v,a.cubeValue===v*2&&a.cubeOwner===-g.player&&!a.doublePending);
Object.assign(g,a);check('Wrong owner '+v,!M.canDouble(g));g.player=-g.player;
}
check('64 cap',!M.canDouble(g));
for(const v of [0,3,64,128]){let rejected=false;try{M.accept({cubeValue:v,player:1});}catch(e){rejected=true;}check('Invalid acceptance '+v,rejected);}
let rejected=false;try{M.offer({...c,crawfordGame:true});}catch(e){rejected=true;}check('Crawford offer rejected',rejected);
const s={score:{1:0,'-1':0},player:1,cubeValue:4,testMode:false,matchEnabled:true,crawfordGame:false,crawfordUsed:false,matchLength:15,matchWinner:0};
for(const basePoints of [1,2,3])check('Score '+basePoints,M.finish({...s,basePoints}).points===4*basePoints);
return r;
}
root.BackgammonCubeTests={run};
})(globalThis);