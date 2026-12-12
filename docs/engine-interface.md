# Engine interface / Engine-Schnittstelle

The synchronous registry in core/engines.js exposes register(id, engine), choose(id, state, player, candidates, level), evaluate(id, state, player, level), legacy(engine, rules) and list(). Engines implement choose(state, player, candidates, level) and evaluate(state, player, level). Candidates are legal turn sequences supplied by core/rules.js. The legacy adapter deliberately passes the original raw sequences callback to preserve historical search behavior. The benchmark uses engine-dev.21.js as its reference; engine-1.0.0.js remains archived separately.

## Tests

- tests/rules-tests.php: 17 rule assertions.
- tests/hit-tests.php: 20 hit probability fixtures.
- tests/engine-tests.php: 34 grouped checks, including 392 direct/adapter comparisons (14 positions × 7 levels × 2 engines × 2 operations) and six registry checks. Fixed random value for reproducibility. Reload the page to rerun.

The tests establish adapter equivalence for sampled positions, not absolute playing strength or exhaustive rule correctness. Async engines are not yet supported. Local browser and PHP checks are required before release.
