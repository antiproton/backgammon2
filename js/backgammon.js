BackgammonEngines.register('heuristic',BackgammonEngines.legacy(BackgammonEngine,BackgammonRules));
/**
 * ============================================================
 * Projekt:           Backgammon 2
 * Datei:             js/backgammon.js
 * Version:           0.3.0-dev.12
 *
 * Ersteller:         ChatGPT / Dr. R. Urban
 * Erstellt am:       10.12.2026
 * Letzte Änderung:   12.12.2026
 * Copyright:         (c) 2026 Dr. R. Urban
 * Lizenz:            MIT
 *
 * Beschreibung:
 * Spielmechanik, Zugprüfung, Würfel und Benutzerinteraktion.
 *
 * Voraussetzungen:
 * Moderner Webbrowser mit JavaScript
 *
 * Repository:
 * https://github.com/antiproton/backgammon2
 * ============================================================
 */
'use strict';
const settings = document.querySelector('main').dataset;
let botEnabled = true;
let bothBots = false;
function computerColor(color) {
    return botEnabled && (bothBots || botColor === color);
}
const botColor = settings.botColor === 'white' ? 1 : -1;
const botLevel = Math.max(1, Math.min(7, Number(settings.botLevel) || 3));
const botDelay = Math.max(100, Number(settings.botDelay) || 2500);
let botTimer = null;
let botsPaused = false;
const pauseButton = document.createElement('button');
pauseButton.type = 'button';
pauseButton.id = 'bot-pause';
pauseButton.hidden = true;
document.getElementById('reset').after(pauseButton);
const soundKey = 'backgammon:sound:' + location.pathname;
let soundEnabled = true;
try { soundEnabled = localStorage.getItem(soundKey) !== '0'; } catch (_) {}
let audioContext = null;
const soundLabel = document.createElement('label');
soundLabel.className = 'sound-option';
const soundCheckbox = document.createElement('input');
soundCheckbox.type = 'checkbox';
soundCheckbox.checked = soundEnabled;
soundLabel.append(soundCheckbox, ' Sound');
document.getElementById('bot-select').after(soundLabel);
const strengthFrame = document.createElement('div');
strengthFrame.className = 'bot-strength';
const strengthTitle = document.createElement('div');
strengthFrame.append(strengthTitle);
const strengthControls = [];
for (const color of ['Black', 'White']) {
    const key = 'botLevel' + color;
    const storageKey = 'backgammon:strength:' + location.pathname + ':' + color;
    let level = Math.max(1, Math.min(7, Number(settings[key]) || botLevel));
    try {
        const saved = Number(localStorage.getItem(storageKey));
        if (Number.isInteger(saved) && saved >= 1 && saved <= 7) level = saved;
    } catch (_) {}
    settings[key] = String(level);
    const label = document.createElement('label');
    const caption = document.createElement('span');
    const select = document.createElement('select');
    for (let n = 1; n <= 7; n++) {
        const option = document.createElement('option');
        option.value = String(n);
        select.append(option);
    }
    select.value = String(level);
    select.addEventListener('change', () => {
        settings[key] = select.value;
        updateBotLabels();
        try { localStorage.setItem(storageKey, select.value); } catch (_) {}
    });
    label.append(caption, select);
    strengthFrame.append(label);
    strengthControls.push({color, caption, select});
}
soundLabel.after(strengthFrame);
// Local Elo by bot level / Lokale Elo je Botstufe
const eloKey = 'bg2:elo:v1:' + new URL('.', location.href).pathname;
const initialElo = Array.from({length:7}, (_, i) => 1000 + 200 * i);
try {
    const configured = JSON.parse(settings.botElo);
    if (Array.isArray(configured) && configured.length === 7 && configured.every(Number.isFinite)) {
        initialElo.splice(0, 7, ...configured);
    }
} catch {}
let calibrated = false;
function readRatings() {
    calibrated = false;
    try {
        const saved = JSON.parse(localStorage.getItem(eloKey));
        // Earlier versions stored an array without a calibration flag.
        const values = Array.isArray(saved) ? saved : saved?.ratings;
        if (Array.isArray(values) && values.length === 7 && values.every(v => v === null || Number.isFinite(v))) {
            calibrated = saved.calibrated === true && values.every(Number.isFinite);
            return values;
        }
    } catch {}
    return Array(7).fill(null);
}
let ratings = readRatings();
function updateBotLabels() {
    for (const {color, select} of strengthControls) {
        const label = document.getElementById('computer-' + color.toLowerCase());
        const index = Number(select.value) - 1;
        const rating = ratings[index] ?? initialElo[index];
        const level = (language === 'en' ? 'Level ' : 'Stufe ') + select.value;
        const text = 'Elo ' + Math.round(rating) + (calibrated ? '' : '*');
        label.querySelector('.bot-level').textContent = select.value;
        label.querySelector('.bot-elo').textContent = text;
        label.title = 'Bot · ' + level + ' · ' + text + (!calibrated ?
            (language === 'en' ? ' (* provisional)' : ' (* vorläufig)') : '');
        label.setAttribute('aria-label', label.title);
    }
}
window.addEventListener('storage', event => {
    if (event.key === eloKey) { ratings = readRatings(); updateBotLabels(); }
});
function rateBotDuel(winner) {
    if (testMode || !bothBots || !botEnabled || window !== window.top) return;
    const white = Number(settings.botLevelWhite) - 1;
    const black = Number(settings.botLevelBlack) - 1;
    if (white === black) return;
    const a = ratings[white] ?? initialElo[white], b = ratings[black] ?? initialElo[black];
    const delta = 16 * ((winner === 1 ? 1 : 0) - 1 / (1 + 10 ** ((b - a) / 400)));
    ratings[white] = a + delta;
    ratings[black] = b - delta;
    try { localStorage.setItem(eloKey, JSON.stringify({ratings, calibrated})); window.BotEloStore?.autoSave(); } catch {}
}

function renderStrength() {
    updateBotLabels();
    const en = language === 'en';
    strengthTitle.textContent = en ? 'Bot strength' : 'Spielstärke';
    const names = en ? ['Beginner','Easy','Medium','Advanced','Strong','Expert','Maximum'] :
        ['Anfänger','Leicht','Mittel','Fortgeschritten','Stark','Experte','Maximal'];
    for (const {color, caption, select} of strengthControls) {
        caption.textContent = color === 'Black' ? (en ? 'Black' : 'Schwarz') : (en ? 'White' : 'Weiß');
        select.setAttribute('aria-label', strengthTitle.textContent + ' ' + caption.textContent);
        Array.from(select.options).forEach((option, i) => { option.textContent = (i + 1) + ' – ' + names[i]; });
    }
}

