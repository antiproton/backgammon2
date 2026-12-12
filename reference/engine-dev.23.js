/**
 * Projekt: Online-Backgammon
 * Datei: js/engine.js
 * Version: 0.9.0
 * Ersteller: ChatGPT / Dr. R. Urban
 * Erstellt am: 11.12.2026
 * Letzte Änderung: 12.12.2026
 * Copyright: (c) 2026 Dr. R. Urban
 * Lizenz: MIT
 * Beschreibung: Austauschbare heuristische Computer-Engine.
 */
'use strict';
window.BackgammonEngine = {
    hitCache: new Map(),
    cacheHits: 0,
    cacheMisses: 0,
    cacheStats() { return {hits:this.cacheHits,misses:this.cacheMisses,size:this.hitCache.size}; },
    barHitCounts(state, attacker) {
        const key=JSON.stringify([attacker,state.points,state.bar[1],state.bar[-1],state.off[1],state.off[-1]]);
        if(this.hitCache.has(key)){
            this.cacheHits++;
            return this.hitCache.get(key);
        }
        this.cacheMisses++;
        const result=Object.freeze(this.computeBarHitCounts(state,attacker));
        if(this.hitCache.size>=10000)this.hitCache.delete(this.hitCache.keys().next().value);
        this.hitCache.set(key,result);
        return result;
    },
    computeBarHitCounts(state, attacker) {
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


        const hits=Array(25).fill(0);
        for(let a=1;a<=6;a++)for(let b=a;b<=6;b++){
            let seq=sequences(state,attacker,a===b?[a,a,a,a]:[a,b]);
            if(seq.length&&seq[0].length===1&&a!==b){const high=Math.max(...seq.map(s=>s[0].d));seq=seq.filter(s=>s[0].d===high);}
            const targets=new Set();
            for(const line of seq)for(const m of line)if(typeof m.to==='number'&&state.points[m.to]*attacker===-1)targets.add(m.to);
            for(const t of targets)hits[t]+=a===b?1:2;
        }
        return hits;
    },
    evaluate(state, player, level) {
        const barHits = p => state.bar[-p] ? this.barHitCounts(state,-p) : null;
        level = Math.min(5, level);
        if (state.off[player] === 15) return 100000;
        if (state.off[-player] === 15) return -100000;
        const occupied = p => state.points.map((n, i) => n * p > 0 ? i : 0).filter(Boolean);
        const white = occupied(1);
        const black = occupied(-1);
        const contact = state.bar[1] || state.bar[-1] ||
            (white.length && black.length && Math.max(...white) > Math.min(...black));
        function value(p) {
            const exact = state.points.some(v=>v===p) ? barHits(p) : null;
            let pip = state.bar[p] * 25;
            let made = 0, home = 0, prime = 0, run = 0, risk = 0, back = 0, waste = 0, anchors = 0;
            for (let d = 1; d <= 24; d++) {
                const i = p === 1 ? d : 25 - d;
                const count = state.points[i] * p;
                if (count > 0) {
                    pip += count * d;
                    back = d;
                    if (d <= 6) waste += count * (6 - d);
                }
                if (count >= 2) {
                    made++;
                    if (d >= 19) anchors += d <= 21 ? 2 : 1;
                    if (d <= 6) home++;
                    run++;
                    prime = Math.max(prime, run);
                } else {
                    run = 0;
                }
                if (count === 1 && contact) {
                    // Trefferwahrscheinlichkeit über 36 gleichwahrscheinliche Würfe.
                    // Bei Bar-Steinen werden nur direkte Eintrittstreffer berücksichtigt.
                    if(exact){risk += exact[i]/36*(2+(25-d)/8);continue;}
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
                    risk += hits / 36 * (2 + (25 - d) / 8);
                }
            }
            if (!contact) return -pip + state.off[p] * 4 - waste * 0.3;
            return -pip + state.off[p] * 4 - state.bar[p] * (8 + level) +
                made * level * 1.5 + home * level * 2.5 +
                prime * prime * level * 0.5 + anchors * level * 0.8 - risk * level * 1.8 - back * 0.5;
        }
        return value(player) - value(-player);
    },
    choose(state, player, candidates, apply, level, sequences) {
        // Identische Endstellungen nur einmal bewerten.
        const unique = new Map();
        for (const sequence of candidates) {
            let position = state;
            for (const move of sequence) position = apply(position, player, move);
            const key = JSON.stringify(position);
            if (!unique.has(key)) {
                unique.set(key, {sequence, position, score: this.evaluate(position, player, level)});
            }
        }
        const ranked = Array.from(unique.values()).sort((a, b) => b.score - a.score);
        if (!ranked.length) return null;
        if (ranked[0].score >= 100000) return ranked[0].sequence;
        if (level <= 3 || !sequences) {
            const noise = [0, 18, 7, 0][level] || 0;
            let best = ranked[0], bestScore = -Infinity;
            for (const item of ranked) {
                const score = item.score + Math.random() * noise;
                if (score > bestScore) {
                    best = item;
                    bestScore = score;
                }
            }
            return best.sequence;
        }
        // Begrenzte Kandidatenauswahl; gegnerische Würfe gewichtet auswerten.
        const shortlist = ranked.slice(0, ({4: 3, 5: 5, 6: 10, 7: 20}[level] || 3));
        const rolls = [];
        for (let a = 1; a <= 6; a++) {
            for (let b = a; b <= 6; b++) {
                if (level === 4 && a !== b && a + b !== 7) continue;
                rolls.push({dice: a === b ? [a,a,a,a] : [a,b], weight: a === b ? 1 : 2});
            }
        }
        let best = shortlist[0], bestScore = -Infinity;
        for (const item of shortlist) {
            let total = 0, weights = 0;
            for (const roll of rolls) {
                let replies = sequences(item.position, -player, roll.dice);
                if (replies.length && replies[0].length === 1 && roll.dice[0] !== roll.dice[1]) {
                    const high = Math.max(...replies.map(s => s[0].d));
                    replies = replies.filter(s => s[0].d === high);
                }
                let worst = Infinity;
                const seen = new Set();
                for (const reply of replies) {
                    let pos = item.position;
                    for (const move of reply) pos = apply(pos, -player, move);
                    const key = JSON.stringify(pos);
                    if (seen.has(key)) continue;
                    seen.add(key);
                    worst = Math.min(worst, this.evaluate(pos, player, level));
                }
                if (!replies.length) worst = item.score;
                total += worst * roll.weight;
                weights += roll.weight;
            }
            const score = item.score * 0.25 + total / weights * 0.75;
            if (score > bestScore) {
                best = item;
                bestScore = score;
            }
        }
        return best.sequence;
    }
};
