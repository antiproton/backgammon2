<?php
declare(strict_types=1);
if (!isset($config,$language)) {http_response_code(404);exit;}
$t=static fn($de,$en)=>$language==='de'?$de:$en;
$human=$t('Mensch','Human');
$modes=[
 ['both','bot','bot','Bot vs. Bot',$t('Zwei Bots spielen gegeneinander. Wähle die Stärke für jede Farbe.','Watch two bots play. Choose a level for each side.'),$t('Zuschauen','Watch game')],
 ['bot','person','bot',"$human vs. Bot",$t('Spiele gegen den Bot und wähle aus sieben Spielstärken.','Play against the bot at one of seven difficulty levels.'),$t('Selbst spielen','Play now')],
 ['online','person','person',"$human vs. $human",$t('Spiele online mit Text-, Sprach- oder Videochat.','Play online with text, voice or video chat.'),$t('Spiel anbieten','Offer a game')]
];
$tools=[
 ['turnier.php',$t('Backgammon-Turnier','Tournament')],['adaptive.php#memory',$t('Bot-Speicher','Bot memory')],
 ['adaptive.php',$t('Bot-Training','Bot training')],['matrix.php',$t('Spielstärkematrix','Strength matrix')],
 ['benchmark.php','Benchmark'],['systemtests.php',$t('Systemtests','System tests')]
];
if (!empty($config['video_test_enabled'])) $tools[]=['video-test.php',$t('Videochat testen','Test video chat')];
?>
<!doctype html>
<html lang="<?= $language ?>"><head><link rel="icon" type="image/svg+xml" sizes="any" href="favicon.svg">
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Online Backgammon</title>
<link rel="stylesheet" href="css/offers.css?v=4041-2">
<link rel="stylesheet" href="css/home.css?v=4041-2">
</head><body>
<svg width="0" height="0" class="symbols" aria-hidden="true">
<defs>
<g id="bot" stroke="currentColor" fill="none" stroke-width="2.2" stroke-linecap="round">
<rect x="-14" y="-9" width="28" height="21" rx="6"/><path d="M0 -9v-6m-18 13v7m36-7v7m-23-4v3M5 1v3"/>
<circle cy="-16" r="2" fill="currentColor"/></g>
<g id="person" fill="currentColor"><circle cy="-7" r="7"/><path d="M-14 12C-14 -3 14 -3 14 12Q0 17 -14 12"/></g>
</defs></svg>
<header><nav class="wrap">
<a class="brand" href="index.php"><svg width="36" height="34" viewBox="0 0 36 34" aria-hidden="true"><rect width="36" height="34" rx="7" fill="#efbf72"/><path d="M5 5h8L9 29zm18 0h8l-4 24zM14 29h8L18 5z" fill="#123d32"/></svg>Online Backgammon</a>
<a href="#modes"><?= $t('Spielmodi','Game modes') ?></a>
<a href="turnier.php"><?= $t('Turnier','Tournament') ?></a>
<a href="#guide"><?= $t('Kurzanleitung','Quick guide') ?></a>
<a href="#tools"><?= $t('Werkzeuge','Tools') ?></a>
<?php if($config['language_switch_enabled']): ?>
<div class="langs"><?php foreach(['de','en'] as $lang): ?><a href="?lang=<?= $lang ?>" <?= $language===$lang?'aria-current="true"':'' ?>><?= strtoupper($lang) ?></a><?php endforeach; ?></div>
<?php endif; ?>
</nav></header>
<main>
<div class="hero"><div class="wrap lead">
<div class="intro">
<h1><?= $t('Eine Runde','A game of') ?><br><em>Backgammon?</em></h1>
<p><?= $t('Spiele mit Freunden, fordere den Bot heraus oder schau zwei Bots beim Spielen zu.','Play with friends, challenge the bot or watch two bots face off.') ?></p>
<div class="lobby-strip"><?php require __DIR__.'/offers.php'; ?></div>
</div>
<div class="art"><?php require __DIR__.'/board-art.php'; ?></div>
</div></div>
<section class="wrap modes" id="modes">
<div class="heading"><h2><?= $t('Spielmodus wählen','Choose a game mode') ?></h2></div>
<div class="grid">
<?php foreach($modes as [$playMode,$left,$right,$title,$desc,$action]):
$online=$playMode==='online'; $tag=$online?'button':'a'; ?>
<<?= $tag ?> class="mode" <?= $online?'id="online-mode" type="button" disabled':'href="index.php?play='.$playMode.'"' ?>>
<span class="mode-top">
<svg viewBox="0 0 148 72" width="148" height="72" aria-hidden="true">
<?php foreach([[$left,34,'ivory'],[$right,114,'onyx']] as [$type,$x,$tone]): ?>
<g transform="translate(<?= $x ?> 34)" class="<?= $tone ?>">
<circle cy="4" r="30" fill="var(--edge)"/><circle r="30" fill="var(--disc)" stroke="var(--edge)"/>
<circle r="25" fill="none" stroke="var(--edge)" opacity=".7"/><use href="#<?= $type ?>"/></g>
<?php endforeach; ?>
<path d="m70 32 8 8m0-8-8 8" stroke="#ad8050" stroke-width="2" stroke-linecap="round"/>
</svg>
<span class="tag"><?= $online?'Online':$t('Lokal','Local') ?></span>
</span>
<strong><?= $title ?></strong><span class="desc"><?= $desc ?></span>
<span class="action"><span <?= $online?'id="online-action"':'' ?>><?= $action ?></span><span aria-hidden="true">→</span></span>
</<?= $tag ?>>
<?php endforeach; ?>
</div>
<?php if(!empty($config['local_human_enabled'])): ?><a class="local" href="?play=human"><?= $t('Zu zweit an einem Gerät spielen','Play on one device') ?> →</a><?php endif; ?>
</section>
<section class="wrap extras">
<details id="guide"><summary><?= $t('Kurzanleitung','Quick guide') ?></summary>
<p><?= $t('Bringe alle 15 Steine ins eigene Heimfeld und spiele sie aus. Wer zuerst alle Steine ausgespielt hat, gewinnt.','Move all 15 checkers into your home board and bear them off. The first player to bear off all checkers wins.') ?></p>
<p><?= $t('Klicke einen Stein und dann ein markiertes Ziel an. Jeder Würfel zählt einzeln. Bei einem Pasch ziehst du viermal. Geschlagene Steine müssen zuerst zurück aufs Brett.','Select a checker, then a highlighted destination. Use each die separately. Doubles give four moves. Re-enter checkers from the bar first.') ?></p>
<p><?= $t('Online kannst du ein Angebot mit deinem Namen und einem Matchziel erstellen oder unter „Wartende Spieler“ einer Partie beitreten.','Offer an online game with your name and match target or join a game under “Waiting players”.') ?></p></details>
<details id="tools"><summary><?= $t('Werkzeuge','Tools') ?></summary><div class="links">
<?php foreach($tools as [$url,$label]): ?><a href="<?= $url ?>"><?= $label ?> ↗</a><?php endforeach; ?>
</div></details>
</section>
</main>
<footer class="wrap"><span>Online Backgammon · 0.4.0-dev.41</span><span>ChatGPT / Dr. R. Urban</span></footer>
<script>
function expandSection(){
 const target=document.getElementById(location.hash.slice(1));
 if(target instanceof HTMLDetailsElement)target.open=true;
}
window.addEventListener('hashchange',expandSection);
document.querySelectorAll('nav a[href^="#"]').forEach(link=>link.addEventListener('click',()=>{
 const target=document.getElementById(link.hash.slice(1));
 if(target instanceof HTMLDetailsElement)target.open=true;
}));
expandSection();
</script>
</body></html>