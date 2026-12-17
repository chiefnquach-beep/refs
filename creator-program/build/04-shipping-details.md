# 04. Shipping details

## Purpose

Collect a creator's shipping address, and the choices a prize needs (a size, a game), in a proper form when they claim a prize that ships. Today the only place a creator can write anything is a free-text note, and the dashboard tells them not to put their address in it.

## What the prototype shows today

- Rewards page, claim window: a "note for the team" box with the placeholder "size, game, preferences (optional)" and the line "don't put your address here — the team reaches out to deliver."
- After claiming: "the REFS team will reach out to deliver it."
- Team, Command Center, "deliver" tab: each claim shows the creator's note, the stock left, a "Mark delivered" button with a note field ("tracking #, code, or reason"), and "Decline".
- A claim has three states: `requested`, `fulfilled` (shown as "delivered"), `denied` (shown as "declined").
- Every current prize ships: swag pack, $100 and $200 in sealed product, a camera, $1,000 in creator gear.

## Scope

In scope: a saved shipping address per creator, the address step in the claim flow, per-prize questions, an address copy on each claim, who can see addresses, how long they are kept, and the creator messages around it.

Out of scope: buying, stock and shipping status (file 5). Address validation against a postal service (optional, see Edge cases).

## Data

**Saved address.** At most one per creator. If REFS already stores a shipping address for users, use that record and do not add a second.

| Field | Notes |
|---|---|
| creator | |
| full name | The name for the label. Not necessarily the profile name. |
| line 1, line 2 | Line 2 optional. |
| city, state or region, postal code | |
| country | One of the "countries prizes ship to" setting. |
| phone | Optional. For the carrier. |
| updated at | |

**Claim questions.** Defined per reward by the team.

| Field | Notes |
|---|---|
| reward | |
| label | What the creator is asked, for example "T-shirt size". |
| kind | `choice` or `short text`. |
| choices | For `choice`. |
| required | |

**On each claim,** add:

| Field | Notes |
|---|---|
| answers | The creator's answers to the claim questions. |
| ship-to copy | A copy of the address as confirmed for this claim. Changing the saved address later does not change a claim already confirmed. |
| address confirmed at | Empty until the creator confirms. |
| ship-to removed at | Set when the copy is deleted under the retention rule. |

The existing free-text note stays, as an optional extra.

## Rules

1. **Which claims need an address.** Any claim for a reward of kind "merch / product" (`physical`), whether it came from the rank road or as a quest prize. Digital rewards, perks, features and profile cosmetics never ask for one.
2. **The claim flow gains two steps.** After the creator presses "claim reward": first the reward's questions, if it has any; then the address. If a saved address exists it is shown for confirmation with an "edit" link. If not, the form is shown. Confirming saves the address to the creator's profile and copies it to the claim.
3. **A claim can be made without finishing the address step.** The claim still counts (it holds the prize and the stock), is shown to the creator as "add your shipping details", and sends the "Add your shipping details" message. The team cannot order or ship it until the address is confirmed. This matters for quest prizes, which are granted on approval when the creator may not be online.
4. **Changing an address.** A creator can change the ship-to copy on a claim until the team marks it ordered or shipped (file 5). After that they are told to message the team.
5. **Who can see an address.** The creator, and team members with the fulfillment permission. Team members without it see "address on file" or "address needed" and nothing else.
6. **Where an address must never appear.** Notifications, broadcasts, the claim note, the support agent's context, analytics, application logs, exports other than the fulfillment export in file 5.
7. **Every view by a team member is logged:** who, which claim, when.
8. **Retention.** The ship-to copy on a claim is deleted the set number of days (90) after the claim is delivered or declined. The saved address stays until the creator removes it or leaves REFS. A creator can delete their saved address at any time; claims in progress keep their own copy.
9. **Storage.** Encrypt addresses at rest, with the same protection REFS gives its most sensitive user data.
10. **Countries.** The country field offers only the countries in the setting. A creator elsewhere can still claim: they choose "my country isn't listed", the claim is flagged for the team, and no address is collected. The team arranges an alternative by hand.

## Default claim questions

Create these for the current prizes. The team can edit them.

