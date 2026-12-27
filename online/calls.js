'use strict';
// Each tab must opt in explicitly. Only signaling is exchanged via the game server.
window.bgCalls=(()=>{
 const $=key=>document.getElementById(key);
 const supported=!!(window.isSecureContext&&navigator.mediaDevices?.getUserMedia&&window.RTCPeerConnection);
 const settings=window.bg2Lobby;
 const local=['localhost','127.0.0.1','[::1]'].includes(location.hostname);
 const stun=local?'':settings.call_stun;
 const iceServers=stun?[{urls:stun}]:[];
 const peer=$('peerVideo'),self=$('selfVideo'),dialog=$('incomingCall');
 let current=null,round=-1,revision=0,pending=false,status='';
 const stopTracks=stream=>stream?.getTracks().forEach(track=>track.stop());
 function displayPeer(){
    peer.hidden=!(current?.mode==='video'&&peer.videoWidth>0&&peer.readyState>=2);
 }
 for(const event of ['loadeddata','resize','playing','emptied'])peer.addEventListener(event,displayPeer);
 function release(){
    const old=current;
    current=null;
    clearTimeout(old?.timer);
    old?.pc?.close();
    stopTracks(old?.stream);
    if(dialog.open)dialog.close();
    peer.hidden=true;
    peer.srcObject=self.srcObject=null;
    $('screens').hidden=$('playCall').hidden=true;
 }
 function show(next=status){
    status=next;
    const c=current, incoming=c?.stage==='invite'&&!c.owner&&!c.consent;
    const privacy=t('Direktverbindung. Dein Gegenüber kann deine IP-Adresse sehen.','Direct connection. Your peer may see your IP address.')+
        (stun?' STUN: '+stun.replace(/^stun:/,''):'');
    const notes={
      idle:supported?'':t('WebRTC erfordert HTTPS oder localhost.','WebRTC requires HTTPS or localhost.'),
      waiting:t('Warte auf Zustimmung …','Waiting for approval …'),
      connecting:t('Verbindung wird aufgebaut …','Connecting …'),
      active:c?.mode==='video'?t('Videochat aktiv','Video call active'):t('Sprachchat aktiv','Voice call active'),
      ended:t('Anruf beendet.','Call ended.'),
      failed:t('Anruf fehlgeschlagen. Bitte Freigaben und Verbindung prüfen.','Call failed. Check permissions and network.'),
      busy:t('Anruf derzeit nicht möglich.','Call currently unavailable.')
    };
    $('callNote').textContent=notes[next]||'';
    $('callChoice').hidden=!!c||pending||!!game?.end;
    $('videoCall').disabled=$('voiceCall').disabled=!supported;
    $('hangup').hidden=!c||incoming;
    $('muteCall').hidden=!c?.stream;
    $('cameraCall').hidden=!c?.stream||c.mode!=='video';
    $('muteCall').textContent=c?.muted?t('Mikro an','Unmute'):t('Mikro aus','Mute');
    $('cameraCall').textContent=c?.paused?t('Kamera an','Camera on'):t('Kamera aus','Camera off');
    if(incoming){
       const who=colour(-game.me);
       $('callTitle').textContent=who+(c.mode==='video'?t(' möchte einen Videochat starten',' requests a video call'):t(' möchte einen Sprachchat starten',' requests a voice call'));
       $('callPrivacy').textContent=(c.mode==='video'?t('Kamera und Mikrofon freigeben? ','Share camera and microphone? '):t('Mikrofon freigeben? ','Share your microphone? '))+privacy;
       if(!dialog.open)dialog.showModal();
    }else if(dialog.open)dialog.close();
 }
 function reset(){
    release();
    revision=0;round=-1;pending=false;
    $('calls').hidden=true;
 }
 async function send(op,c,extra={}){
    const res=await fetch('online/api.php',{method:'POST',keepalive:op==='stop',
      headers:{'Content-Type':'application/json','X-BG2-Online':'1'},signal:AbortSignal.timeout(9000),
      body:JSON.stringify({action:'call',op,id,token,presence:window.bg2Presence,round:c?.round??round,key:c?.key,...extra})});
    if(!res.ok)throw Error('Call state changed');
    return res.json();
 }
 function end(failed=false){
    const c=current;
    release();
    show(failed?'failed':'ended');
    if(c)send('stop',c).then(data=>{
        if(c.round===round&&data.callRev>revision)revision=data.callRev;
    }).catch(()=>{});
 }
 async function command(op,c,extra){
    try{
       const data=await send(op,c,extra);
       if(c===current)update(data);
    }catch{if(c===current)end(true);}
 }
 async function invite(mode){
    if(pending||current||!game?.ready||game.end)return;
    const started=round;
    pending=true;
    show('waiting');
    try{
       const data=await send('invite',null,{mode});
       if(round!==started||data.callRev<=revision)return;
       current={key:data.call.key,round,owner:true,consent:true,mode};
       update(data);
    }catch{if(!current)show('busy');}
    finally{pending=false;show();}
 }
 function checkMedia(c){
  if(current!==c||c.stage!=='live')return
  const tracks=peer.srcObject?.getTracks()||[]
  const receiving=kind=>tracks.some(t=>t.kind===kind&&!t.muted&&t.readyState==='live')
  if(c.pc?.connectionState==='connected'&&receiving('audio')&&(c.mode==='voice'||receiving('video'))){
   clearTimeout(c.timer)
   show('active')
  }
 }
 async function connect(c,sdp){
  const video=c.mode==='video'
  const stream=await navigator.mediaDevices.getUserMedia({audio:true,video:video?{width:{ideal:640},height:{ideal:480}}:false})
  if(current!==c){stopTracks(stream);return}
  c.stream=stream
  show()
  const pc=c.pc=new RTCPeerConnection({iceServers:iceServers})
  for(const track of stream.getTracks()){
   pc.addTrack(track,stream)
   track.onended=()=>{if(current===c)end()}
  }
  if(video){self.srcObject=stream;$('screens').hidden=false}
  pc.ontrack=({track,streams})=>{
   if(current!==c||(!video&&track.kind==='video'))return
   track.onunmute=()=>checkMedia(c)
   if(video&&streams[0])peer.srcObject=streams[0]
   else peer.srcObject=new MediaStream([track])
   peer.play().catch(()=>{if(current===c&&peer.paused)$('playCall').hidden=false})
  }
  pc.onconnectionstatechange=()=>{
   if(current!==c)return
   checkMedia(c)
   if(pc.connectionState==='failed')end(true)
   if(pc.connectionState==='disconnected'){
    show('connecting')
    setTimeout(()=>{if(current===c&&pc.connectionState==='disconnected')end(true)},8000)
   }
  }
  if(!c.owner)await pc.setRemoteDescription({type:'offer',sdp})
  await pc.setLocalDescription(c.owner?await pc.createOffer():await pc.createAnswer())
  // Send a complete description in one POST, including gathered ICE candidates.
  if(pc.iceGatheringState!=='complete')await new Promise(resolve=>{
   const timer=setTimeout(resolve,5000)
   pc.onicegatheringstatechange=()=>{if(pc.iceGatheringState==='complete'){clearTimeout(timer);resolve()}}
  })
  if(current===c)await command(c.owner?'offer':'answer',c,{sdp:pc.localDescription.sdp})
 }
 async function advance(c,data){
  if(c.stage==='accept'&&c.owner)await connect(c)
  if(c.stage==='offer'&&!c.owner)await connect(c,data.sdp)
  if(c.stage==='answer'&&c.owner){
   await c.pc.setRemoteDescription({type:'answer',sdp:data.sdp})
   if(current===c)await command('live',c)
  }
 }

 function update(data){
    if(!settings.calls_enabled||!game?.ready||game.closed){reset();return;}
    if(game.end&&(!game.call||game.call.mode!=='video'||game.call.stage==='invite')){
       reset();return;
    }
    if(round!==(game.round??0)){
       const keep=current?.mode==='video'&&current.consent&&current.key===game.call?.key;
       if(!keep)reset();
       round=game.round??0;
       $('calls').hidden=false;
       if(keep)current.round=round;
       else show('idle');
    }
    if(!supported||data.callRev==null||data.callRev<revision)return;
    const call=data.call;
    if(data.callRev===revision){
       if(!call&&current){release();show('ended');}
       return;
    }
    if(pending&&call?.from===game.me&&!current)return;
    revision=data.callRev;
    if(!call){
       if(current){release();show('ended');}
       return;
    }
    if(current?.key!==call.key){
       release();
       // Mirrored tabs and reloads must never start capture on their own.
       if(call.from===game.me||call.stage!=='invite')return;
       current={key:call.key,round,owner:false,mode:call.mode};
    }
    const c=current;
    c.stage=call.stage;
    clearTimeout(c.timer);
    c.timer=setTimeout(()=>{if(current===c)end(true);},settings.call_timeout*1000);
    if(c.stage==='invite'){show('waiting');return;}
    if(!c.consent){release();show('ended');return;}
    show('connecting');
    checkMedia(c);
    advance(c,call).catch(()=>{if(current===c)end(true);});
 }
 $('videoCall').onclick=()=>invite('video');
 $('voiceCall').onclick=()=>invite('voice');
 $('acceptCall').onclick=()=>{
    if(!current||current.consent)return;
    current.consent=true;
    show('connecting');
    command('accept',current);
 };
 dialog.oncancel=e=>{e.preventDefault();end();};
 $('declineCall').onclick=$('hangup').onclick=()=>end();
 $('muteCall').onclick=()=>{
    current.muted=!current.muted;
    for(const track of current.stream.getAudioTracks())track.enabled=!current.muted;
    show();
 };
 $('cameraCall').onclick=()=>{
    current.paused=!current.paused;
    for(const track of current.stream.getVideoTracks())track.enabled=!current.paused;
    show();
 };
 $('playCall').onclick=()=>peer.play().then(()=>$('playCall').hidden=true).catch(()=>{});
 window.addEventListener('pagehide',()=>{if(current)end();});
 return {update,reset,language:()=>show()};
})();
