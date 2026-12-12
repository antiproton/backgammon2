'use strict';
const $=id=>document.getElementById(id);
let worker=null,timer=null,start=0,count=0,passed=0;
const duration=ms=>{const s=Math.max(0,Math.round(ms/1000));return Math.floor(s/60)+' min '+s%60+' s';};
function clock(){const elapsed=performance.now()-start;$('elapsed').textContent=duration(elapsed);$('eta').textContent=count>6&&count<34?duration(elapsed/count*(34-count)):'—';}
function stop(message){if(worker)worker.terminate();worker=null;clearInterval(timer);timer=null;$('quick').disabled=false;$('full').disabled=false;$('abort').disabled=true;$('status').textContent=message;}
function run(mode){
if(worker)return;count=passed=0;start=performance.now();
$('results').replaceChildren();$('progress').value=0;$('percent').textContent='0 %';$('current').textContent='Initialisierung';
$('status').textContent=mode==='quick'?'Schnelltest: 56 Einzelvergleiche + 6 Schnittstellentests':'Volltest: 392 Einzelvergleiche + 6 Schnittstellentests';
$('quick').disabled=true;$('full').disabled=true;$('abort').disabled=false;
try{worker=new Worker('engine-tests-worker.js?v=0.2.0-dev.14');}catch(e){stop(String(e));return;}
const active=worker;
worker.onmessage=({data})=>{if(worker!==active)return;
if(data.type==='progress')$('current').textContent=data.name;
if(data.type==='result'){count++;if(data.result.ok)passed++;const tr=$('results').insertRow();tr.insertCell().textContent=data.result.name;tr.insertCell().textContent=data.result.ok?'Bestanden':data.result.error;$('progress').value=count;$('percent').textContent=Math.round(count/34*100)+' % ('+count+'/34 Gruppen)';clock();}
if(data.type==='done'){clock();$('eta').textContent='0 s';$('current').textContent='Abgeschlossen';stop(data.passed+' / '+data.total+' bestanden');}
if(data.type==='error')stop('Fehler: '+data.message);};
worker.onerror=e=>{if(worker===active)stop('Worker-Fehler: '+e.message);};
timer=setInterval(clock,1000);clock();worker.postMessage({mode});}
$('quick').onclick=()=>run('quick');$('full').onclick=()=>run('full');
$('abort').onclick=()=>{clock();stop('Abgebrochen: '+passed+' / '+count+' abgeschlossene Gruppen bestanden');$('current').textContent='Abgebrochen';$('eta').textContent='—';};
