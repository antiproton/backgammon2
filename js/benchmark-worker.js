self.window = self;
importScripts('../reference/engine-dev.21.js');
const oldEngine=BackgammonEngine;
importScripts('engine.js?v=0.1.0-dev.1');
const engines=[oldEngine,BackgammonEngine];
let ms=[0,0],calls=[0,0];
const initial={
    24:2,13:5,8:3,6:5,1:-2,12:-5,17:-3,19:-5
};

function fresh(){
    return {
        points:Array.from({
            length:25
        },(_,i)=>initial[i]||0),bar:{
            1:0,'-1':0
        },off:{
            1:0,'-1':0
        }
    };
}
function moves(s,p,d){
    const out=[], sources=s.bar[p]?['bar']:Array.from({
        length:24
    },(_,i)=>i+1).filter(i=>s.points[i]*p>0);
    const home=!s.bar[p]&&s.points.every((v,i)=>v*p<=0||(p===1?i<=6:i>=19));
    for(const from of sources){
        const to=from==='bar'?(p===1?25-d:d):from-p*d;
        if(to>=1&&to<=24){
            if(s.points[to]*p>=-1)out.push({
                from,to,d
            });
        }
        else if(home&&from!=='bar'){
            const distance=p===1?from:25-from;
            const farther=s.points.some((v,i)=>v*p>0&&(p===1?i>from:i<from));
            if(d===distance||(d>distance&&!farther))out.push({
                from,to:'off',d
            });
        }
    }
    return out;
}
function apply(s,p,m){
    const n={
        points:s.points.slice(),bar:{
            ...s.bar
        },off:{
            ...s.off
        }
    };
    if(m.from==='bar')n.bar[p]--;
    else n.points[m.from]-=p;
    if(m.to==='off')n.off[p]++;
    else{
        if(n.points[m.to]===-p){
            n.points[m.to]=0;
            n.bar[-p]++;
        }
        n.points[m.to]+=p;
    }
    return n;
}
function removeDie(ds,d){
    const a=ds.slice();
    a.splice(a.indexOf(d),1);
    return a;
}
function sequences(s,p,ds){
    let best=[];
    for(const d of new Set(ds))for(const m of moves(s,p,d)){
        const rest=sequences(apply(s,p,m),p,removeDie(ds,d));
        for(const tail of rest.length?rest:[[]]){
            const seq=[m,...tail];
            if(!best.length||seq.length>best[0].length)best=[seq];
            else if(seq.length===best[0].length)best.push(seq);
        }
    }
    return best;
}

function resultOf(s, winner) {
    const loser = -winner;
    if (s.off[loser] > 0) return { label: 'Einfacher Sieg', points: 1 };
    const inWinnerHome = s.points.some((v, i) => v * loser > 0 && (winner === 1 ? i >= 1 && i <= 6 : i >= 19 && i <= 24));
    if (s.bar[loser] > 0 || inWinnerHome) return { label: 'Backgammon', points: 3 };
    return { label: 'Gammon', points: 2 };
}


let running=false, paused=false, cfg, state, player, first, turns, count, stats;
const die=()=>1+Math.floor(Math.random()*6);
function newGame(){state=fresh();let a,b;do{a=die();b=die()}while(a===b);player=a>b?1:-1;first=[a,b];turns=0;}
function tick(){
 if(!running||paused)return;
 try{
 const a=first?first[0]:die(), b=first?first[1]:die();first=null;
 const ds=a===b?[a,a,a,a]:[a,b];
 let candidates=sequences(state,player,ds);
 if(candidates.length&&candidates[0].length===1&&a!==b){const high=Math.max(...candidates.map(s=>s[0].d));candidates=candidates.filter(s=>s[0].d===high);}
 const side=(player===1?0:1)^(cfg.swap?count%2:0);
 const start=performance.now();
 const plan=engines[side].choose(state,player,candidates,apply,cfg.levels[side],sequences);
 ms[side]+=performance.now()-start;calls[side]++;
 for(const m of plan||[])state=apply(state,player,m);
 if(state.off[player]===15){const points=resultOf(state,player).points;stats[side][points-1]++;count++;postMessage({count,stats,ms,calls});if(count>=cfg.games){running=false;postMessage({done:true});return;}newGame();}
 else {player=-player;if(++turns>10000)throw Error('Zuglimit erreicht');}
 setTimeout(tick,0);
 }catch(e){running=false;postMessage({error:String(e)});}
}
onmessage=({data})=>{if(data.type==='start'){cfg=data;ms=[0,0];calls=[0,0];count=0;stats=[[0,0,0],[0,0,0]];running=true;paused=false;newGame();tick();}else if(data.type==='pause')paused=true;else if(data.type==='resume'&&paused){paused=false;tick();}};
