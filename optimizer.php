<!doctype html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Backgammon 2 – Engine-Optimierung</title><style>body{font:16px system-ui;background:#f5eee4;color:#392619;margin:0}main{max-width:1000px;margin:auto;padding:20px}section{background:#fffaf3;border:1px solid #d5bda2;border-radius:8px;padding:16px;margin:16px 0}.weights{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:10px}label{display:flex;justify-content:space-between;gap:8px;align-items:center}input{width:85px}button{margin:4px;padding:7px}table{border-collapse:collapse;width:100%}td,th{text-align:left;padding:8px;border-bottom:1px solid #ddd}progress{width:100%}.scroll{overflow:auto}#evolution .weights{grid-template-columns:repeat(2,minmax(0,1fr));gap:12px 24px}#evolution label{display:grid;grid-template-columns:minmax(0,1fr) 110px;gap:12px;overflow-wrap:anywhere}#evolution input{width:100%;min-width:0;box-sizing:border-box}@media(max-width:700px){#evolution .weights{grid-template-columns:minmax(0,1fr)}}
</style></head><body><main><a href="systemtests.php">Systemtests</a> | <a href="index.php">Spiel</a><h1>Engine-Optimierung F5</h1><p>Isolierter Vergleich gegen F1-Standardparameter. Keine automatische Änderung der Spiel-Engine.</p>
<section><h2>Kandidat</h2><form id="form"><div class="weights" id="weights"></div><hr><div class="weights"><label>Partien (gerade)<input id="games" type="number" min="2" max="10000" step="2" value="60" required></label><label>Spielstufe<input id="level" type="number" min="1" max="7" value="3" required></label><label>Seed<input id="seed" type="number" min="0" max="4294967295" value="12345" required></label></div><button id="start">Start</button><button type="button" id="reset">Standardparameter</button></form><button id="pause" disabled>Pause</button><button id="resume" disabled>Fortsetzen</button><button id="stop" disabled>Abbruch</button><progress id="progress" value="0" max="100"></progress><p id="status" aria-live="polite">Bereit</p><p id="live"></p></section>
<section><h2>Rangliste abgeschlossener Vergleiche</h2><p>Sortierung nach Nettopunkten je Partie; unterschiedliche Seeds, Stufen und Stichproben sind nur eingeschränkt vergleichbar.</p><button id="csv" disabled>CSV exportieren</button><button id="json" disabled>JSON exportieren</button><div class="scroll"><table><thead><tr><th>Nr.</th><th>Seed / Stufe</th><th>Partien</th><th>Siege</th><th>Punkte Ref./Kand.</th><th>Netto/Partie</th><th>ms/Auswahl</th><th>Parameter</th></tr></thead><tbody id="ranking"></tbody></table></div></section><section><h2>Evolution – mehrere Generationen</h2><p>Elternsatz und Spielstufe aus der manuellen Konfiguration. Jeder Kandidat spielt gegen F1 mit beiden Seeds.</p><form id="evolution"><div class="weights"><label>Generationen<input id="generations" type="number" min="1" max="100" value="8" required></label><label>Population<input id="population" type="number" min="2" max="100" value="6" required></label><label>Mutation ± (%)<input id="strength" type="number" min="1" max="100" value="20" required></label><label>Mutationswahrscheinlichkeit (%)<input id="probability" type="number" min="1" max="100" value="30" required></label><label>Seed 2<input id="seed2" type="number" min="0" max="4294967295" value="67890" required></label><label>Selektion<input id="elite" type="number" min="1" max="100" value="3" required></label><label>Ziel ms/Auswahl<input id="limit" type="number" min=".01" max="1000" step="any" value="1.2" required></label></div><button id="evolve">Evolution starten</button></form><button id="epause" disabled>Pause</button><button id="eresume" disabled>Fortsetzen</button><button id="estop" disabled>Abbruch</button><progress id="eprogress" value="0" max="1"></progress><p id="generationSummary"></p><p id="estatus" aria-live="polite">Bereit</p><button id="eexport" disabled>Evolution JSON exportieren</button><div class="scroll"><table><thead><tr><th>Rang</th><th>Kandidat</th><th>Siege</th><th>Punkte Ref./Kand.</th><th>Netto/Partie</th><th>ms/Auswahl</th><th>Selektion</th><th>Parameter</th></tr></thead><tbody id="eranking"></tbody></table></div></section><footer>0.3.0-dev.7-F5 · ChatGPT / Dr. R. Urban · 14.12.2026</footer></main>
<script>
'use strict';
const defaults={off:4,waste:.3,bar:8,made:1.5,home:2.5,prime:.5,anchors:.8,risk:1.8,back:.5,stack:.25,blockade:.25,hitBase:2,hitDistance:5};
const $=id=>document.getElementById(id),inputs={},history=[];let worker=null,cfg=null;
for(const [k,v] of Object.entries(defaults)){const label=document.createElement('label'),input=document.createElement('input');label.textContent=k;input.type='number';input.min=k==='hitDistance'?'.1':'0';input.max='100';input.step='any';input.required=true;input.value=v;label.append(input);$('weights').append(label);inputs[k]=input;}
function controls(active,paused=false){$('evolve').disabled=active||evolutionActive;for(const input of $('form').querySelectorAll('input,button'))input.disabled=active;$('pause').disabled=!active||paused;$('resume').disabled=!active||!paused;$('stop').disabled=!active;}
function finish(message){if(worker)worker.terminate();worker=null;controls(false);$('status').textContent=message;}
function points(a){return a.reduce((s,n,i)=>s+n*(i+1),0);}
function wins(a){return a.reduce((s,n)=>s+n,0);}
function draw(){const rows=[...history].sort((a,b)=>b.net-a.net);$('ranking').replaceChildren();for(const r of rows){const tr=document.createElement('tr');for(const v of [r.id,r.seed+' / '+r.level,r.games,r.wins,r.refPoints+' / '+r.candidatePoints,r.net.toFixed(3),r.candidateMs.toFixed(3),JSON.stringify(r.weights)]){const td=document.createElement('td');td.textContent=v;tr.append(td);}$('ranking').append(tr);}$('csv').disabled=$('json').disabled=!history.length;}
$('reset').onclick=()=>{for(const k in defaults)inputs[k].value=defaults[k];};
$('form').onsubmit=event=>{event.preventDefault();if(worker||evolutionActive)return;cfg={games:Number($('games').value),level:Number($('level').value),seed:Number($('seed').value),weights:Object.fromEntries(Object.entries(inputs).map(([k,v])=>[k,Number(v.value)]))};$('progress').max=cfg.games;$('progress').value=0;$('live').textContent='';controls(true);$('status').textContent='Läuft …';try{worker=new Worker('js/optimizer-worker.js?v=f3-1');worker.onerror=e=>finish('Fehler: '+e.message);worker.onmessage=({data:d})=>{if(d.error){finish('Fehler: '+d.error);return;}if('paused'in d){controls(true,d.paused);$('status').textContent=d.paused?'Pausiert':'Läuft …';return;}$('progress').value=d.count;$('live').textContent=d.count+' / '+cfg.games+' Partien · Siege Kandidat: '+wins(d.stats[1])+' · Punkte Referenz/Kandidat: '+points(d.stats[0])+'/'+points(d.stats[1]);if(d.done){history.push({...cfg,id:history.length+1,wins:wins(d.stats[1]),refPoints:points(d.stats[0]),candidatePoints:points(d.stats[1]),net:(points(d.stats[1])-points(d.stats[0]))/cfg.games,candidateMs:d.ms[1]/Math.max(1,d.calls[1]),stats:d.stats,calls:d.calls,ms:d.ms});draw();finish('Abgeschlossen');}};worker.postMessage({type:'start',...cfg});}catch(e){finish('Fehler: '+e.message);}};
$('pause').onclick=()=>{if(worker){$('pause').disabled=true;worker.postMessage({type:'pause'});}};
$('resume').onclick=()=>{if(worker){$('resume').disabled=true;worker.postMessage({type:'resume'});}};
$('stop').onclick=()=>finish('Abgebrochen – Teilergebnis nicht in Rangliste übernommen');
function download(name,data,type){const url=URL.createObjectURL(new Blob([data],{type})),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
$('json').onclick=()=>download('backgammon-optimizer.json',JSON.stringify(history,null,2),'application/json');
$('csv').onclick=()=>{const q=v=>'"'+String(v).replace(/"/g,'""')+'"';const keys=['id','seed','level','games','wins','refPoints','candidatePoints','net','candidateMs','weights','stats','calls','ms'];download('backgammon-optimizer.csv','\uFEFF'+[keys,...history.map(r=>keys.map(k=>typeof r[k]==='object'?JSON.stringify(r[k]):r[k]))].map(row=>row.map(q).join(';')).join('\r\n'),'text/csv;charset=utf-8');};

let evolutionActive=false,ew=null,epoch=0,generation=null,evolution=null;
function erng(seed){let x=seed>>>0;return ()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return x/4294967296;};}
function mutate(parent,random,strength,probability){
 const keys=Object.keys(parent),out={...parent};
 const change=k=>{const lo=k==='hitDistance'?.1:0,v=parent[k];let next=v===0?defaults[k]*strength*random():v*(1+(2*random()-1)*strength);next=Math.min(100,Math.max(lo,next));if(next===v)next=v===0?defaults[k]*strength/2:v===lo?Math.min(100,v*(1+strength/2)):Math.max(lo,v*(1-strength/2));out[k]=next;};
 for(const k of keys)if(random()<probability)change(k);
 if(keys.every(k=>out[k]===parent[k]))change(keys[Math.floor(random()*keys.length)]);
 return out;
}
function econtrols(active,paused=false){evolutionActive=active;for(const x of $('evolution').querySelectorAll('input,button'))x.disabled=active;for(const x of $('form').querySelectorAll('input,button'))x.disabled=active;$('epause').disabled=!active||paused;$('eresume').disabled=!active||!paused;$('estop').disabled=!active;}
function efinish(msg){if(evolution&&evolution.status==='running')evolution.status='interrupted';epoch++;if(ew)ew.terminate();ew=null;econtrols(false);$('estatus').textContent=msg;}
function renderEvolution(final=false){
 const rows=[...generation.results].sort((a,b)=>b.net-a.net||a.id-b.id);
 generation.selected=final?rows.slice(0,generation.elite).map(x=>x.id):[];
 $('eranking').replaceChildren();rows.forEach((r,i)=>{const tr=document.createElement('tr');for(const v of [i+1,r.id,r.wins,r.refPoints+' / '+r.candidatePoints,r.net.toFixed(3),r.msPerChoice.toFixed(3)+(r.msPerChoice>generation.limit?' (über Ziel)':''),generation.selected.includes(r.id)?'Ja':'–',JSON.stringify(r.weights)]){const td=document.createElement('td');td.textContent=v;tr.append(td);}$('eranking').append(tr);});$('eexport').disabled=!evolution?.completed.length;
}
function startGeneration(number,parents,token){
 const e=evolution,mutationSeed=(e.mutationSeed+Math.imul(number-1,0x9e3779b9))>>>0,random=erng(mutationSeed);
 generation={number,mutationSeed,seeds:e.seeds,games:e.games,level:e.level,elite:e.elite,limit:e.limit,candidates:Array.from({length:e.population},(_,i)=>{const p=parents[i%parents.length];return {id:i+1,parentId:p.id,weights:number>1&&i<parents.length?{...p.weights}:mutate(p.weights,random,e.strength,e.probability)};}),results:[],selected:[]};
 renderEvolution();nextEvolution(0,0,[],token);
}
function nextEvolution(index,seedIndex,partial,token){
 if(token!==epoch||!evolutionActive)return;
 const g=generation,c=g.candidates[index],seed=g.seeds[seedIndex];
 $('estatus').textContent='Generation '+g.number+'/'+evolution.total+' · Kandidat '+(index+1)+'/'+g.candidates.length+' · Seed '+seed;
 try{ew=new Worker('js/optimizer-worker.js?v=f3-1');ew.onerror=e=>{if(token===epoch)efinish('Fehler: '+e.message);};ew.onmessage=({data:d})=>{
 if(token!==epoch||!evolutionActive)return;
 if(d.error){efinish('Fehler: '+d.error);return;}
 if('paused'in d){econtrols(true,d.paused);$('estatus').textContent=d.paused?'Pausiert':'Kandidat '+(index+1)+' · Seed '+seed;return;}
 $('eprogress').value=((g.number-1)*g.candidates.length*g.seeds.length+index*g.seeds.length+seedIndex)*g.games+d.count;
 if(!d.done)return;
 ew.terminate();ew=null;partial.push({seed,stats:d.stats,calls:d.calls,ms:d.ms});
 if(seedIndex+1<g.seeds.length){nextEvolution(index,seedIndex+1,partial,token);return;}
 const refPoints=partial.reduce((n,x)=>n+points(x.stats[0]),0),candidatePoints=partial.reduce((n,x)=>n+points(x.stats[1]),0),total=g.games*g.seeds.length;
 g.results.push({id:c.id,weights:c.weights,runs:partial,refPoints,candidatePoints,wins:partial.reduce((n,x)=>n+wins(x.stats[1]),0),net:(candidatePoints-refPoints)/total,msPerChoice:partial.reduce((n,x)=>n+x.ms[1],0)/Math.max(1,partial.reduce((n,x)=>n+x.calls[1],0))});
 if(index+1===g.candidates.length){renderEvolution(true);evolution.completed.push(g);$('eexport').disabled=false;$('generationSummary').textContent='Abgeschlossen: '+g.number+'/'+evolution.total+' · Beste Fitness: '+Math.max(...g.results.map(r=>r.net)).toFixed(3);if(g.number===evolution.total){evolution.status='completed';efinish('Evolution abgeschlossen');}else{const parents=g.selected.map(id=>g.results.find(r=>r.id===id));startGeneration(g.number+1,parents,token);}}else{renderEvolution();nextEvolution(index+1,0,[],token);}
 };ew.postMessage({type:'start',games:g.games,level:g.level,seed,weights:c.weights});}catch(e){efinish('Fehler: '+e.message);}
}
$('evolution').onsubmit=event=>{event.preventDefault();if(worker||evolutionActive||!$('form').reportValidity())return;
 const n=Number($('population').value),elite=Number($('elite').value),seed=Number($('seed').value),seed2=Number($('seed2').value);
 if(elite>n||seed===seed2){$('estatus').textContent='Selektion darf Population nicht überschreiten; Seeds müssen verschieden sein.';return;}
 const parent=Object.fromEntries(Object.entries(inputs).map(([k,v])=>[k,Number(v.value)])),strength=Number($('strength').value)/100,probability=Number($('probability').value)/100;
 evolution={version:'F5',status:'running',total:Number($('generations').value),population:n,parent,strength,probability,mutationSeed:(seed^0x6a09e667)>>>0,seeds:[seed,seed2],games:Number($('games').value),level:Number($('level').value),elite,limit:Number($('limit').value),completed:[]};
 $('eprogress').max=n*2*evolution.games*evolution.total;$('eprogress').value=0;$('generationSummary').textContent='';econtrols(true);startGeneration(1,[{id:null,weights:parent}],++epoch);
};
$('epause').onclick=()=>{if(ew){$('epause').disabled=true;ew.postMessage({type:'pause'});}};
$('eresume').onclick=()=>{if(ew){$('eresume').disabled=true;ew.postMessage({type:'resume'});}};
$('estop').onclick=()=>efinish('Abgebrochen – abgeschlossene Generationen bleiben exportierbar');
$('eexport').onclick=()=>download('backgammon-evolution.json',JSON.stringify(evolution,null,2),'application/json');
</script></body></html>