#!/bin/bash
# scripts/check.sh: the checks that must pass before a PR (agent-harness rule 19).
# Fast by default, so the cloud Stop hook can run it. FULL=1 adds the 200 Playwright checks (about three minutes); CI runs it that way.
cd "$(dirname "$0")/.." || exit 1
fails=()
run() { local name="$1"; shift; echo "== $name"; if "$@"; then echo "PASS $name"; else echo "FAIL $name"; fails+=("$name"); fi; }

json_ok() { node -e 'for (const f of process.argv.slice(1)) JSON.parse(require("fs").readFileSync(f,"utf8"))' "$@"; }
hud_script_ok() {
  # The HUD is one HTML file with one inline script; a syntax error there breaks every page.
  node -e '
    const html = require("fs").readFileSync("creator-program/REFS_Creator_HUD_v5.html","utf8");
    const blocks = [...html.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1]);
    if (!blocks.length) { console.error("no inline script found"); process.exit(1); }
    blocks.forEach(b => new Function(b));'
}
hook_ok() { bash -n .claude/hooks/on-stop.sh && [ -x .claude/hooks/on-stop.sh ]; }

run "settings and HUD config are valid JSON" json_ok .claude/settings.json creator-program/config/default-config.json creator-program/config/quest-guide.json creator-program/config/sample-state.json
run "HUD script parses" hud_script_ok
run "regression test parses" node --check creator-program/tests/v5_regression.test.js
run "Stop hook parses and is executable" hook_ok

if [ "$FULL" = "1" ]; then
  if [ ! -d node_modules/playwright ]; then npm i --no-save --no-audit --no-fund playwright && npx playwright install --with-deps chromium; fi
  run "Creator HUD regression (200 checks)" node creator-program/tests/v5_regression.test.js
fi

echo
if [ ${#fails[@]} -eq 0 ]; then echo "CHECK: PASS"; exit 0; fi
echo "CHECK: FAIL (${#fails[@]}): ${fails[*]}"
exit 1
