<?php
$config=require __DIR__.'/config.php';
if (empty($config['video_test_enabled'])) {http_response_code(404);exit;}
header('Cache-Control: no-store');
header('Referrer-Policy: no-referrer');
header('X-Frame-Options: DENY');
header('Permissions-Policy: camera=(self), microphone=(self)');
$en=($_GET['lang']??$config['language'])==='en';
function tr($de,$english){global $en;return $en?$english:$de;}
?>
<!doctype html>
<html lang="<?=tr('de','en')?>"><head><link rel="icon" type="image/svg+xml" sizes="any" href="favicon.svg">
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Backgammon 2 · Videochat</title>
<link rel="stylesheet" href="online/video.css?v=4031">
<script defer src="online/video.js?v=4031" data-stun="<?=htmlspecialchars($config['video_test_stun']??'',ENT_QUOTES,'UTF-8')?>"></script>
</head><body><main>
<header><a href="index.php">← Backgammon 2</a><a id="language" href="?lang=<?=tr('en','de')?>"><?=tr('English','Deutsch')?></a></header>
<h1><?=tr('Videochat testen','Test video chat')?></h1>
<p id="status" role="status"></p>
<dialog id="approval" aria-labelledby="approvalTitle" aria-describedby="approvalText">
<strong>Backgammon 2 · Videochat</strong>
<h2 id="approvalTitle"><?=tr('Gast zulassen?','Allow guest?')?></h2>
<p id="approvalText"></p>
<div class="actions">
<button type="button" class="gold" id="accept"><?=tr('Zustimmen','Accept')?></button>
<button type="button" id="decline" autofocus><?=tr('Ablehnen','Decline')?></button>
</div>
</dialog>
<section>
<figure><video id="selfView" autoplay muted playsinline></video><figcaption><?=tr('Du','You')?></figcaption></figure>
<figure><video id="peerView" autoplay playsinline></video><figcaption><?=tr('Gegenüber','Guest')?></figcaption></figure>
</section>
<div class="actions">
<button class="gold" id="receive" hidden><?=tr('Nur empfangen','Receive only')?></button>
<button id="listen" hidden></button>
<button class="gold" id="start"></button>
<button id="play" hidden><?=tr('Wiedergabe starten','Start playback')?></button>
<button id="mic" hidden></button><button id="cam" hidden></button>
<button id="end" hidden><?=tr('Beenden','End call')?></button>
</div>
<div id="invite" hidden>
<label for="link"><?=tr('Privater Einladungslink · 10 Minuten gültig','Private invitation link · Valid for 10 minutes')?></label>
<div class="actions"><input id="link" readonly><button id="copy"><?=tr('Link kopieren','Copy link')?></button><a id="second" target="_blank" rel="noopener noreferrer" hidden><?=tr('Zweiten Tab öffnen','Open second tab')?></a></div>
</div>
<aside>
<strong><?=tr('Direktverbindung für zwei Personen','Direct connection for two people')?></strong>
<p id="hint"></p>
<p><?=tr('Nur mit vertrauten Personen teilen. Die Gegenseite kann deine IP-Adresse sehen. Diese Seite zeichnet nichts auf. Kopfhörer vermeiden Rückkopplungen.','Share only with someone you trust. Your peer may see your IP address. This page does not record. Use headphones to avoid feedback.')?></p>
</aside>
</main></body></html>