function unlockSound() {
    if (!soundEnabled) return;
    try {
        const Audio = window.AudioContext || window.webkitAudioContext;
        if (!Audio) return;
        if (!audioContext) audioContext = new Audio();
        if (audioContext.state === 'suspended') audioContext.resume().catch(() => {});
    } catch (_) {}
}
document.addEventListener('pointerdown', unlockSound, true);
document.addEventListener('keydown', unlockSound, true);
soundCheckbox.addEventListener('change', () => {
    soundEnabled = soundCheckbox.checked;
    try { localStorage.setItem(soundKey, soundEnabled ? '1' : '0'); } catch (_) {}
    if (soundEnabled) unlockSound();
    else if (audioContext) audioContext.suspend().catch(() => {});
});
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
            gain.gain.value = kind === 'dice' ? .18 : .23;
            source.connect(filter).connect(gain).connect(ctx.destination);
            source.start(t);
        });
    } catch (_) {}
}

function renderBotPause() {
    renderStrength();
    pauseButton.hidden = false;
    pauseButton.disabled = finished || testMode;
    pauseButton.textContent = botsPaused ? (language === 'en' ? 'Resume' : 'Fortsetzen') : (language === 'en' ? 'Pause' : 'Pause');
}
function pauseBots() {
    botsPaused = true;
    window.clearTimeout(botTimer);
    botTimer = null;
    document.querySelectorAll('.bot-checker-start').forEach(e=>e.classList.remove('bot-checker-start'));
    botTimer = null;
    window.clearTimeout(autoRollTimer);
    autoRollTimer = null;
    render();
    setMessage(status, language === 'en' ? 'Game paused.' : 'Partie pausiert.');
}
pauseButton.addEventListener('click', () => {
    if (testMode || finished) return;
    if (!botsPaused) { pauseBots(); return; }
    botsPaused = false;
    render();
    if (doublePending) {
        setMessage(status, 'Bitte Verdopplung annehmen oder ablehnen.');
        scheduleBot();
    } else if (opening) {
        rollButton.click();
    } else if (isBotTurn()) {
        scheduleBot();
    } else if (remaining.length) {
        setMessage(status, name(player) + ' – verbleibende Augen: ' + remaining.join(', '));
    } else if (canDouble()) {
        setMessage(status, name(player) + ' ist am Zug. Bitte würfeln oder verdoppeln.');
    } else {
        // Automatischen Wurf nach einer Pause wieder aufnehmen.
        rollButton.click();
    }
    saveGame();
});
const languages = JSON.parse(document.getElementById('language-data').textContent);
let language = settings.language === 'en' ? 'en' : 'de';
const originalTexts = new WeakMap();
const originalAttributes = new WeakMap();

// Längste Textbausteine zuerst übersetzen, ohne Zahlen oder Spielzustand zu verändern.
function translate(message) {
    const source = String(message);
    if (language === 'de') return source;
    const dictionary = languages[language];
    const keys = Object.keys(dictionary).sort((a, b) => b.length - a.length);
    let result = '';
    let offset = 0;
    while (offset < source.length) {
        const key = keys.find(item => source.startsWith(item, offset));
        if (key) {
            result += dictionary[key];
            offset += key.length;
        } else {
            result += source[offset++];
        }
    }
    return result;
}
function setMessage(element, message) {
    originalTexts.set(element, String(message));
    element.textContent = translate(message);
}
function setLabel(element, message) {
    originalAttributes.set(element, message);
    element.setAttribute('aria-label', translate(message));
}
const staticTextNodes = [];
function collectStaticText() {
    const walker = document.createTreeWalker(document.querySelector('main'), NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
        const node = walker.currentNode;
        if (node.nodeValue.trim()) staticTextNodes.push([node, node.nodeValue]);
    }
    document.querySelectorAll('main [aria-label]').forEach(element => {
        originalAttributes.set(element, element.getAttribute('aria-label'));
    });
}
function applyLanguage() {
    document.documentElement.lang = language;
    staticTextNodes.forEach(([node, original]) => {
        if (node.isConnected) node.nodeValue = translate(original);
    });
    document.querySelectorAll('main *').forEach(element => {
        if (originalTexts.has(element)) element.textContent = translate(originalTexts.get(element));
        if (originalAttributes.has(element)) element.setAttribute('aria-label', translate(originalAttributes.get(element)));
    });
}
collectStaticText();
const languageSelect = document.getElementById('language-select');
if (languageSelect) {
    languageSelect.value = language;
    languageSelect.addEventListener('change', () => {
        language = languageSelect.value === 'en' ? 'en' : 'de';
        document.cookie='bg2lang='+language+'; Max-Age=31536000; SameSite=Lax';
        applyLanguage();
        renderBotPause();
        if (botsPaused && !finished && !testMode) pauseBots();
    });
}
applyLanguage();
const testEnabled = settings.testEnabled === '1';
const historyEnabled = settings.historyEnabled === '1' || (window.parent !== window && /^[a-z0-9-]{1,80}$/.test(new URLSearchParams(location.search).get('persistence-test') || ''));
document.querySelector('.test-controls').hidden = !testEnabled;
document.querySelector('.history').hidden = !historyEnabled;
const matchAvailable = settings.matchEnabled === '1';
let sessionMode = matchAvailable ? 'match' : 'single';
let matchEnabled = sessionMode === 'match';
let endlessTimer = null;
const sessionSelect = document.getElementById('session-mode');
sessionSelect.value = sessionMode;
sessionSelect.querySelector('[value="match"]').disabled = !matchAvailable;
const doublingEnabled = settings.doublingEnabled === '1';
document.querySelector('.scoreboard').hidden = false;

