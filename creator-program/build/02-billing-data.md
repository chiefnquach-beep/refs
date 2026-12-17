# 02. Billing data and the commission ledger

## Purpose

Turn every payment, refund and cancellation by a referred user into the right lines on their creator's ledger, and keep the counts (paid users, retained users) that ranks and prizes depend on. This is the system that decides how much REFS owes each creator. File 3 decides when it is sent.

## What the prototype shows today

- The Earnings and Payouts page shows money tiles, a "how it adds up" line, a line for month-1 money still to come, the rev share ladder, and a ledger table with filters. Open it in the prototype before you start; the layout and wording are approved.
- All of it is generated in the browser from a made-up group of users (`cohort()` and `ledger()` in the prototype). A comment there marks the spot: "Production: these are rows from billing".
- The prototype applies the creator's current rev share to every past payment. Production must not (Rule 5).

## Scope

In scope: receiving billing events for referred users, numbering each user's payments, creating ledger rows, reversals, paid and retained counts, XP for paid users, rank history, quest-cash rows, the creator's earnings summary and ledger, team adjustments, and a daily reconciliation.

Out of scope: charging users (REFS billing does that already), deciding which payout a row goes in and sending money (file 3), and campaign and quest screens (already specified in the build spec).

## Where the events come from

Use the subscription billing REFS already runs. These instructions assume it can tell you about four things, for monthly and annual plans alike. With Stripe Billing the usual event names are in brackets; confirm them against the integration that exists.

| What happened | Typical event |
|---|---|
| A subscription payment succeeded, monthly or annual | `invoice.paid` |
| A payment was refunded, fully or partly | `charge.refunded` |
| A card dispute was opened, then won or lost | `charge.dispute.created`, `charge.dispute.closed` |
| A subscription ended | `customer.subscription.deleted` |

Ignore every event for a user who has no active referral.

## Data

**Referred payment.** One per successful subscription payment by a referred user.

| Field | Notes |
|---|---|
| referred user, creator | From the referral. |
| billing reference | The billing system's ID for the payment. Unique. This is what makes processing safe to repeat. |
| paid at | |
| amount paid | Cents. After discount, before sales tax. |
| plan | $9.99 or $19.99 plan at the time. |
| billing period | `monthly` or `annual`. |
| month number | Set once when the payment is recorded (Rule 1). Never renumbered. |
| counts as a month | False for a mid-cycle charge such as an upgrade top-up (Rule 9), and for an annual payment itself (its instalments count instead, Rule 16). |
| from instalment | For an instalment, the annual payment it belongs to and its number, 1 to 12. |
| refunded amount, refunded at | Empty unless refunded. |

**Ledger row.** One line of a creator's earnings. Immutable.

| Field | Notes |
|---|---|
| creator | |
| referred user | Empty for quest cash and adjustments. |
| referred payment | The payment this row came from, if any. |
| type | `month1_first`, `month1_rest`, `month_n`, `reversal`, `quest_cash`, `adjustment`. |
| month number | 1 to 12 for commission rows. |
| rate | The percentage used. Stored, not looked up later. |
| amount | Cents. Negative for reversals. |
| earned on | The calendar date the row counts from. |
| clears on | Earned on plus the hold. Same day for rows with no hold. |
| campaign | The campaign running on the earned-on date (file 3, Rule 1). |
| reverses | For a reversal, the row it cancels. |
| reason, created by | Required for adjustments. |
| payout | Empty until a payout that includes the row is sent (file 3). |

**Annual instalment.** Twelve per annual payment, created when the annual payment is recorded.

| Field | Notes |
|---|---|
| annual payment | The referred payment for the whole year. |
| number | 1 to 12. |
| amount | Cents. See Rule 16. |
| due on | The annual payment date for number 1. The same day of the month, 1 to 11 months later, for numbers 2 to 12. If that day does not exist in a month, the last day of that month. |
| status | `scheduled`, `processed`, `cancelled`. |
| processed as | The referred payment created for it when it came due. |

