# Online-Backgammon

[English](README.md) | Deutsch

**Version:** 1.0.0  
**Ersteller:** ChatGPT / Dr. R. Urban  
**Lizenz:** MIT

Webbasiertes Backgammon mit PHP, JavaScript und CSS. Version 1.0.0 ist der vorgesehene Abschlussstand dieses Projekts und die Grundlage für eigenständige Folgeprojekte.

## Online spielen

[https://netreal.de/backgammon/](https://netreal.de/backgammon/)

## Installation

PHP 8.0 oder neuer, Apache 2.4 (z. B. XAMPP) und ein moderner Browser mit JavaScript und Web Workers. Keine Datenbank erforderlich.

1. Repository nach `C:\xampp\htdocs\backgammon` klonen oder entpacken.
2. Apache starten.
3. `http://localhost/backgammon/` öffnen.

## Funktionen

- 24 Points, je 15 Steine, Zugprüfung, Pasch, Schlagen, Wiedereinsetzen und Herauswürfeln.
- Bedienung per Klick oder Drag-and-drop.
- Spielmodi vs. Bot und Bot vs. Bot; Pause und Fortsetzen, Moduswechsel bei pausierter Partie.
- Interne heuristische Engine mit sieben Stufen und getrennt einstellbarer Stärke je Farbe.
- Sound, Deutsch/Englisch, Speicherung im lokalen Browserspeicher.
- Optionale Matchwertung, Zugprotokoll, Rücknahme und Testmodus.
- Verdopplung ist in den verfügbaren Bot-Modi deaktiviert.
- Im interaktiven Spiel würfelt der Gewinner des Eröffnungswurfs für seinen ersten Zug erneut (Hausregel).

## Konfiguration

`config.php`: Bot-Farbe, Stufen 1–7, Wartezeit (Standard 2500 ms), optionaler Spielername, Sprache und Hintergrundfarbe. Matchsystem, Testmodus, Zugprotokoll, Würfel- und Rückgängig-Schaltflächen sind standardmäßig deaktiviert. Die Stärke ist standardmäßig Schwarz 6, Weiß 3. Einstellungen im Browser können die Stärken überschreiben.

## Analysewerkzeuge

- [Turnier](turnier.php): Bot-Partien mit Farbwechsel, Statistik und CSV-Export.
- [Spielstärkematrix](matrix.php): 21 Paarungen, interne Elo-Schätzung und CSV-Export.
- [Benchmark](benchmark.php): Vergleich der Referenz dev.21 mit der Engine 1.0.0 (Algorithmusstand dev.27), Rechenzeit der Zugauswahl und CSV-Export.
- [Treffer-Stellungstests](tests/hit-tests.php): Vergleich mit legalen Zugfolgen.

Die interne Elo-Skala ist keine externe Spielstärkebewertung. Die historischen Engine-Dateien unter `reference/` bleiben unverändert.

## Sicherheit und Grenzen

Die Spielberechnung erfolgt im Browser. Es gibt keine Benutzerkonten, Datenbank oder Netzwerk-Mehrspielerpartien. Die Apache-Datei `.htaccess` schützt Konfiguration und bestimmte sensible Dateien vor direktem HTTP-Zugriff und deaktiviert Verzeichnisauflistungen, sofern der Server diese Direktiven zulässt. Lokale Spielstände sind nicht manipulationssicher. Keine vollständige Sicherheitszertifizierung.

## Lizenz

[MIT-Lizenz](LICENSE) — Copyright (c) 2026 Dr. R. Urban. Bei Weiterverwendung Lizenztext und Copyright-Hinweis beibehalten.

Siehe [CHANGELOG](CHANGELOG.md).
