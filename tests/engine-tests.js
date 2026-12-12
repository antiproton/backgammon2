(function(root){
'use strict';
function run({mode='full',onResult=()=>{},onProgress=()=>{}}={}){
 const R=root.BackgammonRules,E=root.BackgammonEngines,results=[];
 const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 function check(name,fn){onProgress(name);try{if(!fn())throw Error('Assertion failed');results.push({name,ok:true});}catch(e){results.push({name,ok:false,error:String(e)});}onResult(results[results.length-1]);}
 function throws(fn){try{fn();return false;}catch(e){return true;}}
 const current=root.BackgammonEngine,reference=root.BackgammonReferenceEngine;
 E.register('heuristic-test',E.legacy(current,R));
 E.register('reference-test',E.legacy(reference,R));
 check('Registry lists both engines',()=>E.list().includes('heuristic-test')&&E.list().includes('reference-test'));
 check('Duplicate ID rejected',()=>throws(()=>E.register('heuristic-test',E.legacy(current,R))));
 check('Invalid ID rejected',()=>throws(()=>E.register('',E.legacy(current,R))));
 check('Invalid engine rejected',()=>throws(()=>E.register('invalid',{})));
 check('Unknown engine choose rejected',()=>throws(()=>E.choose('missing',R.fresh(),1,[],1)));
 check('Unknown engine evaluate rejected',()=>throws(()=>E.evaluate('missing',R.fresh(),1,1)));
 const positions=[];let s=R.fresh(),p=1;
 for(let i=0;i<14;i++){const ds=R.diceForRoll(1+i%6,1+(i*3+2)%6),q=R.legalSequences(s,p,ds);positions.push({s,p,q});for(const m of q[0]||[])s=R.apply(s,p,m);if(s.off[p]===15)s=R.fresh();p=-p;}
 if(mode==='quick'){const sample=[positions[0],positions[7]];positions.splice(0,positions.length,...sample);}
 const random=Math.random;
 try{
 for(const [id,engine] of [['heuristic-test',current],['reference-test',reference]])for(let level=1;level<=7;level++){
 check(id+' level '+level+' choose',()=>positions.every(({s,p,q})=>{Math.random=()=>.37;const a=engine.choose(s,p,q,R.apply,level,R.sequences);const b=E.choose(id,s,p,q,level);return eq(a,b);}));
 check(id+' level '+level+' evaluate',()=>positions.every(({s,p})=>engine.evaluate(s,p,level)===E.evaluate(id,s,p,level)));
 }
 }finally{Math.random=random;}
 return results;
}
root.BackgammonEngineTests={run};
})(globalThis);