**Month-1 remainder.** Stored on the `month1_first` row or beside it: the cents still owed, the vest month in force when it was created, and whether it has been paid, or lost.

**Creator counters.** Sign-ups, off waitlist, paid users by plan, retained users, retained users at last prestige, XP. Keep them as stored numbers for speed, and be able to rebuild every one of them from referrals and payments.

**Rank history.** One row each time a creator's rank changes: creator, rank, rate, from when. Needed for Rule 5.

## Rules

1. **Numbering.** A payment's month number is one more than the number of that user's earlier payments that count as a month and are not fully refunded. It is set when the payment is recorded and does not change afterwards.
2. **Earning window.** Commission is earned on month numbers 1 to 12, and only on payments made within 12 months of the user's first payment. Later payments are recorded and earn nothing.
3. **Month 1.** The creator earns 100 percent of the amount paid, in two parts.
   - First part: the "month 1 paid after the hold" percentage (50) of the amount, rounded half up. Row type `month1_first`. It has the normal hold.
   - Second part: the remainder (amount minus first part). It becomes a row of type `month1_rest` on the day the same user makes the payment whose month number equals the "month the rest is paid" setting (3). It has no hold.
   - If the percentage is 100 there is no second part.
   - The split and the vest month are fixed when month 1 is recorded. A later change to the settings does not alter payments already made.
4. **Months 2 to 12.** The creator earns their rate times the amount paid, rounded half up. Row type `month_n`. Normal hold.
5. **The rate is the one in force when the payment was made.** It is the higher of the rev share for the creator's rank at that moment and their prestige floor. Work out the commission before applying the payment's own effect on the counters, so a payment that causes a rank-up is paid at the old rate. Rank-ups are never back-paid.
6. **The second part is lost if the user leaves first.** If the subscription ends before the vest-month payment, show the remainder as "won't arrive". If the same user comes back and makes that payment inside the earning window, create the row then.
7. **Refunds.** For a full refund, create one `reversal` row for each commission row that came from the refunded payment, with the opposite amount, dated the day of the refund, no hold. For a partial refund, reverse the same share of each, rounded half up. A reversal comes off the creator's next payout; if that makes their balance negative, the negative carries forward. If month 1 is refunded before its second part is paid, the second part is lost.
8. **Disputes.** Treat an opened dispute as a full refund. If REFS wins it, create an `adjustment` row that restores the amount.
9. **Mid-cycle charges.** A top-up charge from changing plan mid-month earns commission at the rate of the month it falls in. It does not count as a month and does not advance the month number.
10. **Counters.** After the rows for a payment are written:
    - Month 1: the user becomes a paid user. Paid count rises by one, the creator gains the paid-user XP (50), achievements are checked.
    - Month 2: the user becomes a retained user. Retained count rises by one.
    - After a refund, recount that user: paid if they have one unrefunded payment, retained if they have two. Lower the creator's counts if the answer changed. XP already awarded stays.
    - Then recompute level, rank level and rank, and write rank history if the rank changed.
