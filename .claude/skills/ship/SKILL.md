---
name: ship
description: Proof-before-done release order for any project. Only the owner starts this.
disable-model-invocation: true
argument-hint: "[what to ship]"
---
Ship: $ARGUMENTS

Follow these steps in order and stop at the first that fails. Show the output of each.

1. Prove it. Code: run `bash scripts/check.sh` and the project's verify command (from its CLAUDE.md) on the exact thing being shipped; both must pass. Other work: run the auditor agent on every fact and figure; zero wrong items.
2. Give the reviewer agent only the thing to ship and the flows or claims it touches. Fix what reproduces, then repeat steps 1 and 2. At most 3 reviewer rounds.
3. Ask the owner to approve, showing the verify verdict and the reviewer's last report.
4. Ship only after the owner approves.
5. Check the shipped result is live and matches what was verified, and show that check.
