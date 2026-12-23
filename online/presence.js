// Share a browser identifier across tabs, separate from the player's seat.
(()=>{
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
    let busy=false;
    async function refresh(){
        if(busy)return;
        busy=true;
        let counts;
        try{
            const response=await fetch('online/api.php',{method:'POST',
                headers:{'Content-Type':'application/json','X-BG2-Online':'1'},
                body:JSON.stringify({action:'presence',token:window.bg2Presence}),
                signal:AbortSignal.timeout(6000)});
            if(response.ok)counts=await response.json();
        }catch{}finally{busy=false;}
        for(const name of ['users','active','waiting']){
            const element=document.getElementById('online-'+name);
            const value=String(counts?.[name]??'–');
            if(element.textContent!==value)element.textContent=value;
        }
        bar.classList.toggle('live',!!counts);
    }
    refresh();
    setInterval(refresh,5000);
    window.addEventListener('focus',refresh);
})();
