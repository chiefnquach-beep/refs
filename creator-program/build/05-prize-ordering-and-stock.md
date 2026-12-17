# 05. Prize ordering and stock

## Purpose

Give the REFS team one place to see every prize that has to be bought, packed or shipped, what is on the shelf, what it cost, and who did what. Without it, claims pile up in a list with a single "Mark delivered" button and nobody can say whether there is a swag pack left or what the program has spent on prizes.

## What the prototype shows today

- Team, Settings, "ranks, rev share and rewards": one reward per rank with a name and an optional "stock" number.
- That "stock" number is a cap on claims, not a count of items. The reward shows "3 of 5 left" and becomes "all claimed" when claims that were not declined reach the number. Blank means unlimited.
- Team, Command Center, "deliver" tab: claims in the order they came in, with "Mark delivered" and "Decline". Decline needs a reason. The creator is told either way.
- Quest prizes create claims the same way, with the source marked as a quest.
- There is no record of cost, supplier, order, carrier or tracking, beyond what someone types in the note.

## Scope

In scope: fulfillment details on each reward, items on hand, the stages of a claim from request to delivery, orders and shipments, second approval for expensive orders, low-stock warnings, cost records and a fulfillment export.

Out of scope: paying suppliers, a supplier catalogue, and carrier integrations. Tracking numbers are typed or pasted in.

## Two different numbers

Keep these apart in the data and on screen.

| Name | Meaning | Today |
|---|---|---|
| Claim limit | How many times a reward may be claimed, ever. Blank is unlimited. | The prototype's `stock` field. Behaviour unchanged. |
| On hand | How many units are physically with REFS and not yet promised. | New. |

A reward can have no claim limit and three on hand. Running out on hand does not stop claims; it means the next one has to be ordered.

## Data

**On each reward,** add:

| Field | Notes |
|---|---|
| how it is fulfilled | `from stock` (REFS keeps units), `ordered per claim` (bought when claimed), or `chosen with the creator` (the creator picks, the team buys). |
| unit cost | Expected cost in cents. Blank if unknown. |
| supplier, supplier link | Free text and a URL. |
| fallback | What to send if the item is unavailable. |
| reorder point | For `from stock`. Warn at or below this many on hand. |
| budget | For `chosen with the creator`: the most the items may cost in total. |
| variants | Optional list, for example sizes. On-hand counts are kept per variant. |

**Stock movement.** Every change to on-hand is a row: reward, variant, change (+ or −), reason (`received`, `reserved`, `released`, `shipped`, `count correction`, `damaged or lost`), claim if any, who, when, note. On hand is the sum of movements. Nobody types a new total over the old one.

**On each claim,** add:

| Field | Notes |
|---|---|
| stage | See the stages below. |
| variant | From the creator's answer (file 4), when the reward has variants. |
| order | Supplier, order reference, item cost, tax, shipping cost, ordered at, expected by, ordered by. |
| second approval | Who approved and when, if the order needed it. |
| shipment | Carrier, tracking number, shipped at, shipped by. |
| delivered at | |
| actual cost | Item + tax + shipping, in cents. |

## Stages of a claim

| Stage | Meaning | Creator sees |
|---|---|---|
| `requested` | Claimed. A reward that ships moves straight on to one of the next two. | "requested" |
| `address needed` | Claimed, no confirmed address yet (file 4). | "add your shipping details" |
| `ready` | Address confirmed. Waiting for the team. | "requested" |
| `ordered` | Bought from a supplier, not yet shipped. | "ordered" |
| `shipped` | On its way. | "shipped", with carrier and tracking |
| `delivered` | Done. This is the prototype's `fulfilled`. | "delivered" |
| `declined` | Refused with a reason. This is the prototype's `denied`. The creator can claim again. | "declined", with the reason |

A reward that does not ship (digital, perk, feature) goes from `requested` straight to `delivered`, as it does now.

## Rules

1. **Reserving.** When a claim is made on a `from stock` reward and a unit is on hand (of the right variant, once known), write a `reserved` movement. If none is on hand the claim still stands and appears under "to order".
2. **Declining or cancelling** a claim with a reservation writes a `released` movement.
3. **Shipping** a reserved unit writes nothing more to on-hand (it left when it was reserved). Record the shipment on the claim. Shipping a unit that was never reserved, because stock arrived later, writes a `shipped` movement.
4. **`ordered per claim` rewards** skip on-hand entirely. The team records an order on the claim, then a shipment. If the supplier ships straight to the creator, order and shipment can be entered together.
5. **`chosen with the creator` rewards.** The creator's answer at claim (file 4) lists what they want. A team member with the fulfillment permission records the agreed items and their prices on the claim. The total may not exceed the reward's budget; tax and shipping are on top and are recorded separately.
6. **Second approval.** An order whose item cost is over the "second approval" setting ($250) cannot be marked `ordered` until a second team member with the fulfillment or admin permission approves it. The person who enters the order cannot approve it.
7. **Fallback.** If the item is unavailable, the team may send the reward's fallback. Record what was sent on the claim. The creator's message names what was sent.
8. **Low stock.** When on hand for a reward or variant is at or below its reorder point, add an item to the team's Command Center and keep it there until stock is received or the point is changed.
9. **Claim limit.** Unchanged from the prototype: claims that were not declined count against it, and the reward shows "all claimed" when it is reached.
10. **Late claims.** A claim in `ready` for longer than the "days to ship" setting is flagged in the queue.
11. **Costs.** A claim cannot be marked `delivered` without an actual cost, unless the reward does not ship. Zero is allowed and has to be entered on purpose.
12. **Messages.** The creator gets "Your prize shipped" with the carrier and tracking number at `shipped`, and the existing "Reward delivered" and "Reward request declined" messages at those stages. Nothing is sent at `ordered`.
13. **Who can do it.** Orders, shipments, stock changes, costs and addresses need the fulfillment permission. Other team members see stages and counts only.

