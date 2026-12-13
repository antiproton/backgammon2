<?php
/** Backgammon 2 | Engine-Profiling | 0.3.0-dev.6 (in Entwicklung) | 2026-12-13 | ChatGPT / Dr. R. Urban */
?>
<!doctype html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Engine-Profiling</title><style>body{font:16px system-ui;max-width:900px;margin:2rem auto;padding:1rem;background:#f5eee4;color:#392619}table{border-collapse:collapse;width:100%;margin:1rem 0}td,th{padding:.6rem;border-bottom:1px solid #cbb59e;text-align:right}td:first-child,th:first-child{text-align:left}input,button{padding:.5rem;margin:.3rem}a{color:#75451f}</style></head><body>
<a href="../systemtests.php">Zurück zu Systemtests</a><h1>Engine-Profiling</h1>
<p>Bot gegen Bot, aktuelle Engine auf beiden Seiten. Zeiten sind inklusiv (verschachtelte Aufrufe überlappen) und enthalten Messaufwand.</p>
<label>Partien <input id="games" type="number" min="1" max="1000" value="10"></label><label>Seed <input id="seed" type="number" min="0" max="4294967295" value="12345"></label><label>Stufe <input id="level" type="number" min="1" max="7" value="3"></label>
<button id="start">Start</button><button id="stop" disabled>Abbrechen</button><p id="status" role="status">Bereit</p>
<table><thead><tr><th>Funktion</th><th>Aufrufe</th><th>Gesamt (ms)</th><th>ms/Aufruf</th></tr></thead><tbody id="results"></tbody></table><p id="cache"></p>
<script>
let worker=null;const $=id=>document.getElementById(id);
function finish(){if(worker)worker.terminate();worker=null;$('start').disabled=false;$('stop').disabled=true;}
$('stop').onclick=()=>{finish();$('status').textContent='Abgebrochen';};
$('start').onclick=()=>{const ids=['games','seed','level'];if(ids.some(id=>!$(id).checkValidity()||$(id).value===''))return;const [games,seed,level]=ids.map(id=>Number($(id).value));$('results').replaceChildren();$('cache').textContent='';$('start').disabled=true;$('stop').disabled=false;$('status').textContent='Läuft …';worker=new Worker('engine-profile-worker.js?v=1');
worker.onerror=e=>{$('status').textContent=e.message;finish();};
worker.onmessage=({data})=>{if(data.error){$('status').textContent=data.error;finish();return;}$('status').textContent=data.games+' / '+games+' Partien'+(data.done?' – fertig':'');$('results').replaceChildren();for(const [name,s] of Object.entries(data.stats)){const row=$('results').insertRow();for(const v of [name,s.calls,s.ms.toFixed(3),s.calls?(s.ms/s.calls).toFixed(6):'–'])row.insertCell().textContent=v;}const a=data.stats.barHitCounts.calls,b=data.stats.computeBarHitCounts.calls;$('cache').textContent='Cache-Treffer: '+(a-b)+' | Fehltreffer: '+b+' | Trefferquote: '+(a?((a-b)/a*100).toFixed(2):'0')+' %';if(data.done)finish();};worker.postMessage({games,seed,level});};
</script></body></html>