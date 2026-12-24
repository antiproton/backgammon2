'use strict';
(()=>{
const el=id=>document.getElementById(id);
const t=(de,en)=>document.documentElement.lang==='en'?en:de;
const say=text=>el('status').textContent=text;
const local=['localhost','127.0.0.1','[::1]'].includes(location.hostname);
const stun=local?'':document.currentScript.dataset.stun;
const guest=!!location.hash;
const role=guest?'guest':'host';
let receiveOnly=false;
let id=location.hash.slice(1),key='',stream,pc,pollTimer,connectTimer,ended=false,connected=false;
el('language').href+=location.hash;
el('hint').textContent=local?t('Lokal testen: Öffne einen zweiten Tab und wähle dort „Nur empfangen“.','Local test: Open a second tab and choose “Receive only”.'):
    (stun?t('Zur Verbindungsherstellung wird dieser STUN-Server kontaktiert: ','Connection setup uses this STUN server: ')+stun:t('Kein STUN-Server eingerichtet.','No STUN server configured.'));
for(const name of ['selfView','peerView'])el(name).onplaying=()=>el(name).classList.add('playing');
const start=el('start');
start.textContent=guest?t('Mit Kamera und Mikrofon beitreten','Join with camera and microphone'):t('Kamera und Mikrofon starten','Start camera and microphone');
say(guest?t('Nach deinem Beitritt muss der Gastgeber zustimmen.','The host must approve your request.'):t('Starte deine Vorschau und teile dann den Einladungslink.','Start your preview and share the invitation link.'));
if(!window.isSecureContext||(!guest&&!navigator.mediaDevices?.getUserMedia)||!window.RTCPeerConnection){
    start.disabled=true;
    say(t('Bitte einen aktuellen Browser mit HTTPS oder localhost verwenden.','Use a current browser with HTTPS or localhost.'));
}else if(guest&&!/^[a-f0-9]{48}$/.test(id)){
    start.disabled=true;say(t('Ungültiger Link.','Invalid link.'));
}
if(guest&&!start.disabled){
    el('receive').hidden=false;
    start.disabled=!navigator.mediaDevices?.getUserMedia;
    start.classList.remove('gold');
    say(t('„Nur empfangen“ benötigt weder Kamera noch Mikrofon. Der Gastgeber muss zustimmen.','Receive only needs no camera or microphone. The host must approve.'));
}
function audioLabel(){
    el('listen').textContent=el('peerView').muted?t('Ton einschalten','Enable audio'):t('Ton ausschalten','Mute audio');
}
el('listen').onclick=()=>{
    el('peerView').muted=!el('peerView').muted;
    audioLabel();
    if(el('peerView').srcObject)playback();
};
async function request(action,extra={}){
    const res=await fetch('online/video-api.php',{method:'POST',headers:{'Content-Type':'application/json','X-BG2-Video':'1'},
        body:JSON.stringify({action,id,key,role,...extra}),keepalive:action==='leave',signal:AbortSignal.timeout(10000)});
    if(!res.ok)throw Error(String(res.status));
    return res.json();
}
function stop(text){
    if(ended)return;
    ended=true;
    clearTimeout(pollTimer);clearTimeout(connectTimer);
    pc?.close();
    stream?.getTracks().forEach(track=>track.stop());
    if(key)request('leave').catch(()=>{});
    for(const name of ['invite','accept','mic','cam','end','play','receive','listen'])el(name).hidden=true;
    for(const name of ['selfView','peerView']){el(name).srcObject=null;el(name).classList.remove('playing');}
    el('language').hidden=false;
    start.hidden=false;start.disabled=false;
    start.textContent=t('Neuer Test','New test');
    start.onclick=()=>location.replace(location.href.split('#')[0].split('?')[0]+'?lang='+document.documentElement.lang+'&new='+Date.now());
    el('language').href=el('language').href.split('#')[0];
    say(text);
}
const finished=t('Videochat beendet.','Video chat ended.');
const failed=t('Keine Direktverbindung möglich. Versuche ein anderes Netzwerk.','Direct connection failed. Try another network.');
function error(e){
    const messages={
        '409':t('Dieser Link ist schon belegt.','This link is already in use.'),
        '410':t('Die Einladung ist abgelaufen oder der Videochat wurde beendet.','Invitation expired or call ended.'),
        '429':t('Zu viele Tests. Bitte später erneut versuchen.','Too many tests. Try again later.'),
        NotAllowedError:t('Kamera oder Mikrofon nicht freigegeben.','Camera or microphone permission denied.'),
        NotReadableError:t('Kamera oder Mikrofon ist belegt.','Camera or microphone busy.'),
        NotFoundError:t('Kamera oder Mikrofon fehlt.','Camera or microphone missing.')
    };
    stop(messages[e.name]||messages[e.message]||t('Verbindung fehlgeschlagen. Bitte Server und Netzwerk prüfen.','Connection failed. Check server and network.'));
}
el('end').onclick=()=>stop(finished);
window.addEventListener('pagehide',()=>stop(finished));
el('copy').onclick=async()=>{
    try{await navigator.clipboard.writeText(el('link').value);el('copy').textContent=t('Kopiert','Copied');}
    catch{el('link').select();say(t('Bitte markierten Link kopieren.','Copy the selected link.'));}
};
function control(name,track,label){
    const button=el(name);
    function paint(){
        button.textContent=label+(track.enabled?t(' an',' on'):t(' aus',' off'));
        button.setAttribute('aria-pressed',String(track.enabled));
    }
    button.hidden=false;
    button.onclick=()=>{track.enabled=!track.enabled;paint();};
    paint();
}
function playback(){
    el('peerView').play().then(()=>el('play').hidden=true).catch(()=>el('play').hidden=ended);
}
el('play').onclick=playback;
async function connect(offer){
    say(t('Verbindung wird aufgebaut …','Connecting …'));
    pc=new RTCPeerConnection({iceServers:stun?[{urls:stun}]:[]});
    connectTimer=setTimeout(()=>stop(failed),30000);
    pc.onconnectionstatechange=()=>{
        if(ended)return;
        if(pc.connectionState==='connected'){
            connected=true;clearTimeout(connectTimer);
            say(t('Verbunden · Videochat aktiv','Connected · Video chat active'));
        }else if(pc.connectionState==='failed')stop(failed);
        else if(pc.connectionState==='disconnected')say(t('Verbindung unterbrochen …','Connection interrupted …'));
    };
    pc.ontrack=event=>{el('peerView').srcObject=event.streams[0];playback();};
    for(const track of stream?.getTracks()??[]){
        if(receiveOnly)pc.addTransceiver(track,{direction:'sendonly',streams:[stream]});
        else pc.addTrack(track,stream);
    }
    if(guest)await pc.setRemoteDescription({type:'offer',sdp:offer});
    await pc.setLocalDescription(guest?await pc.createAnswer():await pc.createOffer());
    // Send a single description including gathered ICE candidates.
    if(pc.iceGatheringState!=='complete')await new Promise(resolve=>{
        const timeout=setTimeout(resolve,5000);
        pc.onicegatheringstatechange=()=>{if(pc.iceGatheringState==='complete'){clearTimeout(timeout);resolve();}};
    });
    if(!ended&&!pc.localDescription.sdp.includes('a=candidate:')){
        say(t('Keine Netzwerkadresse gefunden. Prüfe deine Netzwerkverbindung.','No network address found. Check your connection.'));
    }
    if(!ended)await request('signal',{sdp:pc.localDescription.sdp});
}
el('accept').onclick=()=>{
    el('accept').hidden=true;
    if(receiveOnly)el('peerView').closest('figure').hidden=true;
    connect().catch(error);
};
async function poll(){
    try{
        const data=await request('poll');
        if(ended)return;
        if(!guest&&data.guest&&!pc){
            el('invite').hidden=true;
            el('accept').hidden=false;
            receiveOnly=data.receiveOnly===true;
            if(receiveOnly)say(t('Gast möchte nur empfangen. Dein Bild und Ton werden nach Zustimmung gesendet.','Guest requests receive-only mode. Accept to share your camera and microphone.'));
            else say(t('Ein Gast wartet. Erwartest du diese Person?','A guest is waiting. Are you expecting this person?'));
        }
        if(guest&&data.sdp&&!pc)await connect(data.sdp);
        if(!guest&&data.sdp&&pc&&!pc.remoteDescription)await pc.setRemoteDescription({type:'answer',sdp:data.sdp});
        if(!ended)pollTimer=setTimeout(poll,connected?3000:1000);
    }catch(e){error(e);}
}
el('receive').onclick=()=>{receiveOnly=true;begin();};
start.onclick=begin;
async function begin(){
    el('receive').hidden=true;
    start.disabled=true;
    el('language').hidden=true;
    try{
        if(receiveOnly){
            el('selfView').closest('figure').hidden=true;
            el('peerView').muted=true;
            el('peerView').nextElementSibling.textContent=t('Gastgeber','Host');
            audioLabel();
            say(t('Beitritt ohne Kamera und Mikrofon …','Joining without camera or microphone …'));
        }else{
            say(t('Bitte Kamera und Mikrofon freigeben.','Allow camera and microphone access.'));
            stream=await navigator.mediaDevices.getUserMedia({video:{width:{ideal:640},height:{ideal:480}},audio:{echoCancellation:true}});
            if(ended){stream.getTracks().forEach(track=>track.stop());return;}
            el('selfView').srcObject=stream;
        }
        const result=await request(guest?'join':'create',{receiveOnly});
        ({id,key}=result);
        if(ended){request('leave').catch(()=>{});return;}
        if(receiveOnly)el('listen').hidden=false;
        else{
            control('mic',stream.getAudioTracks()[0],t('Mikrofon','Microphone'));
            control('cam',stream.getVideoTracks()[0],t('Kamera','Camera'));
        }
        start.hidden=true;el('end').hidden=false;
        if(!guest){
            el('link').value=location.href.split('#')[0]+'#'+id;
            if(local){
                el('second').href=el('link').value;
                el('second').hidden=false;
            }
            el('invite').hidden=false;
        }
        say(guest?t('Warte auf Zustimmung …','Waiting for approval …'):t('Vorschau aktiv · Warte auf Gast …','Preview active · Waiting for guest …'));
        poll();
    }catch(e){error(e);}
};
})();