const board=document.getElementById('board'), diceBox=document.getElementById('dice'), dice=document.querySelectorAll('.die'), status=document.getElementById('status'), rollButton=document.getElementById('roll');
let state, player, remaining, selected, finished, faces;
let opening, snapshots, turn;
let awaitingFirstRoll = false;
let autoRollTimer = null;
const score = { 1: 0, '-1': 0 };
let testMode = false;
let cubeValue = 1;
let cubeOwner = 0;
let doublePending = false;
let matchLength = 5;
let matchWinner = 0;
let crawfordUsed = false;
let crawfordGame = false;

// Gewinnart anhand der Stellung des Verlierers bestimmen.


function renderScore() {
    document.getElementById('score-white').textContent = score[1];
    document.getElementById('score-black').textContent = score[-1];
}
const undoButton = document.getElementById('undo');
const rollButtonEnabled = settings.rollButtonEnabled === '1';
const undoButtonEnabled = settings.undoButtonEnabled === '1';
rollButton.hidden = !rollButtonEnabled;
undoButton.hidden = !undoButtonEnabled;
const history = document.getElementById('history');
const activePlayer = document.getElementById('active-player');
const name=p=>p===1?'Weiß':'Schwarz';

const {fresh,moves,apply,removeDie,sequences,resultOf,diceForRoll,legalSequences,legalMoves,rollDice,openingRoll}=BackgammonRules;
function legal(){
    return legalMoves(state,player,remaining);
}
function stone(p,from,enabled){
    const e=document.createElement('div');
    e.className='stone '+(p===1?'white':'black');
    if(enabled && !isBotTurn() && !botsPaused){
        e.draggable=true;
        e.addEventListener('dragstart',ev=>{
            selected=from;ev.dataTransfer.setData('text/plain',String(from));ev.dataTransfer.effectAllowed='move';highlight();
        });
        e.addEventListener('dragend',()=>{
            selected=null;highlight();
        });
    }
    return e;
}
function target(e,to){
    e.addEventListener('click', ev => {
        // Zweiter Klick auf dasselbe Feld: Herauswürfeln statt Auswahl.
        if (ev.detail >= 2 && selected === to &&
            legal().some(m => m.from === to && m.to === 'off')) {
            play('off');
            return;
        }
        choose(to);
    });
    e.addEventListener('dragover',ev=>{
        if(legal().some(m=>m.from===selected&&m.to===to))ev.preventDefault();
    });
    e.addEventListener('drop',ev=>{
        ev.preventDefault();play(to);
    });
}
function highlight(){
    const ms=legal();
    board.querySelectorAll('[data-point]').forEach(e=>{
        const n=e.dataset.point==='bar'?'bar':Number(e.dataset.point);e.classList.toggle('selected',n===selected);e.classList.toggle('available',ms.some(m=>m.from===n));e.classList.toggle('destination',ms.some(m=>m.from===selected&&m.to===n));
    });
    for (const p of [-1, 1]) {
        document.getElementById('off-' + p).classList.toggle('destination', p === player && ms.some(m => m.from === selected && m.to === 'off'));
    }
}
// Verdopplung nur vor dem Würfeln und durch den berechtigten Spieler.
function canDouble() {
    return !testMode && BackgammonMatch.canDouble({botsPaused,doublingEnabled,opening,awaitingFirstRoll,finished,doublePending,remaining,crawfordGame,cubeValue,cubeOwner,player});
}

function logEvent(message) {
    if (!historyEnabled) return;
    const entry = document.createElement('li');
    setMessage(entry, message);
    history.append(entry);
}

function renderMatch() {
    for(const el of document.querySelectorAll('.match-only')) el.hidden = !matchEnabled;
    const message = !matchEnabled ? '' : matchWinner ? name(matchWinner) + ' gewinnt das Match!' :
        (crawfordGame ? 'Crawford-Partie – keine Verdopplung' : doublingEnabled && crawfordUsed ? 'Post-Crawford – Verdopplung wieder erlaubt' : 'Match bis ' + matchLength + ' Punkte');
    setMessage(document.getElementById('match-status'), message);
    const notice = document.getElementById('crawford-notice');
    notice.hidden = true;
    setMessage(notice, 'Crawford-Partie – Verdopplung nicht erlaubt');
    document.getElementById('reset').disabled = Boolean(matchWinner);
    document.getElementById('test-white').disabled = Boolean(matchWinner);
    document.getElementById('test-black').disabled = Boolean(matchWinner);
    document.getElementById('match-length').disabled = Boolean(score[1] || score[-1] || (!opening && !testMode && turn > 1));
}

function renderCube() {
    renderMatch();
    document.getElementById('cube-value').textContent = cubeValue;
    const track=document.getElementById('cube-track');
    const slot=document.getElementById(cubeOwner===0?'cube-center':cubeOwner===-1?'cube-black':'cube-white');
    if(track.parentNode!==slot)slot.append(track);
    track.dataset.owner=String(cubeOwner);
    document.getElementById('cube-track').hidden=!doublingEnabled;
    const cubeButton = document.getElementById('double-offer');
    const explainCrawford = doublingEnabled && crawfordGame && !finished && !matchWinner;
    cubeButton.disabled = !explainCrawford && (!canDouble() || isBotTurn());
    cubeButton.classList.toggle('crawford-locked', Boolean(explainCrawford));
    setMessage(document.getElementById('double-title'), 'Verdopplung von ' + name(player));
    setMessage(document.getElementById('double-question'), doublePending ? 'Verdopplung auf ' + (cubeValue * 2) : '');
    document.getElementById('cube-dialog').hidden = !doublePending;
    document.getElementById('double-accept').hidden = !doublePending;
    document.getElementById('double-decline').hidden = !doublePending;
    for(const id of ['double-accept','double-decline'])document.getElementById(id).disabled=botsPaused||computerColor(-player);
}

function finishGame(result) {
    clearTimeout(botTimer);
    botTimer = null;
    document.querySelectorAll('.bot-checker-start').forEach(e=>e.classList.remove('bot-checker-start'));
    finished = true;
    doublePending = false;
    remaining = [];
    selected = null;
    diceBox.hidden = true;
    rateBotDuel(player);
    const outcome = BackgammonMatch.finish({score,player,cubeValue,basePoints:result.points,testMode,matchEnabled,crawfordGame,crawfordUsed,matchLength,matchWinner});
    const points = outcome.points;
    Object.assign(score,outcome.score);
    ({crawfordUsed,matchWinner}=outcome);
    if (!testMode && matchEnabled) renderScore();
    render();
    setMessage(status, name(player) + ' gewinnt: ' + result.label + ' (' + points + ' Punkte' + (doublingEnabled ? ', Würfelwert ' + cubeValue : '') + ')' + (testMode ? ' – Test, nicht gewertet.' : '.'));
    logEvent(originalTexts.get(status));
    if (matchWinner) logEvent(name(matchWinner) + ' gewinnt das Match!');
    if(sessionMode === 'endless' && bothBots && !testMode) scheduleEndless();
}

