# 06. Profile badges on REFS

## Purpose

Show what a creator has earned in the program on their public REFS profile. A creator's dashboard account and their REFS account are the same account, so what they earn on one side has to show on the other. It also gives ranks and prestige a public value, which is most of the reason to chase them.

It ships in two phases. Phase 1 is needed for launch. Phase 2 is built now and stays switched off until the team turns it on.

| Phase | What shows on the REFS profile |
|---|---|
| 1 | "REFS creator" label, rank, level, prestige star, a rank-coloured ring on the avatar. |
| 2 | Up to three badges the creator has earned and chosen, and a choice of avatar frame. |

## What the prototype shows today

- The prestige star is a gold "★" followed by the prestige number, shown next to the rank everywhere the rank appears in the dashboard.
- The Rewards page has a profile view with a "live preview · how your profile shows on refs.me" card: address, avatar with a rank-coloured ring and a rank letter, display name, verified tick, handle, role chips ("member", "REFS creator"), a rank line ("C-rank · Established · LV 12"), a row of badges, bio, "member since" and the REFS ID.
- Beside it: a badge list with "equip" buttons ("0/3 equipped"), avatar frame choices (current rank, each rank up to their own, no frame), and a checkbox "show my rank & level on refs.me".
- Three example badges exist: "REFS Creator", "Launch Week 2026", "Boss Clear". Each is a hexagon with a two-colour gradient and a white glyph.
- Eleven achievements exist and give XP. The dashboard says: "achievements add XP today. they're also the set that becomes profile badges on REFS when badges go live — what you unlock now carries over."
- Badges and frames sit behind a switch (`features.cosmetics` in `config/default-config.json`), which is off.

## Scope

In scope: a small public record of each creator's program standing, how the REFS profile reads and shows it, the creator's display choices, the badge catalogue, awarding and equipping badges, and the phase 2 switch.

Out of scope: redesigning the REFS profile page, editing name, avatar or bio (that stays on REFS), and final badge artwork (Rule 9 says what to draw until art is uploaded).

## Data

**Creator standing.** One per creator, kept current by file 2's rank events and by prestige.

| Field | Notes |
|---|---|
| user | The REFS user ID. |
| in program | True while they are an active or paused creator. |
| rank | E to S. |
| rank title | Rookie, Rising, Established, Elite, Headliner, Legend. |
| level | |
| prestige | 0 or more. Never goes down. |
| show rank | The creator's checkbox. Default on. |
| frame | `auto` (follows the current rank), a rank letter at or below their current rank, or `none`. Default `auto`. Phase 2. |
| equipped badges | Up to three badge IDs, in order. Phase 2. |

**Badge.** The catalogue.

| Field | Notes |
|---|---|
| id | Stable. |
| name, description | Shown in tooltips and lists. |
| tier | bronze, silver, gold, platinum, or none. |
| art | An image file reference. Empty until artwork is supplied; see Rule 9. |
| source | `achievement`, `reward`, or `granted by team`. |
| active | |

**Earned badge.** User, badge, earned at, where it came from. One per user per badge.

## The public payload

The REFS profile page, and anywhere else REFS shows a user, reads one small object per user. This is the whole contract between the creator program and the rest of REFS.

| Field | Phase | Present when |
|---|---|---|
| is creator | 1 | The user is in the program. |
| rank, rank title, level | 1 | In the program and "show rank" is on. |
| prestige | 1 | In the program, "show rank" is on, and prestige is 1 or more. |
| ring colour | 1 | In the program and "show rank" is on. Phase 2: follows the frame choice. |
| badges (id, name, description, art) | 2 | Phase 2 is on. The equipped badges the user still owns, in order. |

It contains nothing else. No XP, no earnings, no counts of referred users, no campaign data.

For a user who is not a creator the payload is empty and the profile looks exactly as it does today.

## Rules

1. **One account.** The creator's standing hangs off their REFS user. Do not create a separate creator profile.
2. **It updates by itself.** A rank change, a level change, a prestige, or a change to the creator's display choices is visible on the REFS profile within a minute. No one publishes anything.
3. **Rank shown is the real rank.** It is the rank from file 2, which needs retained users, not the level alone.
4. **The prestige star** is the gold "★" and the number, directly after the rank, in the same style as the dashboard. It appears wherever the rank appears and nowhere without it.
5. **"Show rank" off** hides rank, title, level, star and ring. The "REFS creator" label still shows.
6. **Leaving the program** hides everything in the payload. Badges already earned are kept on record and come back if the creator rejoins.
7. **Achievements become badges.** Each of the eleven achievements has a matching badge with the same name, description and tier. When phase 2 is turned on, every creator is awarded the badges for achievements they already hold.
8. **Reward badges.** A reward of kind "profile cosmetic" grants its badge the moment it is claimed, with no team step, and equips it if fewer than three are equipped. This is how the prototype behaves.
9. **Artwork.** Until an image is supplied for a badge, draw it in the prototype's style: a hexagon filled with the tier colour gradient and a white glyph. Colours: bronze `#cd7f32`, silver `#c0c7d0`, gold `#fbbf24`, platinum `#7dd3fc`. When an image is supplied it replaces the drawn one everywhere.
10. **Equipping.** A creator can equip up to three badges they own, and order them. Unequipping never removes ownership.
11. **Frames.** `auto` follows the current rank. A creator can instead pick their current rank or any rank below it, or none. This matches the prototype. If their rank falls below a chosen frame, the frame goes back to `auto`.
12. **Badges are permanent.** A refund, a rank drop or a prestige never removes an earned badge.
13. **Team grants.** A team admin can award or remove a `granted by team` badge, with a reason, in the audit log.
14. **Phase 2 switch.** While off: no badges in the payload, no badge or frame controls for creators, ring colour always follows the current rank. Earning is still recorded, so nothing is lost when it is turned on.

