'use strict';
const $=id=>document.getElementById(id);
const key='bg2.online.'+location.pathname;
let en=localStorage.getItem(key+'.lang')==='en';
const t=(de,english)=>en?english:de;
const colour=p=>p===1?t('Weiß','White'):t('Schwarz','Black');
const label=n=>n===1?t('Einzelpartie','Single game'):t('Match bis ','Match to ')+n;
let audioContext;
let soundEnabled=localStorage.getItem(key+'.sound')!=='off';
let speechTimer, activeSpeech, lastRollKey;
function stopAnnouncement(){
    clearTimeout(speechTimer);
    if(activeSpeech){
        activeSpeech=null;
        window.speechSynthesis?.cancel();
    }
}
function rollWords([a,b]){
    const numbers=en?['','one','two','three','four','five','six']:['','eins','zwei','drei','vier','fünf','sechs'];
    return a===b?t('Pasch ','Double ')+numbers[a]:numbers[a]+t(' und ',' and ')+numbers[b];
}
let lastTurnKey;
function canRoll(g){
    return g?.ready && !g.end && !g.pending && g.turn===g.me && !g.dice.length;
}
function turnWords(player){return colour(player)+t(' ist am Zug.',' to move.');}
function announceTurn(g,rollKey,withDice=false){
    if(!soundEnabled||!canRoll(g)||lastTurnKey===rollKey||document.hidden)return false;
    lastTurnKey=rollKey;
    speak((withDice?rollWords(g.faces)+t('. Kein Zug möglich. ','. No legal move. '):'')+turnWords(g.turn),true,withDice?320:0);
    return true;
}
function checkTurn(){
    if(game?.ready)announceTurn(game,game.id+':'+game.rollId);
}
window.addEventListener('focus',checkTurn);
document.addEventListener('visibilitychange',checkTurn);
function announceRoll(faces,blocked=false){
    speak(rollWords(faces)+(blocked?t('. Kein Zug möglich.','. No legal move.'):''));
}
function speak(words,turnOnly=false,delay=320){
    stopAnnouncement();
    if(!soundEnabled)return;
    const turnKey=turnOnly?lastTurnKey:null;
    // Leave room for dice sounds, but announce a normal turn immediately.
    speechTimer=setTimeout(()=>{
        if(!soundEnabled)return;
        if(turnOnly&&!canRoll(game)){if(lastTurnKey===turnKey)lastTurnKey=null;return;}
        const unavailable=()=>{
            if(turnOnly&&lastTurnKey===turnKey)lastTurnKey=null;
            message(words+' · '+t('Sprachausgabe nicht verfügbar','Speech unavailable'));
        };
        try{
            const synth=window.speechSynthesis;
            if(!synth||!window.SpeechSynthesisUtterance){unavailable();return;}
            const utterance=new SpeechSynthesisUtterance(words);
            utterance.lang=en?'en-US':'de-DE';
            const local=synth.getVoices().find(v=>v.localService&&v.lang.toLowerCase().startsWith(en?'en':'de'));
            if(local)utterance.voice=local;
            utterance.onend=()=>{if(activeSpeech===utterance)activeSpeech=null;};
            utterance.onerror=()=>{
                if(activeSpeech!==utterance)return;
                activeSpeech=null;
                unavailable();
            };
            activeSpeech=utterance;
            synth.speak(utterance);
        }catch{activeSpeech=null;unavailable();}
    },delay);
}
function soundLabel(){
    $('sound').textContent=soundEnabled?t('Ton an','Sound on'):t('Ton aus','Sound off');
    $('sound').setAttribute('aria-pressed',String(soundEnabled));
}
async function unlock(){
    if(!soundEnabled)return;
    try{
        audioContext??=new (window.AudioContext||window.webkitAudioContext)();
        if(audioContext.state!=='running')await audioContext.resume();
    }catch{soundEnabled=false;soundLabel();}
}
document.addEventListener('pointerdown',unlock,true);
document.addEventListener('keydown',unlock,true);
$('sound').onclick=async()=>{
    soundEnabled=!soundEnabled;
    if(!soundEnabled)stopAnnouncement();
    localStorage.setItem(key+'.sound',soundEnabled?'on':'off');
    soundLabel();
    if(soundEnabled){await unlock();playSound('dice');checkTurn();}
};
function playSound(kind) {
    if (!soundEnabled || !audioContext || audioContext.state !== 'running') return;
    try {
        const ctx = audioContext;
        const start = ctx.currentTime;
        const hits = kind === 'dice' ? [0, .045, .095, .16, .23] : [0];
        hits.forEach((offset, i) => {
            const t = start + offset;
            const duration = kind === 'dice' ? .045 : .075;
            const buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * duration), ctx.sampleRate);
            const data = buffer.getChannelData(0);
            for (let j = 0; j < data.length; j++) data[j] = (Math.random() * 2 - 1) * Math.exp(-7 * j / data.length);
            const source = ctx.createBufferSource();
            source.buffer = buffer;
            const filter = ctx.createBiquadFilter();
            filter.type = 'bandpass';
            filter.frequency.value = kind === 'dice' ? 1400 + i * 230 : 650;
            filter.Q.value = 0.8;
            const gain = ctx.createGain();
            gain.gain.value = kind === 'dice' ? .32 : .38;
            source.connect(filter).connect(gain).connect(ctx.destination);
            source.start(t);
        });
    } catch (_) {}
}