function render(){
    renderBotPause();
    // Schrift des aktiven Spielers in der linken Ablage hervorheben.
    for (const color of [-1, 1]) {
        document.getElementById('off-' + color).classList.toggle('active-turn', !opening && !finished && player === color);
    }
    document.getElementById('computer-black').hidden = !computerColor(-1) || testMode;
    document.getElementById('computer-white').hidden = !computerColor(1) || testMode;
    // Menschliche Spieler in der linken Ablage kennzeichnen.
    for (const color of [-1, 1]) {
        const human = document.getElementById('human-' + (color === 1 ? 'white' : 'black'));
        human.hidden = !testMode && computerColor(color);
        const customName = (settings.playerName || '').trim();
        if (botEnabled && !testMode && customName) {
            originalTexts.delete(human);
            human.textContent = customName;
        } else {
            setMessage(human, botEnabled && !testMode ? 'Spieler' : (color === 1 ? 'Spieler 1' : 'Spieler 2'));
        }
    }
    const centerSlot=document.getElementById('cube-center');
    const cubeTrack=document.getElementById('cube-track');
    if(cubeTrack.parentNode===board)centerSlot.append(cubeTrack);
    board.replaceChildren(diceBox,centerSlot,status,document.getElementById('cube-dialog'));
    const bar=document.createElement('div');
    bar.className='bar';
    bar.dataset.point='bar';
    target(bar,'bar');
    for(const p of [-1,1]){
        const stack=document.createElement('div');
        stack.className='bar-stack';
        for(let j=0;j<state.bar[p];j++)stack.append(stone(p,'bar',p===player&&remaining.length>0));
        bar.append(stack);
    }
    board.append(bar);
    for(let row=0;row<2;row++)for(let i=0;i<12;i++){
        const n=row===0?13+i:12-i,v=state.points[n],e=document.createElement('div');
        e.className='point '+(row?'bottom ':'')+((i+row)%2?'light':'');
        e.dataset.point=n;
        e.style.gridColumn=String(i+1+(i>=6?1:0));
        e.style.gridRow=String(row+1);
        const label=document.createElement('span');
        label.className='number';
        label.textContent=n;
        e.append(label);
        for(let j=0;j<Math.min(5,Math.abs(v));j++)e.append(stone(Math.sign(v),n,v*player>0&&remaining.length>0));
        if(Math.abs(v)>5){
            const count=document.createElement('span');
            count.className='stack-count';
            count.textContent=Math.abs(v);
            e.append(count);
        }
        target(e,n);
        board.append(e);
    }
    for(const p of [-1,1]){
        const e=document.getElementById('off-'+p);
        e.querySelector('.off-count').textContent = state.off[p] + ' / 15';
        e.querySelector('.pip-count').textContent = 'Pips ' + BackgammonCubeBot.pip(state, p);
        // Herausgewürfelte Steine in der Ablage darstellen.
        const stack = e.querySelector('.off-stones');
        stack.replaceChildren();
        for (let i = 0; i < state.off[p]; i++) {
            const checker = document.createElement('span');
            checker.className = 'off-checker ' + (p === 1 ? 'white' : 'black');
            stack.append(checker);
        }
        e.classList.remove('destination');
    }
    highlight();
    rollButton.disabled = botsPaused || finished || doublePending || remaining.length > 0;
    diceBox.hidden = finished;
    diceBox.classList.toggle('rollable', !rollButton.disabled);
    diceBox.setAttribute('aria-disabled', String(rollButton.disabled));
    diceBox.tabIndex = rollButton.disabled ? -1 : 0;
    if (faces) showDice();
    renderCube();
    undoButton.disabled = botsPaused || !undoButtonEnabled || finished || !snapshots.length;
    setMessage(activePlayer, opening ? 'Spielbeginn' : name(player) + (finished ? ' gewinnt' : awaitingFirstRoll ? ' beginnt die Partie' : ' ist am Zug'));
    const activeStone = document.getElementById('active-stone');
    activeStone.hidden = opening;
    activeStone.classList.toggle('white', player === 1);
    activeStone.classList.toggle('black', player === -1);
    syncActiveStoneSize();
    document.getElementById('opening-hint').hidden = !awaitingFirstRoll || finished || isBotTurn();
    const splitOpeningDice = !testMode && (opening || awaitingFirstRoll);
    diceBox.classList.toggle('left', !splitOpeningDice && player === -1);
    diceBox.classList.toggle('opening', splitOpeningDice);
    dice.forEach((die, i) => {
        const used = faces && faces[0] === faces[1] ? remaining.length <= (i === 0 ? 2 : 0) : faces && !remaining.includes(faces[i]);
        die.classList.toggle('used', !rollButton.disabled && !opening && Boolean(used) && remaining.length > 0 || rollButton.disabled && !opening && Boolean(used));
    });
}
function isBotTurn() {
    return botEnabled && !testMode && !opening && computerColor(player) && !finished;
}
function scheduleBot() {
    window.clearTimeout(botTimer);
    botTimer = null;
    document.querySelectorAll('.bot-checker-start').forEach(e=>e.classList.remove('bot-checker-start'));
    if (botsPaused || finished || testMode || (doublePending ? !computerColor(-player) : !isBotTurn())) return;
    const calculatingColor = doublePending ? -player : player;
    setMessage(status, calculatingColor === 1 ? 'Computer (Weiß) berechnet …' : 'Computer (Schwarz) berechnet …');
    botTimer = window.setTimeout(() => {
        botTimer = null;
        if (botsPaused || finished || testMode) return;
        if(doublePending){if(computerColor(-player))resolveDouble(BackgammonCubeBot.decide(cubeContext(-player),'response')==='take');return;}
        if(!isBotTurn())return;
        if (!remaining.length) {
            if(canDouble() && BackgammonCubeBot.decide(cubeContext(player),'offer')==='double'){offerDouble();return;}
            rollButton.click();
            return;
        }
        const allowed = legal();
        const candidates = legalSequences(state, player, remaining);
        const plan = BackgammonEngines.choose('heuristic', state, player, candidates, Math.max(1, Math.min(7, Number(player === 1 ? settings.botLevelWhite : settings.botLevelBlack) || botLevel)));
        if (!plan || !plan.length) return;
        const move = plan[0], plannedState = state, color = player;
        const checker = botMoveChecker(move.from, color);
        if(checker) checker.classList.add('bot-checker-start');
        botTimer = window.setTimeout(() => {
            botTimer = null;
            if(checker) checker.classList.remove('bot-checker-start');
            if(botsPaused || finished || testMode || !isBotTurn() || state !== plannedState || player !== color) return;
            selected = move.from;
            play(move.to, true, move.d);
        }, 1000);
    }, Math.max(1500, botDelay));
}
function explainDiceRestriction(from, to = null){
    const allowed = legal();
    const raw = [...new Set(remaining)].flatMap(d => moves(state, player, d));
    const matches = m => m.from === from && (to === null || m.to === to);
    if (!raw.some(matches) || allowed.some(matches)) return false;
    const seq = legalSequences(state, player, remaining);
    setMessage(status, seq.length && seq[0].length === 1 && new Set(remaining).size > 1
        ? 'Wenn nur ein Würfel spielbar ist, muss der höhere genutzt werden, sofern möglich.'
        : 'Es müssen möglichst viele Würfelaugen genutzt werden.');
    return true;
}
function choose(n){
    if (botsPaused || isBotTurn()) return;
    if(finished||!remaining.length)return;
    if(selected!==null&&legal().some(m=>m.from===selected&&m.to===n)){
        play(n);
        return;
    }
    if (selected !== null && explainDiceRestriction(selected, n)) return;
    if (explainDiceRestriction(n)) { selected=null; highlight(); return; }
    selected=legal().some(m=>m.from===n)?n:null;
    setMessage(status, name(player)+' – verbleibende Augen: '+remaining.join(', '));
    highlight();
}
// Spielerwechsel: Rücknahme des vorherigen Zuges ist danach gesperrt.
function next(message){
    snapshots = [];
    turn++;
    remaining=[];
    selected=null;
    player=-player;
    diceBox.hidden=true;
    render();
    setMessage(status, message + ' ' + name(player) + ' ist am Zug.');
    if (isBotTurn()) {
        scheduleBot();
        return;
    }
    // Bei möglicher Verdopplung bleibt die Entscheidung vor dem Wurf erhalten.
    if (doublingEnabled && !testMode) {
        setMessage(status, originalTexts.get(status) + (canDouble() ? ' Bitte würfeln oder verdoppeln.' : ' Bitte würfeln.'));
        return;
    }
    // Asynchron, damit auch mehrere blockierte Züge keinen Rekursionsstapel erzeugen.
    autoRollTimer = window.setTimeout(() => {
        autoRollTimer = null;
        if (!finished && !doublePending && !remaining.length && !botsPaused && !isBotTurn() && (!doublingEnabled || testMode)) rollButton.click();
    }, 0);
}
let botFlashTimer = null;
function botMoveChecker(n,color){
    const field = n === 'off' ? document.getElementById('off-'+color) : board.querySelector('[data-point="'+n+'"]');
    const stones = field?.querySelectorAll((n === 'off' ? '.off-checker.' : '.stone.')+(color===1?'white':'black'));
    return stones?.length ? stones[stones.length-1] : null;
}
function flashBotMove(m, color){
    clearTimeout(botFlashTimer);
    document.querySelectorAll('.bot-checker-end').forEach(e=>e.classList.remove('bot-checker-end'));
    const checker = botMoveChecker(m.to,color);
    if(checker) checker.classList.add('bot-checker-end');
    botFlashTimer = setTimeout(()=>{
        if(checker) checker.classList.remove('bot-checker-end');
    },1500);
}
// Zugpfeil / Move arrow
let arrowTimer;
function clearMoveArrow() {
    clearTimeout(arrowTimer);
    document.getElementById('move-arrow')?.remove();
}
window.addEventListener('resize', clearMoveArrow);


