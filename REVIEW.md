# Review instructions

Failure here means a creator is paid the wrong amount, sees money or a reward they can't get, or a doc sends a wrong number or a pitch line to the team. That's always Important.

- A claim about behavior needs a file and a line as evidence.
- If a bug is part of a pattern, say so, so every case gets fixed.
- When payout, rank or quest rules change in the HUD, check that `creator-program/build/` and `config/` say the same, and that the regression test covers the new rule.
- When a test is changed to pass, say what the old assertion caught and why it no longer applies.
- In docs, plans and outreach: every number has a source; no dates until set; no pitch language aimed at the team; no mention of pull requests; company-wide owners, not chief alone (see CLAUDE.md).
- Skip `creator-program/versions/`, the .docx files, and anything `scripts/check.sh` or CI already checks.
- Style and naming are a Nit. Report five of those at most.
- On a second round, review only what changed since the last one.
