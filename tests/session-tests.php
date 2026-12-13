<!doctype html>
<html lang="de"><head><meta charset="utf-8"><title>Backgammon 2 – Spielmodusprüfung</title>
<style>body{font:16px system-ui;background:#f5eee4;color:#392619;max-width:850px;margin:2rem auto;padding:1rem}li{padding:.5rem}.pass{color:#176b35}.fail{color:#b02020}iframe{position:absolute;width:1000px;height:700px;left:-12000px}</style></head>
<body><a href="../systemtests.php">Systemtests</a><h1>Automatische Spielmodusprüfung</h1><p>Version 0.3.0-dev.6 · Isolierter Spielstand · ChatGPT / Dr. R. Urban · 2026-12-13</p><button id="run">Prüfung starten</button><p id="summary" aria-live="polite"></p><ol id="results"></ol>
<script>
const run=document.getElementById('run'), results=document.getElementById('results'), summary=document.getElementById('summary');
run.onclick=async()=>{
 run.disabled=true;results.replaceChildren();let pass=0,total=0,frame;
 const check=(name,fn)=>{total++;const li=document.createElement('li');try{if(!fn())throw Error('Erwartung nicht erfüllt');li.className='pass';li.textContent='OK – '+name;pass++;}catch(e){li.className='fail';li.textContent='FEHLER – '+name+': '+e.message;}results.append(li);};
 try{
 frame=document.createElement('iframe');
 await new Promise((resolve,reject)=>{const timeout=setTimeout(()=>reject(Error('Ladezeit überschritten')),15000);frame.onload=()=>{clearTimeout(timeout);resolve();};frame.src='../index.php?systemtest=session';document.body.append(frame);});
 const w=frame.contentWindow,d=w.document,ev=code=>w.eval(code);
 const select=d.getElementById('session-mode');
 if(!select)throw Error('Spielmodusauswahl fehlt');
 w.confirm=()=>true;
 const mode=value=>{select.value=value;select.dispatchEvent(new w.Event('change'));};
 check('Drei Spielmodi vorhanden',()=>select.options.length===3);
 check('Spielstandspeicherung im Test deaktiviert',()=>ev('isolatedTest')===true);
 check('Einzelpartie ohne Matchwertung',()=>{mode('single');return ev('!matchEnabled && sessionMode==="single"')&&d.getElementById('reset-score').hidden;});
 check('Einzelpartie endet ohne Matchpunkte',()=>{ev('finishGame({label:"Test",points:3})');return ev('finished && !matchWinner && score[1]===0 && score[-1]===0');});
 check('Neue Einzelpartie möglich',()=>{d.getElementById('reset').click();return ev('!finished');});
 if(!select.querySelector('[value="match"]').disabled){
 check('Matchwertung aktiv',()=>{mode('match');return ev('matchEnabled')&&!d.getElementById('reset-score').hidden;});
 check('Matchende und Neustart ohne Rückfrage',()=>{ev('score[player]=matchLength-1;finishGame({label:"Test",points:3})');if(!ev('Boolean(matchWinner)'))return false;let asked=false;w.confirm=()=>{asked=true;return false;};d.getElementById('reset-score').click();w.confirm=()=>true;return !asked&&ev('!matchWinner && !finished && score[1]===0 && score[-1]===0');});
 }
 check('Endlosspiel aktiviert beide Bots',()=>{mode('endless');return ev('bothBots && !matchEnabled');});
 check('Endlosspiel plant Neustart',()=>{ev('finishGame({label:"Test",points:1})');return ev('finished && endlessTimer!==null');});
 await new Promise(resolve=>setTimeout(resolve,5500));
 check('Endlosspiel startet automatisch neu',()=>ev('!finished && endlessTimer===null'));
 check('Moduswechsel bricht geplanten Neustart ab',()=>{ev('finishGame({label:"Test",points:1})');mode('single');return ev('endlessTimer===null && !finished && sessionMode==="single"');});
 }catch(e){check('Testumgebung',()=>{throw e;});}finally{frame?.remove();summary.textContent=pass+' / '+total+' Prüfungen bestanden';run.disabled=false;}
};
</script></body></html>