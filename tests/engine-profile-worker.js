self.window=self;
importScripts('engine-profile-instrumented.js?v=1','../core/rules.js?v=0.3.0-dev.5','../core/engines.js?v=0.3.0-dev.5');
const engine=BackgammonEngine, rules=BackgammonRules;
const names=['choose','evaluate','barHitCounts','computeBarHitCounts'];
const stats=Object.fromEntries(names.map(n=>[n,{calls:0,ms:0}]));
for(const name of names){const original=engine[name];engine[name]=function(...args){const start=performance.now();try{return original.apply(this,args);}finally{stats[name].calls++;stats[name].ms+=performance.now()-start;}};}
BackgammonEngines.register('profile',BackgammonEngines.legacy(engine,rules));
function rng(seed){let s=seed>>>0;return ()=>{s=(Math.imul(1664525,s)+1013904223)>>>0;return s/4294967296;};}
onmessage=({data})=>{try{
const random=rng(data.seed);Math.random=rng(data.seed^0x9e3779b9);
let games=0,turns=0,state,player,first;
function fresh(){state=rules.fresh();const start=rules.openingRoll(random);player=start.player;first=start.faces;turns=0;}
fresh();
function tick(){try{const deadline=performance.now()+20;do{
const [a,b]=first||rules.rollDice(random);first=null;
const candidates=rules.legalSequences(state,player,rules.diceForRoll(a,b));
const plan=BackgammonEngines.choose('profile',state,player,candidates,data.level);
for(const m of plan||[])state=rules.apply(state,player,m);
if(state.off[player]===15){games++;postMessage({games,stats,detail,done:games>=data.games});if(games>=data.games)return;fresh();}
else{player=-player;if(++turns>10000)throw Error('Zuglimit erreicht');}
}while(performance.now()<deadline);setTimeout(tick,0);}catch(e){postMessage({error:String(e)});}}
tick();}catch(e){postMessage({error:String(e)});}};