11. **After a prestige.** Retained users toward ranks is the retained count minus the count stored at the creator's last prestige. Level is worked out from XP earned since the last prestige. Everything else (the quest cash minimum, achievements, earnings) uses the full counts.
12. **Rank can fall.** A refund of a second payment can take a creator under a rank's minimum. Their rank and future rate drop. Prizes already claimed are not taken back.
13. **Quest cash.** When a quest carrying cash is approved, create a `quest_cash` row dated that day with no hold, for the campaign running at approval. The amount is the quest's flat cash, or for per-rank cash the amount set for the creator's rank at approval, or for the nearest lower rank that has one. A creator below the lowest rank with an amount gets no row. The row is held, not lost, until the creator's retained count reaches the "retained users before quest cash pays" setting.
14. **Void and reassigned referrals (file 1).** Void: reverse every row that came from that user, paid or not. Reassigned: reverse the first creator's unpaid rows and create matching rows for the second creator with the original dates; rows already paid stay, and the team settles the difference with an adjustment if they choose to.
15. **Adjustments.** A team member with the payouts permission can add a positive or negative `adjustment` row with a reason. Nothing else lets a person change a balance.
16. **Annual plans are spread across the year.** An annual payment creates no ledger rows of its own. Instead:
    - It is split into 12 instalments. Each is the annual amount divided by 12, rounded down to the cent. The cents left over are added to instalment 1, so the 12 always add up to the amount paid.
    - Instalment 1 comes due on the payment date. The rest come due on the dates in the data table above.
    - A daily job processes every instalment that has come due: it creates a referred payment dated the due date, for the instalment's amount, that counts as a month, with the billing reference of the annual payment plus the instalment number. That payment then goes through Rules 1 to 13 exactly like a monthly payment made that day: its month number, the month-1 split, the rate in force that day, the normal hold, the paid and retained counts, and the earning window.
    - Turning off renewal does not stop instalments. The user has paid for the year, so the subscription counts as running until the last instalment has come due. Rule 6 applies only once the paid year is over.
    - Full refund or dispute of the annual payment: every instalment not yet processed is cancelled, and every commission row from the processed ones, including the second part of month 1, is reversed by Rule 7.
    - Partial refund: cancel instalments not yet processed, latest first, until the cancelled amount covers the refund. If the refund is more than what was still scheduled, reverse the rest from processed instalments, newest first, by Rule 7.
    - A user who moves from monthly to annual carries on their month count. Instalments past month number 12 earn nothing.

## What the creator sees

All amounts are sums of ledger rows. These names match the Earnings page.

| Number | How it is worked out |
|---|---|
| Earned | Sum of every row that is not a reversal. |
| Refunds | Sum of reversal rows. Zero or negative. |
| Net | Earned plus refunds. |
| Paid out | Sum of rows in payouts that have been sent. |
| Next payout | Sum of unpaid rows that file 3 assigns to the next payout date. Shown as two parts: cleared, and still in hold but clearing by that date. |
| Later payouts | Net minus paid out minus next payout. Includes quest cash that is held. |
| Still to come from month 1 | Sum of unpaid second parts for users still subscribed, with the number of users and the next expected date. Not counted in earned. |
| Won't arrive | Sum of second parts lost to cancellations and refunds, with the number of users. Not counted in earned. |
| Campaign total | Commission and reversal rows earned on dates inside the campaign, plus quest cash approved in it. |

These must hold for every creator at all times:

- Earned + refunds = net.
- Net = next payout + later payouts + paid out.
- Next payout = cleared + still in hold.
- The ledger rows add up to net.

Each ledger line shows the date, the referred user's public REFS handle, what it is ("month 1 · first 50%", "month 4 · 23%", "month 1 · other 50% (reached month 3)", "refund", the quest title), its state ("in hold until feb 4", "cleared", "refund", "held"), the payout date it is headed for, and the amount. Never show a referred user's email, name or payment details.

Before the "paid plans open" date there are no payments. The page shows its preview state, as in the prototype.

## Operations

| Operation | Who | In | Out |
|---|---|---|---|
| Receive a billing event | Billing system | The event | Rows and counters by the rules above. Processing the same event again changes nothing. Events that arrive out of order still give the right result (a refund before its payment is retried later, not dropped). |
| Get my earnings summary | Creator | none | The numbers in the table above. |
| Get my ledger | Creator | Filter (all, cleared, in hold, refunds, held), page | Rows, newest first. |
| Get a creator's summary and ledger | Team | Creator | The same, for any creator. |
| Add an adjustment | Team, payouts | Creator, amount, reason | One row and an audit entry. |
| Rebuild counters | Team, admin | Creator | Recomputes counts and XP from referrals and payments and reports any difference from the stored numbers. |
| Reconcile | Scheduled, daily | none | Compares the billing system's payments for referred users against referred payments and lists anything missing or different for the team. |

## Screens

