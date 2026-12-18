# 03. Stripe payouts

## Purpose

Get creators set up to be paid through Stripe, work out which payout date each ledger row belongs to, and send the money on that date after a person has approved it. File 2 says how much is owed. This file says when it is paid and how.

## What the prototype shows today

- Earnings and Payouts has a "payout account" card. Its button flips between connected and not connected and is labelled as a demo. The card says "Bank details and tax forms (W-9 / W-8) are handled on Stripe. REFS never sees your bank info."
- A strip of payout dates shows the amount headed for each date, a lock on dates the creator has not qualified for, and "sent" on past dates.
- The support agent says the payout minimum has not been set.
- Nothing is sent anywhere.

## Scope

In scope: Stripe onboarding for creators, the status of each creator's Stripe account, payout assignment, the payout run with review and approval, transfers, failures and retries, creator and team notifications, and switching on tax form collection.

Out of scope: campaign set-up, requirements and qualifying. Those belong to the dashboard itself and are in the build spec, sections 4.2 and 4.3. This file reads two things from them: each campaign's payout dates, and the date each creator qualified for each campaign.

## Stripe: what to build and what to check first

Use Stripe Connect with onboarding hosted by Stripe, so identity checks, bank details and tax forms never pass through REFS.

Stripe's Connect API is changing. Read Stripe's current pages before you write code, and follow them over anything in this file. As checked on December 14, 2026:

- Stripe's onboarding guide for platforms that pay out to other people is written against the Accounts v2 API with a preview API version, and has a section on moving from Accounts v1. Find out which one REFS's Stripe account uses. https://docs.stripe.com/connect/marketplace/tasks/onboard
- Stripe-hosted onboarding is started with an Account Link. Each link works once. Hosted onboarding runs in a web browser only.
- When the creator comes back from Stripe, the return address carries no result. Fetch the account, or listen for Stripe's account requirements event, to learn the outcome.
- The account can be paid when its transfers capability is active. If it is not and requirements are past due, send the creator through a new Account Link.
- Stripe collects the creator's bank details during onboarding and pays to their default account. https://docs.stripe.com/connect/payouts-bank-accounts

Money moves in two steps: REFS transfers from its Stripe balance to the creator's connected account, and Stripe pays that out to the creator's bank. This file calls the first step "the transfer". Confirm the exact objects against the current docs.

**Tax forms.** Stripe collects W-9 and W-8 forms from connected accounts. That is switched on in the Stripe Dashboard, not in code. Build nothing for it, and never store a tax form or tax ID in REFS.

**Keys.** You need test keys for a Stripe account with Connect enabled. Build and test everything against test mode.

## Data

**Creator Stripe account.**

| Field | Notes |
|---|---|
| creator | |
| Stripe account ID | The only Stripe detail REFS stores about the account. |
| status | `not started`, `in progress`, `ready`, `action needed`. |
| country | As reported by Stripe. |
| status changed at | |

**Payout batch.** One per payout date per campaign.

| Field | Notes |
|---|---|
| campaign, payout date | |
| status | `draft`, `approved`, `sending`, `sent`, `sent with failures`. |
| total, number of creators | Fixed at approval. |
| approved by, approved at | |

**Payout item.** One per creator in a batch.

| Field | Notes |
|---|---|
| batch, creator | Unique together. |
| amount | Cents. Sum of the rows included. |
| rows | The ledger rows included. |
| status | `pending`, `sent`, `failed`, `skipped`. |
| skip or failure reason | See Rules. |
| transfer reference | Stripe's ID for the transfer. |
| sent at | |

## Rules: which payout a row lands in

These six rules are the approved behaviour. In one line: cleared money pays on the earliest payout date the creator has qualified for, in the campaign it was earned in or any campaign after it.

1. A row belongs to the campaign that was running on its earned-on date. If no campaign was running that day, it belongs to the next one to start. This sets which campaign total it counts in and the first campaign whose payout dates it can use.
2. A row is payable from its clears-on date. Second parts of month 1, quest cash, reversals and adjustments have no hold, so they clear the day they are created.
3. The row's possible dates are every payout date of its own campaign and of every campaign after it, up to the current one, that falls on or after the day it clears.
4. A possible date is open to the row if the creator had qualified for that date's campaign on or before that date. The row goes into the earliest open date.
5. If no date is open, the row goes against the current campaign's first payout date that is today or later and on or after the day it clears, and the creator sees it there marked locked. Because this is worked out again each time, the row moves to an earlier date as soon as one opens.
6. If no date takes it, the row waits for the next campaign.

A campaign with no requirements counts every creator as qualified from its start date.

This is a calculation, not a stored value. Work it out when the creator's page is drawn and again when a batch is built. A row's payout is only stored once a transfer that includes it has been sent.

## Rules: the payout run

7. **A draft batch is built on the morning of each payout date,** and can be previewed any time before.
8. **What goes in.** For each creator, every unpaid row that:
   - is assigned to this campaign and date by Rules 1 to 6, with the creator qualified on or before the date, or
   - was assigned to an earlier date and was not paid then because the creator was skipped or the transfer failed (catch-up), or
   - is a reversal or an adjustment not yet included in any payout.
