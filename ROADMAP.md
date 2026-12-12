# Backgammon 2 – Roadmap

Approved project plan, 2026-12-12. Baseline: antiproton/backgammon v1.0.0 (63343e975ad6017975f1f985acf4aa3cb5aa9e6b). MIT; ChatGPT / Dr. R. Urban.

## Architecture
PHP 8.x API, JavaScript UI and Web Workers, shared rules and engine interface, MySQL/MariaDB persistence, local Python/PyTorch training and candidate ONNX browser inference. Separate core, engines, ai, models, database, analysis, multiplayer, tests and docs modules as needed. German and English UI. XAMPP development, IONOS deployment. Keep credentials and training artifacts outside public web paths.

## Milestones
| Version | Scope |
|---|---|
| 0.1.x | Independent repository, baseline, reference engine, documentation and regression tests |
| 0.2.x | Central rule library, opening roll, doubling cube (planned up to 64), Crawford rule, match scoring and automated rule tests |
| 0.3.x | Stronger heuristic evaluation, deeper search, opening and bear-off databases, statistical strength testing |
| 0.4.x | Common engine interface, external engine adapter (GNU Backgammon candidate), evaluation import and reference matches |
| 0.5.x | Position encoding, neural network, Python/PyTorch training, validation and model export/browser inference |
| 0.6.x | Self-play, temporal-difference learning, training data, checkpoints and generation tournaments |
| 0.7.x | Legal move ranking, equity, win/gammon/backgammon probabilities, error classification and game analysis/export |
| 0.8.x | Registration, authentication, profiles, database, game archive and Elo |
| 0.9.x | Lobby, invitations, server-authoritative moves and dice, synchronization and reconnect |
| 1.0.0 | Regression, security and performance checks, documentation, release and deployment |

## Engine strategy
A: classical heuristic engine. B: neural evaluation engine. C: external reference engine. Preserve the original engine in reference/engine-1.0.0.js. Use reproducible benchmarks, alternating colors, controlled random seeds and confidence intervals. Promote new models only after measured improvement against frozen baselines. Separate training and validation data.

## Planned persistence
users, user_sessions, matches, games, moves, dice_rolls, cube_actions, ratings, positions, analyses, engine_models, training_runs, training_games, engine_benchmarks. Store large model files separately. Use migrations, prepared statements, password hashing, authorization and CSRF protection.

## Constraints and release policy
Check IONOS PHP version, process execution, Python and WebSocket support before deployment; HTTP polling is a fallback. Review external engine licenses before integration. No strength improvement is claimed until measured. Develop on development; merge to main only after explicit approval and tests. The original project remains unchanged.
