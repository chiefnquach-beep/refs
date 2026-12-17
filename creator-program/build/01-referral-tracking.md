# 01. Referral tracking

## Purpose

Give every creator one link and one code, and record which creator each new REFS user came from. Everything else in the program (XP, rank, commission, prizes) is counted from these records, so a wrong or missing attribution is a wrong payout later.

## What the prototype shows today

- The creator's home screen shows a link and a code with copy buttons. Both are placeholders: `refs.me/[your-link]` and `SAMPLE10`.
- Four counters drive the dashboard: sign-ups, off waitlist, paid users on the $9.99 plan, paid users on the $19.99 plan. In the prototype they are typed-in example numbers (`funnel` in `config/sample-state.json`).
- The support agent already tells creators: "first touch wins. credit goes to the link a person signed up through. if they later click someone else's link, it doesn't change." and "you can't refer yourself or use your own code."

## Scope

In scope: creating links and codes, remembering a link click until sign-up, recording the referral at sign-up, the counters and events that follow, blocking self-referral, and team tools to look up and correct a referral.

Out of scope: payments and commission (file 2), the discount itself if REFS's billing already supports promo codes (reuse it), and click analytics beyond a simple count.

## Data

**Creator link.** One per creator.

| Field | Notes |
|---|---|
| creator | The creator's REFS user ID. |
| slug | Unique, case-insensitive, letters, digits and hyphens. Starts as the creator's handle without the `@`. |
| active | False stops new attributions (Rule 9). |
| created at | |

**Creator code.** One per creator.

| Field | Notes |
|---|---|
| creator | |
| code | Unique, upper case, letters and digits. Starts as the first 10 letters and digits of the handle plus `10`, the way the prototype builds it (`@example_ripper` becomes `EXAMPLERIP10`). On a clash, the team member enrolling the creator is asked to type a different one. Never add random characters. |
| discount | 10 percent off the monthly price. $9.99 becomes $8.99 and $19.99 becomes $17.99. |
| active | |

**Link click.** Kept only long enough to connect a click to a sign-up.

| Field | Notes |
|---|---|
| link | |
| clicked at | |
| visitor token | A random value stored in a first-party cookie. Not an IP address, not a fingerprint. |
| expires at | Click time plus the "link click remembered for" setting. |

**Referral.** At most one per referred user, for life.

| Field | Notes |
|---|---|
| referred user | Unique. |
| creator | |
| source | `link` or `code`. |
| attributed at | When the referral was recorded. |
| signed up at | When the account was verified. |
| off waitlist at | Empty until it happens. |
| status | `active`, `void` (self-referral or fraud, counts for nothing), or `reassigned` (team correction, with a pointer to the new row). |

## Rules

1. **First touch wins and it is permanent.** A user's referral is set once, at sign-up. Nothing a user does later changes it: not a second link, not another creator's code at checkout.
2. **At sign-up, look for a link first.** If the browser or device has an unexpired link click, the referral goes to that link's creator, with source `link`. If there are several unexpired clicks, the earliest one wins.
3. **No link click: use the code.** If the user types a creator's code at sign-up, the referral goes to that code's creator, with source `code`.
4. **A link from one creator and a code from another.** The link's creator gets the referral (it came first). The code still gives the user the discount.
5. **A user with no referral who enters a code at their first checkout** is attributed to that code's creator then, with source `code`. Creators say their code out loud in videos, so this is how a viewer who signed up without the link is credited. It is the only case where a referral is created after sign-up, and only when none exists and the user has never paid.
6. **Users who joined before the program started are never attributed.** A user whose account was created before the "program start date" setting cannot become a referred user, by link or by code. They can still use a code for the discount.
7. **A link click only counts toward a sign-up.** A logged-in user who follows a creator's link is not attributed by the click.
8. **No self-referral.** A creator cannot be their own referred user. Void the referral, whenever it is found, if the referred user is the creator or shares the creator's verified email, phone or payment method. A void referral earns no XP, no commission and no count, and is listed for the team to review.
9. **Ending a creator.** When the team removes a creator from the program, their link stops attributing and redirects to the normal sign-up page, and their code stops working. Referrals already recorded stay as they are. A paused creator's link and code keep working and keep attributing.
10. **A sign-up counts when the account is verified,** using whatever verification REFS already requires of a normal account. An unverified account is not a sign-up and earns no XP.
11. **Arriving by link applies the creator's code for the user** at checkout, so they get the 10 percent without typing it.

## Operations

