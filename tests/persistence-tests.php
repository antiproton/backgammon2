<!doctype html>
<html lang="de"><head><meta charset="utf-8"><title>Backgammon 2 – Speicherprüfung</title>
<style>body{font:16px system-ui;background:#f5eee4;color:#392619;max-width:850px;margin:2rem auto;padding:1rem}li{padding:.5rem}.pass{color:#176b35}.fail{color:#b02020}iframe{position:absolute;width:1000px;height:700px;left:-12000px}</style></head>
<body><a href="../systemtests.php">Systemtests</a><h1>Automatische Spielstandprüfung</h1><p>Version 0.3.0-dev.6 · ChatGPT / Dr. R. Urban · 2026-12-14</p><button id="run">Prüfung starten</button><p id="summary" aria-live="polite"></p><ol id="results"></ol>
<script>
const run=document.getElementById('run'),results=document.getElementById('results'),summary=document.getElementById('summary');
run.onclick=async()=>{
 run.disabled=true;results.replaceChildren();let pass=0,total=0,frame,w,ev;
 const id=Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
 const key='backgammon:test:persistence:'+id;
 const check=(name,fn)=>{total++;const li=document.createElement('li');try{if(!fn())throw Error('Erwartung nicht erfüllt');li.className='pass';li.textContent='OK – '+name;pass++;}catch(e){li.className='fail';li.textContent='FEHLER – '+name+': '+e.message;}results.append(li);};
 const load=async()=>{if(frame){frame.remove();frame=null;}frame=document.createElement('iframe');await new Promise((resolve,reject)=>{const timeout=setTimeout(()=>reject(Error('Ladezeit überschritten')),15000);frame.onload=()=>{clearTimeout(timeout);resolve();};frame.src='../index.php?persistence-test='+id;document.body.append(frame);});w=frame.contentWindow;ev=code=>w.eval(code);if(ev('storageKey')!==key)throw Error('Test-Speicher nicht isoliert');};
 const normalKey='backgammon:game:1:'+new URL('../index.php',location.href).pathname;
 const original=localStorage.getItem(normalKey);
 try{
 await load();
 check('Separater Testspeicher',()=>ev('storageKey')===key);
 ev(`document.querySelector('input[name="game-mode"][value="human"]').checked=true;sessionMode='single';matchEnabled=false;sessionSelect.value='single';reset(false);opening=false;player=1;faces=[3,1];remaining=[3,1];turn=4;const testMove=legal()[0];snapshots.push({state,remaining:remaining.slice()});state=apply(state,player,testMove);remaining=removeDie(remaining,testMove.d);render();logEvent('Speicherprüfung');saveGame();`);
 const saved=JSON.parse(localStorage.getItem(key));
 check('Spielstand gespeichert',()=>!!saved&&saved.turn===4);
 check('Gültige Steinverteilung',()=>ev('validPosition(state)'));
 await load();
 const equal=(expr,value)=>JSON.stringify(ev(expr))===JSON.stringify(value);
 check('Position nach Neuladen identisch',()=>equal('state',saved.state));
 check('Spieler wiederhergestellt',()=>equal('player',saved.player));
 check('Würfel wiederhergestellt',()=>equal('faces',saved.faces)&&equal('remaining',saved.remaining));
 check('Zugnummer wiederhergestellt',()=>equal('turn',saved.turn));
 check('Rücknahmehistorie wiederhergestellt',()=>equal('snapshots',saved.snapshots));
 check('Spielmodus wiederhergestellt',()=>ev('sessionMode==="single" && !matchEnabled && !botEnabled'));
 check('Spielprotokoll wiederhergestellt',()=>w.document.getElementById('history').textContent.includes('Speicherprüfung'));
 frame.remove();frame=null;localStorage.setItem(key,'{invalid');
 await load();
 check('Defekter JSON-Spielstand führt zu gültigem Neustart',()=>ev('validPosition(state) && turn===1'));
 frame.remove();frame=null;localStorage.setItem(key,JSON.stringify({...saved,state:{...saved.state,points:Array(25).fill(0)}}));
 await load();
 check('Ungültige Steinverteilung wird verworfen',()=>ev('validPosition(state) && turn===1'));
 }catch(e){check('Testumgebung',()=>{throw e;});}finally{frame?.remove();localStorage.removeItem(key);check('Regulärer Spielstand unverändert',()=>localStorage.getItem(normalKey)===original);summary.textContent=pass+' / '+total+' Prüfungen bestanden';run.disabled=false;}
};
</script></body></html>