function showMoveArrow(from, to, p) {
    clearMoveArrow();
    if (!from?.width || !to?.width) return;
    const game = board.parentElement;
    const origin = game.getBoundingClientRect();
    const x = from.left + from.width / 2, y = from.top + from.height / 2;
    const dx = to.left + to.width / 2 - x, dy = to.top + to.height / 2 - y;
    const length = Math.hypot(dx, dy);
    if (length < 8) return;
    const tip = length - Math.min(5, length * 0.1);
    const size = Math.min(26, length * 0.44);
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.id = 'move-arrow';
    svg.setAttribute('aria-hidden', 'true');
    Object.assign(svg.style, {position:'absolute', inset:'0', width:'100%', height:'100%',
        pointerEvents:'none', zIndex:'15'});
    const path = document.createElementNS(ns, 'path');
    path.setAttribute('transform', 'translate(' + (x-origin.left-game.clientLeft) + ' ' + (y-origin.top-game.clientTop) + ') rotate(' + Math.atan2(dy, dx)*180/Math.PI + ')');
    path.setAttribute('d', `M0 -4 H${tip-size} V${-size/2} L${tip} 0 l${-size} ${size/2} V4 H0 Z`);
    path.setAttribute('fill', p === 1 ? '#80d4ff' : '#ffb56c');
    path.setAttribute('stroke', '#191521');
    path.setAttribute('stroke-width', '2');
    path.setAttribute('stroke-linejoin', 'round');
    svg.append(path);
    game.append(svg);
    arrowTimer = setTimeout(clearMoveArrow, 2000);
}

function play(to, computer = false, die = null){
    if (botsPaused || (isBotTurn() && !computer)) return;
    const m=legal().find(m=>m.from===selected&&m.to===to&&(die === null || m.d === die));
    if(!m)return;
    const movingColor = player;
    const source = botMoveChecker(m.from, movingColor)?.getBoundingClientRect();
    commitMove(m);
    if(computer) flashBotMove(m, movingColor);
    showMoveArrow(source, botMoveChecker(m.to, movingColor)?.getBoundingClientRect(), movingColor);
}

