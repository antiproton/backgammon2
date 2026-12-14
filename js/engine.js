/**
 * Projekt: Backgammon 2
 * Datei: js/engine.js
 * Version: 0.3.0-dev.7 (experiment F1)
 * Ersteller: ChatGPT / Dr. R. Urban
 * Erstellt am: 11.12.2026
 * Letzte Änderung: 12.12.2026
 * Copyright: (c) 2026 Dr. R. Urban
 * Lizenz: MIT
 * Beschreibung: Austauschbare heuristische Computer-Engine.
 */
'use strict';
// Begrenzter Cache: Schlagmöglichkeiten hängen nur von Brett, Bar und Angreifer ab.
const hitCountsCache = new Map();
const hitCountsCacheLimit = 4096;
const defaultEvaluationWeights = Object.freeze({
    off:4, waste:0.3, bar:8, made:1.5, home:2.5, prime:0.5,
    anchors:0.8, risk:1.8, back:0.5, stack:0.25, blockade:0.25,
    hitBase:2, hitDistance:5
});
window.BackgammonEngine = {
    evaluationWeights: defaultEvaluationWeights,
    setEvaluationWeights(overrides = {}) {
        if (!overrides || typeof overrides !== 'object' || Array.isArray(overrides)) throw new TypeError('Invalid weights');
        const next = {...defaultEvaluationWeights};
        for (const [key,value] of Object.entries(overrides)) {
            if (!Object.prototype.hasOwnProperty.call(next,key) || !Number.isFinite(value) || value < 0 || value > 100 || (key === 'hitDistance' && value < 0.1)) throw new RangeError('Invalid weight: '+key);
            next[key]=value;
        }
        this.evaluationWeights=Object.freeze(next);
        return this.evaluationWeights;
    },
    barHitCounts(state, attacker) {
        const key = attacker + ':' + state.bar[attacker] + ':' + state.points.join(',');
        if (hitCountsCache.has(key)) return hitCountsCache.get(key).slice();
        const hits = this.computeBarHitCounts(state, attacker);
        if (hitCountsCache.size >= hitCountsCacheLimit) {
            hitCountsCache.delete(hitCountsCache.keys().next().value);
        }
        hitCountsCache.set(key, hits.slice());
        return hits;
    },
    computeBarHitCounts(state, attacker) {
        const points=state.points.slice(), hits=Array(25).fill(0);
        let bar=state.bar[attacker];
        const targets=points.reduce((mask,v,i)=>v===-attacker?mask|(1<<i):mask,0);
        if(!targets)return hits;
        let a,b,best,high,mask,goal;
        function complete(){return a===b && best===4 && (mask&goal)===goal;}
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
                if(complete())break;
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
            // Necessary geometric condition: at least one original blot is reachable.
            let reachable=0;
            const distances=a===b?[a,2*a,3*a,4*a]:[a,b,a+b];
            for(const d of distances){
                if(bar){const i=attacker===1?25-d:d;if(i>=1&&i<=24)reachable|=1<<i;}
                for(let j=1;j<=24;j++)if(points[j]*attacker>0){const i=j-attacker*d;if(i>=1&&i<=24)reachable|=1<<i;}
            }
            if(!(reachable&targets))continue;
            best=-1;high=0;mask=0;goal=reachable&targets;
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
        const weights=this.evaluationWeights;
        function value(p) {
            if(!contact){
                let pip=state.bar[p]*25,waste=0;
                for(let d=1;d<=24;d++){
                    const count=points[p===1?d:25-d]*p;
                    if(count>0){pip+=count*d;if(d<=6)waste+=count*(6-d);}
                }
                return -pip+state.off[p]*weights.off-waste*weights.waste;
            }
            const exact=(p===1?whiteBlot:blackBlot)?engine.barHitCounts(state,-p):null;
            let pip = state.bar[p] * 25;
            let made = 0, home = 0, prime = 0, run = 0, risk = 0, back = 0, waste = 0, anchors = 0, stackPenalty = 0, opponentsBehind = state.bar[-p], blockade = 0;
            for (let d = 1; d <= 24; d++) {
                const i = p === 1 ? d : 25 - d;
                const count = state.points[i] * p;
                if (count > 0) {
                    pip += count * d;
                    back = d;
                    if (d <= 6) waste += count * (6 - d);
                }
                if (count < 0) opponentsBehind -= count;
                if (count >= 4) stackPenalty += (count - 3) * (count - 3);
                if (count >= 2) {
                    made++;
                    if (d >= 19) anchors += d <= 21 ? 2 : 1;
                    if (d <= 6) home++;
                    run++;
                    prime = Math.max(prime, run);
                    // Opponent moves toward increasing d; count trapped checkers below the run.
                    if (run >= 3 && opponentsBehind > 0) {
                        blockade = Math.max(blockade, Math.min(3, opponentsBehind) * (run - 2) * (run - 2));
                    }
                } else {
                    run = 0;
                }
                if (count === 1 && contact) {
                    // Exact legal hit opportunities, not a prediction of the chosen move.
                    // Experiment D: increase the weight of the pip loss on a hit.
                    risk += exact[i]/36*(weights.hitBase+(25-d)/weights.hitDistance);
                }
            }
            return -pip + state.off[p] * weights.off - state.bar[p] * (weights.bar + level) +
                made * level * weights.made + home * level * weights.home +
                prime * prime * level * weights.prime + anchors * level * weights.anchors - risk * level * weights.risk - back * weights.back - stackPenalty * level * weights.stack + blockade * level * weights.blockade;
        }
        return value(player) - value(-player);
    },
    choose(state, player, candidates, apply, level, sequences) {
        // Identische Endstellungen nur einmal bewerten.
        const unique = new Map();
        // Lokaler Bewertungscache: Spieler und Stufe bleiben pro Zugauswahl konstant.
        const evaluations = new Map();
        const evaluateOnce = (position, key) => {
            if (evaluations.has(key)) return evaluations.get(key);
            const score = this.evaluate(position, player, level);
            if (evaluations.size < 8192) evaluations.set(key, score);
            return score;
        };
        for (const sequence of candidates) {
            let position = state;
            for (const move of sequence) position = apply(position, player, move);
            const key = JSON.stringify(position);
            if (!unique.has(key)) {
                unique.set(key, {sequence, position, score: evaluateOnce(position, key)});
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
                    worst = Math.min(worst, evaluateOnce(pos, key));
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
