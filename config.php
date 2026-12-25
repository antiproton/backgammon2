<?php
/**
 * ============================================================
 * Projekt:           Backgammon 2
 * Datei:             config.php
 * Version:           0.4.0-dev.33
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

// Online-Lobby / Online lobby
$lobby = [
    'order' => 'oldest',          // oldest = älteste zuerst, newest = neueste zuerst
    // Chat vorlesen / Read incoming chat aloud
    'chat_speech' => true,
    // Sprach- und Videochat während der Partie / In-game calls
    'calls_enabled' => true,
    'call_timeout' => 60,
    'call_stun' => 'stun:stun.l.google.com:19302', // '' disables external STUN
    'chat_speech_rate' => 1.0,    // 0.1–10
    'chat_speech_volume' => 1.0,  // 0–1
    'show_wait' => true,          // Wartezeit anzeigen / show waiting time
    'auto_show_offers' => true,   // Neue Angebote anzeigen / show incoming offers
    'direct_join' => false,        // Einzelangebot direkt öffnen / open a single offer directly
    'offer_seconds' => 3600,      // Lebensdauer ab Erstellung / offer lifetime
    'offline_seconds' => 30,      // Ohne Kontakt ausblenden / hide offline players
    'idle_seconds' => 3600,       // Spiel und Chat bei Inaktivität löschen / game and chat expiry
    'home_ms' => 5000,            // Startseite / home page refresh
    'lobby_ms' => 1250,           // Lobby und Warteraum / lobby and waiting room
    'game_ms' => 1250,            // Laufende Partie / game refresh
    'targets' => [1,3,5,7,9,11],  // 1 = Einzelpartie / single game
];
foreach (['offer_seconds','offline_seconds','idle_seconds'] as $setting) {
    if (!is_int($lobby[$setting]) || $lobby[$setting]<1) throw new InvalidArgumentException($setting);
}
foreach (['home_ms','lobby_ms','game_ms'] as $setting) {
    if (!is_int($lobby[$setting]) || $lobby[$setting]<250 || $lobby[$setting]>=$lobby['offline_seconds']*1000)
        throw new InvalidArgumentException($setting);
}
if (!in_array($lobby['order'],['oldest','newest'],true)) throw new InvalidArgumentException('order');
if (!$lobby['targets']) throw new InvalidArgumentException('targets');
foreach ($lobby['targets'] as $goal) {
    if (!is_int($goal)||$goal<1||$goal>99) throw new InvalidArgumentException('targets');
}
$lobby['targets']=array_values(array_unique($lobby['targets']));

return [
    // Separate WebRTC test page / Separate WebRTC-Testseite
    'video_test_enabled' => true,
    'video_test_stun' => 'stun:stun.l.google.com:19302', // '' for LAN only
    // Alternativ absoluter privater Pfad / alternatively an absolute private path.
    // BG2_ONLINE_DIR takes precedence.
    'online_data_dir' => __DIR__.DIRECTORY_SEPARATOR.'daten',
    'online_lobby' => $lobby,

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

    // Nur lokales Mensch vs. Mensch / Same-device multiplayer only.
    'local_human_enabled' => false,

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
