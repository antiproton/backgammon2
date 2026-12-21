/**
 * Ersteller: ChatGPT / Dr. R. Urban
 * Copyright (c) 2026 Dr. R. Urban
 * Lizenz: MIT
 */
'use strict';
const $=id=>document.getElementById(id);
const pairs=[];for(let a=1;a<=7;a++)for(let b=a+1;b<=7;b++)pairs.push([a,b]);
let worker=null,index=0,n=0,paused=false,results=[];
function draw(){
 drawRanking();
 const table=$('matrix');table.replaceChildren();
 for(let a=0;a<=7;a++){
 const tr=document.createElement('tr');
 for(let b=0;b<=7;b++){
 const cell=document.createElement(a&&b?'td':'th');
 cell.style.padding='8px';
 if(!a||!b)cell.textContent=a||b?'Stufe '+(a||b):'';
 else if(a===b)cell.textContent='—';
 else{
 const r=results.find(r=>r.a===Math.min(a,b)&&r.b===Math.max(a,b));
 if(r&&r.count){const p=100*r.wins[a<b?0:1]/r.count;cell.textContent=p.toFixed(1)+' %';cell.title=r.count+' Partien';cell.style.background=p>50?'#386d40':p<50?'#943e38':'#666';cell.style.color='#fff';}else cell.textContent='–';
 }
 tr.append(cell);
 }table.append(tr);
 }
}
function finish(msg){
 if(clockRunning&&!paused)active+=performance.now()-since;clockRunning=false;clearInterval(clock);timing();if(worker)worker.terminate();worker=null;paused=false;$('status').textContent=msg;$('start').disabled=$('games').disabled=false;$('pause').disabled=$('stop').disabled=true;$('pause').textContent='Pause';}
