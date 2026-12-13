# Frozen baseline 0.2.0-dev.18

Source commit: cf87085cc32c2909273bca4ab05b8ad63a68bfa8

Exact copies of the move engine, cube heuristic, rules, match logic and registry. MIT. Load rules.js before cube-bot.js; engine.js requires window (or self.window=self in a worker). Keep these files unchanged. The existing benchmark continues to use its historical dev.21 reference until a selectable baseline is implemented.

- js/engine.js: Git blob `c3848cf9e8e3000148999dfc59c514b1bc21b401`
- core/cube-bot.js: Git blob `f5d6b0555579884603557aa439b46e686a9da526`
- core/rules.js: Git blob `f13e3783f4e28b1651149178ffb8dd9c28533309`
- core/engines.js: Git blob `37da2fd2d522eb31037459d8944c31921db60d7b`
- core/match.js: Git blob `062b3440ca5573ed57a152ea4512618e28f1c5af`
