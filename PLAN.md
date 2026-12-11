# Event Scheduler: project plan and Figma UI

## Context
A multi-tenant diary / event scheduler based on `~/Downloads/diary-ui-design.html`. The project folder and the Figma file are both empty. This approval covers **the written plan and the Figma design**. Coding starts only after you approve the design.

## Decisions (from your answers)
- Tenant = one person's **diary**. A user can belong to more than one (diary switcher).
- Super admin creates diaries and their admins. Each diary admin adds users as **Editor** or **Viewer**.
- Sign in with email + password, or Google. Invited emails only; no public signup.
- Version 1: Schedule, To-Do, Notes (folders, typed, drawing), Export/print.
- Events can repeat daily, weekly or monthly.
- Push reminders: postponed until after launch.
- Mobile-first PWA, read-only when offline.
- Version 2: voice entry. Dropped: "In Charge".

## Permissions
| | Super admin | Admin | Editor | Viewer |
|---|---|---|---|---|
| Create/disable diaries | yes | | | |
| Add/remove users, set roles | yes | yes | | |
| Add/edit schedule and to-dos | | yes | yes | |
| View schedule and to-dos, export | | yes | yes | yes |
| Notes | | yes | yes | hidden |

The super admin sees diary content only if added to that diary.

## Stack
- Next.js + Tailwind (reuses the colours and classes of your HTML), hosted on Vercel.
- Firebase: Firestore with security rules for tenant isolation, Firebase Authentication.
- Free plans only for now: Firebase Spark and Vercel. Push reminders are postponed (they would need Firebase Blaze).

## Data (Firestore)
`superAdmins/{email}`, `diaries/{id}` with subcollections `members/{email}`, `events` (repeat rule and exceptions on the event), `todos`, `folders`, `notes`.

## Edge case rules (defaults; change any)
**Access**
- Uninvited Google or email sign-in: sees only "Ask your admin for access".
- Same email through Google and password: one account.
- Invited people set their own password (or use Google) and verify their email. Forgot password: reset by email.
- Removed user: loses access on the next request; their entries stay.
- Admins cannot remove or demote themselves, so a diary keeps an admin.

**Events**
- Editing or deleting a repeat asks "This one" or "All".
- Monthly on the 31st skips months without that date.
- Overlapping times are allowed.
- Each diary has one timezone (default Asia/Kolkata); times do not shift when travelling.
- Two people editing the same entry: the second to save is told it changed and reloads.
- Delete asks for confirmation; no trash bin.

**To-do and notes**
- Unfinished to-dos show under today as "overdue".
- Deleting a folder moves its notes out; it does not delete them.

**Reminders and offline**
- Event created less than 30 minutes ahead: no reminder.
- iPhone needs the app added to the home screen first; show a hint.
- Offline: last loaded days are readable, add/edit is disabled, and the cache is cleared on logout.

## Figma screens
File `MIMU3ctLdFs0jUivNmN10I`. Mobile 390px for all screens, desktop 1280px for Schedule and Members. Style from your HTML (brown `#4a3b32`, stone greys, red/amber/green priority, Inter + Noto Sans Malayalam).

1. Foundations: colour and text styles; button, input, card, bottom nav, sheet components.
2. Auth: sign in, accept invite / set password, forgot password, no access.
3. Diary: diary switcher, schedule, empty day, date picker, add/edit (with repeat), repeat edit/delete choice.
4. To-Do and Notes: to-do list, notes home, folder, text editor, drawing editor.
5. Other: export, settings (reminders, logout), offline banner.
6. Admin: members list, add user, super admin diary list, create diary.

## Build order (after design approval)
1. Project setup, database, security rules, auth and invites.
2. Admin screens.
3. Schedule with repeats.
4. To-Do, then Notes.
5. Export/print (browser print to PDF, which renders Malayalam correctly).
6. PWA and offline reading. Push reminders later.

## Execution after approval
1. Save this plan as `PLAN.md` in `/Users/apple/Developer/event-scheduler`.
2. Build the Figma screens with the Figma MCP (`use_figma`, loading its skill first), foundations first. Your Figma plan may limit MCP calls; if so, I will report which screens remain.

## Verification
- Screenshot each Figma section and check layout, clipping and Malayalam text.
- Check the screen list above against the file.
- Later, for code: tests that a user of one diary cannot read another's data, that Viewers cannot write or see Notes, and repeat expansion.
