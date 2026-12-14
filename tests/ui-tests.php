<!doctype html><html lang="de"><head><meta charset="utf-8"><title>Backgammon 2 – Oberflächenprüfung</title><style>body{font:16px system-ui;background:#f5eee4;color:#392619;max-width:850px;margin:2rem auto;padding:1rem}li{padding:.5rem}.pass{color:#176b35}.fail{color:#b02020}iframe{position:absolute;width:1000px;height:700px;left:-12000px}</style></head><body><a href="../systemtests.php">Systemtests</a><h1>Automatische Oberflächenprüfung</h1><p>Version 0.3.0-dev.6 · ChatGPT / Dr. R. Urban · 2026-12-14</p><button id="run">Prüfung starten</button><p id="summary" aria-live="polite"></p><ol id="results"></ol><script>
const run=document.getElementById('run'),results=document.getElementById('results'),summary=document.getElementById('summary');
run.onclick=async()=>{
 run.disabled=true;results.replaceChildren();let pass=0,total=0,frame;
 const check=(name,fn)=>{total++;const li=document.createElement('li');try{if(!fn())throw Error('Erwartung nicht erfüllt');li.className='pass';li.textContent='OK – '+name;pass++;}catch(e){li.className='fail';li.textContent='FEHLER – '+name+': '+e.message;}results.append(li);};
 try{
 frame=document.createElement('iframe');await new Promise((resolve,reject)=>{const timeout=setTimeout(()=>reject(Error('Ladezeit überschritten')),15000);frame.onload=()=>{clearTimeout(timeout);resolve();};frame.src='../index.php?systemtest=session';document.body.append(frame);});
 const w=frame.contentWindow,d=w.document,ev=code=>w.eval(code),el=id=>d.getElementById(id);
 if(!ev('isolatedTest'))throw Error('Testumgebung nicht isoliert');
 ev(`sessionMode='single';matchEnabled=false;matchWinner=0;document.querySelector('input[name="game-mode"][value="human"]').checked=true;reset(false);`);
 const lang=value=>{el('language-select').value=value;el('language-select').dispatchEvent(new w.Event('change'));};
 check('24 Spielfelder und Bar',()=>d.querySelectorAll('#board .point').length===24&&!!d.querySelector('[data-point="bar"]'));
 check('Beide Ablagen vorhanden',()=>!!el('off-1')&&!!el('off--1'));
 check('Deutsch aktivierbar',()=>{lang('de');return d.documentElement.lang==='de'&&el('reset').textContent.trim()==='Neue Partie';});
 check('Englisch aktivierbar',()=>{lang('en');return d.documentElement.lang==='en'&&el('reset').textContent.trim()!=='Neue Partie'&&d.querySelector('.bot-strength').textContent.includes('Bot strength');});
 check('Rückkehr zu Deutsch',()=>{lang('de');return el('reset').textContent.trim()==='Neue Partie';});
 check('Zwei Spielstärkeauswahlen mit je sieben Stufen',()=>{const a=[...d.querySelectorAll('.bot-strength select')];return a.length===2&&a.every(s=>[...s.options].map(o=>o.value).join(',')==='1,2,3,4,5,6,7');});
 check('Konfiguration der Bedienelemente',()=>ev('rollButton.hidden===!rollButtonEnabled && undoButton.hidden===!undoButtonEnabled && document.querySelector(".test-controls").hidden===!testEnabled && document.querySelector(".history").hidden===!historyEnabled'));
 check('Würfeln vor Zug möglich',()=>!el('roll').disabled);
 ev('opening=false;player=1;faces=[3,5];remaining=[3,5];render()');
 check('Würfel zeigen drei und fünf Augen',()=>{const a=[...el('dice').querySelectorAll('[aria-label]')].filter(e=>e.querySelector('.pip'));return a.length===2&&a[0].querySelectorAll('.pip').length===3&&a[1].querySelectorAll('.pip').length===5;});
 check('Würfeln während Zug gesperrt',()=>el('roll').disabled);
 check('Aktiver weißer Spieler',()=>el('active-stone').classList.contains('white')&&!el('active-stone').hidden&&el('active-player').textContent.includes('Weiß'));
 check('Aktiver schwarzer Spieler',()=>{ev('player=-1;render()');return el('active-stone').classList.contains('black')&&el('active-player').textContent.includes('Schwarz');});
 check('Pause sperrt Würfeln und Rücknahme',()=>{ev('pauseBots()');return el('roll').disabled&&el('undo').disabled&&el('bot-pause').textContent==='Fortsetzen';});
 check('Matchanzeige in Einzelpartie ausgeblendet',()=>el('reset-score').hidden&&el('match-length').hidden);
 check('Punktestand wird korrekt angezeigt',()=>{ev('score[1]=2;score[-1]=3;renderScore()');return el('score-white').textContent==='2'&&el('score-black').textContent==='3';});
 check('Matchziel entsprechend Konfiguration',()=>{if(ev('matchAvailable')){ev('matchEnabled=true;renderMatch()');return !el('match-length').hidden&&el('match-length').disabled;}return el('session-mode').querySelector('[value="match"]').disabled;});
 check('Verdopplungswürfel entsprechend Konfiguration',()=>ev('cubeValue=4;cubeOwner=-1;renderCube();document.getElementById("cube-track").hidden===!doublingEnabled && document.getElementById("cube-value").textContent==="4" && document.getElementById("cube-track").parentNode.id==="cube-black"'));
 check('Partieende deaktiviert Spielsteuerung',()=>{ev('matchEnabled=false;finishGame({label:"Test",points:1})');return el('roll').disabled&&el('undo').disabled&&el('bot-pause').disabled&&el('dice').hidden;});
 }catch(e){check('Testumgebung',()=>{throw e;});}finally{frame?.remove();summary.textContent=pass+' / '+total+' Prüfungen bestanden';run.disabled=false;}
};
</script></body></html>