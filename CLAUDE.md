# REFS

refs.me BD work: the Cardstock order book, the creator affiliate program (Creator HUD v5), the shop demo tour, partner and seller outreach, and BD Sync prep. This repo follows the shared agent harness (`.claude/`, see `.claude/HARNESS-VERSION`). Project facts live here; the agents and skills in `.claude/` are unedited copies, and changes to them go to chiefnquach-beep/agent-harness first.

## Commands
- Before any PR: `bash scripts/check.sh` (fast: JSON, HUD script, test file, hook). Prints `CHECK: PASS` or what failed. Cloud sessions run it when they stop.
- Everything, as CI runs it: `FULL=1 bash scripts/check.sh` (adds the HUD regression below).
- Creator HUD checks (200 end-to-end checks, Playwright, about three minutes). Needs Node 18+, then `npm i playwright` and `npx playwright install chromium` once:
  `node creator-program/tests/v5_regression.test.js`
  Each line prints PASS or FAIL. It exits 1 if any check failed, 0 if all passed.
- Same checks against a deployed build: `HUD_URL=https://your-build node creator-program/tests/v5_regression.test.js`

## Done means proven
- Code: `FULL=1 bash scripts/check.sh` ends with `CHECK: PASS`, the verify skill was run, and the report shows the last lines.
- Docs, plans, outreach and proposals: an auditor pass with zero wrong items on every fact and figure, then a reviewer pass. Every number shows its source.

## Why it is the way it is
- `creator-program/` is the approved prototype and build package, not production code. Carry over the rules and assertions, not `localStorage`, the `?test=1` hook, the example data or the "viewing as" switch (see `creator-program/README.md`).
- Briefs for code go in `docs/briefs/`. Briefs for non-code work go in the project's shared files under `briefs/`.
- Outreach and partner plans start from known contacts (Armin's first), then word of mouth and hyper-local networks. No scraped lists or unknown shops.
- Plans are written as a company-wide REFS approach, owners by role or name, with no dates or timeline section until they're set.
- Writing in chief's name is in chief's voice (harness rule 24): the base is his own voice from his X posts and replies (@chiefnquach): short lines, plain claims and numbers, written to the reader, mostly one-liners. No hashtags, no exclamation marks, no long explanations, no corporate phrasing, no pitch. The slider moves with the work: up to "super starky nerd" (technical, data-heavy) for builds and analysis, down to "full blown degeneracy" (casual, slang, profanity) for personal content. Business drafts in his name sit at the clean base. REFS docs sit at the base: plain statements of what things are and do, no pitch aimed at the team, no mention of pull requests or build mechanics. Internal one-pagers carry no sources section unless chief asks.
- Steps chief does by hand are click by click (harness rule 25, chief 2026-12-18): when he has to do something in a website, dashboard, app or settings screen, look at the screen first where you can so names match, and where two choices look alike give only one. Group by screen or tab under a short label, then a numbered list of only what he changes or clicks, exact on-screen names in bold and typed values in code, and end each screen with "Leave everything else at its default." No reasons unless he asks. Never type a secret for him; give the step where he pastes it. End with what to reply when done. His click-steps skill holds the full format.
- Slack is a reference only. Anything from Slack is confirmed with chief before it goes in a doc or anything outbound.
- Demo tour: one shop a day, evening trade nights only. Budget line by line at local prices. Prizes or TCG product capped at $100 to $200 a night. The team is local to California, so no flights, hotels or rental cars.
- The HUD, `creator-program/build/` and `creator-program/team-pack/` are living outputs: one copy each, changed in place, with `VERSIONS.md` saying what changed. Call prep, one-off comparisons and drafts are one-time: drop them after use, and if the same layout is asked for again, make it a skill (harness rule 22).
- Gachas are not the #1 buyers yet. That is the goal of the GTM plan, not a current fact.
- Hard rules are enforced in `.claude/settings.json` (deny rules), `scripts/check.sh`, CI and CODEOWNERS, not by asking here. Project threads don't load `.claude/settings.json`, so for them CI and the branch rules are what hold.
- A rule changed mid-session reaches sessions started after it, not the running one.
- Chief's yes is needed every time for money, messages to the team, partners, creators or Raffy, public posts, deletes, signing, pushes, and any unreleased information leaving REFS.
