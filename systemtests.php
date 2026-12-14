<?php
/**
 * Backgammon 2 – Systemtests
 * Version: 0.3.0-dev.6
 * Erstellt: 2026-12-13
 * Ersteller: ChatGPT / Dr. R. Urban
 */
$labels = [
    'ui-tests.php' => 'Automatische Oberflächenprüfung',
    'checker-tests.php' => 'Automatische Zuganzeigeprüfung',
    'bot-tests.php' => 'Automatische Bot-Steuerungsprüfung',
    'persistence-tests.php' => 'Automatische Spielstandprüfung',
    'session-tests.php' => 'Automatische Spielmodusprüfung',
    'rules-tests.php' => 'Spielregeln',
    'dice-tests.php' => 'Würfel',
    'engine-tests.php' => 'Engine-Regression',
    'hit-tests.php' => 'Trefferwahrscheinlichkeit',
    'tray-tests.php' => 'Steinablage',
    'match-tests.php' => 'Matchsystem',
    'match-integration.php' => 'Match-Integration',
    'match-simulation.php' => 'Matchsimulation',
    'cube-tests.php' => 'Verdopplungswürfel',
    'cube-bot-tests.php' => 'Bot-Verdopplung',
    'cube-simulation.php' => 'Verdopplungssimulation',
    'crawford-tests.php' => 'Crawford-Regel',
];
$files = glob(__DIR__ . '/tests/*.php') ?: [];
sort($files);
function esc($value) { return htmlspecialchars($value, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8'); }
?>
<!DOCTYPE html>
<html lang="de">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Backgammon 2 – Systemtests</title>
<style>
body{font:16px/1.5 system-ui,sans-serif;background:#f5eee4;color:#392619;margin:0}
main{max-width:780px;margin:2rem auto;padding:1.5rem}
a{color:#75451f} li{padding:.45rem 0} section{background:#fffaf3;border:1px solid #d5bda2;border-radius:8px;padding:1rem 1.5rem;margin:1rem 0} footer{font-size:.85rem}
</style>
</head>
<body><main>
<a href="index.php">Zurück zum Spiel</a>
<h1>Backgammon 2 – Systemtests</h1>
<p>Alle vorhandenen PHP-Testseiten. Die Tests werden einzeln geöffnet, nicht automatisch ausgeführt.</p>
<section><h2>Testprogramme</h2><ul>
<?php foreach ($files as $file): $name = basename($file); ?>
<li><a href="tests/<?= esc(rawurlencode($name)) ?>"><?= esc($labels[$name] ?? $name) ?></a> <small>(<?= esc($name) ?>)</small></li>
<?php endforeach; ?>
</ul></section>
<section><h2>Weitere Prüfwerkzeuge</h2><ul>
<li><a href="benchmark.php">Benchmark</a></li>
<li><a href="matrix.php">Spielstärkematrix</a></li>
<li><a href="turnier.php">Backgammon-Turnier</a></li>
</ul></section>
<footer>Version 0.3.0-dev.6 · Ersteller: ChatGPT / Dr. R. Urban</footer>
</main></body></html>
