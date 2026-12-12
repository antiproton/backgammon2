self.window = self;
importScripts('../reference/engine-dev.21.js');
const oldEngine=BackgammonEngine;
importScripts('engine.js?v=0.1.0-dev.6');
const engines=['reference','heuristic'];
let ms=[0,0],calls=[0,0];
importScripts('../core/rules.js?v=0.1.0-dev.6');
importScripts('../core/engines.js?v=0.1.0-dev.6');
BackgammonEngines.register('heuristic',BackgammonEngines.legacy(BackgammonEngine,BackgammonRules));
BackgammonEngines.register('reference',BackgammonEngines.legacy(oldEngine,BackgammonRules));
const {fresh,moves,apply,removeDie,sequences,resultOf,diceForRoll,legalSequences,legalMoves}=BackgammonRules;



let running=false, paused=false, cfg, state, player, first, turns, count, stats;
const die=()=>1+Math.floor(Math.random()*6);
function newGame(){state=fresh();let a,b;do{a=die();b=die()}while(a===b);player=a>b?1:-1;first=[a,b];turns=0;}
function tick(){
 if(!running||paused)return;
 try{
 const a=first?first[0]:die(), b=first?first[1]:die();first=null;
 const ds=diceForRoll(a,b);
 const candidates=legalSequences(state,player,ds);
 const side=(player===1?0:1)^(cfg.swap?count%2:0);
 const start=performance.now();
 const plan=BackgammonEngines.choose(engines[side],state,player,candidates,cfg.levels[side]);
 ms[side]+=performance.now()-start;calls[side]++;
 for(const m of plan||[])state=apply(state,player,m);
 if(state.off[player]===15){const points=resultOf(state,player).points;stats[side][points-1]++;count++;postMessage({count,stats,ms,calls});if(count>=cfg.games){running=false;postMessage({done:true});return;}newGame();}
 else {player=-player;if(++turns>10000)throw Error('Zuglimit erreicht');}
 setTimeout(tick,0);
 }catch(e){running=false;postMessage({error:String(e)});}
}
onmessage=({data})=>{if(data.type==='start'){cfg=data;ms=[0,0];calls=[0,0];count=0;stats=[[0,0,0],[0,0,0]];running=true;paused=false;newGame();tick();}else if(data.type==='pause')paused=true;else if(data.type==='resume'&&paused){paused=false;tick();}};