function drawDice(g){
    const live=!g.end&&!g.pending&&g.turn===g.me;
    const rolling=live&&!g.dice.length;
    const pair=button($('board'),'',()=>request('roll'));
    pair.className='roll-pair'+(g.turn!==g.me?' left':'');
    pair.disabled=!rolling;
    pair.setAttribute('aria-label',g.faces.join(' + ')+(rolling?t(' · Würfeln',' · Roll'):''));
    const layout=[[],[5],[1,9],[1,5,9],[1,3,7,9],[1,3,5,7,9],[1,3,4,6,7,9]];
    const available=g.dice.slice();
    if(g.faces[0]===g.faces[1])available.splice(Math.ceil(available.length/2));
    for(const n of g.faces){
        const die=document.createElement('span');
        die.className='die';
        const index=available.indexOf(n);
        if(index!==-1)available.splice(index,1);
        else if(!rolling)die.classList.add('used');
        for(const pos of layout[n]){
            const pip=document.createElement('i');
            pip.style.gridArea=(1+Math.floor((pos-1)/3))+' / '+(1+(pos-1)%3);
            die.append(pip);
        }
        pair.append(die);
    }
    const cube=button($('board'),String(g.cube),()=>request('double'));
    cube.className='doubling';
    cube.disabled=!(live&&g.offer);
    cube.title=g.crawford?'Crawford':t('Verdopplungswürfel','Doubling cube')+' ×'+g.cube;
}

