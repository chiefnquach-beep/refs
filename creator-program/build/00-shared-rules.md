# 00. Shared rules

Everything here applies to all eight systems. Where a system file says something different, this file wins.

## 1. The one principle

Activity moves the board. Paid users who stay unlock the rewards.

XP and level rise with everything a creator does. Rank, rev share, prizes and quest cash all wait for retained users. If you are ever unsure which number a feature should read, this is the test: anything that costs REFS money reads retained users and rank, never raw sign-ups or level.

## 2. Vocabulary

Use these words with exactly these meanings, in code and on screen.

| Term | Meaning |
|---|---|
| Creator | A REFS user enrolled in the creator program. It is the same account as their normal REFS user. There is one user ID, not two. |
| Team member | REFS staff with access to the team side of the dashboard. |
| Referred user | A REFS user credited to one creator. Set once, at sign-up (file 1). |
| Sign-up | A referred user whose account has been created and verified. |
| Off waitlist | A referred user who has been let into the product. |
| Paid user | A referred user with at least one month paid for and not refunded. |
| Retained user | A referred user with at least two months paid for, neither refunded. |
| Month N | The Nth month one referred user has paid for. Month 1 is their first. On a monthly plan each payment is a month. On an annual plan the payment is split into 12 monthly instalments, and each instalment is a month when it comes due (file 2, Rule 16). |
| XP | Points a creator earns for sign-ups, paid users, approved quests and achievements. |
| Level | A number worked out from XP alone. Total XP to reach level L is `curve × L × (L − 1)`, with curve = 50. |
| Rank | E, D, C, B, A or S. A rank needs both a level and a number of retained users. |
| Rank level | The creator's level, capped just below the first rank whose retained-user minimum they have not met. Rank and everything that depends on it read this number. |
| Rev share | The percentage of months 2 to 12 a creator earns. Set by rank. |
| Prestige | A restart the creator may choose at the top rank. Level, XP and the retained-user count toward ranks go back to the start. Earnings, achievements and the rev share reached are kept. |
| Prestige floor | The rev share kept after a prestige. The creator's rate is the higher of their rank's rate and this floor. |
| Campaign | A dated period with one or more payout dates and a set of requirements. One runs at a time. |
| Requirement | A quest every creator has to finish in a campaign to be paid for it. |
| Qualified | A creator has had every requirement of a campaign approved. The date is stored per creator, per campaign. |
| Hold | Days a commission waits after the payment it came from before it can be paid out. Covers the refund window. |
| Ledger row | One line of a creator's earnings: an amount, why, when, and where it is in its life. |
| Payout | Money actually sent to a creator through Stripe on a payout date. |
| Claim | A creator's request for a prize they have unlocked. |

## 3. Money

- Store every amount as integer cents in USD.
- Round to the cent with half-up rounding at the moment an amount is created. Never round a total.
- A split of one amount into two parts is "first part rounded half up, second part is the remainder". The parts always add back to the original.
- Commission is worked out on what the referred user actually paid for the subscription after any discount, before sales tax.
- Ledger rows are immutable. A refund, a correction or a reversal is a new row with a negative or positive amount and a reason.

The prototype uses floating-point math and can be a cent off on a split. Where the two differ, the rule above is correct.

## 4. Dates and time

- Store timestamps in UTC.
- Campaign dates, payout dates and hold expiry are calendar dates in one program time zone. The time zone is a setting. Default it to the time zone REFS's billing reports already use; if there is none, UTC.
- "Clears" means: the payment date plus the hold, as a calendar date in the program time zone. A 30-day hold on a payment made January 5 clears February 4.
- A payout date includes anything that clears on that date.

## 5. Who can do what

The prototype has one creator view and one team view. Production needs the team view split by sensitivity.

| Permission | Allows |
|---|---|
| Creator | Their own dashboard, earnings, claims, saved address, kit downloads, permissions and consent records. Nothing about other creators. |
| Team | Roster, quests, reviews, broadcasts, agent knowledge, prize queue without addresses, content rules, formats, platforms. |
| Team, fulfillment | Everything in Team, plus shipping addresses, stock and prize orders. |
| Team, payouts | Everything in Team, plus payout runs and ledger adjustments. |
| Team, admin | Everything, plus settings and permissions, terms and opt-ins. |

Use the roles and permission system REFS already has. Add these as permissions inside it. Ship the fulfillment, payouts and admin permissions granted to no one; an existing REFS administrator assigns them in the admin screen.

## 6. Settings

These already exist in the prototype (`config/default-config.json`). They are read by the systems in this package and edited in the team Settings screens.

| Setting | Default | Read by |
|---|---|---|
| XP per sign-up / off waitlist / paid user | 2 / 0 / 50 | 1, 2 |
| Level curve | 50 | 2 |
| Rank levels (E, D, C, B, A, S) | 1, 5, 10, 20, 25, 50 | 2, 6 |
| Retained users needed per rank | 0, 1, 10, 40, 100, 500 | 2, 6 |
| Rev share per rank | 20, 20, 23, 27, 30, 35 percent | 2 |
| Month 1 paid after the hold | 50 percent | 2 |
| Month the rest of month 1 is paid | 3 | 2 |
| Refund hold | 30 days | 2, 3 |
| Retained users before quest cash pays | 1 | 2, 3 |
| Campaign start, end, payout dates | per campaign | 2, 3 |
| Paid plans open | January 1, 2027 | 1, 2 |

