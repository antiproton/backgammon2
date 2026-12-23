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
    function toggle(open){
        list.hidden=!open;
        trigger.setAttribute('aria-expanded',String(open));
    }
    function label(row){
        const mode=row.target===1?t('Einzelpartie','Single game'):t('Match bis ','Match to ')+row.target;
        return mode+' · '+(row.mine?t('Öffnen','Open'):t('Beitreten','Join'));
    }
    function choose(row){
        if(joining)return;
        joining=true;
        toggle(false);
        sessionStorage.setItem(seatKey+'.offer',row.id);
        location.assign('online.php');
    }
    function paintOffers(){
        const next=document.documentElement.lang+JSON.stringify(offers);
        if(signature===next)return;
        signature=next;
        trigger.disabled=!offers.length;
        const single=offers.length===1&&settings.direct_join;
        const action=document.getElementById('offer-action');
        action.textContent=single?' · '+label(offers[0]):offers.length?' ▾':'';
        if(single)addWait(action,offers[0]);
        if(single||!offers.length)toggle(false);
        list.replaceChildren();
        if(!single)for(const row of offers){
            const item=document.createElement('button');
            item.type='button';
            item.textContent='#'+row.id.slice(0,5)+' · '+label(row);
            item.onclick=()=>choose(row);
            list.append(item);
            addWait(item,row);
        }
    }
    trigger.onclick=()=>offers.length===1&&settings.direct_join?choose(offers[0]):toggle(list.hidden);
    document.addEventListener('click',event=>{if(!trigger.parentElement.contains(event.target))toggle(false);});
    document.addEventListener('keydown',event=>{
        if(event.key==='Escape'&&!list.hidden){toggle(false);trigger.focus();}
    });
    new MutationObserver(paintOffers).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
    async function refresh(){
        if(busy)return;
        busy=true;
        let counts;
        try{
            const response=await fetch('online/api.php',{method:'POST',
                headers:{'Content-Type':'application/json','X-BG2-Online':'1'},
                body:JSON.stringify({action:'list',presence:window.bg2Presence,token:localStorage.getItem(seatKey)||window.bg2Presence}),
                signal:AbortSignal.timeout(6000)});
            if(response.ok)counts=await response.json();
        }catch{}finally{busy=false;}
        syncLobbyTime(counts?.now);
        offers=counts?.offers||[];
        if(counts)counts.waiting=offers.length;
        paintOffers();
        for(const name of ['users','active','waiting']){
            const element=document.getElementById('online-'+name);
            const value=String(counts?.[name]??'–');
            if(element.textContent!==value)element.textContent=value;
        }
        bar.classList.toggle('live',!!counts);
    }
    refresh();
    setInterval(refresh,settings.home_ms);
    window.addEventListener('focus',refresh);
})();
