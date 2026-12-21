/* Backgammon 2 – F3 optimizer worker, 2026-12-14, MIT */
self.window=self;
importScripts('engine.js?v=0.3.0-dev.7-f1','../core/rules.js?v=0.3.0-dev.6');
const e=BackgammonEngine,r=BackgammonRules;
importScripts('optimizer-rng.js?v=f64');
const rng=BackgammonRNG.rng;
let cfg,weights,dice,random,state,player,first,turns,count,stats,calls,ms,running=false,paused=false,timer=null;
function game(){state=r.fresh();const start=r.openingRoll(dice);player=start.player;first=start.faces;turns=0;}
// A dedicated worker waits for the write before starting the next game.
function saveGame(side,type){
 if(!cfg.persist)return;
 const request=new XMLHttpRequest();
 request.open('POST','../bot-store.php',false);
 request.setRequestHeader('Content-Type','application/json');
 request.setRequestHeader('X-BG2-Store','1');
 request.send(JSON.stringify({action:'game',level:cfg.level,side,type,
  run:{seed:cfg.seed,games:cfg.games,weights:weights[1],count,stats}}));
 const result=JSON.parse(request.responseText);
 if(request.status!==200||!result.ok)throw Error(result.error||'Speichern fehlgeschlagen');
}
function report(done=false){postMessage({count,stats,calls,ms,done});}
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
 for(const m of plan||[])state=r.apply(state,player,m);
 if(state.off[player]===15){const type=r.resultOf(state,player).points-1;stats[side][type]++;count++;saveGame(side,type);if(count>=cfg.games){running=false;report(true);return;}report();game();}
 else{player=-player;if(++turns>10000)throw Error('Zuglimit erreicht');}
 }while(++batch<64&&performance.now()<deadline);
 timer=setTimeout(tick,0);
 }catch(err){running=false;postMessage({error:String(err)});}
}
onmessage=({data})=>{try{
 if(data.type==='start'&&!running){cfg=data;if(!Number.isInteger(cfg.games)||cfg.games<2||cfg.games>10000||cfg.games%2||!Number.isInteger(cfg.level)||cfg.level<1||cfg.level>7||!Number.isInteger(cfg.seed)||cfg.seed<0||cfg.seed>4294967295)throw Error('Ungültige Einstellungen');
 weights=[e.setEvaluationWeights(),e.setEvaluationWeights(cfg.weights)];dice=rng(cfg.seed);random=[rng(cfg.seed,0x9e3779b9),rng(cfg.seed,0x85ebca6b)];count=0;stats=[[0,0,0],[0,0,0]];calls=[0,0];ms=[0,0];running=true;paused=false;game();tick();}
 else if(data.type==='pause'&&running){paused=true;clearTimeout(timer);timer=null;postMessage({paused:true});}
 else if(data.type==='resume'&&running&&paused){paused=false;postMessage({paused:false});tick();}
 }catch(err){running=false;postMessage({error:String(err)});}
};