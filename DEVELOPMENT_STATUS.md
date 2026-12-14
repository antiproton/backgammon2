# Development status / Entwicklungsstand

**Stand / Updated:** 2026-12-14

## Projekt / Project

Autonome Softwareentwicklung mit ChatGPT am Beispiel eines Backgammon-Spiels / Autonomous Software Development with ChatGPT: Backgammon as a Case Study.

Development branch: `development`. Production branch: `main` (unchanged by this checkpoint).

## Engine optimization / Engine-Optimierung

- F1–F5: parameterization, regression tests, optimization, mutation and selection, multigeneration evolution implemented.
- F6: independent validation implemented; earlier candidates did not establish the target playing-strength improvement.
- F6.4: mixed-seed Mulberry32 PRNG in `js/optimizer-rng.js`, separate training seed stream. Historical LCG runs are not directly reproducible with the new generator.
- F6.2: 7/7 RNG tests passed; F6.3: 8/8 trace tests passed (60 games).
- XAMPP system acceptance: 414/414 checks, 15 modules, reported 2026-12-14.
- F6.1 adaptive evolution: local calculation reported running; final JSON not yet evaluated. Entry point: `adaptive.php`. Planned full configuration: 8 generations, 10 candidates plus control, 4 seeds, 100 games per seed, level 3 (35,200 games).
- Next: evaluate `backgammon-adaptive-evolution.json`, verify independent validation compatibility with adaptive reports and PRNG version, validate on held-out seeds. F7 parameter adoption remains pending. Target: at least 55% wins against dev6 and at most 1.2 ms per choice at level 3, subject to independent validation and regression tests.

## IONOS server integration / Serverintegration

**Paused by user after S1; resume only on explicit approval.**

- SSH available; existing user crontab removed and absence confirmed.
- Linux x86_64, kernel 4.4.400, glibc 2.41; Intel Xeon E3-1230 v6, 8 logical CPUs visible. Shared hosting resource entitlement unknown.
- PHP default 4.4.9; PHP 8.3 available separately. curl, wget, tar, xz, flock, timeout, nice available.
- `/tmp` mounted noexec; home filesystem not mounted noexec. Home is inside web root; parent not writable.
- Node.js 24.24.0 downloaded, SHA-256 checked, executed successfully in temporary home directory. Temporary installation removed by shell trap. No permanent installation or new cronjob.
- Synthetic single-process benchmark: 5.00 s, 196,600,000 iterations, 39,306,753 iterations/s. Not a Backgammon throughput measurement.
- S1.1–S1.6 completed. Next server step S2.1: protected permanent Node.js installation, only after confirming HTTP access protection and hosting policy. Old kernel is outside typical supported baseline; basic execution succeeded but full compatibility is unverified.
- Proposed subsequent phases: S2 engine adapter and parity/throughput tests; S3 adaptive evolution; S4 checkpoints; S5 cron and locking; S6 controlled parallelism; S7 dashboard; S8 independent validation; S9 long-duration and security tests.
- Proposed initial limits (not deployed): one worker, nice 10, 60-second calculation intervals every 5 minutes, flock, persistent checkpoints. No automatic parameter promotion.

## Maintenance / Pflege

Update this file after accepted milestones. Record actual test evidence, outstanding blockers, next action, and any changes to experiment protocol. Do not treat proposed settings as deployed configuration.
