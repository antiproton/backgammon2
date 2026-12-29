# Backgammon 2

**Version:** 0.4.0-dev.41 (Entwicklung)

Eigenständiges Nachfolgeprojekt von [Online-Backgammon v1.0.0](https://github.com/antiproton/backgammon/tree/v1.0.0). Browserbasiertes Spiel mit PHP und JavaScript, sieben Bot-Stufen, Bot vs. Bot, Sound, lokaler Speicherung, Turnier, Spielstärkematrix, Benchmark und Treffertests. [Startseite](index.php).

Für zwei Spieler am selben Gerät in `config.php` den Schalter `local_human_enabled` auf `true` setzen. Das Online-Spiel bleibt davon unabhängig.

## [Online Backgammon](index.php)

Die Startseite bietet [Bot vs. Bot](index.php?play=both), [Mensch vs. Bot](index.php?play=bot) und Mensch vs. Mensch mit direkten Spielangeboten. Lokale Spielstände sind nach Modus getrennt. Turnier, Bot-Speicher und Tests sind unter „Werkzeuge“ erreichbar.

## [Videochat testen](video-test.php)

Über HTTPS oder localhost öffnen. Link erstellen, privat teilen und den Gast bestätigen. Auf localhost „Zweiten Tab öffnen“ und dort „Nur empfangen“ wählen. Zurück im ersten Tab „Zustimmen“ oder „Ablehnen“ anklicken. Nur der erste Tab benötigt Kamera und Mikrofon. Zum Tonprüfen Kopfhörer verwenden und im zweiten Tab „Ton einschalten“ wählen. Kein TURN, keine Aufnahme. Für die Direktverbindung können die Teilnehmer die IP-Adresse des Gegenübers sehen. Außerhalb von localhost wird standardmäßig Google STUN verwendet. In `config.php` mit `video_test_stun` ändern oder leeren und mit `video_test_enabled` die Testseite abschalten. Verbindungsdaten werden beim Beenden oder nach Inaktivität beim nächsten Testaufruf gelöscht.

## Online spielen

Im Spielchat „Textchat“, „Videochat“ oder „Sprachchat“ wählen. „Textchat“ öffnet das Nachrichtenfeld bei beiden Spielern. Nach dem Neuladen bleibt es eingeklappt, bis jemand den Chat öffnet oder eine neue Nachricht eintrifft. Bei Anrufen werden erst nach „Annehmen“ die Geräte angefragt. Auflegen beendet nur den Anruf. Sprach- und Videoanrufe laufen beim Partieende und während der Revanche weiter, bis jemand auflegt oder das Brett verlässt. Textchat bleibt verfügbar. HTTPS oder localhost erforderlich. WebRTC kann IP-Adressen offenlegen. Kein TURN oder Mitschnitt. In `config.php` steuern `calls_enabled`, `call_timeout` (Sekunden) und `call_stun` den Anruf. Google STUN ist außerhalb von localhost voreingestellt. Ein leerer Wert deaktiviert STUN.

Über „Online-Spielangebot machen“ Spielmodus wählen, optional einen Namen eingeben und mit „Spiel anbieten“ bestätigen. Beim Beitritt ist ebenfalls ein Name möglich (max. 24 Zeichen). Nur der Anbietername erscheint öffentlich. Beide Namen bleiben in der Zuganzeige, beim Spielstand, im Chat und bei der Revanche sichtbar. Der Browser merkt sich den eigenen Namen. Für anonymes Spielen das Feld leeren. Auf der Startseite kannst du das Angebot über „Spielangebot abbrechen“ direkt zurückziehen. Bei Beitritt startet die Partie automatisch. „Online-Partie öffnen“ führt zurück zum Spiel. Alle Angebote stehen untereinander. Neue Angebote erscheinen automatisch im Fenster „Offene Spielangebote“. „Wartende Spieler“ öffnet die Liste erneut. Mit „Beitreten“ startest du die gewählte Partie.

In `config.php` steuert `$lobby` die Reihenfolge (`oldest` oder `newest`), Wartezeitanzeige (mm:ss), automatische Anzeige (`auto_show_offers`), Direktbeitritt (`direct_join`), Matchziele, Angebotsdauer, Offline- und Spielzeitlimits (Sekunden) und Aktualisierung (Millisekunden). Die Intervalle müssen kürzer als das Offline-Limit sein.

Partie anbieten und mit einem zweiten Browserprofil beitreten. Weiß eröffnet das Angebot. Der höhere Eröffnungswurf beginnt. Für die Rückkehr dasselbe Browserprofil verwenden. Die Spielschlüssel bleiben im Browser. Beide Spieler müssen der nächsten Partie zustimmen.

Bei aktiviertem Ton ertönt für jede gesendete und empfangene Chatnachricht ein kurzer Hinweis. Der bisherige Verlauf bleibt beim Öffnen stumm. „Vorlesen“ liest nur neue Nachrichten des Gegenübers. Der Browser speichert die Wahl unabhängig vom Spielton. In `config.php` steuern `chat_speech`, `chat_speech_rate` und `chat_speech_volume` Voreinstellung, Tempo und Lautstärke.

PHP 8.1+, HTTPS beim Hosting. Online-Daten liegen in `daten/` (nur `.htaccess` gehört ins Git). Ordner für PHP beschreibbar halten. Beim ersten Online-Aufruf werden gültige Partien samt Chat aus dem bisherigen Standardordner am selben Standort kopiert. Die alte Kopie bleibt erhalten. Nach erfolgreicher Prüfung alte personenbezogene Daten entfernen.

Apache 2.4 muss `daten/.htaccess` auswerten. Vor dem Livebetrieb eine harmlose Testdatei in `daten/` per Browser abrufen und HTTP 403 prüfen. Sonst einen privaten absoluten Pfad außerhalb aller Webverzeichnisse in `config.php` unter `online_data_dir` setzen. `BG2_ONLINE_DIR` hat Vorrang. Externe Pfade verwenden weiterhin JSON. Standardmäßig löscht die nächste Anfrage Partien nach einer Stunde ohne Spielaktion oder Chat. Optional nach dem ersten Aufruf mit gleicher Konfiguration `php online/cleanup.php` ausführen. Regelvergleich mit `node online/rules-test.cjs`.

Bei eingeschaltetem Ton liest der Browser Online-Würfe in der gewählten Sprache vor, sofern eine Stimme verfügbar ist.

## [Bot-Speicher](adaptive.php#memory)

Einzelvergleich und Evolution speichern jede beendete Partie in `bot-1.json` bis `bot-7.json`. Jede Stufe enthält Gesamtstatistik, letzten Lauf und besten abgeschlossenen Lauf nach Nettopunkten je Partie und Seed. Unterschiedliche Stichproben sind nur eingeschränkt vergleichbar. Gewichte, Seed und Partienzahl können als Kandidat geladen werden. Die Engine bleibt unverändert. Für den vollständigen Generationsverlauf weiterhin den Evolutionsexport verwenden.

JSON je Stufe exportieren, importieren oder den letzten Stand aus `.bak` wiederherstellen. Dateisperren schützen parallele Schreibvorgänge. Lokal sichern Botduelle und die abgeschlossene Matrix Elo zusätzlich in `bot-elo.json`. Über „Elo aus JSON laden“ in den Browser zurückholen.

XAMPP speichert standardmäßig unter `C:\xampp\bg2-private-<Kennung>\` neben `htdocs`. Vor Umzug oder Umbenennung sichern. Alternativ `BG2_STORE_DIR` als absoluten, für PHP beschreibbaren Ordner außerhalb aller Webverzeichnisse setzen. Nur localhost oder HTTPS mit serverseitig authentifiziertem `REMOTE_USER`. Auf gemeinsamem Hosting den Zugang auf den Betreiber beschränken. Ohne Speicher das Häkchen entfernen.

## Lokale Installation

Repository nach `C:\xampp\htdocs\backgammon2` klonen, Entwicklungszweig development auswählen, Apache starten und http://localhost/backgammon2/ öffnen. Zielumgebung PHP 8.x. Für diese Startversion ist keine Datenbank erforderlich.

## Werkzeuge

- [Matchtests](tests/match-tests.php)

- [Spielregeltests](tests/rules-tests.php)
- [Engine-Regressionstests](tests/engine-tests.php)
- [Engine-Schnittstelle](docs/engine-interface.md)

- [Turnier](turnier.php)
- [Spielstärkematrix](matrix.php)
- [Benchmark](benchmark.php)
- [Treffertests](tests/hit-tests.php)
- [Projektplanung](ROADMAP.md)
- [Englische Dokumentation](README.md)

Die ursprüngliche Engine bleibt unter `reference/engine-1.0.0.js` erhalten. main enthält die unveränderte Ausgangsbasis. Entwicklungsversionen sind keine Produktivfreigaben.

Ersteller: ChatGPT / Dr. R. Urban. [MIT-Lizenz](LICENSE).

## Match-Testmodus

[Interaktive Matchsimulation](tests/match-simulation.php) prüft die Wertung ohne vollständige Partien und ohne Änderung gespeicherter Spielstände.

[Würfeltests](tests/dice-tests.php): 110 deterministische Prüfungen.

[Verdopplungstests](tests/cube-tests.php): 33 Prüfungen. Verdopplungen sind in der Simulation verfügbar; Bot-Verdopplungen bleiben deaktiviert.

[Crawford-Tests](tests/crawford-tests.php): 64 Prüfungen des Matchverlaufs.

Version 0.3.0-dev.4 aktiviert die experimentelle Pip-Count-Verdopplungsstrategie im Hauptspiel. Frühere Hinweise zur deaktivierten Bot-Verdopplung betreffen ältere Versionen.

Der lokale Modus Mensch gegen Mensch ist ab 0.3.0-dev.4 wieder verfügbar.

Der Verdopplungswürfel wird ausschließlich über `doubling_enabled` in `config.php` konfiguriert. Eine Änderung verwirft den inkompatiblen lokalen Matchstand.

[Cube decision simulator](tests/cube-simulation.php)

[Match integration tests](tests/match-integration.php)

Version 0.3.0-dev.5 bündelt Benchmark-Züge und speichert exakte Schlagzahlen sowie Positionsbewertungen zwischen. Die rekursive Zustandsdeduplizierung wurde zurückgenommen. Das Performance-Ziel bleibt offen.

Version 0.3.0-dev.11 nutzt vorläufige Elo-Werte aus `config.php` (1000–2200 in 200er-Schritten). Gespeicherte Werte bleiben erhalten. Botduelle unterschiedlicher Stufen ändern die Wertung (K = 16). Das Sternchen bleibt, bis eine vollständige [Matrix](matrix.php) die lokalen Werte ersetzt.

Version 0.3.0-dev.9 zeigt die übrigen Pips unter der Anzahl ausgespielter Steine und verwendet dünnere Zugpfeile.

Version 0.3.0-dev.8 zeigt jeden Zug bis zum nächsten Zug, höchstens zwei Sekunden lang, mit einem hellblauen Pfeil für Weiß und einem orangefarbenen für Schwarz. Die rote Botmarkierung bleibt erhalten.

Version 0.3.0-dev.6 ergänzt den exakten Pasch-Frühabbruch, [Systemtests](systemtests.php), Profiling und eine feste dev.5-Regressionsreferenz. Der Benchmark mit 1.000 Partien (Stufe 3, Seed 12345) ergab 1,015 ms je Zugauswahl.

## Automatisierte Qualitätssicherung

[Systemtests](systemtests.php) öffnen und **Alle Prüfmodule starten** wählen. Zwölf Module laufen nacheinander mit Fortschrittsanzeige, Prüfzeiten, Einzelberichten und CSV-Export. Erwartet: 364 Prüfergebnisse einschließlich 34 Engine-Schnelltestgruppen. Der Engine-Volltest bleibt separat. Geprüft werden Spielmodi, Speicherung, Bot-Steuerung, rote Steinmarkierung, Oberfläche, Regeln, Würfel, Match, Verdopplung, Crawford und Treffer-Referenzfälle.

Berichtete Abnahme am 14.12.2026: XAMPP und IONOS jeweils 364/364 bestanden. Die Tests laufen im Browser, nicht auf der Server-CPU. Dies ist ein Entwicklungsmeilenstein, keine Produktivfreigabe.
