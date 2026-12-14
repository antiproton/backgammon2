<!doctype html><html lang="de"><meta charset="utf-8"><title>F6.2 Zufallszahlentests</title><style>body{font:16px system-ui;max-width:1000px;margin:30px auto;background:#f5eee4;color:#392619}.pass{color:green}.fail{color:#a00}</style><h1>F6.2 – Zufallszahlentests</h1><a href="../systemtests.php">Systemtests</a><p>Prüfung des F3/F6.1-LCG. Statistische Tests sind diagnostisch, kein Nachweis mathematischer Unabhängigkeit.</p><button id="run">Tests starten</button><p id="summary"></p><ol id="results"></ol><script>
const rng=seed=>{let s=seed>>>0;return ()=>{s=(Math.imul(1664525,s)+1013904223)>>>0;return s/4294967296;};};
const seeds=[2473247166,765099525,1778014112,3954124415,3222372818,2760783625,2708886740,3723606563,12345,67890,24680,13579,98765];
const seq=(s,n)=>{const r=rng(s);return Array.from({length:n},()=>1+Math.floor(r()*6));};
document.getElementById('run').onclick=()=>{const out=document.getElementById('results');out.replaceChildren();let pass=0,total=0;function test(name,fn){total++;let ok=false,detail='';try{ok=fn();}catch(e){detail=e.message;}const li=document.createElement('li');li.className=ok?'pass':'fail';li.textContent=(ok?'OK – ':'FEHLER – ')+name+(detail?' : '+detail:'');out.append(li);if(ok)pass++;}
test('Reproduzierbarkeit aller Seeds',()=>seeds.every(s=>seq(s,1000).join()===seq(s,1000).join()));
test('Unterschiedliche Rohfolgen',()=>new Set(seeds.map(s=>{const r=rng(s);return Array.from({length:64},r).join();})).size===seeds.length);
test('Unterschiedliche Würfelfolgen',()=>new Set(seeds.map(s=>seq(s,1000).join())).size===seeds.length);
test('Verdächtige Seeds 3222372818 und 2708886740 unterscheiden sich',()=>seq(seeds[4],1000).join()!==seq(seeds[6],1000).join());
test('Würfelwerte 1 bis 6',()=>seeds.every(s=>seq(s,10000).every(v=>v>=1&&v<=6)));
test('Würfelverteilung je Seed (Chi-Quadrat < 30, 5 Freiheitsgrade)',()=>seeds.every(s=>{const a=Array(6).fill(0);for(const v of seq(s,60000))a[v-1]++;return a.reduce((t,v)=>t+(v-10000)**2/10000,0)<30;}));
test('Paarweise Korrelation der Würfelfolgen |r| < 0,05',()=>{const a=seeds.map(s=>seq(s,20000));for(let i=0;i<a.length;i++)for(let j=i+1;j<a.length;j++){let x=0,y=0,xx=0,yy=0,xy=0,n=a[i].length;for(let k=0;k<n;k++){const u=a[i][k],v=a[j][k];x+=u;y+=v;xx+=u*u;yy+=v*v;xy+=u*v;}if(Math.abs((n*xy-x*y)/Math.sqrt((n*xx-x*x)*(n*yy-y*y)))>=.05)return false;}return true;});
document.getElementById('summary').textContent=pass+' / '+total+' Prüfungen bestanden';};
</script></html>