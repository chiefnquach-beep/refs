# REFS Creator Program: build instructions for a coding agent

Read this file first. It tells you what this package is, what to read next, and the rules that apply to every system in it.

## What you are building

REFS is running a creator affiliate program. Creators share a link and a code, earn commission on the users they bring in, and move up a rank ladder that unlocks prizes. A clickable prototype of the creator dashboard (the "Creator HUD") is approved and is in this package. It runs on example data in the browser.

Eight systems have to exist in the real REFS product before the program can launch. None of them is built. Your job is to build them inside the existing REFS codebase.

| # | System | File | Depends on |
|---|---|---|---|
| 1 | Referral tracking | `build/01-referral-tracking.md` | none |
| 2 | Billing data and the commission ledger | `build/02-billing-data.md` | 1 |
| 3 | Stripe payouts | `build/03-stripe-payouts.md` | 2 |
| 4 | Shipping details | `build/04-shipping-details.md` | none |
| 5 | Prize ordering and stock | `build/05-prize-ordering-and-stock.md` | 4 |
| 6 | Profile badges on REFS | `build/06-profile-badges.md` | none |
| 7 | Creator asset kit | `build/07-creator-asset-kit.md` | none |
| 8 | Content, clips and consent | `build/08-content-and-consent.md` | 7 |

Build 1, 2 and 3 in that order. 4 then 5. 6 and 7 stand alone and can be done at any point. 8 comes after 7.

## How this fits with the dashboard

The dashboard itself (quests, campaigns, requirements, rewards, broadcasts, the support agent) is specified separately, in `docs/REFS Creator HUD v5 Build Spec.docx`, the prototype and its 200 checks. These eight files cover what sits underneath it and beside it: where its numbers come from, how money leaves, how prizes reach people, and what shows on the rest of REFS.

If the dashboard is not yet built in the REFS codebase, build it in the order the build spec suggests (its section 11) and slot these files in as follows.

| Build spec step | Files here |
|---|---|
| 1. Tracking and ledger | 01, 02 |
| 2. Progression | 02 (counters, rank history), 06 phase 1 |
| 3. Campaigns and payouts | 03 |
| 4. Quests | 02 (quest cash rows) |
| 5. Rewards and prestige | 04, 05, 06 phase 2 |
| 6. Messages and agent | 07, 08, and the "What the support agent needs" section of each file |

## Read in this order

1. This file.
2. `build/00-shared-rules.md`. Vocabulary, settings, money and date conventions, permissions. Every system file assumes it.
3. `docs/REFS Creator HUD v5 Build Spec.docx`. The program rules as approved. Sections 3 and 4 (progression and money) matter most.
4. The system file you are about to build.
5. `REFS_Creator_HUD_v5.html`, opened in a browser, for wording and layout. Use the "viewing as" switch at the bottom of the sidebar to see the creator and team sides. If you cannot open a browser, search the file for the phrases each system file quotes.

## Rules for every system

**1. Look at the REFS codebase before you design anything.** These files name no language, framework or database on purpose. Find how REFS already handles users and sign-in, profiles, subscriptions and billing, file storage, background jobs, admin screens and notifications, and build on those. If REFS already has referral codes, saved addresses, or a Stripe integration, extend what is there. Do not build a parallel one.

**2. The prototype is a reference, not source code.** Match its wording, layout and behaviour. Do not port its JavaScript. It keeps everything in the browser's `localStorage`, generates fake users and payments, and has a role switch and demo buttons that must not exist in production. Section 9.2 of the build spec lists what is prototype-only.

**3. Do not change the program rules.** Commission rates, the month-1 split, retained users, holds, qualifying and payout assignment were decided by the business. If a rule looks wrong, contradicts another file, or cannot be built as written, stop and report it. Do not pick an interpretation and carry on.

**4. If files disagree,** `build/00-shared-rules.md` wins, then the system file, then the build spec, then the prototype.