9. **What stays out.** Rows still in hold on the payout date. Quest cash while the creator is under the "retained users before quest cash pays" setting. Everything for a creator who has not qualified.
10. **One item per creator,** with the sum of their rows.
11. **Skips.** An item is marked `skipped`, with the reason, and its rows stay unpaid for the next run, when:
    - the sum is zero or negative (a negative balance carries forward),
    - the sum is under the payout minimum,
    - the creator's Stripe account is not `ready`,
    - the creator's country is not one REFS pays in,
    - a team member put the creator on hold for this batch, with a reason.
12. **Approval.** One team member with the payouts permission reviews the draft and approves it. Approval fixes the items and amounts. Nothing is sent before approval, and there is no setting that skips it.
13. **Live payouts switch.** A setting, off by default. While it is off, batches can be drafted, approved and sent only with Stripe test keys, and the Payouts screen says so. Turning it on needs the admin permission.
14. **Funds.** Approval is blocked while REFS's available Stripe balance is less than the batch total. Show both numbers.
15. **Sending.** One transfer per item, each with an idempotency key made from the batch and the creator, so a retry can never pay twice. On success, mark the item `sent` and stamp its rows with the payout. On failure, mark it `failed` with Stripe's reason and leave its rows unpaid.
16. **Retry.** A failed item can be retried by a team member with the payouts permission. If it is not retried, its rows are picked up by the next run as catch-up.
17. **After sending.** The creator gets "Payout sent" with the amount. Their first payout unlocks the "Payday" achievement. A failed item sends "Payout could not be sent" to the creator and adds an item to the team's Command Center.
18. **A reversal after a payout** (a refund on money already paid) is a negative row that reduces the creator's next item. REFS never pulls money back from a creator's bank.

## Rules: Stripe onboarding

19. "Set up payouts" creates the connected account if there is none, creates an Account Link, and sends the creator to Stripe. Status becomes `in progress`.
20. On return, and on every account event from Stripe, fetch the account and set the status: `ready` when it can receive transfers, `action needed` when Stripe is asking for something, otherwise `in progress`.
21. `action needed` sends the creator "Stripe needs an update" once per change, and the card offers a fresh link.
22. A creator can earn and qualify before setting up Stripe. Their money is skipped at each run and waits for them. Connecting Stripe unlocks the "Ready to Get Paid" achievement.
23. REFS stores the account ID, status and country. It does not store or display bank details, tax IDs, date of birth or documents.

## Operations

| Operation | Who | In | Out |
|---|---|---|---|
| Start or resume Stripe set-up | Creator | none | A Stripe link to follow. |
| Get my payout account status | Creator | none | Status, and what to do next if anything. |
| Get my payout schedule | Creator | none | Each payout date still to come and each one this campaign has passed, with the amount headed for it, and whether it is locked. Past dates show what was sent. |
| Receive a Stripe account event | Stripe | The event | Updates status. Safe to repeat. |
| Preview a batch | Team, payouts | Campaign, date | The draft as it would be built now. |
| Hold a creator in a batch | Team, payouts | Item, reason | Item becomes `skipped`. |
| Approve a batch | Team, payouts | Batch | Fixes it and starts sending. Blocked if funds are short. |
| Retry an item | Team, payouts | Item | A new attempt with the same idempotency key. |
| List batches and items | Team | Filters | History with amounts, statuses and reasons. No bank details. |

## Screens

- **Creator, Earnings and Payouts, payout account card.** Four states, in the prototype's wording where it exists: not connected ("Connect Stripe to get paid…" with "set up payouts"), in progress ("finish setting up on Stripe" with a resume button), ready ("You're set for [date]. Bank details and tax forms live on Stripe."), action needed ("Stripe needs an update" with a button). Remove the demo label and the disconnect button.
- **Creator, payout strip.** Unchanged in layout. Past dates show the amount actually sent. A skipped payout shows why in one line ("waiting for Stripe set-up", "under the payout minimum").
- **Team, Settings, Campaign and payouts.** Add the payout minimum, the countries paid in, and the live payouts switch.
- **Creator, Earnings and Payouts, rules list.** The line that reads "payout minimum: [TBD]" in the prototype shows the setting, or "no payout minimum" when it is $0.
- **Team, new Payouts screen.** Upcoming payout dates, the draft for the next one (creator, amount, rows, flags for skipped and held), REFS's Stripe balance against the total, an approve button, then results with retry. Reach it from Command Center, which gains "payout to approve" and "payout failures" among the things that need a person.

## Worked examples

Three monthly campaigns in 2027, hold 30 days.

| Campaign | Runs | Payout dates |
|---|---|---|
| January | Jan 1 to Jan 31 | Jan 31, Mar 2 |
| February | Feb 1 to Feb 28 | Feb 28, Mar 30 |
| March | Mar 1 to Mar 31 | Mar 31, Apr 30 |

