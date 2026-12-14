/* Backgammon 2 – F3 optimizer worker, 2026-12-14, MIT */
self.window=self;
importScripts('../js/engine.js?v=0.3.0-dev.7-f1','../core/rules.js?v=0.3.0-dev.6');
const e=BackgammonEngine,r=BackgammonRules;
const rng=seed=>{let s=seed>>>0;return ()=>{s=(Math.imul(1664525,s)+1013904223)>>>0;return s/4294967296;};};
let traces,trace,rawDice;let cfg,weights,dice,random,state,player,first,turns,count,stats,calls,ms,running=false,paused=false,timer=null;
function game(){trace={dice:[],moves:[]};traces.push(trace);state=r.fresh();const start=r.openingRoll(dice);player=start.player;first=start.faces;turns=0;}
function report(done=false){postMessage({count,stats,calls,ms,done,seed:cfg.seed,...(done?{traces}:{})});}
function tick(){timer=null;if(!running||paused)return;try{
 const deadline=performance.now()+20;let batch=0;
 do{
 const [a,b]=first||r.rollDice(dice);first=null;
 const candidates=r.legalSequences(state,player,r.diceForRoll(a,b));
 const side=(player===1?0:1)^(count%2);
 e.evaluationWeights=weights[side];
 const old=Math.random,start=performance.now();let plan;
 try{Math.random=random[side];plan=e.choose(state,player,candidates,r.apply,cfg.level,r.sequences);}finally{Math.random=old;}
 ms[side]+=performance.now()-start;calls[side]++;
 trace.moves.push([player,a,b,plan||[]]);for(const m of plan||[])state=r.apply(state,player,m);
 if(state.off[player]===15){stats[side][r.resultOf(state,player).points-1]++;count++;if(count>=cfg.games){running=false;report(true);return;}report();game();}
 else{player=-player;if(++turns>10000)throw Error('Zuglimit erreicht');}
 }while(++batch<64&&performance.now()<deadline);
 timer=setTimeout(tick,0);
 }catch(err){running=false;postMessage({error:String(err)});}
}
onmessage=({data})=>{try{
 if(data.type==='start'&&!running){cfg=data;if(!Number.isInteger(cfg.games)||cfg.games<2||cfg.games>10000||cfg.games%2||!Number.isInteger(cfg.level)||cfg.level<1||cfg.level>7||!Number.isInteger(cfg.seed)||cfg.seed<0||cfg.seed>4294967295)throw Error('Ungültige Einstellungen');
 weights=[e.setEvaluationWeights(),e.setEvaluationWeights(cfg.weights)];traces=[];rawDice=rng(cfg.seed);dice=()=>{const v=rawDice();trace.dice.push(1+Math.floor(v*6));return v;};random=[rng(cfg.seed^0x9e3779b9),rng(cfg.seed^0x85ebca6b)];count=0;stats=[[0,0,0],[0,0,0]];calls=[0,0];ms=[0,0];running=true;paused=false;game();tick();}
 else if(data.type==='pause'&&running){paused=true;clearTimeout(timer);timer=null;postMessage({paused:true});}
 else if(data.type==='resume'&&running&&paused){paused=false;postMessage({paused:false});tick();}
 }catch(err){running=false;postMessage({error:String(err)});}
};