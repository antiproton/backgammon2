<!doctype html><html lang="de"><head><meta charset="utf-8"><title>Engine-Parametertests F2</title><style>body{font:16px system-ui;background:#f5eee4;color:#392619;padding:20px}.pass{color:#176b35}.fail{color:#b02020}</style></head><body><a href="../systemtests.php">Systemtests</a><h1>Engine-Parametertests F2</h1><button id="run">Prüfung starten</button><p id="summary"></p><ol id="results"></ol>
<script src="../core/rules.js?v=f2"></script><script src="engine-weights-baseline.js?v=1"></script><script src="../js/engine.js?v=0.3.0-dev.7-f1"></script>
<script>
'use strict';
const run=document.getElementById('run'),summary=document.getElementById('summary'),results=document.getElementById('results');
run.onclick=()=>{
run.disabled=true;results.replaceChildren();let pass=0,total=0;
const e=window.BackgammonEngine,b=window.BackgammonWeightsBaseline,r=window.BackgammonRules;
const defaults={off:4,waste:0.3,bar:8,made:1.5,home:2.5,prime:0.5,anchors:0.8,risk:1.8,back:0.5,stack:0.25,blockade:0.25,hitBase:2,hitDistance:5};
function test(name,fn){total++;const li=document.createElement('li');try{if(!fn())throw Error('Abweichung');pass++;li.className='pass';li.textContent='OK – '+name;}catch(err){li.className='fail';li.textContent='FEHLER – '+name+': '+err.message;}results.append(li);}
function rejects(v){const before=e.evaluationWeights;try{e.setEvaluationWeights(v);return false;}catch(err){return e.evaluationWeights===before;}}
try{
e.setEvaluationWeights();
for(const [k,v] of Object.entries(defaults))test('Standardwert '+k,()=>e.evaluationWeights[k]===v);
test('Genau 13 Parameter',()=>Object.keys(e.evaluationWeights).length===13);
test('Einzelparameter ändern',()=>e.setEvaluationWeights({risk:2.2}).risk===2.2&&e.evaluationWeights.off===4);
test('Standardwerte wiederherstellen',()=>JSON.stringify(e.setEvaluationWeights())===JSON.stringify(defaults));
test('Parametersatz eingefroren',()=>Object.isFrozen(e.evaluationWeights));
test('Eingabe unabhängig kopiert',()=>{const v={risk:3};e.setEvaluationWeights(v);v.risk=9;return e.evaluationWeights.risk===3;});
for(const [name,v] of [['Unbekannt',{unknown:1}],['Negativ',{risk:-1}],['NaN',{risk:NaN}],['Unendlich',{risk:Infinity}],['Zeichenkette',{risk:'2'}],['Obergrenze',{risk:101}],['Divisor null',{hitDistance:0}],['Null',null],['Array',[]]])test('Ablehnung: '+name,()=>rejects(v));
test('Gewichtung beeinflusst Bewertung',()=>{const s=r.fresh();s.points[24]--;s.points[23]++;e.setEvaluationWeights();const old=e.evaluate(s,1,3);e.setEvaluationWeights({back:10});const t=r.fresh();t.points[24]-=2;t.points[23]+=2;e.setEvaluationWeights();const base=e.evaluate(t,1,3);e.setEvaluationWeights({back:10});return e.evaluate(t,1,3)!==base;});
e.setEvaluationWeights();
let seed=12345;const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
const positions=[];let s=r.fresh(),p=1;
for(let i=0;i<60;i++){positions.push(s);const ds=r.diceForRoll(1+Math.floor(random()*6),1+Math.floor(random()*6));const seq=r.legalSequences(s,p,ds);if(seq.length)for(const m of seq[Math.floor(random()*seq.length)])s=r.apply(s,p,m);p=-p;if(s.off[1]===15||s.off[-1]===15){s=r.fresh();p=1;}}
const race={points:Array(25).fill(0),bar:{1:0,'-1':0},off:{1:10,'-1':9}};race.points[1]=2;race.points[6]=3;race.points[19]=-4;race.points[24]=-2;positions.push(race);
for(let level=1;level<=7;level++)test('D/F1 Positionsvergleich Stufe '+level+' (122 Bewertungen)',()=>positions.every(s=>[1,-1].every(p=>Object.is(e.evaluate(s,p,level),b.evaluate(s,p,level)))));
}finally{e.setEvaluationWeights();summary.textContent=pass+' / '+total+' Prüfungen bestanden';run.disabled=false;}
};
</script></body></html>