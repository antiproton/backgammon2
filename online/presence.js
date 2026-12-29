// Share a browser identifier across tabs, separate from the player's seat.
(()=>{
    const settings=window.bg2Lobby=JSON.parse(document.currentScript.dataset.lobby);
    let offset=0;
    window.syncLobbyTime=now=>{if(Number.isFinite(now))offset=now-performance.now()/1000;};
    function tick(clocks=document.querySelectorAll('time[data-wait]')){
        const now=Math.floor(offset+performance.now()/1000);
        for(const clock of clocks){
            const age=Math.max(0,now-Number(clock.dataset.wait));
            const value=String(Math.floor(age/60)).padStart(2,'0')+':'+String(age%60).padStart(2,'0');
            if(clock.textContent!==value)clock.textContent=value;
        }
    }
    window.addWait=(element,row)=>{
        if(!settings.show_wait||!Number.isFinite(row.created))return;
        const clock=document.createElement('time');
        clock.dataset.wait=row.created;
        clock.style.fontVariantNumeric='tabular-nums';
        clock.title=document.documentElement.lang==='en'?'Waiting time (min:sec)':'Wartezeit (Min:Sek)';
        element.append(' · ',clock);
        tick([clock]);
    };
    if(settings.show_wait)setInterval(tick,1000);
    const key='bg2.presence.'+new URL('online.php',location.href).pathname;
    const bar=document.getElementById('online-counts');
    try{
        if(!localStorage.getItem(key)){
            const bytes=crypto.getRandomValues(new Uint8Array(32));
            localStorage.setItem(key,Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join(''));
        }
        window.bg2Presence=localStorage.getItem(key);
    }catch{return;}
    if(!bar||window!==window.top)return;
    const seatKey='bg2.online.'+new URL('online.php',location.href).pathname;
    const trigger=document.getElementById('open-offers');
    const list=document.getElementById('offer-list');
    const t=(de,en)=>document.documentElement.lang==='en'?en:de;
    let busy=false, joining=false, offers=[], signature='';
    const dialog=document.getElementById('offer-dialog');
    const target=document.getElementById('offer-target');
    const offerName=document.getElementById('offer-name');
    const joinName=document.getElementById('join-name');
    const savedName=()=>localStorage.getItem(seatKey+'.name')||'';
    const resume=document.getElementById('resume-online');
    const error=document.getElementById('offer-error');
    const publish=document.getElementById('publish-offer');
    const cancel=document.getElementById('cancel-offer');
    function openOffer(){
        offerName.value=savedName();
        target.replaceChildren(...settings.targets.map(n=>new Option(
            n===1?t('Einzelpartie','Single game'):t('Match bis ','Match to ')+n,n)));
        const minutes=Number((settings.offer_seconds/60).toFixed(2));
        document.getElementById('offer-info').textContent=t(
            'Du spielst Weiß. Dein Angebot ist bis zu '+minutes+' Minuten öffentlich sichtbar. Sobald jemand beitritt, beginnt die Partie.',
            'You play White. Your offer is public for up to '+minutes+' minutes. Play starts when someone joins.');
        error.textContent='';
        dialog.showModal();
    }
    const button=document.getElementById('make-offer');
    const onlineMode=document.getElementById('online-mode');
    if(onlineMode){
        onlineMode.onclick=()=>{
            if(!resume.hidden)resume.click();
            else if(pending||(!trigger.disabled&&offers.length))showOffersOrPending();
            else button.click();
        };
        function showOffersOrPending(){
            if(pending){button.scrollIntoView({block:'center'});button.focus();}
            else showOffers();
        }
    }
    const status=document.getElementById('offer-status');
    const pendingKey=seatKey+'.pending';
    let pending=sessionStorage.getItem(pendingKey), revision=0, changing=false;
    function setPending(id){
        pending=id;
        if(id)sessionStorage.setItem(pendingKey,id);
        else sessionStorage.removeItem(pendingKey);
        button.querySelector('[lang="de"]').textContent=id?'Spielangebot abbrechen':'Online-Spielangebot machen';
        button.querySelector('[lang="en"]').textContent=id?'Cancel game offer':'Create online game offer';
        if(id){
            button.removeAttribute('aria-haspopup');
            resume.hidden=true;
            dialog.close();
        }else button.setAttribute('aria-haspopup','dialog');
        status.hidden=true;
    }
    button.onclick=async()=>{
        if(!pending){openOffer();return;}
        changing=button.disabled=true;
        revision++;
        try{
            const response=await fetch('online/api.php',{method:'POST',
                headers:{'Content-Type':'application/json','X-BG2-Online':'1'},
                body:JSON.stringify({action:'cancel',id:pending,token:localStorage.getItem(seatKey),presence:window.bg2Presence}),
                signal:AbortSignal.timeout(9000)});
            const data=await response.json();
            if(data.cancelled||data.error==='gone')setPending(null);
            else if(response.status!==409)throw Error();
        }catch{
            status.textContent=t('Abbruch nicht bestätigt. Bitte erneut versuchen.','Cancellation not confirmed. Please retry.');
            status.hidden=false;
        }finally{
            changing=button.disabled=false;
            refresh();
        }
    };
    cancel.onclick=()=>dialog.close();
    dialog.oncancel=e=>{if(publish.disabled)e.preventDefault();};
    function saveLanguage(){
        localStorage.setItem(seatKey+'.lang',document.documentElement.lang);
    }
    function resumeGame(id){
        saveLanguage();
        localStorage.setItem(seatKey+'.room',id);
        location.assign('online.php');
    }
    document.getElementById('offer-form').onsubmit=async event=>{
        event.preventDefault();
        if(publish.disabled)return;
        changing=true;
        revision++;
        publish.disabled=cancel.disabled=offerName.disabled=target.disabled=true;
        try{
            let token=localStorage.getItem(seatKey);
            if(!token){
                token=Array.from(crypto.getRandomValues(new Uint8Array(32)),v=>v.toString(16).padStart(2,'0')).join('');
                localStorage.setItem(seatKey,token);
            }
            const response=await fetch('online/api.php',{method:'POST',
                headers:{'Content-Type':'application/json','X-BG2-Online':'1'},
                body:JSON.stringify({action:'create',token,presence:window.bg2Presence,name:offerName.value.trim(),target:Number(target.value)}),
                signal:AbortSignal.timeout(9000)});
            const data=await response.json();
            if(data.id){
                localStorage.setItem(seatKey+'.name',offerName.value.trim());
                setPending(data.id);
            }
            else if(data.error==='name')error.textContent=t('Bitte einen Namen mit höchstens 24 Zeichen eingeben.','Enter a name of up to 24 characters.');
            else if(data.error!=='occupied')throw Error();
            else error.textContent=t('Du hast bereits eine offene Partie. Öffne sie auf der Startseite.','You already have an open game. Resume it from the home page.');
        }catch{
            error.textContent=t('Angebot konnte nicht bestätigt werden. Bitte Verbindung und Spielspeicher prüfen.','Could not confirm the offer. Check connection and game storage.');
        }
        changing=false;
        publish.disabled=cancel.disabled=offerName.disabled=target.disabled=false;
        refresh();
    };
    const notice=sessionStorage.getItem(seatKey+'.notice');
    if(notice){
        sessionStorage.removeItem(seatKey+'.notice');
        const info=document.createElement('span');
        info.setAttribute('role','status');
        info.textContent=notice==='occupied'?t('Bitte laufende Partie öffnen.','Resume your current game.'):t('Angebot nicht mehr verfügbar.','Offer no longer available.');
        bar.after(info);
        setTimeout(()=>info.remove(),6500);
    }
    window.addEventListener('pageshow',e=>{
        if(e.persisted){
            setPending(sessionStorage.getItem(pendingKey));
            joining=false;
            publish.disabled=cancel.disabled=offerName.disabled=target.disabled=false;
            dialog.close();
            refresh();
        }
    });
    const incoming=document.getElementById('incoming-offers');
    let occupied=false;
    function showOffers(){
        if(!occupied&&!pending&&!joining&&offers.length&&!document.querySelector('dialog[open]')){
            joinName.value=savedName();
            incoming.showModal();
        }
    }
    function choose(row){
        if(joining)return;
        if(occupied||pending||row.mine)return;
        saveLanguage();
        joining=true;
        sessionStorage.setItem(seatKey+'.joinName',incoming.open?joinName.value.trim():savedName());
        incoming.close();
        sessionStorage.setItem(seatKey+'.offer',row.id);
        location.assign('online.php');
    }
    function paintOffers(){
        const next=JSON.stringify([document.documentElement.lang,occupied,pending,offers]);
        if(signature===next)return;
        signature=next;
        trigger.disabled=occupied||!!pending||!offers.length;
        const action=document.getElementById('offer-action');
        action.textContent='';
        if(trigger.disabled){
            incoming.close();
            list.replaceChildren();
            const mine=offers.find(row=>row.mine);
            if(mine)addWait(action,mine);
            return;
        }
        const rows=offers.map(row=>{
            const item=document.createElement('button');
            item.type='button';
            const details=document.createElement('span');
            details.textContent=row.target===1?t('Einzelpartie','Single game'):t('Match bis ','Match to ')+row.target;
            if(row.name){
                const name=document.createElement('bdi');
                name.textContent=row.name;
                details.prepend(name);
            }
            const meta=document.createElement('small');
            meta.textContent='#'+row.id.slice(0,5);
            addWait(meta,row);
            details.append(meta);
            const join=document.createElement('strong');
            join.textContent=t('Beitreten','Join');
            item.append(details,join);
            item.onclick=()=>choose(row);
            return item;
        });
        list.replaceChildren(...rows);
    }
    trigger.onclick=()=>offers.length===1&&settings.direct_join?choose(offers[0]):showOffers();
    new MutationObserver(paintOffers).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
    async function refresh(){
        if(busy||changing)return;
        const version=revision;
        busy=true;
        let counts;
        try{
            const response=await fetch('online/api.php',{method:'POST',
                headers:{'Content-Type':'application/json','X-BG2-Online':'1'},
                body:JSON.stringify({action:'list',presence:window.bg2Presence,token:localStorage.getItem(seatKey)||window.bg2Presence}),
                signal:AbortSignal.timeout(6000)});
            if(response.ok)counts=await response.json();
        }catch{}finally{busy=false;}
        if(version!==revision){refresh();return;}
        if(!counts){
            bar.classList.remove('live');
            if(onlineMode)onlineMode.disabled=false;
            button.disabled=false;
            return;
        }
        button.disabled=false;
        const mine=counts.offers.find(row=>row.mine)?.id||null;
        if(pending&&!mine&&counts.current===pending){
            setPending(null);
            resumeGame(counts.current);
            return;
        }
        if(mine!==pending)setPending(mine);
        syncLobbyTime(counts.now);
        resume.hidden=!!pending||!counts.current;
        if(onlineMode){
            onlineMode.disabled=false;
            document.getElementById('online-action').textContent=!resume.hidden?t('Partie fortsetzen','Resume game'):
                pending?t('Zum Angebot','View your offer'):counts.offers.length?t('Angebote ansehen','View offers'):t('Spiel anbieten','Offer a game');
        }
        resume.onclick=e=>{e.preventDefault();if(counts?.current)resumeGame(counts.current);};
        const previous=new Set(offers.map(row=>row.id));
        occupied=counts.occupied;
        offers=counts.offers;
        counts.waiting=offers.length;
        paintOffers();
        if(settings.auto_show_offers&&offers.some(row=>!row.mine&&!previous.has(row.id)))showOffers();
        for(const name of ['users','active','waiting']){
            const element=document.getElementById('online-'+name);
            const value=String(counts?.[name]??'–');
            if(element.textContent!==value)element.textContent=value;
        }
        bar.classList.toggle('live',!!counts);
    }
    setPending(pending);
    refresh();
    setInterval(()=>{if(!pending)refresh();},settings.home_ms);
    setInterval(()=>{if(pending)refresh();},settings.lobby_ms);
    window.addEventListener('focus',refresh);
})();