function commitMove(m) {
    playSound('move');
    snapshots.push({ state, remaining: remaining.slice() });
    logEvent('Zug ' + turn + ' · ' + name(player) + ' · ' + m.d + ' Augen · ' + m.from + ' → ' + (m.to === 'off' ? 'Ablage' : m.to));
    state=apply(state,player,m);
    remaining=removeDie(remaining,m.d);
    selected=null;
    if(state.off[player]===15){
        finishGame(resultOf(state, player));
        return;
    }
    if(!remaining.length||!legal().length){
        next('Zug beendet.');
        return;
    }
    render();
    setMessage(status, name(player)+' – verbleibende Augen: '+remaining.join(', '));
    scheduleBot();
}
function showDice(){
    diceBox.hidden=finished;
    dice.forEach((e,i)=>{
        e.replaceChildren();const layouts=[[],[5],[1,9],[1,5,9],[1,3,7,9],[1,3,5,7,9],[1,3,4,6,7,9]];for(const pos of layouts[faces[i]]){
            const pip=document.createElement('span');pip.className='pip';pip.style.gridRow=String(Math.ceil(pos/3));pip.style.gridColumn=String((pos-1)%3+1);e.append(pip);
        }
        e.setAttribute('aria-label',String(faces[i]));
    });
}
// Eröffnungswurf und reguläre Würfe.
diceBox.setAttribute('role', 'button');
setLabel(diceBox, 'Würfeln');
diceBox.addEventListener('click', () => {
    if (!rollButton.disabled && !isBotTurn()) rollButton.click();
});
diceBox.addEventListener('keydown', ev => {
    if (ev.key === 'Enter' || ev.key === ' ') {
        ev.preventDefault();
        if (!rollButton.disabled && !isBotTurn()) rollButton.click();
    }
});
rollButton.addEventListener('click', () => {
    window.clearTimeout(autoRollTimer);
    autoRollTimer = null;
    if (finished || doublePending || remaining.length || (botsPaused && !testMode)) return;
    const startRoll = opening ? openingRoll() : null;
    // The second click confirms the opening dice rather than rolling again.
    if (startRoll) faces = startRoll.faces;
    else if (!awaitingFirstRoll) faces = rollDice();
    playSound('dice');
    showDice();
    if (opening) {
        player = startRoll.player;
        opening = false;
        setMessage(rollButton, 'Würfeln');
        awaitingFirstRoll = true;
        remaining = [];
        render();
        setMessage(status, name(player) + ' beginnt die Partie. Bitte auf die Würfel klicken.');
        scheduleBot();
        return;
    }
    awaitingFirstRoll = false;
    remaining = diceForRoll(faces[0],faces[1]);
    if (!legal().length) {
        next(name(player) + ' kann mit ' + faces.join(' und ') + ' nicht ziehen.');
        return;
    }
    render();
    setMessage(status, name(player) + ' – verbleibende Augen: ' + remaining.join(', '));
    scheduleBot();
});

// Einzelzug innerhalb des laufenden Spielzuges zurücknehmen.
undoButton.addEventListener('click', () => {
    if (isBotTurn() || !undoButtonEnabled || !snapshots.length || finished) return;
    clearMoveArrow();
    const previous = snapshots.pop();
    state = previous.state;
    remaining = previous.remaining;
    selected = null;
    history.lastElementChild?.remove();
    render();
    setMessage(status, name(player) + ' – verbleibende Augen: ' + remaining.join(', '));
});

function scheduleEndless(){
    clearTimeout(endlessTimer);
    endlessTimer = setTimeout(()=>{
        endlessTimer = null;
        if(sessionMode === 'endless' && bothBots && finished && !testMode && !botsPaused) reset();
    },5000);
}
function reset(autoOpening = true){
    clearMoveArrow();
    clearTimeout(endlessTimer);
    endlessTimer = null;
    if (matchWinner) return;
    window.clearTimeout(botTimer);
    botTimer = null;
    document.querySelectorAll('.bot-checker-start').forEach(e=>e.classList.remove('bot-checker-start'));
    const mode = (document.querySelector('input[name="game-mode"]:checked')?.value || 'bot');
    botEnabled = mode !== 'human';
    bothBots = mode === 'both';
    botsPaused = false;
    
    window.clearTimeout(autoRollTimer);
    autoRollTimer = null;
    ({crawfordGame,cubeValue,cubeOwner,doublePending}=BackgammonMatch.startGame({matchEnabled,doublingEnabled,crawfordUsed,score,matchLength}));
    testMode = false;
    opening = true;
    awaitingFirstRoll = false;
    snapshots = [];
    turn = 1;
    faces = [1, 1];
    history.replaceChildren();
    setMessage(rollButton, 'Eröffnungswurf');
    state=fresh();
    player=1;
    remaining=[];
    selected=null;
    finished=false;
    diceBox.hidden=true;
    render();
    if (autoOpening) {
        rollButton.click();
    }
}
for(const p of [-1,1]){
    const e=document.getElementById('off-'+p);
    e.addEventListener('click',()=>{
        if(player===p)play('off');
    });
    e.addEventListener('dragover',ev=>{
        if(player===p&&legal().some(m=>m.from===selected&&m.to==='off'))ev.preventDefault();
    });
    e.addEventListener('drop',ev=>{
        ev.preventDefault();if(player===p)play('off');
    });
}
// Testaufstellung zum Herauswürfeln für beide Farben.
function testHome(color) {
    if (!testEnabled || matchWinner) return;
    if (!finished && !opening && !testMode && !window.confirm(translate('Laufende Partie ohne Wertung abbrechen?'))) return;
    reset(false);
    testMode = true;
    crawfordGame = false;
    opening = false;
    player = color;
    state.points.fill(0);

    // Beide Farben behalten jeweils 15 Steine.
    // Verteilung im Heimfeld: 3, 3, 3, 2, 2, 2.
    const counts = [3, 3, 3, 2, 2, 2];
    counts.forEach((count, i) => {
        state.points[i + 1] = count;
        state.points[24 - i] = -count;
    });

    setMessage(rollButton, 'Würfeln');
    render();
    setMessage(status, 'Testmodus: ' + name(player) + ' beginnt im Heimfeld – bitte würfeln.');
}

