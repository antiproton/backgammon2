(function(root){
'use strict';
function run(){
 const R=root.BackgammonRules,r=[];
 const check=(name,ok)=>r.push({name,ok:!!ok});
 const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 const rng=values=>{let i=0;return ()=>{if(i>=values.length)throw Error('Unexpected random call');return (values[i++]-0.5)/6;};};
 for(let d=1;d<=6;d++)check('Würfel '+d,R.rollDie(rng([d]))===d);
 for(let a=1;a<=6;a++)for(let b=1;b<=6;b++){
  check('Wurf '+a+' / '+b,eq(R.rollDice(rng([a,b])),[a,b]));
  check('Augen '+a+' / '+b,eq(R.diceForRoll(a,b),a===b?[a,a,a,a]:[a,b]));
  if(a!==b){const o=R.openingRoll(rng([a,b]));check('Eröffnung '+a+' / '+b,o.player===(a>b?1:-1)&&eq(o.faces,[a,b])&&eq(R.diceForRoll(...o.faces),[a,b]));}
 }
 const o=R.openingRoll(rng([2,2,6,6,1,5]));check('Zwei Gleichstände, dann Schwarz',o.player===-1&&eq(o.faces,[1,5]));
 const w=R.openingRoll(rng([3,3,6,1]));check('Gleichstand, dann Weiß',w.player===1&&eq(w.faces,[6,1]));
 return r;
}
root.BackgammonDiceTests={run};
})(globalThis);