let token=localStorage.getItem(key);
if(!token){
    token=Array.from(crypto.getRandomValues(new Uint8Array(32)),v=>v.toString(16).padStart(2,'0')).join('');
    localStorage.setItem(key,token);
}
let resignPrompt=false, submitting=false;
let game=null, lobby=null, selected=null, busy=false, pending=null, arrowTimer, errorTimer;
let id=localStorage.getItem(key+'.room')||'';
function message(s){
    $('error').textContent=s;
    clearTimeout(errorTimer);
    errorTimer=setTimeout(()=>$('error').textContent='',5000);
}
function report(code){
    const labels={
        access:t('Kein Zugriff auf diese Partie.','Access denied.'),
        gone:t('Partie abgelaufen oder zurückgezogen.','Game expired or withdrawn.'),
        occupied:t('Bitte zuerst die laufende Partie öffnen.','Resume your current game first.'),
        taken:t('Angebot nicht mehr verfügbar.','Offer no longer available.'),
        stale:t('Spielstand geändert. Bitte erneut wählen.','Position changed. Please select again.'),
        storage:t('Der private Spielordner ist nicht beschreibbar.','Private game storage unavailable.'),
        slow:t('Bitte kurz warten.','Please wait a moment.'),
        invalid:t('Aktion nicht möglich.','Action unavailable.'),
        full:t('Lobby voll.','Lobby full.')
    };
    message(labels[code]||t('Verbindung unterbrochen. Neuer Versuch …','Connection lost. Retrying …'));
}
function setRoom(value){
    resignPrompt=submitting=false;
    stopAnnouncement();
    id=value; game=null; selected=null;
    localStorage.setItem(key+'.room',id);
}
function button(parent,text,handler,primary=false){
    const el=document.createElement('button');
    el.type='button'; el.textContent=text; el.onclick=handler;
    if(primary)el.className='gold';
    parent.append(el);return el;
}
async function request(action=id?'state':'list',extra={}){
    if(busy){
        if(!['state','list'].includes(action)&&!pending)pending=[action,{rev:game?.rev,...extra}];
        return;
    }
    busy=true;
    const controller=new AbortController();
    const timeout=setTimeout(()=>controller.abort(),9000);
    try{
        const res=await fetch('online/api.php',{method:'POST',headers:{'Content-Type':'application/json','X-BG2-Online':'1'},
            body:JSON.stringify({token,presence:window.bg2Presence,id,action,rev:game?.rev,...extra}),signal:controller.signal});
        const data=await res.json();
        syncLobbyTime(data.now);
        if(data.error){
            report(data.error);
            if(['gone','access'].includes(data.error)){setRoom('');pending=null;showLobby();}
            return;
        }
        if(action==='chat')$('message').value='';
        if(data.cancelled||action==='leave'){setRoom('');showLobby();pending=['list',{}];return;}
        if(action==='list'){lobby=data;showLobby();return;}
        if(data.id!==id)setRoom(data.id);
        const changed=!game||game.rev!==data.rev;
        const moved=changed&&data.last&&(action==='move'||JSON.stringify(data.last)!==JSON.stringify(game?.last));
        const rollKey=data.id+':'+data.rollId;
        const rolled=data.ready && rollKey!==lastRollKey &&
            (action==='join'||(game&&data.rollId!==game.rollId));
        if(data.ready)lastRollKey=rollKey;
        if(changed&&rolled){
            // Two browser profiles on one computer should not speak in unison.
            const audibleRoll=document.hasFocus()&&!document.hidden;
            if(audibleRoll)playSound('dice');
            // A fast opponent may have already finished moving between polls.
            if(!announceTurn(data,rollKey,audibleRoll&&data.blocked)&&audibleRoll){
                announceRoll(data.faces,data.blocked);
            }
        }
        else if(moved&&game)playSound('move');
        else if(changed&&game?.ready&&data.cube!==game.cube)playSound('move');
        if(changed&&!rolled)announceTurn(data,rollKey);
        // Keep the actual button under the pointer while the other player votes.
        const otherVoted=game?.end && data.end && !data.closed &&
            !data.votes.includes(data.me) && data.votes.length===1 && game.votes.length===0;
        game=data;
        if(changed && otherVoted)showInvitation(game);
        else if(changed){
            resignPrompt=submitting=false;
            selected=null;render(moved);
        }
        updateChat();
    }catch{report('network');}
    finally{
        clearTimeout(timeout);busy=false;
        if(action==='again' && game?.end && !game.closed && !game.votes.includes(game.me)){
            const retry=$('choices').querySelector('.gold');
            if(retry)retry.disabled=false;
        }
        if(action==='resign'&&submitting){submitting=false;render();}
        if(pending){const args=pending;pending=null;request(...args);}
    }
}
function view(section){
    for(const name of ['lobby','waiting','room'])$(name).hidden=name!==section;
}
function showLobby(){
    view('lobby');
    if(!lobby)return;
    $('presence').textContent='Online '+lobby.users+' · '+t('Aktive Partien ','Active games ')+lobby.active+' · '+t('Wartend ','Waiting ')+lobby.offers.length;
    $('resume').hidden=!lobby.current;
    const signature=JSON.stringify([en,lobby.offers]);
    if($('offers').dataset.signature===signature)return;
    $('offers').dataset.signature=signature;
    $('offers').replaceChildren();
    if(!lobby.offers.length)$('offers').textContent=t('Noch kein Angebot.','No offers yet.');
    for(const row of lobby.offers)addWait(button($('offers'),label(row.target)+' · #'+row.id.slice(0,5)+' · '+(row.mine?t('Öffnen','Open'):t('Beitreten','Join')),()=>request('join',{id:row.id})),row);
}
function updateChat(){
    if(!game?.ready)return;
    $('connection').textContent=game.present?t('Gegenüber online','Opponent online'):t('Gegenüber offline','Opponent offline');
    const chat=$('chat');
    const last=game.chat.at(-1)?.[2]||0;
    const stamp=game.id+last+en;
    if(chat.dataset.stamp===stamp)return;
    chat.dataset.stamp=stamp; chat.replaceChildren();
    for(const [side,text] of game.chat){
        const line=document.createElement('p');
        line.textContent=colour(side)+' · '+text;chat.append(line);
    }
    chat.scrollTop=chat.scrollHeight;
}
function drawArrow([p,from,to]){
    const board=$('board'),rect=board.getBoundingClientRect();
    const center=(n,source)=>{
        const field=$(n===0?'bar'+p:n===25?'off'+p:'pt'+n);
        const stone=field.querySelector('.stone:last-child');
        const b=(stone||field).getBoundingClientRect();
        let y=b.top+b.height/2;
        if(source&&n>0&&!stone)y=field.classList.contains("bottom")?b.bottom-rect.width*.05:b.top+rect.width*.05;
        return [b.left+b.width/2-rect.left-board.clientLeft,y-rect.top-board.clientTop];
    };
    const [x,y]=center(from,true),[u,v]=center(to,false);
    const length=Math.hypot(u-x,v-y);
    if(length<4)return;
    const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),path=document.createElementNS(ns,'path');
    const h=Math.min(length*.4,rect.width*.031),w=h*.16;
    path.setAttribute('d',`M0 ${-w} H${length-h} V${-h/2} L${length} 0 l${-h} ${h/2} V${w} H0 Z`);
    path.setAttribute('transform',`translate(${x} ${y}) rotate(${Math.atan2(v-y,u-x)*180/Math.PI})`);
    path.setAttribute('fill',p===1?'#80d4ff':'#ffb56c');path.setAttribute('stroke','#251a17');
    svg.append(path);board.append(svg);clearTimeout(arrowTimer);arrowTimer=setTimeout(()=>svg.remove(),2000);
}
function pip(b,p){return 25*b.bar[p]+b.points.reduce((sum,n,i)=>sum+Math.max(n*p,0)*(p===1?i:25-i),0);}
function drawBoard(){
    const b=game.board,board=$('board');board.replaceChildren();
    const moves=game.turn===game.me?game.moves:[];
    // Keep the clicked checker in the DOM until the browser delivers dblclick.
    const fields=[];
    let savedControls=null;
    function highlight(){
        for(const [el,n] of fields){
            const source=moves.some(m=>m[0]===n);
            el.classList.toggle('source',source&&selected!==n);
            el.classList.toggle('selected',source&&selected===n);
            el.classList.toggle('target',moves.some(m=>m[0]===selected&&m[1]===n));
        }
    }
    function field(n,p,col,row,cls,text,count){
        const el=button(board,text,()=>{
            const move=moves.find(m=>m[0]===selected&&m[1]===n);
            if(move&&n===25&&p!==game.me)return;
            if(move){
                const options=moves.filter(m=>m[0]===selected&&m[1]===n);
                if(options.length>1){
                    const controls=$('controls');
                    savedControls??=Array.from(controls.children);
                    controls.replaceChildren();
                    for(const option of options)button(controls,t('Ausspielen mit ','Bear off with ')+option[2],()=>request('move',{move:option}),true);
                    button(controls,t('Zurück','Back'),()=>{selected=null;render();});
                }else request('move',{move});
                return;
            }
            if(n===0&&p!==game.me)return;
            if(savedControls){
                $('controls').replaceChildren(...savedControls);
                savedControls=null;
            }
            selected=selected!==n&&moves.some(m=>m[0]===n)?n:null;
            highlight();
        });
        el.id=n===0?'bar'+p:n===25?'off'+p:'pt'+n;
        el.className=cls;el.style.gridColumn=col;el.style.gridRow=row;
        const enabled=n>0&&n<25||p===game.me;
        if(enabled)fields.push([el,n]);
        if(p===game.me&&n>=1&&n<=24){
            // Prefer an exact die, otherwise the smallest legal overshoot.
            const off=moves.filter(m=>m[0]===n&&m[1]===25).sort((a,b)=>a[2]-b[2])[0];
            if(off)el.ondblclick=event=>{
                event.preventDefault();
                if(event.target.closest('.stone'))request('move',{move:off});
            };
        }
        const limit=n===0||n===25?1:5;
        for(let i=0;i<Math.min(limit,count);i++){
            const stone=document.createElement('span');stone.className='stone'+(p<0?' black':'');
            if(i===limit-1&&count>limit)stone.textContent=count;
            el.append(stone);
        }
    }
    for(let i=0;i<12;i++)for(const row of [1,2]){
        // Both players see their own starting pair at bottom right.
        const whitePoint=row===2?13+i:12-i;
        const n=game.me===1?whitePoint:25-whitePoint;
        field(n,Math.sign(b.points[n]),i+1+(i>=6?1:0),row,'point'+(row===2?' bottom':'')+(n%2?' light':''),n,Math.abs(b.points[n]));
    }
    for(const p of [-1,1]){
        const row=p===game.me?2:1;
        field(0,p,7,row,'bar','Bar',b.bar[p]);
        field(25,p,14,row,'tray',colour(p)+' '+b.off[p]+'/15 · Pips '+pip(b,p),b.off[p]);
    }
    highlight();
}
function showInvitation(g){
    // Update labels in place so a pending pointer-up still hits the same button.
    $('outcome').textContent=g.end.match?t('Revanche angeboten','Rematch offered'):t('Nächste Partie?','Next game?');
    $('choices').querySelector('.gold').textContent=t('Annehmen','Accept');
}
function dismissResign(){
    if(!resignPrompt||submitting)return;
    resignPrompt=false;
    render();
    $('controls').lastElementChild?.focus();
}
document.addEventListener('keydown',event=>{
    if(event.key==='Escape')dismissResign();
});
function render(moved=false){
    const g=game;
    if(!g.ready){view('waiting');$('waitingInfo').textContent=label(g.target)+' · #'+id.slice(0,5);addWait($('waitingInfo'),g);return;}
    view('room');drawBoard();drawDice(g);
    if(moved)drawArrow(g.last);
    $('identity').textContent=t('Du spielst ','You play ')+colour(g.me);
    $('score').textContent=label(g.target)+' · '+colour(1)+' '+g.score[1]+' – '+g.score[-1]+' '+colour(-1);
    $('cube').textContent=g.crawford?'Crawford':'×'+g.cube+' · '+(g.owner?colour(g.owner):t('Mitte','Center'));
    $('dice').textContent=g.dice.length?t('Übrig: ','Left: ')+g.dice.join(' / '):t('Letzter Wurf: ','Last roll: ')+g.faces.join(' + ');
    const mine=g.turn===g.me,controls=$('controls');
    controls.replaceChildren();
    $('result').hidden=!g.end&&!resignPrompt;
    const offer=g.pending&&!g.end&&!resignPrompt;
    $('board').inert=!!g.end||resignPrompt||offer;
    $('doubleOffer').hidden=!offer;
    const choices=$('doubleChoices');
    choices.replaceChildren();
    if(offer){
        $('doubleTitle').textContent=colour(g.turn)+t(' bietet Verdopplung an',' offers a double');
        $('doubleInfo').textContent='×'+g.cube+' → ×'+(g.cube*2)+(mine?t(' · Warte auf Antwort …',' · Waiting for reply …'):'');
        if(!mine){
            button(choices,t('Annehmen','Take'),()=>request('take'),true);
            button(choices,t('Ablehnen','Drop'),()=>request('drop'));
        }
    }
    $('status').textContent=g.end?t('Beendet','Finished'):g.pending?colour(g.turn)+t(' bietet Verdopplung an',' offers a double'):
        (g.blocked?t('Kein Zug möglich. ','No legal move. '):'')+colour(g.turn)+(g.dice.length?t(' zieht',' to move'):t(' würfelt',' to roll'));
    const act=(name,text)=>button(controls,text,()=>request(name),true);
    if(g.end){
        const end=g.end;
        $('outcome').textContent=end.winner===g.me?t('Gewonnen','You won'):t('Verloren','You lost');
        $('summary').textContent=(end.reason==='drop'?t('Verdopplung abgelehnt','Double declined'):end.reason==='resign'?t('Aufgabe','Resignation'):['',t('Einfach','Single'),'Gammon','Backgammon'][end.factor])+' · +'+end.points+' · '+g.score[1]+' – '+g.score[-1];
        const choices=$('choices');choices.replaceChildren();
        if(g.closed)choices.textContent=t('Spiel beendet','Game closed');
        else {
            const voted=g.votes.includes(g.me);
            const again=button(choices,end.match?t('Revanche','Rematch'):t('Nächste Partie','Next game'),()=>{
                if(again.disabled||pending)return;
                again.disabled=true;
                request('again');
            },true);
            again.style.width='9.5em';
            again.disabled=voted;
            if(!voted&&g.votes.includes(-g.me))showInvitation(g);
            if(voted)$('outcome').textContent=t('Warte auf Zustimmung …','Waiting for confirmation …');
        }
        button(choices,t('Beenden','Exit'),()=>g.closed?back():request('leave'));
        choices.querySelector('button')?.focus({preventScroll:true});
    }else if(resignPrompt){
        $('outcome').textContent=t('Diese Partie aufgeben?','Resign this game?');
        $('summary').textContent=colour(-g.me)+' +'+g.cube;
        const choices=$('choices');choices.replaceChildren();
        if(submitting){choices.textContent=t('Bitte warten …','Please wait …');return;}
        button(choices,t('Ja, aufgeben','Yes, resign'),()=>{
            if(submitting||pending)return;
            submitting=true;
            render();
            request('resign');
        });
        button(choices,t('Abbrechen','Cancel'),dismissResign,true).focus({preventScroll:true});
    }else{
        if(mine&&!g.pending&&!g.dice.length){act('roll',t('Würfeln','Roll'));if(g.offer)act('double',t('Verdoppeln','Double'));}
        button(controls,t('Aufgeben','Resign'),()=>{resignPrompt=true;render();});
    }
}
function back(){if(!busy){setRoom('');showLobby();request();}}
$('back').onclick=back;
$('cancel').onclick=()=>request('cancel');
$('create').onclick=()=>request('create',{target:Number($('target').value)});
$('resume').onclick=()=>request('state',{id:lobby.current});
$('send').onsubmit=e=>{e.preventDefault();const text=$('message').value.trim();if(text)request('chat',{text});};
for(const face of ['🙂','👏','🎲','👍','😉'])button($('smiles'),face,()=>{$('message').value+=face;$('message').focus();});
function language(){
    soundLabel();
    document.documentElement.lang=en?'en':'de';$('lang').textContent=en?'DE':'EN';
    $('home').textContent=t('← Lokales Spiel','← Local game');
    for(const el of document.querySelectorAll('[data-t]'))el.textContent=el.dataset.t.split('|')[+en];
    const value=$('target').value||'1';
    $('target').replaceChildren(...bg2Lobby.targets.map(n=>new Option(label(n),n)));
    $('target').value=bg2Lobby.targets.includes(Number(value))?value:String(bg2Lobby.targets[0]);
    if(game){render();updateChat();}else showLobby();
}
$('lang').onclick=()=>{stopAnnouncement();en=!en;localStorage.setItem(key+'.lang',en?'en':'de');language();};
const directOffer=sessionStorage.getItem(key+'.offer');
sessionStorage.removeItem(key+'.offer');
language();
if(directOffer && /^[a-f0-9]{32}$/.test(directOffer)){
    request('join',{id:directOffer}).then(()=>{if(!game)request();});
}else request();
function schedulePoll(){
    setTimeout(()=>{request();schedulePoll();},game?.ready?bg2Lobby.game_ms:bg2Lobby.lobby_ms);
}
schedulePoll();
