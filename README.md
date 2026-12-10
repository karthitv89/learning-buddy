# படிப்பு துணை · Study Buddy

A Tamil + English study companion for TNPSC aspirants (Group 1, 2, 2A, 4). It installs on a phone like an app and works fully offline after the first visit.

- **1,060 MCQs** from the Tamil Nadu 6th std Tamil textbook: 3 terms, 9 units. Each question is tagged with its term, unit, lesson and source:
  - *புத்தக வினா*: book-back questions
  - *பாடம்*: lesson text
  - *திருக்குறள்*: Thirukkural
- **Filters** by term, unit, lesson and source. Practice mode shows the answer instantly; exam mode has 20, 50 or 100 questions on a timer; a wrong-answers-only mode repeats mistakes.
- **⚠ Report a mistake** on any question. The report is saved in the app's Supabase table `lb_reports` (no account needed).
- **Onboarding** on first open: language, the name or pet name to be called by, daily goal, exam and date, and a day template.
- **Teacher**: mixed tone, by name. Strict from the very next day after even one missed day. Weekly re-commitment.
- **Voice reminders**: while the app is open, the teacher speaks out loud. On open, it reads out what you missed (water, tasks).
- **Sound modes**: 🔊 voice, 🔔 beep, or 🔕 mute (notifications only).
- **Schedule**: start from a template, tap any time to change it (±5, ±15, ±60 min), or shift the whole day.
- **Water** every 45 min, 7 AM – 9 PM (editable). There is also a 2-minute "sit down" starter that leads into 25-minute focus blocks.
- **Reminders when the app is closed**: download a `.ics` file for the phone calendar, or use the Google Calendar links. Each person sets this up on their own phone.

Everything is stored only on the phone, in `localStorage` key `padippu.v1`. There are no accounts and no server.

## Turn on GitHub Pages

1. Push this repository to GitHub as `learning-buddy`.
2. Open **Settings → Pages**.
3. Under **Build and deployment**, set **Source: Deploy from a branch**, **Branch: `main`**, **Folder: `/ (root)`**, then **Save**.
4. After about a minute the app is live at `https://karthitv89.github.io/learning-buddy/`.

## Install on a phone (for friends)

- **Android (Chrome)**: open the link, then tap **Install** in the app's Settings tab, or use Chrome menu ⋮ → *Add to Home screen / Install app*.
- **iPhone (Safari)**: open the link, then tap Share ⬆️ → *Add to Home Screen*.
- Open it once while online. After that it works without internet.

## What a web app can and cannot do when closed

- **App open, or alive in the background**: it speaks, beeps and shows notifications.
- **App closed**: it cannot speak. Calendar alarms from the `.ics` file still ring. On Android Chrome with the app installed, a roughly hourly background check (Periodic Background Sync) may also send a "you didn't drink water" notification. This is best effort and the browser decides when it runs.
- **Phone switched off**: no app can ring.

## Files

| File | What |
|---|---|
| `index.html` | page shell + styles |
| `app.js` | all app logic (strings, teacher, timer, quiz, schedule, onboarding) |
| `questions/index.json` | lists the bank files: one per standard (`6.json` … `12.json`) and `community.json` (questions users sent in) |
| `questions/<std>.json` | `{s, terms:{term:{iyal:name}}, q:[{id,t,i,l,src,q,o,a,e}]}`; `id` is `"<std>-<n>"`, `a` is the index of the correct option in `o`, `src` is `lesson`, `bookback`, `kural` or `user` |
| `version.json` | `{v, sw, notes}`; `sw` must equal `VERSION` in `sw.js`. Installed apps compare it and show “Update available” |
| `sw.js` | service worker (offline cache + background nag) |
| `manifest.json`, `icons/` | install metadata and icons |
| `fonts/` | Catamaran, Inter, Noto Sans Tamil (self-hosted, Tamil + Latin subsets) |

## Fixing reported questions (admin)

