---
name: verify
description: Check a Creator HUD change by really running the HUD the way a creator or admin would, from a fresh clone, with the test data only. Use before saying a HUD change is done.
---
<!-- From the agent-harness template. Unlike the agents, this file is the project's own and is edited here. -->
Check the change by running the HUD, not by reading it.

1. Install, once, on Node 18+: `npm i --no-save playwright && npx playwright install --with-deps chromium`.
2. Run everything: `FULL=1 bash scripts/check.sh`. It ends with `CHECK: PASS` or names what failed. The regression prints one PASS or FAIL line per check.
3. Test data: the HUD's own example data and `creator-program/config/sample-state.json`. Never real creator names, payouts or keys.
4. Go through what changed as a creator and as an admin (the role switch at the top), and try one thing that should fail, like submitting a quest with links missing. If the regression doesn't cover the change, add a check to `creator-program/tests/v5_regression.test.js` in its own commit, before the change.
5. Show the last lines of the output, and screenshots from `creator-program/tests/screens/` for anything visual. If a step can't run here, say which and why.

Docs, plans and outreach don't use this skill: they're done after an auditor pass with zero wrong items and a reviewer pass.
