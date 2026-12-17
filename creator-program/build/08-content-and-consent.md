# 08. Content, clips and consent

## Purpose

Let creators post clips as their campaign videos, keep a record of each submitted video, and keep a creator's permissions (terms, Instagram collab, reposts, ads) on file with the wording they saw and the date. Anything the business may want to change later is a setting or a catalogue the team edits in the dashboard: which formats count, what a post needs, which platforms are recognised, how many videos a campaign asks for, which permissions are asked for, and the wording of every consent prompt. A change to any of them is an edit in Settings, not a deploy.

Three things drive it:

1. Creators can use clips as their videos: cuts of their own live breaks and streams, and cuts of REFS footage from the creator kit (file 7).
2. Every number is measured, never typed in by a creator or a team member. Views and other post stats come only from a platform connection. Until one exists, they are not shown.
3. Collab, repost and ad permissions are asked for in the creator terms and in opt-ins, and every answer is stored with the version the creator saw.

## What the prototype shows today

- The campaign requirement "Post 12 videos this campaign" (`q-videos`) takes one link per video (`linkEach`). Its description reads: "Twelve videos during the campaign that push your link or code — pulls, breaks, binder tours, whatever you already make. Add each link as you post it." The 12 links are stored on the quest submission and reviewed together in the Command Center, submissions tab.
- The window shows the saved links and one open field, with "N more to go" until all 12 are in.
- The support agent's built-in answer "What should my videos include?" lists what a video needs: the creator's link or code, a line on what REFS does, and a paid partnership label or #REFSpartner. The team cannot edit built-in answers.
- Core quests, the 12-video quest among them, cannot be reworded from the dashboard. Only tracked quests have an edit menu.
- Quiet mode ("no pop-ups, everything waits here in your inbox") holds full-screen windows back and leaves them in the inbox.
- There is no record of individual videos, no platform field, no view data, and no record of what a creator agreed to beyond enrolment.

## Scope

In scope: the content rules catalogue, the video formats catalogue, the platforms catalogue, a post record per submitted video, a "links are videos" quest option, a paste box that takes several links, a clip library group in the kit, versioned terms with acceptance records, the consent prompt, creator opt-ins, a per-post repost choice, a post stats table filled only by platform connections, and the support agent answers that read from the catalogues.

Out of scope: building platform connections (the stats table and its switches are built; connections come later, one platform at a time), the per-video tracked link (see Later), posting to social platforms, and writing the legal terms. REFS supplies the terms text. This file builds how it is shown, versioned and accepted.

## Data

**Content rule.** One line of "what a post needs".

| Field | Notes |
|---|---|
| id | Stable. |
| text | What creators read. Placeholders `{link}`, `{code}`, `{handle}` as in file 7. |
| kind | `required` or `tip`. Required rules are what a reviewer checks. Tips are advice. |
| applies to | All formats, or a list of format ids. |
| order | Required rules always show before tips; order sorts within each kind. |
| active | |

Ship these. The first three are the prototype's existing guidance and ship active. The rest are new and ship inactive until a team member reads and switches each one on.

| Kind | Applies to | Active | Text |
|---|---|---|---|
| required | all | yes | Your link in your bio, caption or pinned comment, or your code said out loud. |
| required | all | yes | A quick line on what REFS does. |
| required | all | yes | A paid partnership label or #REFSpartner. |
| required | Clip library cut | no | Cut clip library footage your own way: your voice, your edit, your framing. |
| tip | all | no | On Instagram, invite the REFS account as a collaborator. |
| tip | all | no | Open on the strongest real moment with a short headline on screen. |
| tip | all | no | Check your captions on a phone before you post. |

**Video format.**

| Field | Notes |
|---|---|
| id | Stable. |
| name, description | What creators see. |
| counts toward requirements | Yes or no. |
| active | |

Ship these:

| Name | Description | Counts | Active |
|---|---|---|---|
| Recorded video | A video you filmed: pulls, binder tours, reviews. | yes | yes |
| Stream highlight | A clip cut from your own live break or stream. | yes | yes |
| Clip library cut | Your edit of REFS footage from the creator kit. | yes | yes |
| AI-generated | A video made mostly with AI tools. | no | no |

**Platform.**

| Field | Notes |
|---|---|
| id | Stable. |
| name | TikTok, Instagram, YouTube, X, Twitch, Facebook. |
| hosts | Address patterns, for example `tiktok.com`, `vm.tiktok.com`. |
| keep parameters | Query parameters that identify the video and are kept when a link is normalised. YouTube: `v`. All others: none. |
| stats connection | The connection's name, or empty. Ships empty for all. |
| stats on | On or off for this platform. Ships off. |
| active | |

**Quest option "links are videos".** A new option on quests that take one link per step. The 12-video quest ships with it on. The quest builder shows it under "more options" when one link per step is chosen. Only quests with it on create posts.

**Post.** One per link on a quest with "links are videos" on.

| Field | Notes |
|---|---|
| id | |
| creator, quest, campaign | |
| url | Normalised: lower-case host, fragment removed, every query parameter removed except the platform's "keep parameters". Short links are not followed. |
| platform | From the catalogue, or `other`. |
| format | From the catalogue. The creator picks it per link. |
| status | `submitted`, `approved`, `sent back`. Follows the quest's review. |
| repost choice | `default`, `yes` or `no`. `default` until the creator changes the tick. |
| submitted at, approved at | |

**Post stats.** Written only by a platform connection.

| Field | Notes |
|---|---|
| post | |
| views, likes, comments, shares | Whatever the platform returns. Empty fields stay empty. |
| fetched at | |
| source | The connection's name. Required; a row without it is rejected. |

**Terms version.**

| Field | Notes |
|---|---|
| id | |
| document | `creator terms`, or a document the team adds. |
| version label | Typed by the admin when publishing, for example "2027-01". |
| body | The text shown. Supplied by REFS. |
| summary of changes | Shown in the consent prompt. |
| state | `draft` or `published`. One published version per document at a time; publishing a new one retires the old. |
| published at | |

**Opt-in.**

| Field | Notes |
|---|---|
| id | Stable. |
| title, text | What the creator reads. |
| version | Rises by one each time a new text is published. |
| state | `draft`, `active`, `inactive`. |

Ship these as `draft` with the draft text below. An admin approves the text and makes each one `active`. A `draft` or `inactive` opt-in is never shown to creators.

| Title | Draft text |
|---|---|
| Instagram collabs | REFS may accept your Instagram collab invites, so posts you tag REFS on also show on the REFS profile. |
| Reposts by REFS | REFS may repost your approved program videos on REFS's own accounts, with credit to you. |
| Use in ads | REFS may use your approved program videos in paid ads. |

**Consent record.** Append-only. Never edited or deleted.

| Field | Notes |
|---|---|
| creator | |
| what | A terms version, an opt-in with its version, or a post (for a per-post repost choice). |
| answer | `accepted`, `opted in`, `opted out`, `post yes`, `post no`. |
| at | |
| where | `consent prompt`, `permissions window`, `submit window`. |

At launch no terms version is published and no creator has records. Nothing is prompted until an admin publishes a terms version or activates an opt-in.

## Rules

