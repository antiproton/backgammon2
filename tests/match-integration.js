(function(root){
'use strict';
function run(){
 const M=root.BackgammonMatch,S=root.BackgammonCubeSimulation,B=root.BackgammonCubeBot,R=root.BackgammonRules;
 const groups=[['Match',root.BackgammonMatchTests.run()],['Würfel',root.BackgammonCubeTests.run()],['Crawford',root.BackgammonCrawfordTests.run()]];
 const r=[],check=(name,ok)=>r.push({name,ok:!!ok});
 for(const p of [1,-1]){
 const mirror=p===-1,score={1:0,'-1':0};
 for(let i=0;i<4;i++){const a=S.evaluate(i,i===3?-p:p,mirror,score,5,1),e=S.fixtures[i].expected||['double','take'];check('Stellung '+i+' / '+p,a.offer===e[0]&&a.response===e[1]);}
 const state=S.position(0,mirror),c={state,player:p,score,matchLength:5,matchEnabled:true,doublingEnabled:true,botsPaused:false,opening:false,awaitingFirstRoll:false,finished:false,doublePending:false,remaining:[],crawfordGame:false,cubeValue:1,cubeOwner:0,crawfordUsed:false,matchWinner:0,testMode:false};
 check('Bot bietet legal an '+p,M.canDouble(c)&&B.decide(c,'offer')==='double');
 const pending={...c,...M.offer(c)};
 const restored=JSON.parse(JSON.stringify(pending));
 check('JSON-Rundlauf '+p,JSON.stringify(restored)===JSON.stringify(pending)&&!M.canDouble(restored));
 check('Bot lehnt ab '+p,B.decide({...restored,player:-p},'response')==='drop');
 const dropped=M.finish({...restored,basePoints:1});
 check('Ablehnung zählt alten Würfel '+p,dropped.score[p]===1);
 const accepted={...restored,...M.accept(restored)};
 check('Annahme und Besitz '+p,accepted.cubeValue===2&&accepted.cubeOwner===-p&&!accepted.doublePending);
 check('Crawford sperrt Bot '+p,!M.canDouble({...c,crawfordGame:true}));
 for(const points of [1,2,3]){
 const s={points:Array(25).fill(0),bar:{1:0,'-1':0},off:{1:0,'-1':0}};s.off[p]=15;s.off[-p]=points===1?1:0;s.points[points===3?(p===1?1:24):(p===1?19:6)]=-p*(15-s.off[-p]);
 const result=R.resultOf(s,p),f=M.finish({...accepted,basePoints:result.points});
 check('Spielwertung '+points+' / '+p,result.points===points&&f.score[p]===2*points);
 }
 }
 groups.push(['Integration',r]);return groups;
}
root.BackgammonMatchIntegration={run};
})(globalThis);