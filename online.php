<?php $config=require __DIR__.'/config.php'; ?>
<!doctype html>
<html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Backgammon 2 · Online</title><link rel="stylesheet" href="online/game.css?v=4033">
<script data-lobby="<?= htmlspecialchars(json_encode($config['online_lobby']),ENT_QUOTES,'UTF-8') ?>" src="online/presence.js?v=4033" defer></script>
<script src="online/calls.js?v=4033" defer></script>
<script src="online/game.js?v=4033" defer></script></head>
<body><main>
<header><a href="index.php" id="home"></a><strong>Backgammon 2 · Online</strong><div class="row"><button id="sound" aria-pressed="true"></button><button id="lang">EN</button></div></header>
<p id="error" role="alert"></p>

<section id="waiting" hidden><h1 data-t="Warte auf Mitspieler …|Waiting for another player …"></h1><p id="waitingInfo"></p><button id="cancel" data-t="Angebot zurückziehen|Withdraw offer"></button></section>
<div id="room" hidden>
<section class="table">
<div class="row game-info">
    <div class="row turn-info"><strong id="identity"></strong><strong id="status" aria-live="polite"></strong><span id="dice"></span></div>
    <div class="row match-info"><span id="score"></span><span id="cube"></span></div>
</div>
<div class="board-wrap">
<div id="board"></div>
<div id="doubleOffer" hidden role="dialog" aria-labelledby="doubleTitle" aria-describedby="doubleInfo" aria-live="polite">
    <h2 id="doubleTitle"></h2>
    <p id="doubleInfo"></p>
    <div id="doubleChoices" class="row"></div>
</div>
</div>
<div id="controls" class="row"></div>
<div id="result" hidden role="dialog" aria-labelledby="outcome" aria-describedby="summary" aria-live="polite"><h2 id="outcome"></h2><p id="summary"></p><div class="row" id="choices"></div></div>
</section>
<section class="side"><div class="row"><h2 style="margin:0 auto 0 0" data-t="Spielchat|Game chat"></h2></div>
<p id="connection"></p>
<button id="textChat" type="button" aria-controls="chatBox" aria-expanded="false" data-t="Textchat|Text chat"></button>
<div id="calls" hidden>
<div id="callChoice" class="row"><button id="videoCall" class="gold" data-t="Videochat|Video call"></button><button id="voiceCall" data-t="Sprachchat|Voice call"></button></div>
<div id="screens" hidden><video id="peerVideo" autoplay playsinline hidden></video><video id="selfVideo" muted autoplay playsinline></video></div>
<p id="callNote" role="status"></p>
<div class="row" id="callButtons">
<button id="playCall" hidden data-t="Ton starten|Play audio"></button>
<button id="muteCall" hidden></button><button id="cameraCall" hidden></button>
<button id="hangup" hidden data-t="Auflegen|Hang up"></button>
</div>
<dialog id="incomingCall" aria-labelledby="callTitle">
<h2 id="callTitle"></h2><p id="callPrivacy"></p>
<div class="row"><button id="acceptCall" class="gold" data-t="Annehmen|Accept"></button><button id="declineCall" autofocus data-t="Ablehnen|Decline"></button></div>
</dialog>
</div>
<div id="chatBox" hidden>
<button type="button" id="readChat" style="font-size:13px;padding:6px 8px"></button>
<small id="speechNotice" role="status"></small>
<div id="chat" role="log"></div><div id="smiles"></div>
<form id="send"><input id="message" aria-label="Chat" maxlength="240" autocomplete="off" required><button data-t="Senden|Send"></button></form>
</div>
<p class="muted" data-t="Stein und Ziel anklicken. Zum Ausspielen den Stein doppelt anklicken oder die eigene Ablage wählen. Wer höher würfelt, zieht mit beiden Würfeln.|Click a checker, then its destination. Double-click a checker or select your tray to bear off. The higher die starts using the opening roll."></p>
<button id="back" data-t="Startseite|Home"></button></section>
</div><footer>Backgammon 2 · 0.4.0-dev.33</footer></main></body></html>