# 07. Creator asset kit

## Purpose

Give creators one place to get REFS's logos, app screenshots, story stickers and ready-to-use captions, so their posts look right without anyone on the team sending files by hand. The brand files do not exist in this package. Build the kit with empty slots. The team fills them, and creators only ever see what has been filled.

## What the prototype shows today

- There is no kit. When a creator asks the support agent "Where are the logos and app screenshots?" it answers: "the logo pack, app screens and a story sticker template are being uploaded and aren't live yet."
- The home screen's link card lists "best spots": bio or Linktree, story link sticker, every video caption.
- Quests refer to the kit's contents ("Add your link sticker", "Share the campaign post").
- The agent already has approved posting guidance: what a video needs to count, the disclosure rule (Instagram's paid partnership label or #REFSpartner), and do's and don'ts.

## Scope

In scope: slots, team upload and management, the creator's kit view, downloads, copy blocks that fill in the creator's own link and code, a personalised story sticker, the automatic support agent answer, and download counts.

Out of scope: making the brand files, an image editor, and scheduling or posting to social platforms.

## Data

**Slot.** A named place for one asset. The kit ships with the default slots listed below, all empty. The team can add, rename, reorder and remove slots.

| Field | Notes |
|---|---|
| id | Stable. |
| group | `logos`, `app screens`, `story stickers`, `copy`, `guidelines`, or a group the team adds. |
| name | What creators see. |
| hint | What the team should upload, shown only to the team. |
| kind | `file` or `text`. |
| state | `empty`, `draft`, `live`, `hidden`. |
| order | Position within its group. |

**File asset** (for `file` slots). File reference, original file name, type, size, pixel size for images, a preview image, uploaded by, uploaded at. Replacing a file keeps the previous one for 30 days so a mistake can be undone.

**Text asset** (for `text` slots). The text, with the placeholders `{link}`, `{code}` and `{handle}`. Edited by, edited at.

**Sticker template** (for the personalised sticker). A file asset plus a text zone: position, size, font, colour and alignment for the creator's code.

**Download.** Slot, creator, when. For counts only.

## Rules

1. **Creators see only `live` slots.** An `empty`, `draft` or `hidden` slot does not appear in any form: no placeholder, no "coming soon", no broken image.
2. **A group with no live slots is not shown.** If the whole kit has no live slots, the kit button is not shown and the support agent keeps its current "not live yet" answer.
3. **Uploading a file to an empty slot makes it `draft`.** A team member makes it `live` on purpose. This gives a second look before creators can download it.
4. **Text slots ship with draft copy** (below). They stay `draft` until a team member reads and approves each one. Do not make them live yourself.
5. **Placeholders.** In text shown to a creator, `{link}` becomes their full link, `{code}` their code and `{handle}` their handle. "Copy" copies the filled-in text.
6. **Personalised sticker.** For a sticker template, the creator's download is the template image with their code drawn in the text zone. The team sets the zone on a preview when they upload the template. If no zone is set, the sticker downloads as it is.
7. **Who can upload.** Team members only. Creators cannot upload to the kit.
8. **File safety.** Accept PNG, JPG, SVG, PDF, MP4 and ZIP, up to the size limit. Check the real file type, not the extension. Serve every kit file as a download with a safe file name; never render an uploaded SVG inside the dashboard. Previews are images the server makes from the upload.
9. **Who can download.** Signed-in creators who are active or paused. Download addresses are not guessable and expire.
10. **Every change is announced once.** Making a slot live, or replacing a live file, writes one line to the program change log ("creator kit: logo pack added"). The team can also send a broadcast; that is their choice and is not automatic.
11. **The support agent answer follows the kit.** With at least one live slot, the answer to "where are the logos and app screenshots?" lists the live groups and points to the kit. This uses the same automatic knowledge entries the dashboard already makes for live quests and rank prizes (build spec section 7.2).
12. **Counts.** Each download and each "copy" is counted per slot. The team sees totals, not which creator took what.

## Default slots

Create these. All start `empty` except the copy slots, which start `draft` with the text in the next section.

| Group | Slot | Kind | Hint for the team |
|---|---|---|---|
| logos | Full-colour logo | file | SVG, plus PNG at 2000px wide, transparent background |
| logos | White logo | file | For dark backgrounds. SVG and PNG |
| logos | Black logo | file | For light backgrounds. SVG and PNG |
| logos | Icon only | file | Square mark. SVG, plus PNG at 1024px |
| logos | Logo pack | file | One ZIP of everything above |
| guidelines | Logo do's and don'ts | text | Clear space, minimum size, what not to change |
| app screens | Screen 1 to Screen 6 | file | Six slots. PNG, 1080 × 1920, portrait. Name each for what it shows |
| story stickers | Code sticker | file, sticker template | Transparent PNG, about 1080px wide, with a blank area for the creator's code |
| story stickers | "Find me on REFS" sticker | file | Transparent PNG |
| story stickers | Partner sticker | file | Transparent PNG. Can double as the disclosure mark |
| copy | Bio line | text | |
| copy | Captions | text | One slot per caption below |
| copy | What a post needs | text | |
| copy | Do and don't | text | |

## Draft copy for the text slots

These are drafts in the program's existing voice, built from guidance already in the dashboard. Load them as `draft`. The REFS team approves or rewrites each one before it goes live.

**Bio line**

> Check my refs before we trade → {link}

> My trade reviews live on REFS. 10% off with {code} → {link}

**Captions**

> Logged this pull on REFS by text. If you buy, sell or trade cards, get your profile set up: {link}. Code {code} takes 10% off. #REFSpartner

> Before you send money to a seller you found online, check their REFS. Mine's in my bio. {link} #REFSpartner

> Binder tour. The reviews from my trades are on my REFS profile. Start yours at {link} and use {code} for 10% off. #REFSpartner

> Breaks all week. Reviews from the people I've sold to are on my REFS. Link in bio, code {code}. #REFSpartner

> New to buying cards online? Look the seller up on REFS first. {link} #REFSpartner

**What a post needs**

> Post what you already make: pulls, breaks, binder tours. For a video to count toward your campaign requirement it needs your link (bio, caption or pinned comment) or your code said out loud, a quick line on what REFS does, and a paid partnership label or #REFSpartner.

**Do and don't**

> Do: keep it natural, show logging pulls by text, say REFS is building a lot more, mention the 10% code, label it as a paid partnership.
> Don't: refer yourself, or post without disclosure.

The last two are the support agent's existing answers on posting, reflowed into sentences. The bio lines and captions are new, which is why they load as drafts.

## Operations

| Operation | Who | In | Out |
|---|---|---|---|
| Get the kit | Creator | none | Live slots by group, with previews, filled-in text, and download addresses. |
| Download a file | Creator | Slot | The file. Counted. |
| Download my code sticker | Creator | Slot | The template with their code drawn in. Counted. |
| Copy a text | Creator | Slot | Counted. |
| List all slots | Team | none | Every slot with state, file details and counts. |
| Upload or replace a file | Team | Slot, file | State `draft` if it was empty; stays `live` if it was live. Previous file kept 30 days. |
| Edit a text | Team | Slot, text | |
| Set a sticker's text zone | Team | Slot, zone | Shows a preview with a sample code. |
| Change a slot's state | Team | Slot, state | Applies Rule 10. |
| Add, rename, reorder, remove a slot | Team | Slot fields | Removing a slot with a live file asks for confirmation. |
| Restore the previous file | Team | Slot | Within 30 days. |

## Screens

- **Creator, home, link card.** Add a "creator kit" button beside "best spots". It opens the kit in a window, in the same style as the quest and reward windows. No new sidebar item.
- **Creator, kit window.** Groups as fold-out sections. Files show a preview, the name, the type and size, and "download". Texts show the filled-in copy and "copy". The code sticker shows the creator's own code in the preview. On phones it is one column with no sideways scroll.
- **Creator, quest window.** A quest that mentions a sticker or the campaign post can link to the kit. Add an optional "link to kit" setting on a quest, in the builder's "more options".
- **Team, Settings.** A "creator kit" tab: every slot in order with its state, an upload or edit control, the hint, a state switch, counts, and drag to reorder. Empty slots are shown clearly as empty so the team can see what is still owed.
- **Team, Command Center.** No new queue. The kit never needs a person to act on a creator's request.

## Edge cases

- A file is replaced while a creator has the kit open: their next download gets the new file.
- A team member uploads the wrong file: "restore the previous file" within 30 days.
- A creator's code changes (file 1): their sticker and copy use the new code from then on.
- A text contains a placeholder the system does not know: show it as typed and warn the team member on save.
- A very large video: rejected over the size limit with a message that says the limit.
- A slot is hidden while a quest links to the kit: the link still opens the kit, without that slot.
- All slots are hidden again after launch: the kit button disappears and the agent's answer returns to "not live yet".

## Settings

| Setting | Default |
|---|---|
| Kit file size limit | 25 MB |
| Days a replaced file is kept | 30 |

## Acceptance checks

1. On first install every file slot is `empty`, every copy slot is `draft`, creators see no kit button, and the support agent gives its "not live yet" answer.
2. Uploading the full-colour logo makes the slot `draft`. Creators still see nothing.
3. Setting it `live` shows the kit button, a "logos" group with one item, and no other group.
4. The change log gains exactly one line for that change.
5. The support agent's answer to "where are the logos?" now names logos and points to the kit, without anyone editing the knowledge base.
6. An `empty` slot never appears to a creator in any form.
7. A caption with `{link}` and `{code}` shows and copies with the creator's own link and code.
8. A draft caption is not visible to creators until a team member sets it live.
9. The code sticker downloads with the signed-in creator's code in the zone the team set. Two creators get two different images.
10. A file with a `.png` name that is not an image is rejected.
11. An uploaded SVG is offered as a download and is never rendered in the page.
12. A creator who is not signed in cannot fetch a kit file from a copied address after it expires.
13. Replacing a live file keeps it live, logs one line, and the previous file can be restored.
14. Download and copy counts rise by one per action and the team view shows totals only.
15. Hiding the last live slot removes the kit button and restores the agent's "not live yet" answer.
16. The kit window works on a phone with no sideways scroll, no text under 12px and no control under 40px.