## Defaults for the current prizes

Load these as starting values. Every field is editable in the rewards table.

| Reward | How it is fulfilled | Unit cost | Variants | Second approval |
|---|---|---|---|---|
| REFS swag pack | from stock | blank | S, M, L, XL, XXL | no |
| $100 in sealed product | ordered per claim | $100 | none | no |
| $200 in sealed product | ordered per claim | $200 | none | no |
| DJI Osmo Pocket 3 camera | ordered per claim | $439 | none | yes |
| $1,000 in creator gear | chosen with the creator | budget $1,000 | none | yes |

Supplier, fallback and reorder point start blank. A reward that ships and has no fallback shows "no fallback set" in the rewards table.

## Operations

| Operation | Who | In | Out |
|---|---|---|---|
| Edit a reward's fulfillment details | Team, admin | Reward, fields | |
| Receive stock | Team, fulfillment | Reward, variant, quantity, note | A `received` movement. |
| Correct a count | Team, fulfillment | Reward, variant, counted quantity, note | A `count correction` movement for the difference. Note required. |
| Record an order | Team, fulfillment | Claim, order fields | Stage `ordered`, or "waiting for second approval". |
| Approve an order | Team, fulfillment or admin, not the person who entered it | Claim | Stage `ordered`. |
| Record a shipment | Team, fulfillment | Claim, carrier, tracking, shipping cost | Stage `shipped`. Message to creator. |
| Mark delivered | Team, fulfillment | Claim, note | Stage `delivered`. Message to creator. |
| Decline | Team, fulfillment | Claim, reason | Stage `declined`. Releases any reservation. Message to creator. |
| Get the queue | Team | Stage filter | Claims by stage, oldest first, with late flags. |
| Get stock | Team | none | On hand, reserved, reorder point per reward and variant, and the movement history. |
| Get prize costs | Team, fulfillment or admin | Date range | Totals by month, by reward, by rank and by creator. |
| Export for fulfillment | Team, fulfillment | Stage | A file of claims with ship-to details for packing. Logged like an address view (file 4). |

## Screens

- **Team, Command Center, deliver tab.** Becomes four lists: to order, to ship, shipped, done. Each claim opens to show answers, address (fulfillment only), order, shipment and cost fields, and the actions that fit its stage. Late and waiting-for-approval claims are marked. Keep the prototype's fold-out rows and button style.
- **Team, Command Center, needs a person.** Adds "low stock", "order waiting for approval" and "late to ship".
- **Team, Settings, rewards table.** Each reward gains its fulfillment fields and, for `from stock`, its on-hand count with "receive" and "correct count".
- **Team, new Prize costs view.** A table by month with totals by reward and by rank, and each creator's total for the calendar year. This gives the yearly prize value per creator.
- **Creator, my claims.** Shows the stage, and the carrier and tracking number once shipped.

## Edge cases

- Stock is received while claims are waiting: reserve for the oldest waiting claims first, and tell the team which ones became ready to ship.
- A creator changes their size answer before the order: the reservation moves to the new variant if one is on hand, otherwise the old one is released.
- A parcel comes back undelivered: a team member moves the claim back to `ready` with a note. If the item returns to the shelf they receive it as stock.
- A reward is renamed or switched off: its claims and movements keep the old name.
- A claim is declined after it was ordered: the order and its cost stay on the record.
- A second prestige loop: the same creator can have several claims for the same reward, one per loop. Costs are per claim.

## Settings

| Setting | Default |
|---|---|
| Second approval for prize orders over | $250 |
| Days to ship after address confirmed | 10 business days |

## Acceptance checks

1. A reward with a claim limit of 5 and 2 on hand accepts a third claim. The third appears under "to order".
2. Claiming a `from stock` reward with a unit on hand lowers on hand by one through a `reserved` movement. Declining the claim raises it by one through a `released` movement.
3. On hand always equals the sum of movements. There is no way to overwrite it.
4. A count correction needs a note and records who made it.
5. A claim with no confirmed address cannot be ordered or shipped.
6. An order for the camera ($439) waits for a second person. The person who entered it cannot approve it.
7. An order for $100 in sealed product does not need second approval.
8. Items recorded for "$1,000 in creator gear" cannot total more than $1,000. Tax and shipping are recorded on top.
9. Recording a shipment sends the creator "Your prize shipped" with the carrier and tracking number, and the claim shows them.
10. A claim cannot be marked delivered with the cost left blank.
11. On hand at or below the reorder point adds "low stock" to Command Center, and receiving stock removes it.
12. A claim in `ready` for more than 10 business days is flagged late.
13. The prize costs view for a month equals the sum of actual costs of claims delivered in that month, and each creator's yearly total equals the sum of theirs.
14. A team member without the fulfillment permission sees stages and counts, and no address or cost.
15. The prototype's behaviours still hold: decline needs a reason, a declined creator can claim again, and "all claimed" appears when the claim limit is reached.
16. A reward that does not ship still goes from requested to delivered in one step with no cost required.

## What the support agent needs

Update "when will I get my reward?" to read the creator's claim stage and tracking number. The automatic answer for each rank prize (the `rw-` entries) stays as it is.
