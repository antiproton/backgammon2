<!doctype html><html lang="de"><head><meta charset="utf-8"><title>Backgammon 2 – Bot-Prüfung</title><style>body{font:16px system-ui;background:#f5eee4;color:#392619;max-width:850px;margin:2rem auto;padding:1rem}li{padding:.5rem}.pass{color:#176b35}.fail{color:#b02020}iframe{position:absolute;width:1000px;height:700px;left:-12000px}</style></head><body><a href="../systemtests.php">Systemtests</a><h1>Automatische Bot-Steuerungsprüfung</h1><p>Version 0.3.0-dev.6 · ChatGPT / Dr. R. Urban · 2026-12-14</p><button id="run">Prüfung starten</button><p id="summary" aria-live="polite"></p><ol id="results"></ol><script>
const run=document.getElementById('run'),results=document.getElementById('results'),summary=document.getElementById('summary');
run.onclick=async()=>{
 run.disabled=true;results.replaceChildren();let pass=0,total=0,frame;
 const check=(name,fn)=>{total++;const li=document.createElement('li');try{if(!fn())throw Error('Erwartung nicht erfüllt');li.className='pass';li.textContent='OK – '+name;pass++;}catch(e){li.className='fail';li.textContent='FEHLER – '+name+': '+e.message;}results.append(li);};
 try{
 frame=document.createElement('iframe');await new Promise((resolve,reject)=>{const timeout=setTimeout(()=>reject(Error('Ladezeit überschritten')),15000);frame.onload=()=>{clearTimeout(timeout);resolve();};frame.src='../index.php?systemtest=session';document.body.append(frame);});
 const w=frame.contentWindow,ev=code=>w.eval(code);
 if(!ev('isolatedTest'))throw Error('Testumgebung nicht isoliert');
 // Virtual clock for bot callbacks only; no waiting for real animation delays.
 ev(`clearTimeout(botTimer);clearTimeout(autoRollTimer);window.testTimers=new Map();window.testTimerId=0;window.setTimeout=(fn,delay)=>{testTimers.set(++testTimerId,fn);return testTimerId;};window.clearTimeout=id=>testTimers.delete(id);function fireBot(){const id=botTimer,fn=testTimers.get(id);if(!fn)throw Error('Kein Bot-Timer');testTimers.delete(id);fn();}function prepareBot(){sessionMode='single';matchEnabled=false;matchWinner=0;document.querySelector('input[name="game-mode"][value="both"]').checked=true;reset(false);opening=false;player=1;faces=[3,1];remaining=[3,1];render();}`);
 check('Bot gegen Bot aktiviert',()=>{ev('prepareBot()');return ev('bothBots && isBotTurn()');});
 check('Bot plant Zug',()=>{ev('scheduleBot()');return ev('testTimers.has(botTimer)');});
 check('Mehrfachplanung ersetzt alten Timer',()=>ev('(()=>{const old=botTimer;scheduleBot();return old!==botTimer&&!testTimers.has(old)&&testTimers.has(botTimer)})()'));
 check('Pause stoppt ausstehenden Zug',()=>ev('(()=>{const old=botTimer;pauseBots();return botsPaused&&botTimer===null&&!testTimers.has(old)})()'));
 check('Fortsetzen plant neuen Zug',()=>{ev('pauseButton.click()');return ev('!botsPaused&&testTimers.has(botTimer)');});
 const legalPositions=ev('legal().map(m=>JSON.stringify(apply(state,player,m)))');
 check('Bot berechnet Zug vor Ausführung',()=>{const before=ev('JSON.stringify(state)');ev('fireBot()');return ev('JSON.stringify(state)')===before&&ev('testTimers.has(botTimer)');});
 check('Bot führt genau einen legalen Zug aus',()=>{ev('fireBot()');return legalPositions.includes(ev('JSON.stringify(state)'))&&ev('remaining.length===1 && snapshots.length===1');});
 check('Spielerwechsel nach letztem Würfel',()=>{ev('fireBot();fireBot()');return ev('player===-1 && turn===2 && remaining.length===0');});
 check('Neustart verwirft ausstehenden Bot-Zug',()=>ev('(()=>{prepareBot();scheduleBot();fireBot();const old=botTimer;reset(false);return !testTimers.has(old)&&botTimer===null&&opening})()'));
 check('Partieende stoppt Bot-Timer',()=>ev('(()=>{prepareBot();scheduleBot();const old=botTimer;finishGame({label:"Test",points:1});return finished&&botTimer===null&&!testTimers.has(old)})()'));
 check('Nach Partieende keine neue Bot-Planung',()=>{ev('scheduleBot()');return ev('botTimer===null');});
 }catch(e){check('Testumgebung',()=>{throw e;});}finally{frame?.remove();summary.textContent=pass+' / '+total+' Prüfungen bestanden';run.disabled=false;}
};
</script></body></html>