**5. Every number in a settings table is a setting.** Store it where the team can change it without a deploy. Nothing in these files is a constant unless it says so.

**6. Money.** Integer cents. Ledger rows are never edited or deleted; corrections are new rows. Every incoming billing or Stripe event is processed exactly once, however many times it arrives. Every team action that touches money, attribution, stock, addresses or settings is written to an audit log with who, when, and before and after.

**7. Things REFS must never store.** Bank account details, card numbers, tax forms and tax ID numbers stay with Stripe. Shipping addresses are personal data with their own rules in file 4. Nothing from either group goes into logs, analytics, or the context sent to the Ask REFS support agent.

**8. Nothing here is waiting on anyone.** Wherever a value or a behaviour could have gone more than one way, the file states the one to build. Build it as written. Values the business may want to change later are marked as settings.

**9. Stripe.** Work in test mode with test keys until the team switches the keys themselves. Never send a live transfer from a development or staging environment. No payout is ever sent without a person approving it in the team screen (file 3).

**10. One system at a time.** Each system file has acceptance checks. Write an automated test for each one. A system is done when every check passes and the screens match the prototype's wording and style.

## Where the prototype is behind these files

Three rules were settled after the prototype was built, and file 08 adds behaviour the prototype does not have. The prototype still shows the old behaviour. Build these files, not the prototype.

| Rule | Prototype | Build |
|---|---|---|
| Which payout date cleared money lands in | Its own campaign's dates first; later campaigns only if none of those is open | The earliest open date in its own campaign or any later one (file 03) |
| Annual plans | Not modelled | Spread across the year as 12 monthly instalments (file 02, Rule 16) |
| Rate on each payment | The creator's current rate on every example payment | The rate in force on the day each payment was made (file 02, Rule 5) |
| Core quest wording and "what a post needs" | Fixed text; the agent's answer is built in | Team-editable quest wording; quest window, kit slot and agent answer read the content rules (file 08, Rules 1 and 2) |
| Video submissions | 12 links on the quest submission, no format or platform | A post per link with format, platform and repost choice (file 08) |
| Terms and opt-ins | Not modelled | Versioned terms, consent prompt, opt-ins and consent records (file 08) |

All 200 prototype checks pass under both payout rules, because none of them tests a creator who qualified for two campaigns in a row. Use the worked examples in file 03 to test that case.

## What to hand back after each system

A short report with four parts:

1. What you built and where it lives in the codebase.
2. Each acceptance check, with pass or fail.
3. Every switch you left off, and where it is turned on (live payouts, profile badges phase 2, kit slots, post stats, draft opt-ins, inactive content rules).
4. Anything in the instructions that was unclear, contradictory, or that you had to stop on.

## Package map

| Path | What it is |
|---|---|
| `AGENTS.md` | This file. |
| `build/00-shared-rules.md` | Shared vocabulary, settings and conventions. |
| `build/01` to `08` | One instruction file per system. |
| `REFS_Creator_HUD_v5.html` | The approved prototype. |
| `docs/REFS Creator HUD v5 Build Spec.docx` | The program rules, screens and data model for the dashboard. |
| `config/default-config.json` | Every existing program setting at its default. |
| `config/quest-guide.json` | Suggested quest cash and XP by rank. |
| `config/sample-state.json` | The prototype's full state on first load, for the shape of each object. |
| `tests/v5_regression.test.js` | 200 end-to-end checks that pass against the prototype. |
| `README.md` | How to open the prototype and run the checks. |
| `CHANGES-v6.md` | What v6 changed and why. |

## How each system file is laid out

Every file from 01 to 08 has the same sections, in this order: Purpose, What the prototype shows today, Scope, Data, Rules, Operations, Screens, Edge cases, Settings, Acceptance checks. Some add Worked examples, What the support agent needs, or Later.

"Operations" lists what the system has to be able to do, who may do it, and what goes in and out. Name routes, functions and tables the way the REFS codebase already does.