1. **One source for "what a post needs".** The quest window of every "links are videos" quest shows the active content rules under the quest's own description, filtered to the formats offered. The support agent's "What should my videos include?" answer and the kit's "What a post needs" copy slot (file 7) are generated from all active rules, with a rule tied to one format shown after that format's name. The kit slot replaces file 7's draft text, is read-only in the kit tab ("edit in content rules"), and still follows file 7's draft and live states; once live, a rule edit updates it straight away. Editing a rule changes all three. File 7's "Do and don't" slot is unchanged.
2. **Core quest wording is editable.** The team can edit the title and description of a core quest from the quest library. The description is plain text the team writes; the rules list is rendered under it, never inside it. Title and description accept a `{count}` placeholder for the video count; the 12-video quest ships as "Post {count} videos this campaign". Steps, XP, cash and requirement status stay locked.
3. **Number of videos is a setting.** "Videos per campaign requirement" (default 12) sets the number of video slots on the 12-video quest. A change applies from the next campaign; the live campaign keeps its count.
4. **Formats decide what counts.** A requirement quest's format picker shows only active formats that count toward requirements. A tracked or bonus quest's picker shows every active format. Switching a format off, or setting it to not count, affects new submissions only; posts already submitted with it keep it and still count.
5. **The count stays as it is.** "N more to go" counts empty slots, as today. Because the picker only offers counting formats on requirement quests, every filled slot counts.
6. **No self-reported numbers.** No creator or team screen has a field for views, likes, sales or any count about a post. Post stats rows are written only by a connection. Screens that show stats show nothing for a post with no stats row: no zero, no placeholder.
7. **Stats switches.** "Show post stats" is a setting, default off. While off, stats are not shown anywhere. Each platform's "stats on" switches its connection on and off.
8. **Posts come from submissions.** Submitting a "links are videos" quest creates a post per link. A resubmission after a send-back updates that quest's posts in place; links removed are dropped. The whole quest is approved or sent back together, as today.
9. **A video counts once per campaign.** A link whose normalised address is already on a submitted or approved post in the same campaign, from any creator and on any quest, is refused with "this video is already counted". Two different addresses for the same video (a short link and a full link) are not detected.
10. **Platform is read, not asked.** The platform is set from the link's host. If none matches, it is `other` when "Accept links from other platforms" is on, and the link is refused with "links from this site aren't accepted" when it is off.
11. **Terms prompt.** When an admin publishes a terms version, every creator sees the consent prompt on their next visit: the summary of changes, a link to the full text, the active opt-ins, and "accept". It takes that visit's full-screen window ahead of any other window (build spec 7.1). With quiet mode on, or the full-screen window limit set to 0, it waits in the inbox instead. It goes to the inbox either way, and shows again each visit until accepted.
12. **Nothing is blocked while terms wait.** A creator who has not accepted keeps full use of the dashboard. Referrals, ledger rows, XP, quests, qualifying, Stripe set-up, payouts, claims and addresses carry on unchanged. The team sees who has not accepted (Screens). Any stronger enforcement is a business decision for a later version.
13. **Opt-ins.** Each active opt-in shows in the consent prompt with its own switch, off, and in the creator's permissions window. Accepting the terms turns no opt-in on. When an admin activates an opt-in or publishes a new text for one, and the creator has no terms waiting, they see an opt-in prompt once on their next visit: the new or changed opt-ins with their switches and a "done" button, under the same window and quiet mode rules as Rule 11. Closing it without changing a switch records nothing.
14. **New opt-in text resets answers.** Publishing a new text for an opt-in sets every creator's answer to off until they opt in to the new version. A typo fix is still a new version; the admin sees "this resets every creator's answer" before publishing.
15. **Changing an opt-in.** A creator can switch any opt-in on or off at any time in the permissions window. Each change writes a consent record. Switching off applies from that moment and does not undo a repost already made.
16. **Per-post repost choice.** In the submit window, each link shows "REFS may repost this", ticked, only while the "Reposts by REFS" opt-in is active and the creator has it on. Unticking stores `no` on the post and ticking again stores `yes`; each change writes a consent record. The tick can be changed before submitting and after a send-back.
17. **Effective repost permission** for a post on a given day: `no` if the creator's opt-in is off that day; otherwise the post's choice if it is `yes` or `no`; otherwise yes. Switching the opt-in off overrides every post.
18. **What the team sees.** The submissions tab and the creator's profile show, per post, the effective repost permission and the creator's current Instagram collab and ads answers, as yes or no.
19. **Edits are logged.** Every change to content rules, formats, platforms, quest wording, the video count, terms and opt-ins writes an audit log row (AGENTS rule 6). Changes creators can see also write one change log line.
20. **Several links at once.** The submit window's link field takes a paste of several links, separated by new lines or spaces. Each goes into the next empty slot, with the format picker set to the first counting format for the creator to change.