function next(){
 if(index===pairs.length){
 const ratings=ranking().sort((a,b)=>a.level-b.level).map(row=>row.elo);
 if(ratings.every(Number.isFinite)){
  try{localStorage.setItem('bg2:elo:v1:'+new URL('.',location.href).pathname,JSON.stringify({ratings, calibrated:true}));window.BotEloStore?.autoSave();}catch{}
 }
 finish('Matrix abgeschlossen: '+(21*n)+' Partien');return;}
 const [a,b]=pairs[index];const r={a,b,count:0,wins:[0,0],stats:[[0,0,0],[0,0,0]]};results.push(r);
 try{worker=new Worker('js/turnier-worker.js?v=0.3.0-dev.6');}catch(e){finish(String(e));return;}
 $('status').textContent='Paarung '+(index+1)+'/21: Stufe '+a+' gegen '+b;
 worker.onmessage=({data})=>{
 if(data.error){finish(data.error);return;}
 if(data.done){worker.terminate();worker=null;index++;if(!paused)next();return;}
 r.count=data.count;r.stats=data.stats;r.wins=data.stats.map(s=>s.reduce((x,y)=>x+y,0));
 $('progress').value=index*n+r.count;$('status').textContent='Paarung '+(index+1)+'/21: Stufe '+a+' gegen '+b+' · '+r.count+'/'+n+' Partien · Gesamt '+(index*n+r.count)+'/'+(21*n);
 $('export').disabled=false;draw();
 };
 worker.onerror=e=>finish('Fehler: '+e.message);
 worker.postMessage({type:'start',levels:[a,b],games:n,swap:true});
}
$('start').onclick=()=>{if(!$('games').reportValidity())return;n=Number($('games').value);if(!Number.isInteger(n)||n<1||n>100000)return;index=0;results=[];paused=false;active=0;since=performance.now();clockRunning=true;clearInterval(clock);clock=setInterval(timing,500);draw();timing();$('progress').max=21*n;$('progress').value=0;$('start').disabled=$('games').disabled=true;$('pause').disabled=$('stop').disabled=false;$('export').disabled=true;next();};
$('pause').onclick=()=>{if(!clockRunning)return;if(!paused)active+=performance.now()-since;else since=performance.now();paused=!paused;if(worker)worker.postMessage({type:paused?'pause':'resume'});else if(!paused)next();timing();$('pause').textContent=paused?'Fortsetzen':'Pause';};
$('stop').onclick=()=>finish('Matrix abgebrochen');
$('export').onclick=()=>{const rows=[['Stufe',...Array.from({length:7},(_,i)=>i+1)]];for(let a=1;a<=7;a++){const row=[a];for(let b=1;b<=7;b++){const r=results.find(r=>r.a===Math.min(a,b)&&r.b===Math.max(a,b));row.push(a!==b&&r&&r.count?(100*r.wins[a<b?0:1]/r.count).toFixed(3).replace('.',','):'');}rows.push(row);}rows.push([],['Stufe A','Stufe B','Partien','Siege A','Siege B','Einfach A','Gammon A','Backgammon A','Einfach B','Gammon B','Backgammon B']);for(const r of results)if(r.count)rows.push([r.a,r.b,r.count,...r.wins,...r.stats[0],...r.stats[1]]);rows.push([],['Rang','Stufe','Elo intern','Partien','Siege','Quote (%)','Punkte','Punkte pro Partie']);ranking().forEach((r,i)=>rows.push([r.elo===null?'':i+1,r.level,r.elo===null?'':Math.round(r.elo),r.games,r.wins,r.games?(100*r.wins/r.games).toFixed(3).replace('.',','):'',r.points,r.games?(r.points/r.games).toFixed(3).replace('.',','):'']));const url=URL.createObjectURL(new Blob(['\uFEFF'+rows.map(r=>r.join(';')).join('\r\n')],{type:'text/csv;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='backgammon-matrix.csv';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);};

let active=0,since=0,clock=null,clockRunning=false;
function timing(){
 const ms=active+(clockRunning&&!paused?performance.now()-since:0), count=results.reduce((s,r)=>s+r.count,0);
 const fmt=ms=>{const s=Math.max(0,Math.round(ms/1000));return Math.floor(s/3600)+' h '+Math.floor(s%3600/60)+' min '+s%60+' s';};
 $('elapsed').textContent='Aktive Laufzeit: '+fmt(ms);
 $('eta').textContent='Restlaufzeit: '+(count&&clockRunning?fmt(ms/count*(21*n-count)):count===21*n&&n?'0 s':'–');
}
function ranking(){
 const rows=Array.from({length:7},(_,i)=>({level:i+1,games:0,wins:0,points:0,elo:null}));
 const played=results.filter(r=>r.count>0);
 for(const r of played){[r.a,r.b].forEach((l,i)=>{const x=rows[l-1];x.games+=r.count;x.wins+=r.wins[i];x.points+=r.stats[i][0]+2*r.stats[i][1]+3*r.stats[i][2];});}
 // Only compare ratings once every pair has observations. Half-win smoothing prevents infinite estimates.
 if(played.length===21){
 let strengths=Array(7).fill(1);
 const wins=Array(7).fill(0);for(const r of played){wins[r.a-1]+=r.wins[0]+0.5;wins[r.b-1]+=r.wins[1]+0.5;}
 for(let k=0;k<2000;k++){
 const denom=Array(7).fill(0);
 for(const r of played){const a=r.a-1,b=r.b-1,d=(r.count+1)/(strengths[a]+strengths[b]);denom[a]+=d;denom[b]+=d;}
 const next=wins.map((w,i)=>w/denom[i]);const g=Math.exp(next.reduce((s,v)=>s+Math.log(v),0)/7);const normalized=next.map(v=>v/g);
 const delta=Math.max(...normalized.map((v,i)=>Math.abs(Math.log(v/strengths[i]))));strengths=normalized;if(delta<1e-9)break;
 }
 rows.forEach((r,i)=>r.elo=1500+400*Math.log10(strengths[i]));
 }
 return rows.sort((a,b)=>a.elo!==null?b.elo-a.elo:a.level-b.level);
}
function drawRanking(){
 const body=$('ranking');body.replaceChildren();
 ranking().forEach((r,i)=>{const tr=document.createElement('tr');for(const v of [r.elo===null?'–':i+1,'Stufe '+r.level,r.elo===null?'–':Math.round(r.elo),r.games,r.wins,r.games?(100*r.wins/r.games).toFixed(1)+' %':'–',r.points,r.games?(r.points/r.games).toFixed(3):'–']){const td=document.createElement('td');td.textContent=v;tr.append(td);}body.append(tr);});
}
draw();timing();
