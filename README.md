# Backgammon 2

**Version:** 0.4.0-dev.41 (development)

Independent successor to [Online Backgammon v1.0.0](https://github.com/antiproton/backgammon/tree/v1.0.0). PHP and JavaScript browser game with seven bot levels, Bot vs. Bot, sound, local persistence, tournaments, strength matrix, benchmarks and hit tests. [Home](index.php).

Set `local_human_enabled` to `true` in `config.php` for two players on one device. Online play is independent of this setting.

## [Online Backgammon](index.php)

Choose [Bot vs. Bot](index.php?play=both), [Human vs. Bot](index.php?play=bot) or Human vs. Human with live offers. Local modes have separate saves. Find tournaments, bot memory and tests under Tools.

## [Video chat test](video-test.php)

Use HTTPS or localhost. Create a link, share privately and approve the guest. On localhost choose “Open second tab”, then “Receive only”. Return to the first tab and select “Accept” or “Decline”. Only the first tab needs a camera and microphone. Use headphones and select “Enable audio” in the second tab to test sound. No TURN or recording. Peers may see each other's IP address. Google STUN is used by default outside localhost. Change or clear `video_test_stun` in `config.php`, or disable the page with `video_test_enabled`. Signaling data expires on hangup or on the next test request after inactivity.

## Online play

Choose “Text chat”, “Video call” or “Voice call”. Text chat opens for both players. After a reload it stays collapsed until someone opens the chat or a new message arrives. Devices are requested only after acceptance. Hanging up leaves play and text chat intact. Voice and video calls continue through results and rematches until a player hangs up or leaves the board. Requires HTTPS or localhost. WebRTC can expose peer IP addresses. No TURN or recording. Configure `calls_enabled`, `call_timeout` (seconds) and `call_stun` in `config.php`. Google STUN is used outside localhost by default. An empty value disables STUN.

Choose “Create online game offer” on the home page, select a game type, optionally enter a name and click “Publish offer”. Guests can enter a name too (up to 24 characters). Only the host name is public. Both names appear in the turn indicator, score and chat and persist for rematches. The browser remembers your name. Clear it to play anonymously. The same button now cancels the offer in one click. The game opens automatically when someone joins. Use “Resume online game” to return. Offers appear in a single column. New offers open the “Open game offers” window automatically. Select “Waiting players” to reopen it and “Join” to play.

In `config.php`, `$lobby` controls sorting (`oldest` or `newest`), waiting time display (mm:ss), automatic display (`auto_show_offers`), direct joins (`direct_join`), match targets, offer lifetime, offline and game timeouts (seconds), and refresh intervals (milliseconds). Keep refresh intervals shorter than the offline timeout.

Create an offer and join from a separate browser profile. The host plays White. The higher opening roll starts. Return using the same profile to retain your browser key. Both players must agree to play again.

With sound enabled, each new sent or received chat message plays a short notification. Opening chat history is silent. Read aloud speaks only new messages from the opponent. The browser remembers this choice independently of game sound. Set the default, rate and volume with `chat_speech`, `chat_speech_rate` and `chat_speech_volume` in `config.php`.

Use PHP 8.1+ and HTTPS when hosted. Keep `daten/` writable by PHP and track only its `.htaccess`. On the first online request in the same installation, live games and chat are copied from the previous default directory. Remove obsolete personal data from the old copy after verification.

Apache 2.4 must honor `daten/.htaccess`. Before going live, verify HTTP 403 for a harmless test file in `daten/`. Otherwise set `online_data_dir` in `config.php` to a private absolute path outside all web roots. `BG2_ONLINE_DIR` takes precedence. External paths retain plain JSON. By default the next request removes games after one hour without moves or chat. Optionally run `php online/cleanup.php` with the same configuration after the first visit. Compare rules with `node online/rules-test.cjs`.

With sound on, the browser announces online rolls in the selected language if a speech voice is available.

## [Bot storage](adaptive.php#memory)

Individual comparisons and evolution save each finished game in `bot-1.json` through `bot-7.json`. Each level stores totals, the latest run and the best completed single-seed run by net points per game. Different samples may not be comparable. Load weights, seed and game count into the candidate form. The live engine stays unchanged. Use the evolution export for full generation history.

Export or import a level as JSON or restore its previous `.bak`. File locks protect concurrent writes. On localhost, bot duels and completed matrices also back up Elo to `bot-elo.json`. Use “Elo aus JSON laden” to restore browser ratings.

Default XAMPP path is `C:\xampp\bg2-private-<id>\` beside `htdocs`. Back up before moving or renaming the project. Alternatively set `BG2_STORE_DIR` to an absolute, PHP-writable directory outside all web roots. Access requires localhost or HTTPS with server-authenticated `REMOTE_USER`. Restrict hosted access to the operator. Uncheck automatic saving to run without storage.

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