document.getElementById('test-white').addEventListener('click', () => testHome(1));
document.getElementById('test-black').addEventListener('click', () => testHome(-1));
sessionSelect.addEventListener('change',()=>{
    if(!finished && !opening && !window.confirm(translate('Laufende Partie ohne Wertung abbrechen?'))){sessionSelect.value=sessionMode;return;}
    sessionMode=sessionSelect.value;
    if(sessionMode==='endless') document.querySelector('input[name="game-mode"][value="both"]').checked=true;
    matchEnabled=sessionMode==='match';
    const next=BackgammonMatch.newMatch(Number(document.getElementById('match-length').value));
    Object.assign(score,next.score);
    ({matchWinner,crawfordUsed,matchLength}=next);
    renderScore();
    reset();
});
document.getElementById('reset-score').addEventListener('click', () => {
    if (!matchWinner && !window.confirm(translate('Neues Match beginnen? Der bisherige Punktestand geht verloren.'))) return;
    const next=BackgammonMatch.newMatch(Number(document.getElementById('match-length').value));
    Object.assign(score,next.score);
    ({matchWinner,crawfordUsed,matchLength}=next);
    renderScore();
    reset();
});
// Verdopplungsangebote und Antworten für Menschen und Bots.
function cubeContext(color){
 return {state,player:color,score,matchLength,matchEnabled,cubeValue};
}
function offerDouble(){
 if(!canDouble())return;
 window.clearTimeout(autoRollTimer);autoRollTimer=null;
 ({doublePending}=BackgammonMatch.offer({botsPaused,doublingEnabled,opening,awaitingFirstRoll,finished,doublePending,remaining,crawfordGame,cubeValue,cubeOwner,player}));
 logEvent(name(player)+' bietet Verdopplung auf '+(cubeValue*2)+' an.');
 render();setMessage(status,name(-player)+' muss über die Verdopplung entscheiden.');scheduleBot();
}
function resolveDouble(take){
 if(botsPaused||!doublePending||finished)return;
 if(!take){logEvent(name(-player)+' lehnt die Verdopplung ab.');finishGame({label:'Verdopplung abgelehnt',points:1});return;}
 ({cubeValue,cubeOwner,doublePending}=BackgammonMatch.accept({cubeValue,player}));
 logEvent(name(cubeOwner)+' nimmt an. Würfelwert: '+cubeValue+'.');
 render();setMessage(status,name(player)+' ist am Zug – bitte würfeln.');scheduleBot();
}
document.getElementById('double-offer').addEventListener('click',()=>{
    if(doublingEnabled && crawfordGame && !finished && !matchWinner){
        const notice=document.getElementById('crawford-notice');
        notice.hidden=!notice.hidden;
        return;
    }
    if(!isBotTurn())offerDouble();
});
document.getElementById('double-accept').addEventListener('click',()=>{if(!computerColor(-player))resolveDouble(true);});
document.getElementById('double-decline').addEventListener('click',()=>{if(!computerColor(-player))resolveDouble(false);});
document.getElementById('match-length').addEventListener('change', () => {
    matchLength = Number(document.getElementById('match-length').value);
    if(!finished&&cubeValue===1&&!doublePending)crawfordGame=BackgammonMatch.startGame({matchEnabled,doublingEnabled,crawfordUsed,score,matchLength}).crawfordGame;
    render();
});
document.getElementById('reset').addEventListener('click', () => {
    reset();
});
// Durchmesser der Spieleranzeige an das Spielfeld anpassen.
function syncActiveStoneSize() {
    const point = document.querySelector('#board .point');
    const stone = document.querySelector('#board .point .stone');
    const activeStone = document.getElementById('active-stone');
    if (!point) return;
    const diameter = stone ? stone.getBoundingClientRect().width : Math.min(58, point.clientWidth * 0.85);
    // Keep both stacks clear of the cube, including a full bar.
    for (const stack of board.querySelectorAll('.bar-stack')) {
        const count = stack.childElementCount;
        const size = Math.min(diameter, stack.clientWidth);
        const overlap = Math.min(0, (stack.clientHeight - count * size) / Math.max(1, count - 1));
        for (const checker of stack.children) {
            checker.style.width = checker.style.height = size + 'px';
            if (checker.previousElementSibling) {
                checker.style[stack === stack.parentElement.lastElementChild ? 'marginBottom' : 'marginTop'] = overlap + 'px';
            }
        }
        if (count > 1) stack.lastElementChild.dataset.total = count;
    }
    activeStone.style.width = diameter + 'px';
    activeStone.style.height = diameter + 'px';
}
// Spielstand lokal speichern, ohne eine Serverdatenbank zu benötigen.
const isolatedTest = window.parent !== window && new URLSearchParams(location.search).get('systemtest') === 'session';
const persistenceTestId = window.parent !== window ? new URLSearchParams(location.search).get('persistence-test') : null;
let storageKey = persistenceTestId && /^[a-z0-9-]{1,80}$/.test(persistenceTestId)
    ? 'backgammon:test:persistence:' + persistenceTestId
    : 'backgammon:game:1:' + location.pathname;
