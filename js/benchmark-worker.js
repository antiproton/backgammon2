self.window = self;
importScripts('engine.js?v=0.3.0-dev.7-f1');
const engines=['reference','heuristic'];
let ms=[0,0],calls=[0,0];
importScripts('../core/rules.js?v=0.3.0-dev.6');
importScripts('../core/engines.js?v=0.3.0-dev.6');
BackgammonEngines.register('heuristic',BackgammonEngines.legacy(BackgammonEngine,BackgammonRules));
const activeEngine=BackgammonEngine;
const references={dev6:'../reference/engine-0.3.0-dev.6.js',phase2:'../reference/0.2.0-dev.18/engine.js',dev21:'../reference/engine-dev.21.js',v1:'../reference/engine-1.0.0.js'};
function rng(seed){let s=seed>>>0;return ()=>{s=(Math.imul(1664525,s)+1013904223)>>>0;return s/4294967296;};}
let diceRandom,engineRandom;
const {fresh,moves,apply,removeDie,sequences,resultOf,diceForRoll,legalSequences,legalMoves,rollDice,openingRoll}=BackgammonRules;



let running=false, paused=false, cfg, state, player, first, turns, count, stats;
function newGame(){state=fresh();const start=openingRoll(diceRandom);player=start.player;first=start.faces;turns=0;}
let timer=null;
function tick(){
 timer=null;
 if(!running||paused)return;
 try{
 const deadline=performance.now()+20;
 let batch=0;
 do {
 const [a,b]=first||rollDice(diceRandom);first=null;
 const ds=diceForRoll(a,b);
 const candidates=legalSequences(state,player,ds);
 const side=(player===1?0:1)^(cfg.swap?count%2:0);
 const start=performance.now();
 const originalRandom=Math.random;let plan;try{Math.random=engineRandom[side];plan=BackgammonEngines.choose(engines[side],state,player,candidates,cfg.levels[side]);}finally{Math.random=originalRandom;}
 ms[side]+=performance.now()-start;calls[side]++;
 for(const m of plan||[])state=apply(state,player,m);
 if(state.off[player]===15){const points=resultOf(state,player).points;stats[side][points-1]++;count++;postMessage({count,stats,ms,calls});if(count>=cfg.games){running=false;postMessage({done:true});return;}newGame();}
 else {player=-player;if(++turns>10000)throw Error('Zuglimit erreicht');}
 } while (++batch<64 && performance.now()<deadline);
 timer=setTimeout(tick,0);
 }catch(e){running=false;postMessage({error:String(e)});}
}
onmessage=({data})=>{if(data.type==='start'){cfg=data;if(!Object.hasOwn(references,cfg.reference)){postMessage({error:'Ungültige Referenz'});return;}try{if(cfg.reference==='dev6'){importScripts('../reference/engine-0.3.0-dev.6-loader.js');}else importScripts(references[cfg.reference]);}catch(e){postMessage({error:String(e)});return;}BackgammonEngines.register('reference',BackgammonEngines.legacy(BackgammonEngine,BackgammonRules));self.BackgammonEngine=activeEngine;diceRandom=rng(cfg.seed);engineRandom=[rng(cfg.seed^0x9e3779b9),rng(cfg.seed^0x85ebca6b)];ms=[0,0];calls=[0,0];count=0;stats=[[0,0,0],[0,0,0]];running=true;paused=false;newGame();tick();}else if(data.type==='pause'){paused=true;if(timer!==null){clearTimeout(timer);timer=null;}}else if(data.type==='resume'&&paused){paused=false;tick();}};