| Operation | Who | In | Out |
|---|---|---|---|
| Follow a link | Anyone | Slug | Records a click, sets the visitor cookie, redirects to sign-up. Unknown or inactive slug: redirect to sign-up with no click recorded. Never an error page. |
| Check a code | Anyone at sign-up or checkout | Code | Valid or not, and the discount. Does not reveal whose code it is. |
| Record a referral | The sign-up flow | New user, visitor token, code if entered | Creates the referral by Rules 1 to 8. Safe to call twice for the same user. |
| Record a referral at first checkout | The checkout flow | User, code entered | Creates the referral only under Rule 5. Otherwise does nothing. |
| Mark off waitlist | The waitlist flow | User | Sets the date, raises the event. |
| Get my link, code and counters | Creator | none | Link, code, sign-ups, off waitlist, paid by plan, retained. |
| Change a slug or code | Team, admin | Creator, new value | Checks it is unique. The old slug keeps redirecting to the new one. |
| Look up a referral | Team | User or creator | The referral and how it was attributed. |
| Void or reassign a referral | Team, admin | Referral, reason | Writes the change and the audit log. Does not rewrite ledger rows already paid; file 2 says what happens to unpaid ones. |

If sign-up happens in a mobile app, a cookie does not survive the trip through the app store. Use the deferred deep link the REFS app already has, if it has one. If it has none, the link should open a web page that shows the creator's code, copies it with one tap, and sends the user on to the store, and attribution then relies on the code at sign-up (Rule 3).

## Screens

- **Creator home.** Replace the placeholder link and code with the real ones. Copy buttons, wording and the "best spots" line stay as they are.
- **Creator home, stat tiles.** Sign-ups, off waitlist, paid users and retained users now come from this system and file 2.
- **Team, Creators and Quests, roster.** Each creator's code is real. Add a "referrals" view per creator: the list of referred users with status and source, and the void and reassign actions for admins.
- **Team, Command Center.** Add voided referrals awaiting review to the items that need a person.

## Edge cases

- The same person clicks a link on a phone and signs up on a laptop: no cookie, so no link attribution. The code is the fallback, at sign-up or at first checkout. This is expected; do not try to match devices.
- A user clears cookies between click and sign-up: same as above.
- Two accounts created from one link click: each is its own referral. Rule 8 and rate limits in the sign-up flow are the protection.
- A creator changes their handle: the slug and code do not change by themselves.
- A referred user deletes their account: keep the referral row with the user reference removed as REFS's deletion rules require. Counts already earned stay.
- A user signs up before paid plans open (January 1, 2027): they are a sign-up now and can become a paid user later. The referral does not expire.

## Settings

| Setting | Default |
|---|---|
| Link path prefix | `/r/` (so a link reads `refs.me/r/<slug>`) |
| Link click remembered for | 30 days |
| Code discount | 10 percent |
| Program start date | The start date of the first live campaign |
| XP per sign-up / off waitlist | 2 / 0 |

## Acceptance checks

1. A new visitor follows creator A's link and signs up within the window. A referral exists for A with source `link`, A's sign-up count rises by one and A gains 2 XP.
2. The same visitor later follows creator B's link and enters B's code at checkout. The referral is still A's. The user still gets 10 percent off.
3. A visitor with no link click signs up with B's code. The referral is B's with source `code`.
4. A visitor follows A's link and enters B's code at sign-up. The referral is A's. The discount applies.
5. A visitor follows A's link, waits past the window, then signs up with no code. No referral exists.
6. A user whose account was created before the program start date follows A's link, logs in, and pays with A's code. No referral exists. The discount applies.
7. A user who signed up after the program start date with no link and no code enters A's code at their first checkout. The referral is A's with source `code`. A's sign-up count rises by one and A gains the sign-up XP.
8. The same user enters B's code at a later checkout. The referral is still A's.
9. A creator signs up a second account with their own code and the same payment method. The referral is void, earns nothing, and appears in the team review list.
10. An account that is created but never verified is not counted and earns no XP. When it is verified, it is counted once.
11. Recording the same sign-up twice creates one referral and one XP award.
12. An unknown slug redirects to sign-up and records nothing.
13. A removed creator's link redirects to sign-up and creates no referral. Their code is rejected.
14. A team admin reassigns a referral from A to B with a reason. A's count falls by one, B's rises by one, and the audit log shows who did it, when and why.
15. A slug change keeps the old link working.
16. The creator's counters match a direct count of their active referrals.