// Keep a separate save per home-page choice, including the previous single save.
const entryMode = window===window.top ? new URLSearchParams(location.search).get('play') : null;
const savePrefix = 'backgammon:game:1:' + new URL('index.php',location.href).pathname;
const directoryKey = 'backgammon:game:1:' + new URL('.',location.href).pathname;
if (entryMode && ['bot','both','human'].includes(entryMode)) {
    storageKey = savePrefix+':'+entryMode;
    try {
        if (!localStorage.getItem(storageKey)) {
            for (const key of [savePrefix,savePrefix+':bot-only',directoryKey,directoryKey+':bot-only']) {
                const previous=localStorage.getItem(key);
                if (previous && JSON.parse(previous).botSelected===entryMode) {
                    localStorage.setItem(storageKey,previous);
                    break;
                }
            }
        }
    } catch {}
}
function saveGame() {
    if (!state || isolatedTest) return;
    try {
        const activeMode = !botEnabled ? 'human' : bothBots ? 'both' : 'bot';
        if (entryMode && storageKey !== savePrefix+':'+activeMode) {
            const url = new URL(location.href);
            url.searchParams.set('play',activeMode);
            window.history.replaceState(window.history.state,'',url);
            storageKey = savePrefix+':'+activeMode;
        }
        localStorage.setItem(storageKey, JSON.stringify({
            state, player, remaining, selected, finished, faces, opening,
            snapshots, turn, awaitingFirstRoll, score, testMode, cubeValue,
            cubeOwner, doublePending, matchLength, matchWinner, crawfordUsed,
            crawfordGame, doublingEnabled, botEnabled, language, botColor,
            bothBots, botsPaused, sessionMode,
            botSelected: entryMode ? activeMode : (document.querySelector('input[name="game-mode"]:checked')?.value || 'bot'),
            autoRoll: autoRollTimer !== null,
            status: originalTexts.get(status) || status.textContent,
            history: Array.from(history.children, entry => originalTexts.get(entry) || entry.textContent)
        }));
    } catch (error) {
        console.warn('Spielstand konnte nicht gespeichert werden.', error);
    }
}
function validPosition(position) {
    return position && Array.isArray(position.points) &&
        position.points.length === 25 && position.points[0] === 0 &&
        position.points.every(Number.isInteger) &&
        [-1, 1].every(p => Number.isInteger(position.bar?.[p]) &&
            Number.isInteger(position.off?.[p]) && position.bar[p] >= 0 &&
            position.off[p] >= 0 && position.points.reduce((sum, n) =>
                sum + Math.max(0, n * p), 0) + position.bar[p] + position.off[p] === 15);
}
function restoreGame() {
    if(isolatedTest) return false;
    try {
        let saved = JSON.parse(localStorage.getItem(storageKey));
        // Preserve the two-player save while local multiplayer is disabled.
        if (saved?.botSelected === 'human' && !document.querySelector('input[name="game-mode"][value="human"]')) {
            storageKey += ':bot-only';
            saved = JSON.parse(localStorage.getItem(storageKey));
            if (saved?.botSelected === 'human') return false;
        }
        const validDice = a => Array.isArray(a) && a.every(n => Number.isInteger(n) && n >= 1 && n <= 6);
        if (!saved || !validPosition(saved.state) || ![-1, 1].includes(saved.player) ||
            !validDice(saved.faces) || saved.faces.length !== 2 ||
            !validDice(saved.remaining) || saved.remaining.length > 4 ||
            !Array.isArray(saved.snapshots) || !saved.snapshots.every(s => validPosition(s.state) && validDice(s.remaining)) ||
            !Array.isArray(saved.history) || !saved.score ||
            saved.botColor !== botColor) return false;
        // Bei geänderter Konfiguration keinen alten Matchzustand übernehmen.
        if ((typeof saved.doublingEnabled==='boolean' ? saved.doublingEnabled : false)!==doublingEnabled) return false;
        // Nur bekannte Spielmodi wiederherstellen.
        if (entryMode && saved.botSelected!==entryMode) return false;
        if (!['human','bot','both'].includes(saved.botSelected)) return false;
        ({state, player, remaining, selected, finished, faces, opening,
            snapshots, turn, awaitingFirstRoll, testMode, cubeValue, cubeOwner,
            doublePending, matchLength, matchWinner, crawfordUsed, crawfordGame,
            botEnabled, language} = saved);
        sessionMode = ['single','endless','match'].includes(saved.sessionMode) ? saved.sessionMode : (matchAvailable?'match':'single');
        if(!matchAvailable && sessionMode==='match') return false;
        matchEnabled=sessionMode==='match';
        sessionSelect.value=sessionMode;
        language = entryMode ? settings.language : (language === 'en' ? 'en' : 'de');
        score[1] = saved.score[1];
        score[-1] = saved.score[-1];
        
        bothBots = saved.bothBots === true;
        const restoredMode = saved.botSelected;
        botEnabled=restoredMode!=='human';
        bothBots=restoredMode==='both';
        document.querySelectorAll('input[name="game-mode"]').forEach(input => {
            input.checked = input.value === restoredMode;
        });
        document.getElementById('match-length').value = matchLength;
        if (languageSelect) languageSelect.value = language;
        applyLanguage();
        history.replaceChildren();
        saved.history.forEach(logEvent);
        renderScore();
        render();
        setMessage(rollButton, opening ? 'Eröffnungswurf' : 'Würfeln');
        setMessage(status, saved.status);
        if(finished && sessionMode==='endless' && bothBots && !testMode) scheduleEndless();
        if ((bothBots || saved.botsPaused) && !finished && !testMode) pauseBots();
        else if (doublePending || isBotTurn()) scheduleBot();
        else if (saved.autoRoll && (!doublingEnabled || testMode) && !finished && !doublePending && !remaining.length) {
            autoRollTimer = window.setTimeout(() => {
                autoRollTimer = null;
                if (!finished && !doublePending && !remaining.length && !botsPaused && !isBotTurn() && (!doublingEnabled || testMode)) rollButton.click();
            }, 0);
        }
        return true;
    } catch (error) {
        console.warn('Spielstand konnte nicht geladen werden.', error);
        return false;
    }
}
// Nach abgeschlossenen DOM-Änderungen den vollständigen Zustand sichern.
const persistenceObserver = new MutationObserver(saveGame);
document.getElementById('bot-select').addEventListener('change', () => {
    const mode = document.querySelector('input[name="game-mode"]:checked')?.value;
    if (botsPaused && !finished && !testMode && !doublePending) {
        bothBots = mode === 'both';
        botEnabled = mode !== 'human';
        
        selected = null;
        render();
        setMessage(status, language === 'en' ? 'Game paused.' : 'Partie pausiert.');
    } else if (!finished && !testMode) {
        const currentMode = !botEnabled ? 'human' : bothBots ? 'both' : 'bot';
        document.querySelectorAll('input[name="game-mode"]').forEach(input => {
            input.checked = input.value === currentMode;
        });
        if (!botsPaused) setMessage(status, language === 'en' ? 'Pause the game before changing mode.' : 'Bitte Partie vor dem Moduswechsel pausieren.');
    }
    saveGame();
});
window.addEventListener('pagehide', saveGame);
const boardSizeObserver = new ResizeObserver(syncActiveStoneSize);
boardSizeObserver.observe(document.getElementById('board'));
if (!restoreGame()) {
    const mode = document.querySelector('input[name="game-mode"]:checked')?.value;
    reset(mode !== 'both' || entryMode==='both');
    if (bothBots && entryMode!=='both') pauseBots();
}
persistenceObserver.observe(document.querySelector('main'), {childList: true, subtree: true, characterData: true});
saveGame();
