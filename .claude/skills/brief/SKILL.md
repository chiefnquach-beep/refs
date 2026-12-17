---
name: brief
description: Write a work brief in the Goal / Evidence / Constraints / Stop / After shape before any build, audit, fix or outreach, and save it to docs/briefs/.
argument-hint: "[what the work is]"
---
Write a brief for: $ARGUMENTS

Use exactly these five headings, a few lines each:

## Goal
What changes, and for whom, in one or two sentences.

## Evidence
What must be shown before this counts as done: for code, the verify command and its expected output; for other work, the auditor and reviewer passes, and the numbers, screenshots, sources or approvals that prove it.

## Constraints
What must not change: anything the project's CLAUDE.md marks as kept on purpose, frozen checks, live data, budgets, and anything else this work must leave alone.

## Stop
When to stop and ask instead of continuing: a change outside the constraints, a failing check that is not this work's, any cost, anything sent outside the team, anything that can't be undone.

## After
What happens next: who reviews it (the reviewer agent, never the builder), and how it ships.

Save it as YYYY-MM-DD-<short-slug>.md using today's date: in a code repo, in docs/briefs/; for other work, in the project's shared files under briefs/. Show the path. If there is nowhere to save, show the brief in the reply.
