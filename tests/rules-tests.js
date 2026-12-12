(function(root){
'use strict';
function run(){
 const R=root.BackgammonRules, results=[];
 function check(name,fn){try{if(!fn())throw Error('Assertion failed');results.push({name,ok:true});}catch(e){results.push({name,ok:false,error:String(e)});}}
 const blank=()=>({points:Array(25).fill(0),bar:{1:0,'-1':0},off:{1:0,'-1':0}});
 const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 check('Startstellung: 15 Steine je Farbe',()=>{const s=R.fresh();return s.points.reduce((n,v)=>n+Math.max(v,0),0)===15&&s.points.reduce((n,v)=>n+Math.max(-v,0),0)===15;});
 check('Würfel: normal',()=>eq(R.diceForRoll(2,5),[2,5]));
 check('Würfel: Pasch',()=>eq(R.diceForRoll(4,4),[4,4,4,4]));
 for(const p of [1,-1]){
 const point=i=>p===1?i:25-i;
 check('Bar-Priorität '+p,()=>{const s=blank();s.bar[p]=1;s.points[point(8)]=p;return eq(R.moves(s,p,3),[{from:'bar',to:point(22),d:3}]);});
 check('Blockierter Eintritt '+p,()=>{const s=blank();s.bar[p]=1;s.points[point(22)]=-2*p;return R.moves(s,p,3).length===0;});
 check('Schlagen ohne Mutation '+p,()=>{const s=blank();s.points[point(8)]=p;s.points[point(5)]=-p;const n=R.apply(s,p,{from:point(8),to:point(5),d:3});return n.bar[-p]===1&&n.points[point(5)]===p&&s.points[point(5)]===-p;});
 check('Höherer Würfel '+p,()=>{const s=blank();s.points[point(1)]=p;s.off[p]=14;const q=R.legalSequences(s,p,[1,6]);return q.length===1&&q[0][0].d===6;});
 check('Maximale Würfelnutzung '+p,()=>{const s=blank();s.points[point(8)]=p;return R.legalSequences(s,p,[1,2]).every(q=>q.length===2);});
 check('Auswürfeln: größerer Würfel gesperrt '+p,()=>{const s=blank();s.points[point(5)]=p;s.points[point(2)]=p;return !R.moves(s,p,6).some(m=>m.from===point(2));});
 check('Gewinnarten '+p,()=>{const s=blank();s.off[p]=15;s.off[-p]=1;if(R.resultOf(s,p).points!==1)return false;s.off[-p]=0;if(R.resultOf(s,p).points!==2)return false;s.bar[-p]=1;return R.resultOf(s,p).points===3;});
 }
 return results;
}
root.BackgammonRuleTests={run};
})(globalThis);
