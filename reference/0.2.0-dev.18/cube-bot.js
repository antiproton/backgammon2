/* Backgammon 2 – experimental cube heuristic, MIT */
(function(root){
'use strict';
function pip(s,p){return s.bar[p]*25+s.points.reduce((n,v,i)=>n+Math.max(0,v*p)*(p===1?i:25-i),0);}
function advantage(s,p){const own=pip(s,p),opp=pip(s,-p);return (opp-own)/Math.max(20,own+opp);}
// Exact maximum legal hits per roll, weighted by the 36 ordered outcomes.
function threats(s,p){
 const R=root.BackgammonRules;
 let any=0,multiple=0,total=0;
 if(!s.points.some(v=>v===-p))return {any:0,multiple:0,expected:0};
 for(let a=1;a<=6;a++)for(let b=a;b<=6;b++){
  let best=0;
  for(const seq of R.legalSequences(s,p,R.diceForRoll(a,b))){
   let n=s,hits=0;
   for(const m of seq){if(m.to!=='off'&&n.points[m.to]===-p)hits++;n=R.apply(n,p,m);}
   best=Math.max(best,hits);
  }
  const w=a===b?1:2;
  if(best)any+=w;if(best>=2)multiple+=w;total+=w*best;
 }
 return {any:any/36,multiple:multiple/36,expected:total/36};
}
function home(s,p){return s.points.filter((v,i)=>v*p>=2&&(p===1?i>=1&&i<=6:i>=19&&i<=24)).length;}
function tactical(s,p){
 const own=threats(s,p),opp=threats(s,-p),h=home(s,p),o=home(s,-p);
 return advantage(s,p)+0.13*(own.expected-opp.expected)+0.05*(own.multiple-opp.multiple)+0.015*(h-o)+0.025*(s.bar[-p]*h-s.bar[p]*o);
}
function decide({state,player,score,matchLength,matchEnabled,cubeValue},kind){
 const edge=tactical(state,player);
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
root.BackgammonCubeBot=Object.freeze({pip,advantage,threats,home,tactical,decide});
})(globalThis);