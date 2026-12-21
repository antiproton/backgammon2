# Backgammon 2

**Version:** 0.3.0-dev.11 (development)

Independent successor to [Online Backgammon v1.0.0](https://github.com/antiproton/backgammon/tree/v1.0.0). PHP and JavaScript browser game with seven bot levels, Bot vs. Bot, sound, local persistence, tournaments, strength matrix, benchmarks and hit tests. Neural networks, self-play training, external engines and online multiplayer are planned, not implemented yet.

## Local installation

Clone into `C:\xampp\htdocs\backgammon2`, select the development branch, start Apache and open http://localhost/backgammon2/. PHP 8.x is the target environment. No database is required for this initial version.

## Tools

- [Match tests](tests/match-tests.php)

- [Rule tests](tests/rules-tests.php)
- [Engine regression tests](tests/engine-tests.php)
- [Engine interface](docs/engine-interface.md)

- [Tournament](turnier.php)
- [Strength matrix](matrix.php)
- [Benchmark](benchmark.php)
- [Hit tests](tests/hit-tests.php)
- [Roadmap](ROADMAP.md)
- [German documentation](README.de.md)

The original engine is preserved in `reference/engine-1.0.0.js`. The main branch contains the original baseline. Development releases are not production releases.

Authors: ChatGPT / Dr. R. Urban. [MIT license](LICENSE).

## Match simulation

[Interactive match simulation](tests/match-simulation.php) tests scoring without playing full games or changing saved games.

[Dice tests](tests/dice-tests.php): 110 deterministic checks.

[Doubling cube tests](tests/cube-tests.php): 33 checks. Interactive cube simulation is available; bot cube decisions remain disabled.

[Crawford tests](tests/crawford-tests.php): 64 lifecycle checks.

Version 0.3.0-dev.4 enables the experimental pip-count cube heuristic in regular games. Earlier statements about disabled bot doubling refer to older versions.

Local human versus human mode is available again in 0.3.0-dev.4.

The doubling cube is configured exclusively via `doubling_enabled` in `config.php`. Changing it resets incompatible saved matches.

[Cube decision simulator](tests/cube-simulation.php)

[Match integration tests](tests/match-integration.php)

Version 0.3.0-dev.5 batches benchmark turns and caches exact hit counts and position evaluations. Recursive state deduplication was reverted. The performance target remains open.

Version 0.3.0-dev.11 uses provisional Elo ratings from `config.php` (1000–2200 in steps of 200). Existing ratings are retained. Bot duels between different levels adjust Elo (K = 16). The asterisk remains until a complete [matrix](matrix.php) replaces the local ratings.

Version 0.3.0-dev.9 adds live pip counts below the borne-off totals and slimmer arrows.

Version 0.3.0-dev.8 shows each move until the next move or for up to two seconds with a light blue arrow for White and an orange arrow for Black. Red bot highlights remain visible.

Version 0.3.0-dev.6 adds exact doubles early termination, [system tests](systemtests.php), profiling and a fixed dev.5 regression baseline. The 1,000-game benchmark (level 3, seed 12345) measured 1.015 ms per selection.

## Automated quality assurance

Open [System tests](systemtests.php), then select **Alle Prüfmodule starten**. Twelve modules run sequentially with progress, timings, detailed results and CSV export. Expected: 364 results including 34 engine quick-test groups. The full engine test remains separate. Coverage includes session modes, persistence, bot scheduling, red checker highlighting, UI, rules, dice, match, cube, Crawford and hit-reference tests.

Reported acceptance on 2026-12-14: XAMPP and IONOS each 364/364 passed. Tests execute in the browser, not on the server CPU. This is a development milestone, not a production release.
