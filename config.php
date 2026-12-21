<?php
/**
 * ============================================================
 * Projekt:           Backgammon 2
 * Datei:             config.php
 * Version:           0.3.0-dev.12
 *
 * Ersteller:         ChatGPT / Dr. R. Urban
 * Erstellt am:       10.12.2026
 * Letzte Änderung:   11.12.2026
 * Copyright:         (c) 2026 Dr. R. Urban
 * Lizenz:            MIT
 *
 * Beschreibung:
 * Zentrale Konfiguration der Spielfunktionen.
 *
 * Voraussetzungen:
 * PHP >= 8.0
 *
 * Repository:
 * https://github.com/antiproton/backgammon2
 * ============================================================
 */
declare(strict_types=1);

return [
    // Matchsystem aktivieren.
    'match_enabled' => true,

    // Verdopplungswürfel aktivieren.
    // Verdopplungswürfel für alle Spielmodi aktivieren (true/false).
    'doubling_enabled' => true,

    // Testmodus aktivieren.
    'test_enabled' => false,

    // Spielzugprotokoll aktivieren.
    'history_enabled' => false,

    // Schaltfläche Würfeln anzeigen.
    'roll_button_enabled' => false,

    // Schaltfläche Rückgängig aktivieren.
    'undo_button_enabled' => false,

    // Überschrift Backgammon anzeigen.
    'title_enabled' => false,

    // Hintergrundfarbe: 1 = Grün, 2 = Braun, 3 = Blau, 4 = Anthrazit.
    'background_color' => 1,

    // Sprache: de = Deutsch, en = Englisch.
    'language' => 'de',

    // Sprachumschalter anzeigen.
    'language_switch_enabled' => true,

    // Computergegner (Verdopplung im Bot-Modus vorerst deaktiviert).
    'bot_engine' => 'internal',
    'bot_color' => 'black',
    // Optionaler Name des menschlichen Spielers.
    'player_name' => '',
    // Bot-Stufen 1 bis 7; 6 und 7 benötigen mehr Rechenzeit.
    // Vorläufige Elo je Stufe / Provisional Elo by level (1–7)
    'bot_elo' => [1000, 1200, 1400, 1600, 1800, 2000, 2200],
    'bot_level' => 3,
    // Spielstärke je Farbe: 1 bis 7.
    'bot_level_black' => 6,
    'bot_level_white' => 3,
    'bot_delay' => 2500,
];
