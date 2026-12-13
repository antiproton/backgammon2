/* Backgammon 2 | Pasch regression | 0.3.0-dev.6 | 2026-12-13 | ChatGPT / Dr. R. Urban */
self.window=self;
importScripts('../core/rules.js?v=0.3.0-dev.5','../js/engine.js?v=0.3.0-dev.5');
const baseline=BackgammonEngine;
// Candidate has its own lexical cache declarations; load in a separate worker instead.
onmessage=({data})=>{try{if(data.type==='positions'){const times=[];const results=[];for(const s of data.positions)for(const p of [1,-1]){const t=performance.now();results.push(baseline.computeBarHitCounts(s,p));times.push(performance.now()-t);}postMessage({results,ms:times.reduce((a,b)=>a+b,0)});}}catch(e){postMessage({error:String(e)});}};
