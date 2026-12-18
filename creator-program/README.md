# REFS Creator Program: build package

This is the approved clickable prototype of the creator affiliate dashboard, the written spec, and the checks the real build has to pass. The prototype is a design and rules reference. It is not production code.

It also holds build instructions for the eight systems REFS needs before the program can launch (referral tracking, billing data, Stripe payouts, shipping details, prize ordering and stock, profile badges, the creator asset kit, and content, clips and consent). They are written to be read and carried out by a coding agent working in the REFS codebase. Everything in this package is for the people building it. Business decisions, purchasing, policy and finance are kept in a separate pack.

**Start with `AGENTS.md`.**

## What is in here

| Path | What it is |
|---|---|
| `AGENTS.md` | Entry point for a coding agent: what to build, in what order, and the rules that apply throughout. |
| `build/00-shared-rules.md` | Vocabulary, settings, money and date conventions, permissions. |
| `build/01` to `build/08` | One instruction file per system: data, rules, operations, screens, edge cases, acceptance checks. |
| `REFS_Creator_HUD_v5.html` | The prototype. One file, no server, no build step. All data is example data kept in the browser. |
| `docs/REFS Creator HUD v5 Build Spec.docx` | The program spec for the dashboard: screens, progression rules, money rules, data model, settings, acceptance tests, build order. |
| `config/default-config.json` | Every program setting at its default: campaign, XP values, rank levels, retained-user minimums, rev share, month-1 split, notification limits. |
| `config/quest-guide.json` | Suggested quest cash, XP and prize ranges by rank. Shown to the quest builder as advice; nothing enforces it. |
| `config/sample-state.json` | A full export of the prototype's state on first load. Use it to see the shape of every object in section 8 of the spec. |
| `tests/v5_regression.test.js` | 200 end-to-end checks (Playwright). |

## Open the prototype

Open `REFS_Creator_HUD_v5.html` in a browser. The "viewing as" switch at the bottom of the left sidebar changes between the creator (affiliate) view and the REFS team view. "Prototype controls" under it has sliders and resets for trying different states.

- Add `?test=1` to the address to expose `window.REFSAgent` (used by the tests).
- State is saved in `localStorage` under `refs-creator-hud-v3`. Clear that key to start again from the example data.
- The Ask REFS chat falls back to its built-in answers when opened from a file. The Claude-backed answers only run in the hosted copy.

## Run the checks

Needs Node 18+ and Playwright with Chromium.

```
npm i playwright
npx playwright install chromium
node tests/v5_regression.test.js
```

Each line prints PASS or FAIL. The exit code is the number of failed checks, so 0 means all passed. A full run takes about three minutes. Screenshots of the phone layout are written to `tests/screens/`.

To run the same checks against a deployed build:

```
HUD_URL=https://your-build node tests/v5_regression.test.js
```

The suite sets up its cases by writing to the prototype's `localStorage`. Against a real build, replace those steps with API fixtures and keep the assertions. The assertions are the expected behaviour.

## What not to carry over

- `localStorage` as the data store, the one-time data top-ups that run at load, and the `?test=1` hook.
- The example creators, payments and cohort model (`cohort()` in the prototype), the SAMPLE10 code and the placeholder link. Real numbers come from tracking and billing.
- The "viewing as" switch and the prototype controls panel. Creator and team are separate signed-in roles.
- The Stripe "set up payouts" button, which is a demo switch. Production sends the creator to Stripe.
- Campaign rollover running on a timer in the browser. That belongs in a scheduled job on the server.

Section 9.2 of the spec has the full list.

## Rules that are easy to get wrong

1. **Level and rank are different.** Level comes from XP alone. Rank also needs a minimum number of retained users, so a creator can be level 30 and still E-rank. Rev share, prizes and rank-gated quests read rank.
2. **Retained user** means a referred user with at least two payments. One payment and a cancel does not count toward rank.
3. **Month 1 commission is split.** Half is paid after the refund hold. The other half is paid when that user reaches month 3, and is dropped if they cancel first.
4. **Requirements gate every payout.** Until a creator has finished the campaign requirements, commissions and quest cash are held, not lost. They pay on the first payout date after the creator qualifies.
5. **A payment belongs to the campaign it was made in**, and pays on the earliest payout date the creator has qualified for, in that campaign or a later one. Section 4.4 of the spec and `build/03-stripe-payouts.md` have the exact rule.
6. **Annual plans are spread across the year.** One annual payment is treated as 12 monthly instalments, and each earns like a monthly payment. See `build/02-billing-data.md`, Rule 16.

The prototype still shows an older payout rule and has no annual plans. `AGENTS.md` lists where it differs.
