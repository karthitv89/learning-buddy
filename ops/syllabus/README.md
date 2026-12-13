# TNPSC syllabus (official)

- General Tamil (Group IV + Group II/IIA, same Part C): general_tamil.json
- Official PDFs: https://www.tnpsc.gov.in/english/syllabus.html → Group IV (496), Group II & IIA prelims (495). Both also have Part A General Studies (75 Q) and Part B Aptitude & Mental Ability (25 Q).

## Our own topic list and first sort (2026-12-13)

- `gt_topics.json`: Study Buddy's own General Tamil topic list (34 topics in 7 units, plus an "old syllabus" group for pre-2023 papers). Built from the official syllabus, not from any coaching guide.
- `classify.py`: first automatic sort of the TNPSC past questions by their wording. It only reads `questions/tnpsc.json` and writes the two files below.
- `tnpsc_topics_draft.json`: question id → topic id (draft, not used by the app yet).
- `pyq_report.md`: how many past questions came per topic (all papers, and since 2023), plus the questions left for review.

Hidden questions: a bank question with `"h":1` stays in the file but the app never shows it (practice, tests, search). Use it for types TNPSC doesn't ask (kural numbers, character names, story details). School-book banks only; TNPSC past papers are never hidden.