| # | Row | Earned | Clears | Creator qualified for | Lands in |
|---|---|---|---|---|---|
| 1 | Quest cash | Jan 12 | Jan 12 | January, on Jan 20 | Jan 31 |
| 2 | Commission | Jan 5 | Feb 4 | January only, on Jan 20 | Mar 2 |
| 3 | Commission | Jan 5 | Feb 4 | January (Jan 20) and February (Feb 15) | Feb 28 |
| 4 | Commission | Jan 31 | Mar 2 | January only, on Jan 20 | Mar 2 |
| 5 | Commission | Jan 5 | Feb 4 | February only, on Feb 15 | Feb 28 |
| 6 | Commission | Jan 5 | Feb 4 | March only, on Mar 10 | Mar 31 |
| 7 | Commission | Feb 20 | Mar 22 | February, on Feb 15 | Mar 30 |
| 8 | Commission | Feb 28 | Mar 30 | February, on Feb 15 | Mar 30 |
| 9 | Second part of month 1 | Mar 5 | Mar 5 | January only | Mar 31, shown locked. If they never qualify for March it moves to the next campaign. |
| 10 | Commission | Feb 3 | Mar 5 | January and March (Mar 10), not February | Mar 31 |
| 11 | Quest cash | Jan 25 | Jan 25 | February only, on Feb 15 | Feb 28 |

Today is Mar 15 in rows 1 to 11, and March is the current campaign.

Compare rows 2, 3 and 5: the same payment. A creator who qualified for January and February is paid on Feb 28, the earliest date open to them. One who qualified for January only waits for January's own second date, Mar 2. One who missed January and qualified for February is paid on Feb 28. Nobody who qualified on time waits longer than someone who did not.

## Edge cases

- A creator qualifies on a payout date itself: they are in that day's batch.
- Two campaigns pay on the same day: the creator sees two amounts on that date, one per campaign. Rows whose date is open (Rule 4) are paid in that day's batch; current-campaign rows with no open date are shown locked against it (Rule 5) and stay out of the batch.
- A campaign is edited after it starts and a payout date moves: assignments follow the new dates. A date that already has an approved batch cannot be moved or removed.
- A batch is approved and some transfers fail: the batch is `sent with failures`. The successful items are final.
- A creator connects Stripe the day after a payout: their rows are catch-up in the next run of any campaign. Qualification is not tested again for rows that were already due.
- A creator's Stripe account goes from `ready` to `action needed` between approval and sending: the transfer fails and the item is retried or caught up later.
- The team holds a creator in a batch: the rows carry to the next run. Use this, with a reason, for a fraud review.
- A payout date with nothing to pay: the batch is created empty and closes itself. No approval needed.
- No campaign is running and none is queued: rows wait (Rule 6). The team sees the waiting total on the Payouts screen.

## Settings

| Setting | Default |
|---|---|
| Payout minimum | $0 (none) |
| Countries creators can be paid in | United States |
| Live payouts | off |
| Refund hold | 30 days |
| Retained users before quest cash pays | 1 |

## Acceptance checks

1. Each row in the worked examples lands on the date in the table, for the qualification dates given, with today as Mar 15.
2. A row that clears on a payout date is in that date's batch. A row that clears the day after is not.
3. A creator who has not qualified sees current-campaign money against the coming payout date, marked locked, and is not in the batch on that date.
4. A creator who qualifies after a missed date is paid everything that was held, on the first payout date after they qualify.
5. A row from a campaign the creator qualified for is paid on a later campaign's date when that date is earlier and the creator qualified for that campaign too (worked example, row 3).
6. A batch cannot be sent without approval, and approval needs the payouts permission.
7. Approval is blocked when REFS's Stripe balance is under the batch total.
8. Sending a batch twice, or retrying an item, produces one transfer per creator.
9. A creator whose Stripe account is not `ready` is skipped with that reason and is paid in the next run after it becomes `ready`.
10. A creator under the payout minimum is skipped and their rows carry forward. With the minimum at $0 no one is skipped for this reason.
11. A creator whose rows sum to a negative amount is skipped. The negative reduces their next payout.
12. Quest cash for a creator with no retained users is never in a batch. After their first retained user it is in the next one they qualify for.
13. A failed transfer leaves its rows unpaid, shows the reason to the team, and notifies the creator.
14. After a batch is sent, each paid row carries its payout, the creator's "paid out" rises by the item amount, and the four money identities in file 2 still hold.
15. The first payout a creator receives unlocks "Payday". Connecting Stripe unlocks "Ready to Get Paid".
16. No REFS table, log or screen contains a bank account number, tax ID or tax form.
17. A creator returning from Stripe before finishing is `in progress`, not `ready`.
18. In test mode, a full run (draft, approve, transfer, row stamping, notification) completes against Stripe test accounts.
19. With the live payouts switch off and live keys present, approving a batch sends nothing and says why.

## What the support agent needs

Update these answers to read live values: "how do I set up payouts" (real status), "when do I get paid" (real amounts and dates), "is there a payout minimum" (the setting; "no minimum" when it is $0), "what about taxes" (unchanged). Add an answer for "why wasn't I paid" that reads the creator's last skip reason.
