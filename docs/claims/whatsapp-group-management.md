# Claims: Customer groups (`/whatsapp-group-management/`)

First written to product version 0.10.3 and checked again against 0.16.0 on 2026-12-28. Rows that changed name the product file at origin/develop (0d2782d9) and the release that proves them; the other rows still name the 0.10.3 chapter. The Chapter column names the product-document file and section that proves the claim; outside facts name their section of `docs/facts-sheet.md`. Rows marked "picture" are what the `GroupList` mock-up shows.

| Claim | Chapter |
|---|---|
| Every WhatsApp group your numbers are in becomes a chat in the team inbox. | 06-groups, "Group chats in the inbox" |
| Your team reads, replies and looks after the group from the inbox. | 06-groups, "Group chats in the inbox", "Manage group (group admin actions)" |
| A group that two of your numbers are in shows as one chat. (picture too) | 06-groups, "Shared groups: one chat, "+N" and "Reply as"" |
| A group chat has one owner, one status and one waiting clock, like any other chat. | 06-groups, "Group chats in the inbox" (status, assignee, waiting clock); "Shared groups" (state belongs to the chat) |
| The chat shows the number you reply as, and says how many more of yours are in the group ("Sales and 1 more" in the list, "2 numbers" on a phone). (picture too) | `frontend/src/features/inbox/NumberChips.tsx` (0.12.0 words, 0.15.3 look) |
| "Reply as" chooses which number sends your reply. (picture too: each number with its phone number, a tick on the current one, "Your choice is remembered for this group.") | 06-groups, "Shared groups" ("Reply as"); `frontend/src/features/inbox/ReplyAsMenu.tsx` |
| Every reply shows the number and the teammate, for example "Sales · Asha". | 06-groups, "Shared groups" (Bubbles) |
| Tag one member with @, or everyone with @all, from the reply box. | `frontend/src/features/inbox/MentionPicker.tsx`, `naradwa/sender.py` (members 0.12.0, @all 0.15.4) |
| Answer a group message in that person's own chat. | `frontend/src/features/inbox/MessageMenu.tsx` "Reply privately", `naradwa/api/chats.py` `private_chat` (0.15.5) |
| Members: add people, remove someone, make or remove an admin. | 06-groups, "Manage group (group admin actions)"; "Add people (one group) and Add to groups (one person, many groups)" |
| Name and picture: rename, change the description, change or remove the picture. | 06-groups, "Manage group (group admin actions)" |
| Who can do what: "only admins can send messages" and "only admins can edit group info". | 06-groups, "Manage group (group admin actions)" |
| Invite link: copy, reset, or send to one person when they cannot be added. | 06-groups, "Invite link"; "Add people …" ("Could not be added", "Send invite link") |
| Only people whose role allows it can manage groups; the Agent role does not, unless an admin changes that; the number must be an admin of the group. | `naradwa/rights.py` `READY_MADE` (0.11.0): `manage_groups` is on for Admin, Manager and Moderator, off for Agent; 06-groups, "Manage group" (the number must be an admin) |
| Every change shows in the chat with the teammate's name. | 06-groups, "Manage group" (It is recorded: a line in the chat, e.g. "Asha removed Dipak · as Support") |
| One person into many groups: one group at a time, and NaradWa tells you how many it reached (in the bell). | 06-groups, "Add people (one group) and Add to groups (one person, many groups)" |
| One message to the groups you choose, up to 25 at a time (`naradwa/caps.py` `GROUP_MESSAGE_MAX_GROUPS`), each from one of your numbers in that group; NaradWa spaces the messages out and keeps a record of which groups got it. | 09-automation-and-bulk, "Group messages (one message to many groups)" (one group at a time per number, 40 to 50 seconds apart; rows record which groups got it) |
| NaradWa links your number the way WhatsApp Web does, so it works in the groups you already have. | 18-marketing-and-sales-messages, "Honest answers" (Is this the official WhatsApp API?; Does it work with groups?) |
| As of December 2026, the official API only supports small invite-only groups (up to 8 people) that the business creates; it cannot be added into existing customer groups. | facts-sheet.md §F (its "safe wording", with the date) |
