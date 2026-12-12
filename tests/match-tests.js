(function(root){
const M=root.BackgammonMatch;
function run(){
const r=[],check=(name,ok)=>r.push({name,ok:!!ok});
const c={botsPaused:false,doublingEnabled:true,opening:false,awaitingFirstRoll:false,finished:false,doublePending:false,remaining:[],crawfordGame:false,cubeValue:1,cubeOwner:0,player:1};
check('Centered cube',M.canDouble(c));
for(const [k,v] of Object.entries({botsPaused:true,doublingEnabled:false,opening:true,awaitingFirstRoll:true,finished:true,doublePending:true,remaining:[3],crawfordGame:true,cubeValue:64,cubeOwner:-1}))check('Blocked: '+k,!M.canDouble({...c,[k]:v}));
check('Owner can double',M.canDouble({...c,cubeOwner:1,cubeValue:32}));
check('Black owner can double',M.canDouble({...c,player:-1,cubeOwner:-1}));
const g={matchEnabled:true,doublingEnabled:true,crawfordUsed:false,score:{1:4,'-1':0},matchLength:5};
check('Crawford white',M.startGame(g).crawfordGame);
check('Crawford black',M.startGame({...g,score:{1:0,'-1':4}}).crawfordGame);
check('Post-Crawford',!M.startGame({...g,crawfordUsed:true}).crawfordGame);
check('Cube disabled',!M.startGame({...g,doublingEnabled:false}).crawfordGame);
const n=M.startGame(g);check('Cube reset',n.cubeValue===1&&n.cubeOwner===0&&!n.doublePending);
for(const player of [1,-1]){const a=M.accept({cubeValue:32,player});check('Accept '+player,a.cubeValue===64&&a.cubeOwner===-player&&!a.doublePending);}
const s={score:{1:0,'-1':0},player:1,cubeValue:2,basePoints:3,testMode:false,matchEnabled:true,crawfordGame:false,crawfordUsed:false,matchLength:5,matchWinner:0};
const w=M.finish(s);check('Backgammon score',w.points===6&&w.score[1]===6&&w.matchWinner===1);
check('Input immutable',s.score[1]===0);
check('Test not scored',M.finish({...s,testMode:true}).score[1]===0);
check('Match disabled',M.finish({...s,matchEnabled:false}).score[1]===0);
check('Crawford consumed',M.finish({...s,crawfordGame:true}).crawfordUsed);
check('Decline at current cube',M.finish({...s,basePoints:1}).points===2);
check('Black gammon',M.finish({...s,player:-1,basePoints:2}).score[-1]===4);
const reset=M.newMatch(7);check('New match',reset.matchLength===7&&reset.score[1]===0&&reset.score[-1]===0&&!reset.matchWinner&&!reset.crawfordUsed);
return r;
}
root.BackgammonMatchTests={run};
})(globalThis);
