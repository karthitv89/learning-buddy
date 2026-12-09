# படிப்பு துணை · Study Buddy

A Tamil + English study companion for TNPSC aspirants (Group 1, 2, 2A, 4). It installs on a phone like an app and works fully offline after the first visit.

- **1,060 MCQs** from the Tamil Nadu 6th std Tamil textbook: 3 terms, 9 units. Each question is tagged with its term, unit, lesson and source:
  - *புத்தக வினா*: book-back questions
  - *பாடம்*: lesson text
  - *திருக்குறள்*: Thirukkural
- **Filters** by term, unit, lesson and source. Practice mode shows the answer instantly; exam mode has 20, 50 or 100 questions on a timer; a wrong-answers-only mode repeats mistakes.
- **⚠ Report a mistake** on any question. It opens a pre-filled GitHub issue with the label `question-report`.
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
| `questions.json` | the question bank `{v, q:[{id,t,i,l,src,q,o,a,e}]}`; `a` is the index of the correct option in `o` |
| `sw.js` | service worker (offline cache + background nag) |
| `manifest.json`, `icons/` | install metadata and icons |
| `fonts/` | Catamaran, Inter, Noto Sans Tamil (self-hosted, Tamil + Latin subsets) |

## Fixing reported questions (admin)

Reports arrive as GitHub issues labelled `question-report`. Each issue body contains the question `id`.

1. Check the claim against the textbook text.
2. Edit that entry in `questions.json`:
   - Keep its `id`.
   - Keep 4 options.
   - Set `a` to the index of the correct option.
   - Add an explanation in `e` if helpful.
3. Bump `VERSION` in `sw.js` (for example `padippu-v2.0.1`) so installed phones fetch the update.
4. Commit with `Fix question #<id> (closes #<issue>)` and push to `main`. GitHub Pages redeploys automatically.

If a report is wrong, comment with the textbook reference and close the issue.

Question sources: textbook lesson pages and book-back questions as published on brainkart.in (6th Tamil, terms 1–3). thamizhpozhil.com was cross-checked.
