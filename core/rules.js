/* Backgammon 2 – shared rules, 0.2.0-dev.15; MIT */
(function(root){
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

function resultOf(s, winner) {
    const loser = -winner;
    if (s.off[loser] > 0) return { label: 'Einfacher Sieg', points: 1 };
    const inWinnerHome = s.points.some((v, i) => v * loser > 0 && (winner === 1 ? i >= 1 && i <= 6 : i >= 19 && i <= 24));
    if (s.bar[loser] > 0 || inWinnerHome) return { label: 'Backgammon', points: 3 };
    return { label: 'Gammon', points: 2 };
}
function rollDie(random=Math.random){return 1+Math.floor(random()*6);}
function rollDice(random=Math.random){return [rollDie(random),rollDie(random)];}
function openingRoll(random=Math.random){
    let faces;do{faces=rollDice(random);}while(faces[0]===faces[1]);
    return {faces,player:faces[0]>faces[1]?1:-1};
}
function diceForRoll(a,b){
    return a===b?[a,a,a,a]:[a,b];
}
function legalSequences(s,p,ds){
    const seq=sequences(s,p,ds);
    if(seq.length&&seq[0].length===1&&new Set(ds).size>1){
        const high=Math.max(...seq.map(a=>a[0].d));
        return seq.filter(a=>a[0].d===high);
    }
    return seq;
}
function legalMoves(s,p,ds){
    return legalSequences(s,p,ds).map(a=>a[0]);
}
root.BackgammonRules=Object.freeze({fresh,moves,apply,removeDie,sequences,resultOf,diceForRoll,legalSequences,legalMoves,rollDie,rollDice,openingRoll});
})(globalThis);
