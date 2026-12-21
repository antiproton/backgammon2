// Browser ratings remain authoritative. Restore a backup only on explicit request.
window.BotEloStore = (() => {
    const key = 'bg2:elo:v1:' + new URL('.', location.href).pathname;
    async function request(action, data, rev) {
        const response = await fetch('bot-store.php', {
            method:'POST', headers:{'X-BG2-Store':'1','Content-Type':'application/json'},
            body:JSON.stringify({level:0, action, data, rev})
        });
        const result = await response.json();
        if (result.error) throw Error(result.error);
        return result;
    }
    async function save() {
        const saved = JSON.parse(localStorage.getItem(key));
        if (!saved) throw Error('Keine lokalen Elo-Werte vorhanden.');
        const ratings = Array.isArray(saved) ? saved : saved.ratings;
        const {rev} = await request('read');
        await request('import', {version:1, level:0, ratings, calibrated:saved.calibrated === true}, rev);
    }
    async function restore() {
        const {data} = await request('read');
        if (!data) throw Error('Keine Elo-Sicherung vorhanden.');
        if (!confirm('Elo-Werte dieses Browsers durch die JSON-Sicherung ersetzen?')) return false;
        localStorage.setItem(key,JSON.stringify({ratings:data.ratings, calibrated:data.calibrated}));
        return true;
    }
    function autoSave() {
        if (window !== window.top || !['localhost','127.0.0.1','[::1]'].includes(location.hostname)) return;
        save().catch(err=>console.warn('Elo-Sicherung:',err.message));
    }
    return {save,restore,autoSave};
})();
