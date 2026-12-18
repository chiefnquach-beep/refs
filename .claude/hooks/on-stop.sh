#!/bin/bash
# .claude/hooks/on-stop.sh (agent-harness copy; edit it in chiefnquach-beep/agent-harness, not in a project)
# Runs scripts/check.sh when a cloud session wants to stop. Exit 0 lets it stop; exit 2 sends it back with the failures.
# From Anthropic's "Rethinking Claude Code best practices" (2026-12-16), with three changes: the missing-script guard,
# a try counter per project and session (one shared /tmp file let sessions reset each other's count), and no endless
# block when the project folder can't be opened.

# Only do this in a cloud session: hooks run outside the sandbox, so on a laptop the checks could reach everything
[ "$CLAUDE_CODE_REMOTE" = "true" ] || exit 0
if ! cd "$CLAUDE_PROJECT_DIR" 2>/dev/null; then
  echo '{"systemMessage": "Stop hook could not open the project folder, so nothing was checked"}'
  exit 0
fi

# A repo without a check script yet has nothing to run (rule 19 says to add one)
if [ ! -f scripts/check.sh ]; then
  echo '{"systemMessage": "No scripts/check.sh in this repo yet, so nothing was checked"}'
  exit 0
fi

# One counter and log per project and session. Claude Code passes the session id in the JSON on stdin.
session=$(timeout 5 cat 2>/dev/null | sed -n 's/.*"session_id"[[:space:]]*:[[:space:]]*"\([^"]*\)".*/\1/p' | head -n 1)
key=$(printf '%s|%s' "$PWD" "${session:-none}" | cksum | cut -d' ' -f1)
dir="${CHECK_TRIES_DIR:-/tmp}"
tries="$dir/check.tries.$key"
log="$dir/check.log.$key"

# Your checks pass, so Claude can stop
if bash scripts/check.sh > "$log" 2>&1 < /dev/null; then
  rm -f "$tries" "$log"; exit 0
fi

# Still failing after three tries, so let Claude stop
echo try >> "$tries"
if [ "$(wc -l < "$tries")" -gt 3 ]; then
  rm -f "$tries" "$log"
  echo '{"systemMessage": "scripts/check.sh is still failing after three tries"}'
  exit 0
fi

# Show Claude what failed, and send it back
echo "scripts/check.sh failed:" >&2
tail -n 80 "$log" | tail -c 8000 >&2
echo "If a check is wrong or you can't reach something, don't work around it. Say what's blocking you." >&2
echo "Checks failed"
exit 2