## Operations

| Operation | Who | In | Out |
|---|---|---|---|
| List content rules, formats, platforms | Creator, team | none | Active items. Team sees all. |
| Add or edit a content rule, format or platform | Team | Item fields | Audit row. Change log line if creators see it. |
| Edit a core quest's title or description | Team | Quest, text | Audit row. Change log line. |
| Set the videos per campaign requirement | Team, admin | Number | Applies from the next campaign. Audit row. |
| Submit links | Creator | Quest, links, format and repost tick per link | Posts created or updated. Duplicates refused. |
| Review a submission | Team | Quest, approve or send back | Posts follow the quest. |
| Draft a terms version | Team, admin | Document, body, summary | Draft. |
| Publish a terms version | Team, admin | Draft, version label | Published. Prompt to every creator. Audit row. |
| Add an opt-in or draft new text | Team, admin | Title, text | Draft. |
| Activate, publish new text, or deactivate an opt-in | Team, admin | Opt-in | Prompt per Rule 13. Answers reset per Rule 14. Audit row. |
| Accept terms | Creator | Version | Consent record. |
| Change an opt-in | Creator | Opt-in, on or off | Consent record. |
| Change a post's repost tick | Creator | Post, yes or no | Consent record. |
| Read a creator's permissions | Team | Creator | Current answers, terms version accepted, dates. |
| Write post stats | Connection only | Post, numbers, source | Stats row. Any other caller is refused. |
| Switch a platform's stats on or off | Team, admin | Platform | Audit row. |
| Export consent records | Team, admin | Date range | CSV. |

Permissions follow 00 §5: content rules, formats, platforms and quest wording are Team; terms, opt-ins, the video count and stats switches are Team, admin.

## Screens

- **Creator, quest window (any "links are videos" quest).** The quest's description, then the active content rules for the formats offered (required first, then tips). Each video slot has a format picker and the "REFS may repost this" tick. The link field takes a paste of several links.
- **Creator, consent prompt.** A full-screen window in the existing style: the summary of changes, "read the full terms", the opt-in switches, and "accept".
- **Creator, permissions window.** Opened from a "permissions" link beside "show my rank & level on refs.me" on the Rewards page profile view, and from the consent prompt's inbox message. Each active opt-in with its switch and the date last changed; the terms version accepted and when, with "read the full terms".
- **Creator kit.** A "clip library" group with six empty file slots, "Clip 1" to "Clip 6", hint for the team: "Vertical 1080 × 1920 MP4. Name each for what it shows." It follows every file 7 rule; the team can add more slots.
- **Team, Settings, "content" tab.** Content rules, formats, platforms (with stats switches), the video count, terms versions with draft and publish, and opt-ins with versions. Lists with edit, reorder and on or off.
- **Team, Command Center, submissions tab.** Platform, format and effective repost permission beside each link; the creator's collab and ads answers in the header.
- **Team, creator profile.** A permissions section: current answers, terms version accepted or "not accepted yet", dates, and consent records in date order.

## Edge cases

- More links pasted than empty slots: the extra links stay in the paste box with "only N slots left".
- The same link pasted twice: the second is refused before submit.
- A creator opts out of reposts after REFS reposted a video: the repost stays up unless REFS takes it down; new reposts show "no".
- A format is switched off mid-campaign: posts already submitted with it still count.
- A content rule is edited while a submission is in review: the reviewer sees the rules as they are now.
- Terms are published while a creator has the quest window open: the prompt shows on their next page load.
- A connection returns stats for a sent-back post: the row is stored and not shown.
- The video count is changed during a campaign: the live campaign keeps its count; the next campaign uses the new one.
- A rank-up window and a terms prompt are due on the same visit: the terms prompt shows; the rank-up waits as a banner or in the inbox, as the build spec already does when the window is used.

## Settings

