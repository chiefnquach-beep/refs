#!/bin/bash
# .claude/hooks/on-stop.sh (agent-harness copy; edit it in chiefnquach-beep/agent-harness, not in a project)
# Runs scripts/check.sh when a cloud session wants to stop. Exit 0 lets it stop; exit 2 sends it back with the failures.
# From Anthropic's "Rethinking Claude Code best practices" (2026-12-16), plus the missing-script guard.

# Only do this in a cloud session: hooks run outside the sandbox, so on a laptop the checks could reach everything
[ "$CLAUDE_CODE_REMOTE" = "true" ] || exit 0
cd "$CLAUDE_PROJECT_DIR" || exit 2

# A repo without a check script yet has nothing to run (rule 19 says to add one)
if [ ! -f scripts/check.sh ]; then
  echo '{"systemMessage": "No scripts/check.sh in this repo yet, so nothing was checked"}'
  exit 0
fi

# Your checks pass, so Claude can stop
if bash scripts/check.sh > /tmp/check.log 2>&1 < /dev/null; then
  rm -f /tmp/check.tries; exit 0
fi

# Still failing after three tries, so let Claude stop
echo try >> /tmp/check.tries
if [ "$(wc -l < /tmp/check.tries)" -gt 3 ]; then
  rm -f /tmp/check.tries
  echo '{"systemMessage": "scripts/check.sh is still failing after three tries"}'
  exit 0
fi

# Show Claude what failed, and send it back
echo "scripts/check.sh failed:" >&2
tail -n 80 /tmp/check.log | tail -c 8000 >&2
echo "If a check is wrong or you can't reach something, don't work around it. Say what's blocking you." >&2
echo "Checks failed"
exit 2
