/* Copyright (c) 2026 Dr. R. Urban | MIT | ChatGPT / Dr. R. Urban */
'use strict';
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


function probability(s,p,target){
 let hits=0;
 for(let a=1;a<=6;a++)for(let b=a;b<=6;b++){
 let seq=sequences(s,p,a===b?[a,a,a,a]:[a,b]);
 if(seq.length&&seq[0].length===1&&a!==b){const high=Math.max(...seq.map(x=>x[0].d));seq=seq.filter(x=>x[0].d===high);}
 if(seq.some(x=>x.some(m=>m.to===target)))hits+=a===b?1:2;
 }
 return hits;
}
function position(points,bar=0){const s={points:Array(25).fill(0),bar:{1:bar,'-1':0},off:{1:0,'-1':0}};for(const [i,v] of Object.entries(points))s.points[i]=v;s.off[1]=15-bar-s.points.reduce((n,v)=>n+Math.max(0,v),0);s.off[-1]=15-s.points.reduce((n,v)=>n+Math.max(0,-v),0);return s;}
function mirror(s){return {points:[0,...s.points.slice(1).reverse().map(v=>-v)],bar:{1:s.bar[-1],'-1':s.bar[1]},off:{1:s.off[-1],'-1':s.off[1]}};}
const cases=[
 ['Direkter Treffer',position({10:1,9:-1}),9,11],
 ['Treffer über zwei Teilzüge',position({15:1,8:-1}),8,6],
 ['Blockierte Zwischenfelder',position({15:1,8:-1,9:-2,10:-2,11:-2,12:-2,13:-2,14:-2}),8,0],
 ['Pasch über vier Teilzüge',position({20:1,4:-1}),4,1],
 ['Einsetzen von der Bar',position({24:-1},1),24,11],
 ['Zwei Steine auf der Bar',position({24:-1},2),24,11],
 ['Ohne Kontakt',position({4:1,20:-1}),20,0],
 ['Bar und Treffer nach Eintritt',position({20:-1},1),20,null],
 ['Zwei Bar-Steine, Eintritt blockiert',position({24:-2,23:-2,22:-2,21:-2,20:-1},2),20,null],
 ['Mehrere Angreifer',position({15:1,12:1,8:-1}),8,null]
];
function heuristic(state,attacker,i){const p=-attacker;const d=p===1?i:25-i;
let direct = 0;
                    const opponentBar = state.bar[-p];
                    const open = j => j >= 1 && j <= 24 && state.points[j] * p < 2;
                    if (opponentBar) {
                        const distance = d;
                        if (distance <= 6) direct |= 1 << distance;
                    } else {
                        for (let step = 1; step <= 6; step++) {
                            const j = i - p * step;
                            if (j >= 1 && j <= 24 && state.points[j] * p < 0) direct |= 1 << step;
                        }
                    }
                    let hits = 0;
                    for (let a = 1; a <= 6; a++) {
                        for (let b = a; b <= 6; b++) {
                            let hit = Boolean(direct & ((1 << a) | (1 << b)));
                            if (!hit && !opponentBar) {
                                const distance = a + b;
                                const j = i - p * distance;
                                hit = j >= 1 && j <= 24 && state.points[j] * p < 0 &&
                                    (open(i - p * a) || open(i - p * b));
                                if (!hit && a === b) {
                                    for (let n = 3; n <= 4; n++) {
                                        const origin = i - p * n * a;
                                        if (origin < 1 || origin > 24 || state.points[origin] * p >= 0) continue;
                                        let clear = true;
                                        for (let k = 1; k < n; k++) if (!open(i - p * k * a)) clear = false;
                                        if (clear) hit = true;
                                    }
                                }
                            }
                            if (hit) hits += a === b ? 1 : 2;
                        }
                    }
                    
return hits;
}
function run(){const body=document.getElementById('results');body.replaceChildren();let passed=0,total=0;for(const [name,s,t,expected] of cases){const actual=probability(s,1,t);const symmetric=probability(mirror(s),-1,25-t);for(const [label,value,want,h] of [[name,actual,expected,heuristic(s,1,t)],[name+' (gespiegelt)',symmetric,expected,heuristic(mirror(s),-1,25-t)]]){if(want!==null){total++;if(value===want)passed++;}const tr=document.createElement('tr');for(const v of [label,want===null?'–':want+'/36',value+'/36',want===null?'Vergleich':value===want?'OK':'FEHLER',h+'/36',((h-value)*100/36).toFixed(2)+' Pp.',(label.includes('(gespiegelt)')?corrected(mirror(s),-1,25-t):corrected(s,1,t))+'/36']){const td=document.createElement('td');td.textContent=v;tr.append(td);}body.append(tr);}}document.getElementById('status').textContent=passed+' / '+total+' Referenztests bestanden; zusätzliche Vergleichsfälle ohne Sollwert';}
document.getElementById('run').onclick=run;

function corrected(s,p,t){return s.bar[p]?BackgammonEngine.barHitCounts(s,p)[t]:heuristic(s,p,t);}