| Setting | Default |
|---|---|
| Accept links from other platforms | on |
| Show post stats | off |
| Videos per campaign requirement | 12 |
| Kit file size limit for the clip library group | 500 MB |
| Content rules, formats, platforms, opt-ins | The catalogues above |

The clip library limit applies only to that group and accepts the same file types as file 7. File 7's 25 MB limit applies to every other group.

## What the support agent needs

- "What should my videos include?" answers from the active content rules: required first, then tips.
- "Can I post clips?" and "Can I use my stream?" answer from the active formats that count.
- "What did I agree to?" answers with the creator's own terms version and opt-in answers, with dates.
- These update when the catalogues change. Nobody types them into the knowledge base.

## Acceptance checks

1. Editing a required content rule changes the quest window, the kit's "What a post needs" slot and the agent's answer, with one edit. The quest's own description is unchanged.
2. A team member can edit the 12-video quest's title and description. Its steps, XP, cash and requirement status cannot be changed.
3. Setting videos per campaign requirement to 10 leaves the live campaign at 12 and gives the next campaign 10 slots, with the quest titled "Post 10 videos this campaign".
4. On a requirement quest the picker shows Recorded video, Stream highlight and Clip library cut, and not AI-generated. Switching Stream highlight off removes it from new submissions; a post already submitted with it still counts.
5. An inactive content rule does not show anywhere. A rule set to apply to Clip library cut shows only when that format is offered. Tips always show after required rules.
6. No creator or team screen has a field for views, likes or sales. A stats write from a creator or team session is refused, and a stats row without a source is rejected.
7. With no connection, no post shows stats anywhere, with "Show post stats" on or off.
8. Pasting five links into the quest with seven empty slots fills five slots and shows "2 more to go".
9. A link already on a submitted or approved post in the same campaign, from any creator or quest, is refused with "this video is already counted". `youtube.com/watch?v=abc&si=x` and `youtube.com/watch?v=abc` count as the same video.
10. A TikTok short link is recorded as TikTok. An unknown host is `other` with the setting on, and refused with "links from this site aren't accepted" with it off.
11. Resubmitting a sent-back quest with one link changed updates that post and drops the old link's post.
12. Publishing a terms version shows the consent prompt on every creator's next visit, again on each visit until accepted, and in the inbox. With quiet mode on it shows only in the inbox.
13. A creator who has not accepted can still submit quests, qualify, complete Stripe set-up, be paid on a payout date, and claim a prize.
14. Accepting terms leaves every opt-in off.
15. Activating the "Instagram collabs" opt-in shows the opt-in prompt once on each creator's next visit, with that opt-in off. Closing it with "done" and no change writes no record.
16. Publishing new text for an opt-in sets every creator's answer to off; earlier consent records keep the old version.
17. With "Reposts by REFS" active and on, the next submission's ticks start ticked. Unticking one post stores `no` on that post only and writes a consent record with where = `submit window`. With the opt-in in draft, or the creator's answer off, no tick shows.
18. After a creator switches "Reposts by REFS" off, every one of their posts shows repost "no" in the submissions tab, including posts stored `yes`.
19. Every acceptance, opt-in, opt-out and per-post change writes one consent record, and no record can be edited or deleted.
20. The kit shows a "clip library" group only once one of its slots is live, and a 400 MB MP4 uploads to it while the same file is refused in the logos group.
22. A rule edit changes a live "What a post needs" kit slot at once, and the kit tab shows that slot as read-only.
21. The consent prompt, permissions window and quest window work on a phone with no sideways scroll, no text under 12px and no control under 40px.

## Later

These build on the post record:

- **Per-video tracked link.** A link label carried from the link address to the click and the referral (file 1), plus a label field on the post. Sign-ups and paid users would then show per post. Code sign-ups stay unlabelled.
- **Platform connections.** One per platform, writing post stats with its name as the source.
- **Disclosure check.** Reading a post's caption through a connection and flagging a missing #REFSpartner or paid partnership label in the submissions tab.