- **Creator, Earnings and Payouts.** Every tile, the "how it adds up" line, the month-1 line with its "why?" link, and the ledger read from this system. Keep the layout.
- **Creator, home.** Paid users, retained users, XP, level, rank and the campaign total read from this system.
- **Team, roster.** Each creator's paid and retained counts, rank and campaign total are real. Add the creator's ledger and the adjustment form for team members with the payouts permission.

## Worked examples

Hold 30 days, month 1 split 50 percent, vest month 3. Dates are in 2027.

**A. One user on the $19.99 plan, paying $17.99 with the code. Creator is at 23 percent throughout.**

| Date | Event | Row | Amount | Clears |
|---|---|---|---|---|
| Jan 5 | Payment 1 | `month1_first` | $9.00 | Feb 4 |
| Feb 5 | Payment 2 | `month_n`, month 2, 23% | $4.14 | Mar 7 |
| Mar 5 | Payment 3 | `month_n`, month 3, 23% | $4.14 | Apr 4 |
| Mar 5 | Payment 3 | `month1_rest` | $8.99 | Mar 5 |
| Apr 5 to Dec 5 | Payments 4 to 12 | `month_n`, 23% | $4.14 each | 30 days after each |

The user becomes a paid user on Jan 5 and a retained user on Feb 5. Over 12 payments the creator earns $17.99 + 11 × $4.14 = $63.53. Payment 13 earns nothing.

**B. One user on the $9.99 plan, paying $8.99, who cancels after one payment.**

`month1_first` is $4.50 (half of $8.99 is $4.495, rounded half up). The remainder, $4.49, shows as "won't arrive". The creator earns $4.50. The user counts as a paid user and never as a retained user.

**C. The same user, refunded on day 6.**

Rows: +$4.50 on the payment date, −$4.50 on the refund date. Net $0. The paid count goes back down by one. The 50 XP stays.

**D. A rank-up between two payments.**

A creator is at 20 percent on Feb 10 when a user pays $17.99 for month 2: the row is $3.60. The creator reaches C-rank (23 percent) on Feb 20. The same user's month 3 payment on Mar 10 earns $4.14. The February row stays $3.60.

**E. One user on an annual plan.** The price here is only for the example: $179.90 for the year. Creator is at 23 percent throughout.

$179.90 ÷ 12 is $14.99 with 2 cents left over, so instalment 1 is $15.01 and instalments 2 to 12 are $14.99.

| Date | Event | Row | Amount | Clears |
|---|---|---|---|---|
| Jan 5 | Annual payment, instalment 1 | `month1_first` | $7.51 | Feb 4 |
| Feb 5 | Instalment 2 | `month_n`, month 2, 23% | $3.45 | Mar 7 |
| Mar 5 | Instalment 3 | `month_n`, month 3, 23% | $3.45 | Apr 4 |
| Mar 5 | Instalment 3 | `month1_rest` | $7.50 | Mar 5 |
| Apr 5 to Dec 5 | Instalments 4 to 12 | `month_n`, 23% | $3.45 each | 30 days after each |

The user becomes a paid user on Jan 5 and a retained user on Feb 5, not on the day the year was paid for. Over the year the creator earns $15.01 + 11 × $3.45 = $52.96. A full refund on Apr 20 cancels instalments 5 to 12 and reverses the rows from instalments 1 to 4, including the $7.50.

**Commission on one payment, by plan and rate.**

| Rate | On $8.99 | On $17.99 |
|---|---|---|
| Month 1, first 50% | $4.50 | $9.00 |
| Month 1, remainder | $4.49 | $8.99 |
| 20% | $1.80 | $3.60 |
| 23% | $2.07 | $4.14 |
| 27% | $2.43 | $4.86 |
| 30% | $2.70 | $5.40 |
| 35% | $3.15 | $6.30 |

## Edge cases