These are new. Add them to Settings.

| Setting | Default | Added by |
|---|---|---|
| Program time zone | REFS's billing time zone, else UTC | all |
| Link path prefix | `/r/` | 1 |
| Code discount | 10 percent | 1 |
| Link click remembered for | 30 days | 1 |
| Program start date | Start of the first live campaign | 1 |
| Earning window | 12 payments, within 12 months of the first | 2 |
| Payout minimum | $0 (none) | 3 |
| Countries creators can be paid in | United States | 3 |
| Countries prizes ship to | United States | 4 |
| Days a delivered claim keeps its address | 90 | 4 |
| Second approval for prize orders over | $250 | 5 |
| Days to ship after address confirmed | 10 business days | 5 |
| Profile badges, phase 2 | off | 6 |
| Kit file size limit | 25 MB | 7 |
| Days a replaced kit file is kept | 30 | 7 |
| Accept links from other platforms | on | 8 |
| Show post stats | off | 8 |
| Videos per campaign requirement | 12 | 8 |
| Kit file size limit for the clip library group | 500 MB | 8 |

## 7. Events between systems

Systems talk to each other through these events. Use whatever REFS already uses for background work (a queue, a job table, direct calls inside one transaction). What matters is that each one happens exactly once and in order per creator.

| Event | Raised by | Effect |
|---|---|---|
| Referred user signed up | 1 | Creator gains sign-up XP. Sign-up count rises. |
| Referred user off waitlist | 1 | Creator gains off-waitlist XP (0 by default). |
| Referred user made payment N, or annual instalment N came due | 2 | Ledger rows created. N = 1: paid count rises, paid-user XP. N = 2: retained count rises. |
| Payment refunded or disputed | 2 | Reversal rows. Paid or retained count may fall. |
| Creator's level, rank level or rank changed | 2 | Rank-up notice, prize unlocks, rank-gated quests open, rev share changes for future payments, public profile updates (file 6). |
| Creator qualified for a campaign | The dashboard (build spec 4.3) | Locked money becomes payable on that campaign's dates (file 3). |
| Quest approved with cash | The dashboard (build spec 5) | A quest-cash ledger row is created (file 2). |
| Prize claimed | The dashboard (build spec 6) | Address requested if the prize ships (file 4). A unit is reserved (file 5). |
| Payout sent or failed | 3 | Ledger rows marked. Creator notified. |
| Kit file added or replaced | 7 | Program change log line. Support agent answer updates. |
| Terms version published, or opt-in activated or given new text | 8 | Consent prompt and inbox message for every creator. Change log line. |
| Content rule or format changed | 8 | Quest window rules, kit "What a post needs" slot and support agent answer update. Change log line. |

## 8. Messages to creators

All messages use the inbox the HUD already has (build spec section 7.1): a type, a priority, a title, a body and a link. These systems add the messages below. Keep the prototype's voice: sentence-case titles, lower-case bodies, short, no exclamation marks.

| When | Type | Priority | Title |
|---|---|---|---|
| A prize that ships is claimed and no address is on file | reward | normal | "Add your shipping details" |
| A prize ships | reward | normal | "Your prize shipped" |
| A payout is sent | payout | normal | "Payout sent" |
| A payout fails | warning | high | "Payout could not be sent" |
| Stripe needs something from the creator | warning | high | "Stripe needs an update" |
| Terms published, or an opt-in activated or given new text | announce | normal | "Review your REFS creator terms" |

Message limits in the build spec (one full-screen window per visit, two banners on open) apply to these as well. Do not send a message per ledger row. A creator with hundreds of referred users would be buried; the Earnings page is where rows are read.

## 9. The support agent

The dashboard has a support agent ("Ask REFS") that answers from a knowledge base and the creator's own numbers. Each system file lists the answers that have to change when that system ships. Two rules hold everywhere:

- The agent is given numbers and dates the creator can already see on their own screens. It is never given addresses, bank or tax details, other creators' data, or a referred user's personal details.
- When a system changes something creators can see, it writes one plain line to the program change log (build spec section 7.2), so the "what's new" answer stays current.

## 10. What done looks like for the whole package

- A person can click a creator's link, sign up, pay, and the creator's dashboard shows the sign-up, the paid user, the XP and the commission with no one typing a number.
- On a payout date, a team member with the payouts permission reviews one screen, approves, and the right creators are paid the right amounts through Stripe.
- A creator who unlocks a prize gives an address in a form, the team sees it in one queue, and stock is correct afterwards.
- A creator's rank and prestige star show on their REFS profile.
- Creators can download the brand files the team has uploaded, and nothing shows for a file that has not been uploaded.
- A creator can submit clips as campaign videos, and every terms acceptance and opt-in is on record with the version they saw.
