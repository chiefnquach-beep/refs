# Creator Program v6: what changed and why

v6 adds one system to the build package: `build/08-content-and-consent.md`. Files 01 to 07, the prototype, the config, the build spec and the 198 checks are unchanged. If you have started on v5, keep going; 08 builds after 07. It touches a few things you may already have built, listed under "What 08 changes in work already built". v5 is commit `c59063a` on `main`; reverting the v6 merge commit returns the package to v5.

## What changed

| Change | Where | Why |
|---|---|---|
| New system 8: content, clips and consent | `build/08-content-and-consent.md` | Creators can use clips as their campaign videos, and REFS needs a record of each video and of what each creator agreed to. |
| Clips count as campaign videos | 08, video formats | Stream highlights and cuts of REFS footage are normal creator content now. The formats list decides what counts, so this can change without a deploy. |
| One record per submitted video | 08, Post | Today the 12 links sit on the quest submission. A record per video is what later per-video results attach to. |
| "What a post needs" lives in one place | 08, content rules | The quest window, the kit slot and the agent answer were three copies of the same text. Now one edit changes all three. |
| Core quest wording and the video count are editable | 08, Rules 2 and 3 | The team could not reword the 12-video quest or change the number. Both are settings now. |
| No self-reported numbers | 08, Rule 6 | REFS wants accurate data. Views and other stats come only from platform connections, which are a later build. The table and switches are ready for them. |
| Versioned terms, consent prompt and opt-ins | 08, Data and Rules 11 to 17 | Instagram collab, reposts and ads use need the creator's permission on record, with the wording they saw. Opt-ins ship as drafts until REFS approves the text. |
| Nothing is blocked while terms wait | 08, Rule 12 | A pending prompt must not hold back money, qualifying or Stripe set-up. |
| Clip library group in the kit | 08, Screens; 500 MB setting | REFS footage for creators to cut. Raw video is bigger than the 25 MB kit limit, so the group has its own limit. |

## What 08 changes in work already built

- File 7's "What a post needs" kit slot is generated from the content rules and read-only in the kit tab.
- File 7's 25 MB limit no longer applies to the new clip library group, which has its own 500 MB limit.
- The 12-video quest becomes editable in title and description, with a `{count}` placeholder. Other core quests can be reworded the same way.
- The support agent's built-in "What should my videos include?" answer is generated from the content rules.

## Edits to existing files

- `AGENTS.md`: system table row 8, build order, the build-spec-step table, file counts, three rows under "Where the prototype is behind these files", the switches list in "What to hand back", the file layout line, and a package map row for this file.
- `build/00-shared-rules.md`: "eight systems", three permission rows, four settings, two events, one inbox message, one line in "What done looks like".
- `README.md`: the system count and list. `VERSIONS.md`: the v6 entry.

## Stripe is part of this rework

Stripe Connect set-up, test keys, and W-8/W-9 collection through Stripe are the dev team's to do, as part of this dashboard rework. File 03 has the rules. Work in test mode until the team switches the keys (AGENTS rule 9).

## What you need from REFS before 08 goes live

- The creator terms text. 08 builds how terms are shown and accepted; REFS writes them.
- Approval of the three opt-in texts and the four inactive content rules. They ship as drafts and switch on in Settings.
- Clip library footage. The slots ship empty.

## Not in v6

Per-video tracked links, platform connections for stats, and an automatic disclosure check. The "Later" section of 08 says what each needs. They build on the post record without changing it.