- A payment event arrives twice, or a day late: one set of rows, dated by when the payment was made.
- A user with no referral enters a creator's code at their first checkout (file 1, Rule 5): the referral is recorded before the payment is processed, so that payment is month 1 for the creator.
- A user's first payment is refunded and they pay again a month later: the new payment is month 1 again (Rule 1) and earns a new month 1.
- The third payment is refunded after the second part of month 1 was created: reverse the month 3 row. The second part stays, because the user did reach month 3.
- The settings for the split change in February: January's month-1 payments keep the split they were recorded with.
- A referred user moves from the $9.99 plan to the $19.99 plan: each payment earns on what was paid that month.
- A one-off payment that is not a subscription: record it, create no commission row, and do not count it as a month.
- An annual user who turns off renewal in month 4: instalments 5 to 12 still come due and earn as normal. Nothing is earned on a second year because of the earning window.
- An annual payment's refund event arrives before instalment 1 has been processed: cancel all 12. Nothing was earned.
- A creator prestiges: counters for rank restart, rows and money are untouched, and their rate cannot fall below the floor.
- A creator is removed from the program: stop creating commission rows from the removal date. Rows already earned follow the normal payout rules.

## Settings

| Setting | Default |
|---|---|
| Month 1 paid after the hold | 50 percent |
| Month the rest of month 1 is paid | 3 |
| Rev share per rank | 20, 20, 23, 27, 30, 35 percent |
| Refund hold | 30 days |
| Earning window | 12 payments, within 12 months of the first |
| Retained users before quest cash pays | 1 |
| XP per paid user | 50 |

## Acceptance checks

1. Worked example A produces exactly the rows, amounts and clear dates in its table.
2. Worked examples B, C and D produce the amounts stated.
3. Every amount in the commission table is reproduced to the cent.
4. For any payment, `month1_first` plus the remainder equals the amount paid.
5. The same payment event processed three times creates one referred payment and one set of rows.
6. A refund event that arrives before its payment event ends in the same rows as the normal order.
7. A user with one payment is a paid user and not a retained user. With two, both.
8. A creator with 3,000 sign-ups and no paid users is E-rank, whatever their level. One retained user and level 5 makes them D-rank.
9. A creator at level 29 with 11 retained users is C-rank at 23 percent.
10. A payment that makes a creator rank up is paid at the rate before the rank-up. The next payment is paid at the new rate.
11. After a prestige, the creator's rate is at least their floor, and retained users toward ranks start again from zero while the full retained count is unchanged.
12. A user who cancels after month 2 leaves their remainder under "won't arrive". If they return and make their third payment inside the window, the remainder becomes a `month1_rest` row and leaves "won't arrive".
13. The 13th payment by a user creates no commission row.
14. Quest cash approved for a creator with no retained users is a row that shows as held. When their first user makes a second payment, it stops being held.
15. Per-rank quest cash with amounts for C and A pays a B-rank creator the C amount and a D-rank creator nothing.
16. The four identities under "What the creator sees" hold after each of the checks above.
17. An adjustment needs the payouts permission and a reason, and appears in the audit log.
18. "Rebuild counters" on a creator whose stored counts were tampered with reports the difference.
19. An event for a user with no referral creates nothing.
20. The creator's ledger never contains a referred user's email, name or payment details.
21. Worked example E produces exactly the instalments, rows, amounts and clear dates in its table, and the 12 instalments add up to the annual amount.
22. An annual payment on Jan 31 has instalments due Jan 31, Feb 28 (Feb 29 in a leap year), Mar 31, Apr 30 and so on.
23. An annual user whose renewal is turned off in month 4 still produces rows for instalments 5 to 12.
24. A full refund of an annual payment in month 4 leaves the creator's net for that user at $0 and no instalment scheduled.
25. Processing the same due instalment twice creates one referred payment and one set of rows.

## What the support agent needs

Update these knowledge base answers so they read real numbers: "how much have I made", "when do I get paid", "what's the 30-day hold", "what happens with refunds", "why did I only get half of month 1", "what's a retained user". The wording stays; the numbers come from this system.
