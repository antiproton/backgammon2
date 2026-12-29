<?php
/**
 * Backgammon 2 – Systemtests
 * Version: 0.3.0-dev.6
 * Erstellt: 2026-12-13
 * Ersteller: ChatGPT / Dr. R. Urban
 */
$labels = [
    'engine-weights-tests.php' => 'Engine-Parameter und D/F1-Regression',
    'rng-tests.php' => 'F6.2 Zufallszahlentests',
    'trace-tests.php' => 'F6.3 Partieverlaufsprüfung',
    'ui-tests.php' => 'Automatische Oberflächenprüfung',
    'checker-tests.php' => 'Automatische Zuganzeigeprüfung',
    'bot-tests.php' => 'Automatische Bot-Steuerungsprüfung',
    'persistence-tests.php' => 'Automatische Spielstandprüfung',
    'session-tests.php' => 'Automatische Spielmodusprüfung',
    'rules-tests.php' => 'Spielregeln',
    'dice-tests.php' => 'Würfel',
    'engine-tests.php' => 'Engine-Regression',
    'hit-tests.php' => 'Trefferwahrscheinlichkeit',
    'tray-tests.php' => 'Steinablage',
    'match-tests.php' => 'Matchsystem',
    'match-integration.php' => 'Match-Integration',
    'match-simulation.php' => 'Matchsimulation',
    'cube-tests.php' => 'Verdopplungswürfel',
    'cube-bot-tests.php' => 'Bot-Verdopplung',
    'cube-simulation.php' => 'Verdopplungssimulation',
    'crawford-tests.php' => 'Crawford-Regel',
];
$files = glob(__DIR__ . '/tests/*.php') ?: [];
sort($files);
function esc($value) { return htmlspecialchars($value, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8'); }
?>
<!DOCTYPE html>
<html lang="de">
<head><link rel="icon" type="image/svg+xml" sizes="any" href="favicon.svg">
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Backgammon 2 – Systemtests</title>
<style>
body{font:16px/1.5 system-ui,sans-serif;background:#f5eee4;color:#392619;margin:0}
main{max-width:780px;margin:2rem auto;padding:1.5rem}
a{color:#75451f} li{padding:.45rem 0} section{background:#fffaf3;border:1px solid #d5bda2;border-radius:8px;padding:1rem 1.5rem;margin:1rem 0} footer{font-size:.85rem}
</style>
</head>
<body><main>
<a href="index.php">Zurück zum Spiel</a>
<h1>Backgammon 2 – Systemtests</h1>
<p>Die automatisierten Browser- und Fachprüfmodule können gemeinsam gestartet werden. Weitere Testprogramme stehen einzeln zur Verfügung.</p>
<section><h2>Automatische Gesamtprüfung</h2>
<p>Browserfunktionen, Spielregeln, Würfel, Matchsystem, Verdopplung, Crawford-Regel und Engine-Schnelltest und Engine-Parameter.</p>
<button id="run-all">Alle Prüfmodule starten</button> <button id="export-all" disabled>CSV exportieren</button>
<p><progress id="progress-all" max="15" value="0" style="width:100%"></progress></p>
<p id="total-all" aria-live="polite">Bereit</p><ol id="results-all"></ol>
</section>
<script>
(()=>{
const modules=[['session-tests.php','Spielmodi',11],['persistence-tests.php','Spielstandspeicherung',13],['bot-tests.php','Bot-Steuerung',11],['checker-tests.php','Optische Zuganzeige',11],['ui-tests.php','Benutzeroberfläche',18],['rules-tests.php','Spielregeln',17,'auto'],['dice-tests.php','Würfel',110,'auto'],['match-tests.php','Matchsystem',28,'auto'],['cube-tests.php','Verdopplungswürfel',33,'auto'],['crawford-tests.php','Crawford-Regel',64,'auto'],['hit-tests.php','Treffer-Referenztests',14,'hit'],['engine-tests.php','Engine-Schnelltest',34,'engine'],['engine-weights-tests.php','Engine-Parameter',35],['rng-tests.php','Zufallszahlentests',7],['trace-tests.php','Partieverlaufsprüfung',8]];
const run=document.getElementById('run-all'),exp=document.getElementById('export-all'),progress=document.getElementById('progress-all'),total=document.getElementById('total-all'),results=document.getElementById('results-all');
let report=[];
const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms));
async function execute(file,kind){
 const frame=document.createElement('iframe');frame.style.cssText='position:absolute;left:-12000px;width:1000px;height:700px';frame.title='Isoliertes Prüfmodul';
 try{
 await new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(Error('Ladezeit überschritten')),15000);frame.onload=()=>{clearTimeout(timer);resolve();};frame.src='tests/'+file;document.body.append(frame);});
 const d=frame.contentDocument,button=d.getElementById(kind==='engine'?'quick':'run'),summary=d.getElementById(kind?'status':'summary');
 if(!summary||(!button&&kind!=='auto'))throw Error('Prüfschnittstelle fehlt');
 if(kind!=='auto')button.click();
 const deadline=performance.now()+(kind==='engine'?300000:60000);
 while(button?.disabled&&performance.now()<deadline)await sleep(100);
 if(button?.disabled)throw Error('Prüfzeit überschritten');
 const match=summary.textContent.match(kind?/^(\d+)\s*\/\s*(\d+)\s*(?:Referenztests )?bestanden/:/^(\d+)\s*\/\s*(\d+)\s*Prüfungen bestanden/);
 if(!match)throw Error('Kein gültiges Prüfergebnis');
 return {pass:Number(match[1]),count:Number(match[2]),details:[...d.querySelectorAll(kind?'#results tr':'#results li')].map(e=>kind?[...e.cells].map(c=>c.textContent).join(' | '):e.textContent)};
 }finally{frame.remove();}
}
run.onclick=async()=>{
 run.disabled=true;exp.disabled=true;report=[];results.replaceChildren();progress.value=0;
 let passed=0,executed=0,failedModules=0;
 const started=performance.now();
 try{
 for(const [file,name,expected,kind] of modules){
 const li=document.createElement('li');li.textContent=name+' – läuft …';results.append(li);total.textContent='Prüfe '+name+' …';
 const start=performance.now();let result;
 try{result=await execute(file,kind);}catch(e){result={pass:0,count:0,details:['FEHLER – '+e.message]};}
 const seconds=((performance.now()-start)/1000).toFixed(2);
 const ok=result.pass===expected&&result.count===expected;
 if(!ok)failedModules++;
 passed+=result.pass;executed+=result.count;
 report.push({name,expected,seconds,ok,...result});
 li.textContent=name+' – '+result.pass+'/'+result.count+' (erwartet '+expected+') · '+seconds+' s · '+(ok?'OK':'FEHLER');
 li.style.color=ok?'#176b35':'#b02020';
 const details=document.createElement('details'),label=document.createElement('summary');label.textContent='Einzelprüfungen';details.append(label);
 const ul=document.createElement('ul');for(const line of result.details){const item=document.createElement('li');item.textContent=line;ul.append(item);}details.append(ul);li.append(details);if(!ok)details.open=true;
 progress.value++;
 }
 total.textContent=passed+' / '+executed+' ausgeführte Prüfungen bestanden · '+modules.reduce((n,m)=>n+m[2],0)+' erwartet · '+failedModules+' fehlerhafte Module · '+((performance.now()-started)/1000).toFixed(2)+' s';
 total.style.color=failedModules?'#b02020':'#176b35';
 }finally{run.disabled=false;exp.disabled=!report.length;}
};
exp.onclick=()=>{
 const quote=v=>'"'+String(v).replace(/"/g,'""')+'"';
 const rows=[['Modul','Bestanden','Ausgeführt','Erwartet','Sekunden','Status','Details'],...report.map(r=>[r.name,r.pass,r.count,r.expected,r.seconds,r.ok?'OK':'FEHLER',r.details.join(' | ')])];
 const blob=new Blob(['\uFEFF'+rows.map(row=>row.map(quote).join(';')).join('\r\n')],{type:'text/csv;charset=utf-8'});
 const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='backgammon-systemtests-'+new Date().toISOString().slice(0,10)+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
};
})();
</script>
<section><h2>Testprogramme</h2><ul>
<?php foreach ($files as $file): $name = basename($file); ?>
<li><a href="tests/<?= esc(rawurlencode($name)) ?>"><?= esc($labels[$name] ?? $name) ?></a> <small>(<?= esc($name) ?>)</small></li>
<?php endforeach; ?>
</ul></section>
<section><h2>Weitere Prüfwerkzeuge</h2><ul>
<li><a href="benchmark.php">Benchmark</a></li>
<li><a href="optimizer.php">Engine-Optimierung (F3)</a></li>
<li><a href="matrix.php">Spielstärkematrix</a></li>
<li><a href="turnier.php">Backgammon-Turnier</a></li>
</ul></section>
<footer>Version 0.3.0-dev.6 · Ersteller: ChatGPT / Dr. R. Urban</footer>
</main></body></html>
