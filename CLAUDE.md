# REFS

refs.me BD work: the Cardstock order book, the creator affiliate program (Creator HUD v5), the shop demo tour, partner and seller outreach, and BD Sync prep. This repo follows the shared agent harness (`.claude/`, see `.claude/HARNESS-VERSION`). Project facts live here; the agents and skills in `.claude/` are unedited copies, and changes to them go to chiefnquach-beep/agent-harness first.

## Commands
- Creator HUD checks (198 end-to-end checks, Playwright, about three minutes). Needs Node 18+, then `npm i playwright` and `npx playwright install chromium` once:
  `node creator-program/tests/v5_regression.test.js`
  Each line prints PASS or FAIL. The exit code is the number of failed checks.
- Same checks against a deployed build: `HUD_URL=https://your-build node creator-program/tests/v5_regression.test.js`

## Done means proven
- Code: `node creator-program/tests/v5_regression.test.js` exits 0, and the report shows its last lines.
- Docs, plans, outreach and proposals: an auditor pass with zero wrong items on every fact and figure, then a reviewer pass. Every number shows its source.

## Why it is the way it is
- `creator-program/` is the approved prototype and build package, not production code. Carry over the rules and assertions, not `localStorage`, the `?test=1` hook, the example data or the "viewing as" switch (see `creator-program/README.md`).
- Briefs for code go in `docs/briefs/`. Briefs for non-code work go in the project's shared files under `briefs/`.
- Outreach and partner plans start from known contacts (Armin's first), then word of mouth and hyper-local networks. No scraped lists or unknown shops.
- Plans are written as a company-wide REFS approach, owners by role or name, with no dates or timeline section until they're set.
- Writing is in chief's tone: plain statements of what things are and do, no pitch language aimed at the team, no fluff, no mention of pull requests or build mechanics in documents. Internal one-pagers carry no sources section unless chief asks.
- Slack is a reference only. Anything from Slack is confirmed with chief before it goes in a doc or anything outbound.
- Demo tour: one shop a day, evening trade nights only. Budget line by line at local prices. Prizes or TCG product capped at $100 to $200 a night. The team is local to California, so no flights, hotels or rental cars.
- Gachas are not the #1 buyers yet. That is the goal of the GTM plan, not a current fact.
- Chief's yes is needed every time for money, messages to the team, partners, creators or Raffy, public posts, deletes, signing, pushes, and any unreleased information leaving REFS.
