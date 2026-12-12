const $=id=>document.getElementById(id);
for(const id of ['a','b'])for(let n=1;n<=7;n++)$(id).add(new Option('Stufe '+n,n));
$('a').value=6;$('b').value=3;
let worker=null, paused=false, started=0, timer=null, total=0, levels=[], activeMs=0, completed=0;
function timing(){const ms=activeMs+(worker&&!paused?performance.now()-started:0);const avg=completed?ms/completed:0;const fmt=x=>(x/1000).toFixed(1)+' s';$('elapsed').textContent='Aktive Laufzeit: '+fmt(ms);$('average').textContent='Ø pro Partie: '+(completed?fmt(avg):'–');$('eta').textContent='Restlaufzeit: '+(completed?fmt(avg*(total-completed)):'–');}
function finish(message){if(worker&&!paused)activeMs+=performance.now()-started;if(worker)worker.terminate();worker=null;timing();clearInterval(timer);$('progress').textContent=message;$('start').disabled=false;$('pause').disabled=$('stop').disabled=true;for(const id of ['a','b','games','swap'])$(id).disabled=false;}
function show(count,stats){completed=count; latest=stats.map(s=>s.slice()); $('export').disabled=!count; drawCharts(count,stats);$('bar').value=count;$('progress').textContent=count+' / '+total+' Partien';$('results').replaceChildren();stats.forEach((s,i)=>{const wins=s.reduce((a,b)=>a+b,0);const points=s[0]+2*s[1]+3*s[2];const tr=document.createElement('tr');for(const v of ['Engine '+(i?'B':'A')+' (Stufe '+levels[i]+')',wins,...s,count?(100*wins/count).toFixed(1)+' %':'–',points,count?(points/count).toFixed(3):'–',interval(wins,count)]){const td=document.createElement('td');td.textContent=v;tr.append(td);}$('results').append(tr);});}
$('start').onclick=()=>{if(!$('games').checkValidity()||!Number.isInteger(Number($('games').value))||Number($('games').value)<1){$('games').reportValidity();return;}activeMs=0;completed=0;try{worker=new Worker('js/turnier-worker.js?v=0.2.0-dev.14');}catch(e){finish(String(e));return;}levels=[Number($('a').value),Number($('b').value)];total=Number($('games').value);$('bar').max=total;show(0,[[0,0,0],[0,0,0]]);paused=false;$('pause').textContent='Pause';$('start').disabled=true;$('pause').disabled=$('stop').disabled=false;for(const id of ['a','b','games','swap'])$(id).disabled=true;started=performance.now();timing();timer=setInterval(timing,500);worker.onmessage=({data})=>{if(data.error)finish(data.error);else if(data.done)finish('Turnier abgeschlossen');else show(data.count,data.stats);};worker.onerror=e=>finish('Fehler: '+e.message);worker.postMessage({type:'start',levels,games:total,swap:$('swap').checked});};
$('pause').onclick=()=>{if(!worker)return;if(!paused)activeMs+=performance.now()-started;else started=performance.now();paused=!paused;timing();worker.postMessage({type:paused?'pause':'resume'});$('pause').textContent=paused?'Fortsetzen':'Pause';};
$('stop').onclick=()=>finish('Turnier abgebrochen');

let latest=[[0,0,0],[0,0,0]];
function interval(w,n){
 if(!n)return '–';
 const p=w/n,z=1.95996398454,d=1+z*z/n;
 const center=(p+z*z/(2*n))/d,half=z*Math.sqrt(p*(1-p)/n+z*z/(4*n*n))/d;
 return (100*Math.max(0,center-half)).toFixed(1)+' – '+(100*Math.min(1,center+half)).toFixed(1)+' %';
}
function drawCharts(n,stats){
 const root=$('charts');root.replaceChildren();
 for(const kind of ['Gewinnquote','Gesamtpunkte']){
 const h=document.createElement('h3');h.textContent=kind;root.append(h);
 const values=stats.map(s=>kind==='Gewinnquote'?(n?100*(s[0]+s[1]+s[2])/n:0):s[0]+2*s[1]+3*s[2]);
 const max=kind==='Gewinnquote'?100:Math.max(1,...values);
 values.forEach((v,i)=>{const label=document.createElement('div');label.textContent='Engine '+(i?'B':'A')+' (Stufe '+levels[i]+'): '+(kind==='Gewinnquote'?v.toFixed(1)+' %':v);const bar=document.createElement('progress');bar.max=max;bar.value=v;bar.style.width='100%';bar.style.accentColor=i?'#d9ac75':'#70bd65';bar.setAttribute('aria-label',label.textContent);root.append(label,bar);});
 }
}
$('export').onclick=()=>{
 if(!completed)return;
 const rows=[['Engine','Stufe','Partien','Siege','Einfach','Gammon','Backgammon','Gewinnquote (%)','Punkte','Punkte pro Partie','95-%-KI (Wilson)']];
 latest.forEach((s,i)=>{const w=s.reduce((a,b)=>a+b,0),p=s[0]+2*s[1]+3*s[2];rows.push([i?'B':'A',levels[i],completed,w,...s,(100*w/completed).toFixed(3).replace('.',','),p,(p/completed).toFixed(3).replace('.',','),interval(w,completed).replaceAll('.',',')]);});
 const csv='\uFEFF'+rows.map(row=>row.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(';')).join('\r\n');
 const url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='backgammon-turnier.csv';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
};
