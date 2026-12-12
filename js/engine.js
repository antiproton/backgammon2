/**
 * Projekt: Backgammon 2
 * Datei: js/engine.js
 * Version: 0.2.0-dev.11
 * Ersteller: ChatGPT / Dr. R. Urban
 * Erstellt am: 11.12.2026
 * Letzte Änderung: 12.12.2026
 * Copyright: (c) 2026 Dr. R. Urban
 * Lizenz: MIT
 * Beschreibung: Austauschbare heuristische Computer-Engine.
 */
'use strict';
window.BackgammonEngine = {
    barHitCounts(state, attacker) {
        const points=state.points.slice(), hits=Array(25).fill(0);
        let bar=state.bar[attacker];
        const targets=points.reduce((mask,v,i)=>v===-attacker?mask|(1<<i):mask,0);
        if(!targets)return hits;
        let a,b,best,high,mask;
        function leaf(depth,first,seen){
            const h=depth===1?first:0;
            if(depth>best||(depth===best&&h>high)){best=depth;high=h;mask=seen;}
            else if(depth===best&&h===high)mask|=seen;
        }
        function step(from,to,d,ra,rb,depth,first,seen){
            const captured=to!==0&&points[to]===-attacker;
            if(from===0)bar--;else points[from]-=attacker;
            if(to!==0)points[to]=captured?attacker:points[to]+attacker;
            visit(ra,rb,depth+1,depth?first:d,seen|(captured?(1<<to)&targets:0));
            if(to!==0)points[to]=captured?-attacker:points[to]-attacker;
            if(from===0)bar++;else points[from]+=attacker;
        }
        function play(d,ra,rb,depth,first,seen,far){
            if(bar){
                const to=attacker===1?25-d:d;
                if(points[to]*attacker< -1)return false;
                step(0,to,d,ra,rb,depth,first,seen);return true;
            }
            let moved=false;
            for(let dist=1;dist<=far;dist++){
                const i=attacker===1?dist:25-dist;
                if(points[i]*attacker<=0)continue;
                const to=i-attacker*d;
                if(to>=1&&to<=24){
                    if(points[to]*attacker< -1)continue;
                    step(i,to,d,ra,rb,depth,first,seen);
                }else{
                    if(far>6||!(d===dist||(d>dist&&dist===far)))continue;
                    step(i,0,d,ra,rb,depth,first,seen);
                }
                moved=true;
            }
            return moved;
        }
        function visit(na,nb,depth,first,seen){
            if(!na&&!nb){leaf(depth,first,seen);return;}
            let far=0;
            if(!bar)for(let dist=24;dist>=1;dist--){
                if(points[attacker===1?dist:25-dist]*attacker>0){far=dist;break;}
            }
            const ma=na?play(a,na-1,nb,depth,first,seen,far):false;
            const mb=nb?play(b,na,nb-1,depth,first,seen,far):false;
            if(!ma&&!mb)leaf(depth,first,seen);
        }
        for(a=1;a<=6;a++)for(b=a;b<=6;b++){
            best=-1;high=0;mask=0;
            visit(a===b?4:1,a===b?0:1,0,0,0);
            for(let i=1;i<=24;i++)if(mask&(1<<i))hits[i]+=a===b?1:2;
        }
        return hits;
    },
    evaluate(state, player, level) {
        level = Math.min(5, level);
        if (state.off[player] === 15) return 100000;
        if (state.off[-player] === 15) return -100000;
        const points=state.points;
        let whiteMax=0,blackMin=25,whiteBlot=false,blackBlot=false;
        for(let i=1;i<=24;i++){
            const v=points[i];
            if(v>0){whiteMax=i;if(v===1)whiteBlot=true;}
            else if(v<0){if(blackMin===25)blackMin=i;if(v===-1)blackBlot=true;}
        }
        const contact=state.bar[1]||state.bar[-1]||whiteMax>blackMin;
        const engine=this;
        function value(p) {
            if(!contact){
                let pip=state.bar[p]*25,waste=0;
                for(let d=1;d<=24;d++){
                    const count=points[p===1?d:25-d]*p;
                    if(count>0){pip+=count*d;if(d<=6)waste+=count*(6-d);}
                }
                return -pip+state.off[p]*4-waste*0.3;
            }
            const exact=state.bar[-p]&&(p===1?whiteBlot:blackBlot)?engine.barHitCounts(state,-p):null;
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
                    // Bar-Treffer werden exakt berechnet.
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
