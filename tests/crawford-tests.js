(function(root){
'use strict';
function run(){
 const M=root.BackgammonMatch,r=[],check=(name,ok)=>r.push({name,ok:!!ok});
 const settings={matchEnabled:true,doublingEnabled:true};
 const start=m=>M.startGame({...settings,...m});
 const phase=m=>M.phase({...settings,...m});
 const finish=(m,g,player,basePoints,testMode=false)=>({...m,...M.finish({...settings,...m,...g,player,basePoints,testMode})});
 const can=g=>M.canDouble({...settings,...g,player:1,botsPaused:false,opening:false,awaitingFirstRoll:false,finished:false,remaining:[]});
 for(const leader of [1,-1])for(const length of [3,5,7,15]){
 let m=M.newMatch(length),g=start(m);
 check('Normal '+leader+'/'+length,phase(m)==='normal'&&can(g));
 m=finish(m,g,leader,length-2);g=start(m);
 check('Before Crawford '+leader+'/'+length,!g.crawfordGame);
 m=finish(m,g,leader,1);g=start(m);
 check('Crawford '+leader+'/'+length,phase(m)==='crawford'&&g.crawfordGame&&!can(g)&&g.cubeValue===1);
 check('Test does not consume '+leader+'/'+length,!finish(m,g,-leader,1,true).crawfordUsed);
 const win=finish(m,g,leader,1);
 check('Crawford match win '+leader+'/'+length,win.matchWinner===leader&&phase(win)==='finished');
 m=finish(m,g,-leader,1);g=start(m);
 check('Post-Crawford '+leader+'/'+length,m.crawfordUsed&&phase(m)==='post-crawford'&&!g.crawfordGame&&can(g));
 m=finish(m,g,-leader,length-2);g=start(m);
 check('Both one away '+leader+'/'+length,phase(m)==='post-crawford'&&!g.crawfordGame&&can(g));
 check('Reset '+leader+'/'+length,phase(M.newMatch(length))==='normal');
 }
 return r;
}
root.BackgammonCrawfordTests={run};
})(globalThis);