| Reward | Question | Kind | Choices |
|---|---|---|---|
| REFS swag pack | Size | choice | S, M, L, XL, XXL |
| $100 in sealed product | Which game or product? | short text | |
| $200 in sealed product | Which game or product? | short text | |
| DJI Osmo Pocket 3 camera | none | | |
| $1,000 in creator gear | What would you like? Add links. | short text | |

## Operations

| Operation | Who | In | Out |
|---|---|---|---|
| Get my saved address | Creator | none | The address or nothing. |
| Save or delete my address | Creator | Address | Validates required fields and country. |
| Get a reward's claim questions | Creator | Reward | The questions. |
| Confirm shipping for a claim | Creator | Claim, answers, address | Stores answers and the ship-to copy. Rejected once the claim is ordered or shipped. |
| Edit a reward's claim questions | Team, admin | Reward, questions | |
| View a claim's ship-to | Team, fulfillment | Claim | The address. Logged. |
| Delete expired ship-to copies | Scheduled, daily | none | Applies Rule 8. |

## Screens

- **Creator, claim window.** Replace the single note box with: the reward's questions, the address (confirm or form), and the optional note. Remove "don't put your address here". On phones the form is one column with controls at least 40px tall, like the rest of the dashboard.
- **Creator, my claims.** A claim waiting on an address shows "add your shipping details" as a button. A confirmed claim shows "shipping details saved" and, until it is ordered, an "edit" link. Never print the full address in the list; show the city and the last line only inside the claim window.
- **Creator, profile or settings.** A place to view, edit and delete the saved address.
- **Team, Command Center, deliver tab.** Each claim shows the answers and either "address needed" or, for fulfillment, the address with a copy button. Claims with no address sort below those that are ready.
- **Team, Settings, rewards table.** Per reward: its claim questions.

## Wording to change

| Where | Now | Change to |
|---|---|---|
| Claim window | "don't put your address here — the team reaches out to deliver." | Removed. The address form replaces it. |
| After claiming | "the REFS team will reach out to deliver it" | "the REFS team ships it to the address you gave" |
| Rewards page note | "the REFS team delivers claimed rewards · don't share your address in claim notes" | "the REFS team ships claimed rewards to your saved address" |
| Support agent, "when will I get my reward?" | says the team reaches out and not to put an address in the note | says the prize ships to the address given at claim, and where to see its status |

## Edge cases

- A creator claims with an old saved address: they must confirm it for each claim. Nothing ships to an address the creator did not confirm for that claim.
- A claim is declined: its ship-to copy is deleted on the normal schedule.
- A creator prestiges and claims the same prize again: a new claim, a new confirmation.
- The country list changes after an address was saved: the saved address stays; a new claim to a country no longer listed follows Rule 10.
- An address looks invalid: accept anything that passes required-field checks. If REFS already uses an address checking service, use it to suggest corrections, never to block.
- A P.O. box: accept it. The team decides whether the carrier can use it.

## Settings

| Setting | Default |
|---|---|
| Countries prizes ship to | United States |
| Days a delivered claim keeps its address | 90 |

## Acceptance checks

1. Claiming the swag pack asks for a size, then an address, then confirms. The claim stores the size and a copy of the address.
2. A creator with a saved address sees it pre-filled and has to confirm it.
3. A quest prize granted while the creator is offline creates a claim marked "address needed" and sends "Add your shipping details".
4. A claim without a confirmed address cannot be marked ordered or shipped.
5. Editing the saved address after confirming does not change the claim's copy.
6. A creator can change a claim's address before it is ordered, and cannot after.
7. A team member without the fulfillment permission sees "address on file" and no address. One with it sees the address, and the view is logged.
8. 90 days after a claim is delivered, its ship-to copy is gone and the claim record remains.
9. Deleting the saved address does not remove the copy on a claim in progress.
10. The address does not appear in any notification, in the claim note, in logs, or in the text sent to the support agent.
11. A claim for a non-physical reward asks for no address.
12. A creator in an unlisted country can claim, and the claim is flagged for the team with no address.
13. The claim window works on a phone with no sideways scroll and no control under 40px.
