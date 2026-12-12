# Online Backgammon

English | [Deutsch](README.de.md)

**Version:** 1.0.0  
**Creators:** ChatGPT / Dr. R. Urban  
**License:** MIT

Browser-based backgammon using PHP, JavaScript and CSS. Version 1.0.0 is the intended final baseline for this project and independent successor projects.

## Play online

[https://netreal.de/backgammon/](https://netreal.de/backgammon/)

## Installation

PHP 8.0 or later, Apache 2.4 (e.g. XAMPP), and a modern browser with JavaScript and Web Workers. No database required.

1. Clone or extract the repository to `C:\xampp\htdocs\backgammon`.
2. Start Apache.
3. Open `http://localhost/backgammon/`.

## Features

- 24 points, 15 checkers per color, move validation, doubles, hitting, re-entry and bearing off.
- Click-to-move and drag-and-drop.
- Player vs. Bot and Bot vs. Bot; pause, resume and mode switching while paused.
- Internal heuristic engine with seven levels and independent strength settings per color.
- Sound, German/English, browser-local game persistence.
- Optional match scoring, move history, undo and test mode.
- Doubling is disabled in the available bot modes.
- In interactive play the opening-roll winner rolls again for the first move (house rule).

## Configuration

`config.php`: bot color, levels 1–7, delay (default 2500 ms), optional player name, language and background. Match play, test mode, history, roll and undo buttons are disabled by default. Default strength: Black 6, White 3. Browser preferences may override strength settings.

## Analysis tools

- [Tournament](turnier.php): bot games, color swapping, statistics and CSV export.
- [Strength matrix](matrix.php): 21 pairings, internal Elo estimates and CSV export.
- [Benchmark](benchmark.php): reference dev.21 versus engine 1.0.0 (algorithm from dev.27), move-selection runtime and CSV export.
- [Hit-position tests](tests/hit-tests.php): comparison against legal move sequences.

Internal Elo is not an externally calibrated rating. Historical engines in `reference/` remain unchanged.

## Security and limitations

Game computation runs in the browser. No user accounts, database or network multiplayer. Apache `.htaccess` blocks direct HTTP access to configuration and selected sensitive files and disables directory listings where supported by the server. Local game saves are not tamper-proof. No comprehensive security certification.

## License

[MIT License](LICENSE) — Copyright (c) 2026 Dr. R. Urban. Retain the license and copyright notice when reusing the code.

See [CHANGELOG](CHANGELOG.md).