Reports arrive in the Supabase table `lb_reports` (`qid`, `kind`, `note`, `status`). A scheduled Claude job works through the `open` ones.

1. Check the claim against the textbook text.
2. Edit that entry in `questions/<std>.json`:
   - Keep its `id`.
   - Keep 4 options.
   - Set `a` to the index of the correct option.
   - Add an explanation in `e` if helpful.
3. Bump `VERSION` in `sw.js` (for example `padippu-v2.1.0`) so installed phones fetch the update.
4. Commit with `Fix question <id>` and push to `main`. GitHub Pages redeploys automatically.
5. Set the report's `status` to `fixed` (or `rejected` / `needs-check`) and write a short `reply`. Signed-in users see it in the app.

Question sources: textbook lesson pages and book-back questions as published on brainkart.in (6th Tamil, terms 1–3). thamizhpozhil.com was cross-checked.

## Releasing an update
Bump `VERSION` in `sw.js` and set the same value as `sw` in `version.json`, with a new `v` and short `notes` (Tamil and English).
Open apps check for updates on open and every 30 minutes and show an **Update now** bar plus a notification.
Installed Android apps with periodic background sync also get a notification while closed.

## Daily exams and motivation
- In the Test tab, **Daily exams** lets each user set the time, days, standards (all, one or several), number of questions (5–200), time per question and an early reminder.
- An exam that is not started within 60 minutes of its time counts as missed and scores 0.
- **Settings → Motivation** offers:
  - a teacher tone (kind, strict or very strict scolding),
  - a report card (A+ … F with stars, missed = 0),
  - a streak with badges,
  - a penalty of +50% questions the day after a miss,
  - an honest WhatsApp report to a study partner.

## Question-bank uploads
Users tap **Upload questions / a book**. They must be signed in to cloud backup.
- Files (PDF / JPG / PNG / WEBP, up to 10, 15 MB each; 2 uploads a day) go to the private storage bucket `lb-uploads`, under `<user id>/`.
- A row goes into the table `lb_uploads`. Only the uploader and the admin can see the files.

A scheduled Claude job then:
- gets 10-minute download links through the edge function `lb-files` (single-use job token),
- reads the files in isolation,
- adds only new, verified questions to `questions/community.json` (`src: "user"`),
- sets `status` (`processing`, `added`, `needs-help`, `rejected`), `added` and `reply`.

The app shows each user the status of their own uploads and reports and notifies them when it changes.

## Mentors
- **Students:** Settings → **Mentors** → choose what the mentor may do (*view only* or *view + message*) → **Create invite code**. Send the code or link (valid 48 hours, one use). The student is told on the Today screen whenever a new mentor joins and can remove them there. The student can change a mentor's permission or remove the mentor at any time; removing also deletes their messages.
- **Mentors** (parents, teachers, friends) sign in to cloud backup, then open the link or Settings → Mentors → *I am a teacher / mentor* and enter the code. They see:
  - each student's study summary: this week, 14-day chart, streak, exam grade, weak lessons, recent tests;
  - alerts: a missed exam, no study for 2 days, the app not opened for 3 days, overdue homework;
  - a weekly ranking, and groups for teachers with many students.
- **Mentors can send** (with *view + message* permission): text, quick reactions, voice notes (up to 60 s), daily targets (questions and minutes) and homework (standards, number of questions, due date). Each can go to one student or to a whole group. Students reply with text or reactions.
- **Privacy:** the mentor sees only a small summary (no answers, no settings). Supabase row-level security enforces this (`lb_links`, `lb_summary`, `lb_msgs`, private bucket `lb-voice`).
- Messages arrive when the app is opened, and every 15 minutes while it is open (no push server).

## Data safety
All progress is stored on the phone in `localStorage` (`padippu.v1`).
- The app asks the browser for persistent storage, so the data is not evicted.
- **Settings → Backup** saves and restores a JSON file. Use it for a new phone or after clearing browser data.
