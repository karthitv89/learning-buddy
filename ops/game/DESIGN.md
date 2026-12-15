# Study Buddy game – "கோலம் வரைவோம் / Draw the Kolam" (decided with the owner 2026-12-15)

Own identity, built from Tamil culture. It must NOT look like Duolingo or any other app: no winding path of round
buttons, no owl/green bird, no hearts, no gems, no league look-alike. Generic ideas only (points, daily goal, streak, levels).

## Concept
- The General Tamil syllabus becomes kolams. Each unit (I–VII, plus "old syllabus") is one kolam: a grid of pulli dots.
- Each topic is one big dot of that kolam. Passing rounds draws the kolam lines around that dot (3 levels = 3 rings of lines).
- A unit's kolam completes when every topic has level ≥1; full colour when all are at 3 → the learner's progress is their own artwork.
- Points are called புள்ளி (pulli) – a natural word in kolam, not "XP".

## Rounds
- 5 questions from the topic (past TNPSC + school-book questions with that topic label; wrong-before questions first).
- Answer shown after each; wrong ones come back at the end of the round until right ("redo"). No lives, no penalty.
- Points: first try right 10, right on redo 5, combo: 3 right in a row +5 with a short "🔥 combo" flash.
- Pass = 3 of 5 right on the first try → +1 level for the topic (max 3, then ✓ mastered; still playable for points).

## Unlock
- Step by step: the next topic opens when the current one has level 1.
- "Jump ahead": a locked topic can be tried; 4/5 first-try opens it directly.
- Topics show only when they have 15+ questions (more appear after the school-book labels).

## Rewards
- Daily goal in புள்ளி, the learner picks the first time: Easy 30 / Regular 60 / Serious 120 / Intense 200 (changeable).
- One streak: reaching the daily goal counts as a study day in the app's existing streak (no second streak).
- Celebrations: dot-burst animation when a round passes, a level is earned, a kolam completes or the goal is hit.
- Soft sounds for right / wrong / finish (Web Audio, generated – no sound files), with an on/off switch.
- Cheer character: சுடர் (Sudar), a small kuthu-vilakku flame that glows brighter with the day's progress and gives short
  cheers/tips (original drawing; a bird mascot was avoided to stay clear of Duolingo).

## Place
- New 5th bottom tab "விளையாடு / Play" with the kolams; a small "today's புள்ளி" card on Today.

## Later (version 2)
- Friends / mentor-group weekly league (new lb_ table in Supabase, RLS).
- General Studies kolams once the Group 4 GS papers are in.

## Storage
- `st.game = {pts, lv:{topicId:0..3}, d:{date:pts}, goal, snd}` inside `padippu.v1` (old data untouched).

---
# Version 2: "வட்டம்" league (decided with the owner 2026-12-15)

Must stay kind and must NOT look like Duolingo leagues: no promotion/demotion zones, no trophy/diamond tiers.

## Who plays together (all three)
1. **Circles (வட்டம்)** – anyone creates one and shares a 6-letter code/link; friends join. Up to 3 circles per person
   (study group, family, coaching batch). Own nickname allowed inside circles.
2. **Mentor groups** – each existing mentor group (lb_links group) automatically shows as a circle.
3. **Public league** – OPT-IN only ("Join the public league"). Groups of ~20 with similar pulli last week, new groups every
   Monday. Names are never free text there: an automatic name like "மல்லிகை #482" (flower/bird + number).

## What is ranked
- Game pulli earned Monday–Sunday (Asia/Kolkata week); resets every Monday.
- Others see only: display name, weekly pulli, study streak. Never email, class, scores of tests.

## Week end – "Kolam festival"
- Sunday night the circle's combined pulli draws one big shared kolam (bigger total → more of the kolam drawn).
- Top 3 get a small kolam-flower badge (மலர்) next to their name for the next week. The circle total is shown first,
  ranks second.

## Accounts and safety
- Uses the app's existing email sign-in (once, when joining any league). No new login system.
- Supabase project cambridge-academy: only NEW objects named lb_*, RLS on everything:
  lb_league (uid, week, pulli, streak, name, pub flag), lb_circles (id, code, name, owner), lb_circle_members.
  Members can read only rows of circles they belong to; public groups are read only through a function that returns
  name/pulli/streak of the caller's own group. Pulli writes go through a function with a per-week cap (anti-cheat:
  at most ~3000 pulli a week, at most +200 per call).
- Leave a circle / leave public league any time; leaving deletes the membership row. "Report name" on circle nicknames.

## Part B as built (v2.19.0, owner decisions 2026-12-15)
- Lives inside the Circles tab as a third card ("🌏 Public league"), not its own tab.
- Join mid-week → a group right away; this week's pulli from Monday count.
- Name: the learner picks a flower or bird (40, Tamil land) + an automatic number; kept every week, changeable.
- Week end: 🌸 for last week's top 3, a shared group kolam, "your best week ever" note, and a quiet "next week you may
  join a faster group" note. No zones, no demotion.
- Groups: up to 20 per pulli band of last week (<60 / 60–199 / 200–499 / 500–999 / 1000+), filled in join order.
