---
name: brief
description: Write a work brief in the Goal / Evidence / Constraints / Stop / After shape before any build, audit, fix or outreach. Code briefs go in docs/briefs/, non-code refs and bytie briefs in shared files, all other non-code briefs stay in the chat.
argument-hint: "[what the work is]"
---
Write a brief for: $ARGUMENTS

Use exactly these five headings, a few lines each:

## Goal
What changes, and for whom, in one or two sentences.

## Evidence
What must be shown before this counts as done: for code, `bash scripts/check.sh` and the verify command, with their expected output; for other work, the auditor and reviewer passes, and the numbers, screenshots, sources or approvals that prove it.

## Constraints
What must not change: anything the project's CLAUDE.md marks as kept on purpose, frozen checks, live data, budgets, and anything else this work must leave alone.

## Stop
When to stop and ask instead of continuing: a change outside the constraints, a failing check that is not this work's, a check that looks wrong, any cost, anything sent outside the team, anything that can't be undone.

## After
What happens next: who reviews it (the reviewer agent, never the builder), and how it ships.

Where it goes depends on the work, not the folder you are in:

- **Code (anything that changes files in a repo), any venture:** save it in the repo's docs/briefs/.
- **Non-code refs or bytie work:** save it in the project's shared files under briefs/.
- **All other non-code work (vending, personal, any other venture):** create no file. Show the brief in the reply.

Work that is both follows the code rule.

Name a saved brief YYYY-MM-DD-<short-slug>.md using today's date, and show the path. If there is nowhere to save it, show it in the reply. A brief with no file is pasted into the builder's request. Never give a brief to the reviewer.
