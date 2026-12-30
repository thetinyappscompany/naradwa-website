# Claims: Problems we solve (`/problems/`)

Approved on 2026-12-30. The "Today" side is an office's own words, not a claim about NaradWa.

| Claim | Chapter |
|---|---|
| One person's name on every chat; the rest of the team can see it is taken. | 04-inbox-and-chats, "Assignment", "Chat list rows" |
| An alert when a customer waits too long. You set the time limit; the person handling the chat gets the alert ("Greenleaf Agro has waited 10 minutes"). | 09-automation-and-bulk, "Waiting timers and escalations"; `frontend/src/features/automation/WaitingPage.tsx` |
| The chats stay with your company; pass their customers to someone else and the old messages are still there. | 01-product-overview, problem table; 02-how-it-works, "Where data is stored"; 04-inbox-and-chats, "Assignment" |
| Put one teammate in charge of each group; groups sit in the same inbox as chats. | 06-groups, "Group chats in the inbox"; 04-inbox-and-chats, "Assignment" |
| Turn a message into a task, given to a teammate with a date. | `frontend/src/features/inbox/MessageMenu.tsx` ("Create task"), `frontend/src/features/tasks/TaskCard.tsx` (0.9.0) |
