<!doctype html><html lang="de"><head><meta charset="utf-8"><title>Backgammon 2 – Zuganzeigeprüfung</title><style>body{font:16px system-ui;background:#f5eee4;color:#392619;max-width:850px;margin:2rem auto;padding:1rem}li{padding:.5rem}.pass{color:#176b35}.fail{color:#b02020}iframe{position:absolute;width:1000px;height:700px;left:-12000px}</style></head><body><a href="../systemtests.php">Systemtests</a><h1>Automatische Zuganzeigeprüfung</h1><p>Version 0.3.0-dev.6 · ChatGPT / Dr. R. Urban · 2026-12-14</p><button id="run">Prüfung starten</button><p id="summary" aria-live="polite"></p><ol id="results"></ol><script>
const run=document.getElementById('run'),results=document.getElementById('results'),summary=document.getElementById('summary');
run.onclick=async()=>{
 run.disabled=true;results.replaceChildren();let pass=0,total=0,frame;
 const check=(name,fn)=>{total++;const li=document.createElement('li');try{if(!fn())throw Error('Erwartung nicht erfüllt');li.className='pass';li.textContent='OK – '+name;pass++;}catch(e){li.className='fail';li.textContent='FEHLER – '+name+': '+e.message;}results.append(li);};
 try{
 frame=document.createElement('iframe');await new Promise((resolve,reject)=>{const timeout=setTimeout(()=>reject(Error('Ladezeit überschritten')),15000);frame.onload=()=>{clearTimeout(timeout);resolve();};frame.src='../index.php?systemtest=session';document.body.append(frame);});
 const w=frame.contentWindow,d=w.document,ev=code=>w.eval(code);
 if(!ev('isolatedTest'))throw Error('Testumgebung nicht isoliert');
 ev(`clearTimeout(botTimer);clearTimeout(autoRollTimer);window.testTimers=new Map();window.testTimerId=0;window.setTimeout=(fn,delay)=>{testTimers.set(++testTimerId,{fn,delay});return testTimerId;};window.clearTimeout=id=>testTimers.delete(id);window.fireTimer=id=>{const t=testTimers.get(id);if(!t)throw Error('Kein Timer');testTimers.delete(id);t.fn();};window.prepare=(human=false)=>{sessionMode='single';matchEnabled=false;matchWinner=0;document.querySelector('input[name="game-mode"][value="'+(human?'human':'both')+'"]').checked=true;reset(false);opening=false;player=1;faces=[3,1];remaining=[3,1];render();};`);
 const red=el=>!!el&&w.getComputedStyle(el).backgroundColor==='rgb(239, 51, 51)';
 const start=()=>d.querySelector('.bot-checker-start'),end=()=>d.querySelector('.bot-checker-end');
 check('Startstein rot',()=>{ev('prepare();scheduleBot();fireTimer(botTimer)');return red(start())&&start().classList.contains('stone');});
 check('Startanzeige 1000 ms',()=>ev('testTimers.get(botTimer)?.delay===1000'));
 check('Zielstein rot nach Zug',()=>{ev('fireTimer(botTimer)');return !start()&&red(end());});
 check('Zielanzeige 1500 ms',()=>ev('testTimers.get(botFlashTimer)?.delay===1500'));
 check('Keine eingefärbten Spielfelder',()=>!d.querySelector('.point.bot-checker-start,.point.bot-checker-end,.bot-move-from,.bot-move-to'));
 check('Zielmarkierung erlischt',()=>{ev('fireTimer(botFlashTimer)');return !end();});
 check('Bar-Stein wird rot markiert',()=>{ev('prepare();state.points[24]--;state.bar[1]++;render();scheduleBot();fireTimer(botTimer)');return red(start())&&!!start().closest('[data-point="bar"]');});
 check('Pause entfernt Startmarkierung',()=>{ev('pauseBots()');return !start()&&ev('botTimer===null');});
 check('Herausgewürfelter Stein wird rot markiert',()=>{ev('prepare();state.points.fill(0);state.points[1]=1;state.points[24]=-15;state.off[1]=14;remaining=[1];faces=[1,2];render();scheduleBot();fireTimer(botTimer);fireTimer(botTimer)');return red(end())&&end().classList.contains('off-checker');});
 check('Neustart entfernt Markierungen',()=>{ev('reset(false)');return !start()&&!end();});
 check('Menschlicher Zug ohne rote Markierung',()=>{ev('prepare(true);(()=>{const m=legal()[0];selected=m.from;play(m.to,false,m.d)})()');return !start()&&!end();});
 }catch(e){check('Testumgebung',()=>{throw e;});}finally{frame?.remove();summary.textContent=pass+' / '+total+' Prüfungen bestanden';run.disabled=false;}
};
</script></body></html>