<?php
/**
 * ============================================================
 * Projekt:           Backgammon 2
 * Datei:             index.php
 * Version:           0.4.0-dev.36
 *
 * Ersteller:         ChatGPT / Dr. R. Urban
 * Erstellt am:       10.12.2026
 * Letzte Änderung:   11.12.2026
 * Copyright:         (c) 2026 Dr. R. Urban
 * Lizenz:            MIT
 *
 * Beschreibung:
 * Hauptseite des Backgammon 2-Spiels.
 *
 * Voraussetzungen:
 * PHP >= 8.0
 *
 * Repository:
 * https://github.com/antiproton/backgammon2
 * ============================================================
 */
declare(strict_types=1);
$config = require __DIR__ . '/config.php';
$backgroundColor = (int) ($config['background_color'] ?? 2);
if (!in_array($backgroundColor, [1, 2, 3, 4], true)) {
    $backgroundColor = 2;
}
$language = ($config['language'] ?? 'de') === 'en' ? 'en' : 'de';
$languages = [
    'de' => require __DIR__ . '/languages/de.php',
    'en' => require __DIR__ . '/languages/en.php',
];
?>
<!DOCTYPE html>
<html lang="<?= $language ?>">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <title>Backgammon 2</title>
        <link rel="stylesheet" href="css/style.css?v=0.4.0-dev.36">
        <script src="core/rules.js?v=0.4.0-dev.36" defer></script>
        <script src="js/engine.js?v=0.3.0-dev.7-f1" defer></script>
        <script src="core/engines.js?v=0.4.0-dev.36" defer></script>
        <script src="core/match.js?v=0.4.0-dev.36" defer></script>
        <script src="core/cube-bot.js?v=0.4.0-dev.36" defer></script>
        <script src="js/bot-elo-store.js?v=12" defer></script><script src="js/backgammon.js?v=0.4.0-dev.36" defer>
        </script>
    </head>
    <body class="background-<?= $backgroundColor ?>">
        <main data-bot-elo="<?= htmlspecialchars(json_encode($config['bot_elo'] ?? []), ENT_QUOTES, 'UTF-8') ?>" data-bot-level-black="<?= (int) ($config['bot_level_black'] ?? $config['bot_level'] ?? 3) ?>" data-bot-level-white="<?= (int) ($config['bot_level_white'] ?? $config['bot_level'] ?? 3) ?>" data-player-name="<?= htmlspecialchars((string) ($config['player_name'] ?? ''), ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8') ?>" data-bot-color="<?= ($config['bot_color'] ?? 'black') === 'white' ? 'white' : 'black' ?>" data-bot-level="<?= (int) ($config['bot_level'] ?? 3) ?>" data-bot-delay="<?= (int) ($config['bot_delay'] ?? 2500) ?>" data-language="<?= $language ?>" data-roll-button-enabled="<?= ($config['roll_button_enabled'] ?? true) ? '1' : '0' ?>" data-undo-button-enabled="<?= ($config['undo_button_enabled'] ?? true) ? '1' : '0' ?>" data-test-enabled="<?= $config['test_enabled'] ? '1' : '0' ?>" data-history-enabled="<?= $config['history_enabled'] ? '1' : '0' ?>" data-match-enabled="<?= $config['match_enabled'] ? '1' : '0' ?>" data-doubling-enabled="<?= $config['doubling_enabled'] ? '1' : '0' ?>">
            <?php if ($config['title_enabled'] ?? true): ?>
                <header>
                    <h1>Backgammon 2</h1>
                </header>
            <?php endif; ?>
            <div class="lobby-strip">
                <button type="button" id="make-offer" disabled aria-haspopup="dialog"><span lang="de">Online-Spielangebot machen</span><span lang="en">Create online game offer</span></button>
                <span id="offer-status" role="status" hidden></span>
                <a href="online.php" id="resume-online" hidden><span lang="de">Online-Partie öffnen</span><span lang="en">Resume online game</span></a>
                <dialog id="offer-dialog" aria-labelledby="offer-title">
                    <form id="offer-form">
                        <small><span lang="de">Mensch vs. Mensch</span><span lang="en">Human vs. Human</span></small>
                        <h2 id="offer-title"><span lang="de">Spielangebot machen</span><span lang="en">Create game offer</span></h2>
                        <label for="offer-target"><span lang="de">Spielmodus</span><span lang="en">Game type</span></label>
                        <select id="offer-target" autofocus required></select>
                        <label for="offer-name"><span lang="de">Dein Name (optional)</span><span lang="en">Your name (optional)</span></label>
                        <input id="offer-name" type="text" maxlength="24" autocomplete="off" aria-describedby="offer-name-info">
                        <small id="offer-name-info"><span lang="de">Im Angebot öffentlich sichtbar · max. 24 Zeichen</span><span lang="en">Public on your offer · up to 24 characters</span></small>
                        <p id="offer-info"></p>
                        <p id="offer-error" role="alert"></p>
                        <div class="offer-actions">
                            <button type="button" id="cancel-offer"><span lang="de">Abbrechen</span><span lang="en">Cancel</span></button>
                            <button type="submit" id="publish-offer"><span lang="de">Spiel anbieten</span><span lang="en">Publish offer</span></button>
                        </div>
                    </form>
                </dialog>
                <dialog id="incoming-offers" aria-labelledby="incoming-title">
                    <small><span lang="de">Mensch vs. Mensch</span><span lang="en">Human vs. Human</span></small>
                    <h2 id="incoming-title"><span lang="de">Offene Spielangebote</span><span lang="en">Open game offers</span></h2>
                    <label for="join-name"><span lang="de">Dein Name (optional)</span><span lang="en">Your name (optional)</span></label>
                    <input id="join-name" type="text" maxlength="24" autocomplete="off" aria-describedby="join-name-info">
                    <small id="join-name-info"><span lang="de">Für dein Gegenüber sichtbar · max. 24 Zeichen</span><span lang="en">Visible to your opponent · up to 24 characters</span></small>
                    <div id="offer-list"></div>
                    <form method="dialog" class="offer-actions">
                        <button type="submit" autofocus><span lang="de">Schließen</span><span lang="en">Close</span></button>
                    </form>
                </dialog>
                <div id="online-counts">
                    <span><span lang="de">Spieler online</span><span lang="en">Players online</span> <b id="online-users">–</b></span>
                    <span><span lang="de">Aktive Partien</span><span lang="en">Active games</span> <b id="online-active">–</b></span>
                    <div class="offer-picker">
                        <button type="button" id="open-offers" aria-controls="incoming-offers" aria-haspopup="dialog" disabled><span lang="de">Wartende Spieler</span><span lang="en">Waiting players</span> <b id="online-waiting">–</b> <span id="offer-action"></span></button>
                    </div>
                </div>
                <script data-lobby="<?= htmlspecialchars(json_encode($config['online_lobby']),ENT_QUOTES,'UTF-8') ?>" src="online/presence.js?v=4036" defer></script>
            <?php if ($config['language_switch_enabled'] ?? false): ?>
                <div class="language-switch"><label for="language-select">Deutsch / English</label> <select id="language-select"><option value="de">Deutsch</option><option value="en">English</option></select></div>
            <?php endif; ?>
            </div>
            <div class="game-frame">
            <section class="scoreboard" aria-label="Punktestand">
                <label for="session-mode">Spielmodus:</label>
                <select id="session-mode">
                    <option value="single">Einzelpartie</option>
                    <option value="match" selected>Match</option>
                    <option value="endless">Endlosspiel (Bot vs. Bot)</option>
                </select>
                <span class="match-only">Weiß: <strong id="score-white">0</strong></span>
                <span class="match-only">Schwarz: <strong id="score-black">0</strong></span>
                <label class="match-only" for="match-length">Matchziel:</label>
                <select class="match-only" id="match-length">
                    <option>3</option>
                    <option selected>5</option>
                    <option>7</option>
                    <option>9</option>
                    <option>11</option>
                    <option>15</option>
                </select>
                <button class="match-only" id="reset-score">Neues Match</button>
                <span id="match-status" aria-live="polite"></span>
                
            </section>
            
            <div class="game">
                <aside class="tray">
                    <div class="off-zone" id="off--1">
                        <span>Schwarz</span>
                        <span class="computer-label" id="computer-black" hidden>
                            <span class="bot-icon"><svg aria-hidden="true" viewBox="0 0 32 26" width="30" height="24" fill="none" stroke="currentColor" stroke-width="2">
                                <path d="M16 3v5M3 13v6m26-6v6"/><circle cx="16" cy="3" r="2" fill="currentColor"/>
                                <rect x="6" y="8" width="20" height="16" rx="5" fill="#263544"/>
                                <path d="M12 13v3m8-3v3m-7 4h6" stroke-linecap="round"/>
                            </svg><span class="bot-level"></span></span>
                            <span class="bot-elo"></span>
                        </span>
                        <span class="computer-label" id="human-black">Spieler</span>
                        <div class="off-stones" aria-hidden="true"></div>
                        <div class="tray-counts">
                            <span class="off-count">0 / 15</span>
                            <span class="pip-count"></span>
                        </div>
                        <div class="cube-slot" id="cube-black"></div>
                    </div>
                    <div class="off-zone" id="off-1">
                        <span>Weiß</span>
                        <span class="computer-label" id="computer-white" hidden>
                            <span class="bot-icon"><svg aria-hidden="true" viewBox="0 0 32 26" width="30" height="24" fill="none" stroke="currentColor" stroke-width="2">
                                <path d="M16 3v5M3 13v6m26-6v6"/><circle cx="16" cy="3" r="2" fill="currentColor"/>
                                <rect x="6" y="8" width="20" height="16" rx="5" fill="#263544"/>
                                <path d="M12 13v3m8-3v3m-7 4h6" stroke-linecap="round"/>
                            </svg><span class="bot-level"></span></span>
                            <span class="bot-elo"></span>
                        </span>
                        <span class="computer-label" id="human-white">Spieler</span>
                        <div class="off-stones" aria-hidden="true"></div>
                        <div class="tray-counts">
                            <span class="off-count">0 / 15</span>
                            <span class="pip-count"></span>
                        </div>
                        <div class="cube-slot" id="cube-white"></div>
                    </div>
                </aside>
                <div id="board" class="board" aria-label="Backgammon-Spielfeld"><div id="cube-center" class="cube-center"></div><p id="status" aria-live="polite">Bitte Eröffnungswurf durchführen.</p><div id="cube-dialog" class="cube-dialog" role="group" aria-label="Verdopplungsangebot" hidden><strong id="double-title">Verdopplungsangebot</strong><span id="double-question" aria-live="polite"></span><div class="cube-dialog-actions"><button id="double-accept" hidden>Annehmen</button><button id="double-decline" hidden>Ablehnen</button></div></div>
                    <div class="cube-track" id="cube-track" data-owner="0"><div id="crawford-notice" role="status" hidden></div><button type="button" id="double-offer" class="cube-value" aria-label="Verdoppeln" disabled><span id="cube-value">1</span></button></div>
                    <div id="dice" hidden aria-live="polite">
                        <span class="die">–</span>
                        <span class="die">–</span>
                    </div>
                </div>
                <aside class="turn-panel">
                    <button id="reset">Neue Partie</button>
                    <div class="bot-option mode-options" id="bot-select" role="group" aria-label="Spielmodus">
                        <?php if ($config['local_human_enabled'] ?? false): ?>
                        <label><input type="radio" name="game-mode" value="human"> <span>Mensch vs. Mensch</span></label>
                        <?php endif; ?>
                        <label><input type="radio" name="game-mode" value="bot" checked> <span>vs. Bot</span></label>
                        <label><input type="radio" name="game-mode" value="both"> <span>Bot vs. Bot</span></label>
                    </div>
                    
                    <div class="turn-status-frame">
                        <span>Am Zug</span>
                        <div id="active-stone" class="turn-stone" hidden></div>
                        <p id="active-player" aria-live="polite">Spielbeginn</p>
                        <p id="opening-hint" hidden>Bitte auf die Würfel klicken.</p>
                    </div>
                </aside>
            </div>
            <div class="wood-bottom"><p style="text-align:center"><a href="turnier.php" style="color:inherit">Backgammon-Turnier</a> &nbsp;|&nbsp; <a href="adaptive.php#memory" style="color:inherit">Bot-Speicher</a> &nbsp;|&nbsp; <a href="systemtests.php" style="color:inherit">Systemtests</a></p>
            <footer>Version 0.4.0-dev.36 · Lokales Spiel · Ersteller: ChatGPT / Dr. R. Urban</footer></div>
            </div>
            <section class="controls">
                <button id="roll">Würfeln</button>
                <button id="undo" disabled>Rückgängig</button>
            </section>
            <section class="test-controls" aria-label="Testmodus">
                <strong>Testmodus</strong>
                <button id="test-white">Test: Weiß im Heimfeld</button>
                <button id="test-black">Test: Schwarz im Heimfeld</button>
            </section>
            <section class="history">
                <h2>Spielzugprotokoll</h2>
                <ol id="history"></ol>
            </section>
            
        </main>
        <script id="language-data" type="application/json"><?= json_encode($languages, JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT | JSON_UNESCAPED_UNICODE) ?></script>
    </body>
</html>
