/* Backgammon 2 – experimental cube heuristic, MIT */
(function(root){
'use strict';
function pip(s,p){return s.bar[p]*25+s.points.reduce((n,v,i)=>n+Math.max(0,v*p)*(p===1?i:25-i),0);}
function advantage(s,p){const own=pip(s,p),opp=pip(s,-p);return (opp-own)/Math.max(20,own+opp);}
function decide({state,player,score,matchLength,matchEnabled,cubeValue},kind){
 const edge=advantage(state,player);
 const need=matchEnabled?matchLength-score[player]:Infinity;
 const other=matchEnabled?matchLength-score[-player]:Infinity;
 if(kind==='offer'){
 if(cubeValue>=need)return 'roll';
 return edge>=0.18+(need<other?0.04:0)?'double':'roll';
 }
 if(kind==='response'){
 if(cubeValue>=other)return 'take';
 return edge>=-(need>other?0.30:0.25)?'take':'drop';
 }
 throw Error('Unknown cube decision');
}
root.BackgammonCubeBot=Object.freeze({pip,advantage,decide});
})(globalThis);