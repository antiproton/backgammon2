<!doctype html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Steinablage – Grafiktest</title><link rel="stylesheet" href="../css/style.css?v=0.2.0-dev.15"><style>.tray-test-options{display:flex;flex-wrap:wrap;gap:12px;align-items:center;margin:12px 0}.tray-test-options label{display:flex;gap:6px;align-items:center}.tray-test-options input{max-width:100px}</style></head><body><main><h1>Steinablage – Grafiktest</h1><p>Unabhängiger Darstellungstest, keine Änderung des Spielstands.</p><div class="tray-test-options"><label>Schwarz <input id="black-count" type="range" min="0" max="15" value="15"><output id="black-out">15</output></label><label>Weiß <input id="white-count" type="range" min="0" max="15" value="15"><output id="white-out">15</output></label><label>Eigentümer <select id="owner"><option value="black">Schwarz</option><option value="center">Frei</option><option value="white" selected>Weiß</option></select></label><label>Würfelwert <select id="value"><option>1</option><option selected>2</option><option>4</option><option>8</option><option>16</option><option>32</option><option>64</option></select></label></div><p id="result" aria-live="polite"></p><div class="game"><aside class="tray">
                    <div class="off-zone" id="off--1">
                        <span>Schwarz</span>
                        <span class="computer-label" id="computer-black" hidden>Computer</span>
                        <span class="computer-label" id="human-black">Spieler</span>
                        <div class="off-stones" aria-hidden="true"></div>
                        <span class="off-count">0 / 15</span>
                        <div class="cube-slot" id="cube-black"></div>
                    </div>
                    <div class="off-zone" id="off-1">
                        <span>Weiß</span>
                        <span class="computer-label" id="computer-white" hidden>Computer</span>
                        <span class="computer-label" id="human-white">Spieler</span>
                        <div class="off-stones" aria-hidden="true"></div>
                        <span class="off-count">0 / 15</span>
                        <div class="cube-slot" id="cube-white"></div>
                    </div>
                </aside><div class="board"><div id="cube-center" class="cube-center"><div class="cube-track" id="cube-track" data-owner="0"><button class="cube-value" type="button" disabled><span id="cube-value">2</span></button></div></div></div><aside class="turn-panel"><p>Grafiktest</p><p>15 Steine pro Farbe</p></aside></div><p><a href="../index.php">Zurück zum Spiel</a></p><footer>Version 0.2.0-dev.15 · Separater Grafiktest</footer></main><script>const $=id=>document.getElementById(id);
function render(){
 for(const [p,color] of [[-1,'black'],[1,'white']]){
 const zone=$('off-'+p),n=Number($(color+'-count').value),stack=zone.querySelector('.off-stones');
 stack.replaceChildren();zone.querySelector('.off-count').textContent=n+' / 15';$(color+'-out').textContent=n;
 for(let i=0;i<n;i++){const e=document.createElement('span');e.className='off-checker '+color;stack.append(e);}
 }
 const owner=$('owner').value,track=$('cube-track');$('cube-'+owner).append(track);track.dataset.owner=owner==='black'?'-1':owner==='white'?'1':'0';$('cube-value').textContent=$('value').value;
 requestAnimationFrame(check);
}
function check(){
 const errors=[];
 for(const p of [-1,1]){
 const z=$('off-'+p),s=z.querySelector('.off-stones'),r=s.getBoundingClientRect(),slot=z.querySelector('.cube-slot').getBoundingClientRect();
 for(const e of s.children){const b=e.getBoundingClientRect();if(b.width<1||b.height<1||b.left<r.left-1||b.right>r.right+1||b.top<r.top-1||b.bottom>r.bottom+1)errors.push('Stein außerhalb der Ablage: '+p);}
 if(r.bottom>slot.top+1)errors.push('Überlappung mit Würfelplatz: '+p);
 }
 $('result').textContent=errors.length?errors.join('; '):'Geometrieprüfung bestanden – keine Überlappung erkannt.';
}
document.querySelectorAll('input,select').forEach(e=>e.addEventListener('input',render));window.addEventListener('resize',check);render();</script></body></html>