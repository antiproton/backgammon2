# Changelog – Backgammon 2

## 0.3.0-dev.6 — 2026-12-13

- Add isolated engine profiling and doubles recursion analysis.
- Stop doubles enumeration once all geometrically reachable blots have been proven hittable in legal four-move sequences.
- Preserve dev.5 as a fixed regression baseline; 1,000 array comparisons and five integration checks passed (user-reported).
- Benchmark: 1,000 games, level 3, seed 12345, 1.015 ms per selection; target 1.552 ms met.
- Add central system test overview and color-specific computer status messages.

- Add single-game, match and continuous bot-vs-bot modes, red checker highlighting and dice restriction explanations.
- Add sequential automated system tests with progress, timings and CSV export: 12 modules, 364 results including 34 engine quick-test groups.
- Acceptance reported on 2026-12-14: XAMPP and IONOS each 364/364 passed. Full engine test remains separate.

## 0.3.0-dev.5 — 2026-12-13

- Batch benchmark turns in the worker.
- Cache exact hit counts and repeated position evaluations with bounded storage.
- Revert recursive state deduplication after adverse timing results.
- User-confirmed functional checks passed; the performance target remains open.

## 0.3.0-dev.4

- Skip exact hit enumeration for rolls without geometrically reachable blots, including possible bar entry and subsequent board moves.
- Compared 1,000 hit-count arrays against dev.3 on 500 generated positions.

## 0.3.0-dev.3

- Use exact legal hit opportunities for all contact positions, not just bar entries.
- Preserve evaluation weights and search algorithm; benchmark strength and cost separately.

## 0.3.0-dev.2

- Select benchmark reference and seed; separate deterministic dice and engine random streams.
- Report win types and points per game; retain historical benchmarks.

## 0.3.0-dev.1

- Freeze the 0.2.0-dev.18 engine, cube heuristic, rules, match logic and registry as an exact reference snapshot.
- No intended change to engine strength or benchmark selection.

## 0.2.0-dev.18

- Combined match, cube, Crawford and integration tests (151 checks).

## 0.2.0-dev.17

- Isolated cube decision simulator with mirrored fixtures and tactical diagnostics.

## 0.2.0-dev.16

- Tactical cube heuristic using legal hit sequences, multiple-hit opportunities and home-board strength.
- Added mirrored hit probability tests.

## 0.2.0-dev.15 — 2026-12-13

- Require manual human rolls when doubling is configured, including Crawford and non-owner turns.
- Prevent restored automatic roll timers from bypassing this rule.

## 0.2.0-dev.14 — 2026-12-12

- Reserve five rows for borne-off checkers and a fixed cube slot in both trays.

## 0.2.0-dev.13 — 2026-12-12

- Identify the offering player in the cube dialog.

## 0.2.0-dev.12 — 2026-12-12

- Configure doubling exclusively in config.php; remove sidebar cube controls.
- Reset incompatible saved matches when the cube configuration changes.

## 0.2.0-dev.11 — 2026-12-12

- Center cube offer dialog on the board with contrasting action colors.

## 0.2.0-dev.10 — 2026-12-12

- Compact match header and integrate cube into board and player trays.

## 0.2.0-dev.9 — 2026-12-12

- Make the cube itself clickable and position it by ownership.

## 0.2.0-dev.8 — 2026-12-12

- Restore local human versus human mode, including cube controls and saved mode.

## 0.2.0-dev.7 — 2026-12-12

- Enable visible cube in regular bot games with a match-start toggle.
- Add experimental pip-count cube decisions and automatic offer responses.

## 0.2.0-dev.6 — 2026-12-12

- Centralize match phase detection and display Crawford/Post-Crawford phases.
- Add 64 Crawford lifecycle checks.

## 0.2.0-dev.5 — 2026-12-12

- Centralize cube offers and enforce valid cube values up to 64.
- Extend isolated match simulation with offers, acceptance, decline and turn changes.
- Add 33 cube tests; regular bot cube remains disabled pending decision logic.

## 0.2.0-dev.4 — 2026-12-12

- Centralize dice generation and opening rolls across game, tournament and benchmark.
- Fix main game opening confirmation to reuse opening dice rather than rerolling.
- Add 110 deterministic dice tests.

## 0.2.0-dev.3 — 2026-12-12

- Add isolated interactive match simulation using the shared match library, with result history and reset.

## 0.2.0-dev.2 — 2026-12-12

- Enable match scoring and scoreboard by default. Keep doubling disabled.

## 0.2.0-dev.1 — 2026-12-12

- Extract existing match scoring, cube eligibility and transitions into core/match.js.
- Preserve current bot modes and storage format; add match unit tests.

## 0.1.0-dev.6 — 2026-12-12

- Run engine regression tests in a dedicated Web Worker with progress, elapsed time, estimated remaining time and cancellation.
- Add quick mode with two positions; retain all fourteen positions in full mode.

## 0.1.0-dev.5 — 2026-12-12

- Add persistent engine regression tests for both active and historical benchmark engines.
- Document synchronous engine interface and test limitations.

## 0.1.0-dev.4 — 2026-12-12

- Introduce synchronous engine registry and legacy adapter for browser and workers.
- Preserve heuristic and benchmark reference algorithms and raw sequence callback.

## 0.1.0-dev.3 — 2026-12-12

- Centralize dice expansion and legal turn sequences including the higher-die rule.
- Add persistent browser rule tests. Preserve raw sequence callback for engine compatibility.

## 0.1.0-dev.2 — 2026-12-12

- Extract shared move generation, state transitions and scoring into core/rules.js.
- Browser, tournament and benchmark use the same rule functions.
- No intended rule or engine changes; local regression tests pending.

## 0.1.0-dev.1 — 2026-12-12

- Independent successor initialized from Online Backgammon v1.0.0.
- Project identity, version labels and cache keys updated.
- Original engine archived unchanged.
- Roadmap and bilingual README added.
- No intentional changes to game rules or engine evaluation.
- Local regression tests pending.