## Rank colours and titles

| Rank | Title | Colour |
|---|---|---|
| E | Rookie | `#8b93a1` |
| D | Rising | `#22c55e` |
| C | Established | `#3b82f6` |
| B | Elite | `#a78bfa` |
| A | Headliner | `#f59e0b` |
| S | Legend | `#ef4444` |

## The eleven achievements

| ID | Name | Earned when | Tier |
|---|---|---|---|
| `first-signup` | First Contact | First sign-up through the creator's link | bronze |
| `signal` | Signal Boost | 100 sign-ups | silver |
| `network` | Network Effect | 1,000 sign-ups | platinum |
| `first-paid` | First Paid | First paid user | bronze |
| `ten` | Ten Strong | 10 paid users | silver |
| `fifty` | Half Century | 50 paid users | gold |
| `stripe` | Ready to Get Paid | Stripe connected | bronze |
| `launch` | Starter Set | All four starter steps done | gold |
| `boss` | Boss Clear | A boss quest approved | gold |
| `streak7` | Locked In | Active 7 days in a row | gold |
| `payday` | Payday | First payout received | platinum |

The three example badges in the prototype ("REFS Creator", "Launch Week 2026", "Boss Clear") are samples of reward badges. Create "REFS Creator" as a `granted by team` badge that every creator receives on joining. Do not create the other two; the achievement "Boss Clear" already covers one and the other was an example.

## Operations

| Operation | Who | In | Out |
|---|---|---|---|
| Get a user's public payload | Anyone who can see the profile | User | The payload above. Safe to cache for up to a minute. |
| Get my standing, badges and choices | Creator | none | Everything, including badges not equipped. |
| Set "show rank" | Creator | On or off | |
| Equip badges | Creator, phase 2 | Up to three owned badge IDs, in order | Rejects badges not owned and a fourth badge. |
| Choose a frame | Creator, phase 2 | `auto`, a rank at or below their own, or `none` | Rejects a rank above their own. |
| Award or remove a team badge | Team, admin | User, badge, reason | |
| Manage the badge catalogue | Team, admin | Badge fields, art file | |
| Turn phase 2 on | Team, admin | none | Runs Rule 7's back-fill once. |

## Screens

- **REFS profile page (the main product).** Put these in the profile header. Phase 1: add the "REFS creator" chip beside the user's existing role chips, a rank-coloured ring and rank letter on the avatar, and one line under the name: "C-rank · Established · LV 12" followed by the star when there is one. Phase 2: a row of up to three badges at 40px with name and description on hover or tap. Follow the dashboard's preview card for arrangement and REFS's own profile styles for everything else.
- **Other places REFS shows a user** (review cards, lists): not required for launch. If one is added later it uses the same payload at 16px.
- **Creator dashboard, Rewards, profile view.** The preview card reads the same payload the REFS profile does, so the two can never disagree. "Show my rank & level on refs.me" is live in phase 1. The badge list and frame choices appear with phase 2.
- **Creator dashboard, achievements.** Unchanged. In phase 2 each achievement shows its badge.
- **Team, Settings.** The phase 2 switch, and a badge catalogue with art upload.

Every badge and the star need a text alternative ("Boss Clear badge", "prestige 2").

## Edge cases

- A creator's rank drops after a refund: the profile shows the lower rank, and a frame chosen for the higher rank goes back to `auto`.
- A creator prestiges: level shows 1, rank shows E, and the star shows their prestige number. This is correct and is why the star matters.
- A creator equips a badge and the team later switches that badge off: it drops out of the payload and their other badges close the gap.
- A user's profile is private or restricted on REFS: REFS's own privacy rules win. The payload is not shown to anyone who cannot see the profile.
- Phase 2 is turned on, then off again: choices are kept and hidden.

## Settings

| Setting | Default |
|---|---|
| Profile badges, phase 2 | off |

## Acceptance checks

1. A creator at C-rank, level 12, no prestige, with "show rank" on: their REFS profile shows the "REFS creator" chip, a blue ring, and "C-rank · Established · LV 12" with no star.
2. After their first prestige the same profile shows E-rank, level 1 and "★1".
3. A creator at level 29 with 11 retained users shows C-rank on their profile, not B.
4. Turning "show rank" off removes rank, level, star and ring within a minute and leaves the "REFS creator" chip.
5. A user who is not a creator has an empty payload and an unchanged profile.
6. The payload never contains XP, earnings, or referral counts.
7. A rank-up shows on the REFS profile within a minute with no manual step.
8. With phase 2 off, the payload has no badges, the dashboard shows no equip or frame controls, and achievements still unlock and are recorded.
9. Turning phase 2 on awards every creator the badges for achievements they already hold, once.
10. A creator can equip three badges and is refused a fourth. A badge they do not own is refused.
11. A creator cannot choose a frame for a rank above their current one.
12. A badge with no artwork is drawn in its tier colour. Uploading art replaces it on the dashboard and on the REFS profile.
13. A creator removed from the program shows no program details on their profile. On rejoining, their earned badges are back.
14. The dashboard's preview card and the REFS profile show the same thing for the same creator.
15. The star and every badge have a text alternative.

## What the support agent needs

Add answers for "does my rank show on my REFS profile" and "what is the star next to my rank". In phase 2, update the achievements answer to say badges are live and where to equip them.
