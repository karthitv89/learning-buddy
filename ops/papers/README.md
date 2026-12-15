# TNPSC full papers (General Studies + Aptitude)

Group 4 first (owner decision 2026-12-15), both languages (Tamil + English).

- `g4_papers.json` – the 6 Group 4 papers that tnpsc.gov.in still hosts with a FINAL key (2016, 2018, 2019, 2022, 2024, 2025), the printed question numbers of the GS + aptitude part, and the 8 syllabus units (Group IV syllabus 496: Part A units I–VI, Part B aptitude + reasoning).
- `g4_gemini.py` – runs on the owner's laptop with the free Gemini key; downloads the PDFs (all are scanned images), reads the final key and the questions, writes `out/<paper>.json`.
- Import (Claude, step 5): answers only from the final key (X = cancelled → dropped); `fig:true` questions skipped for now; `ca:true` (current affairs) kept as paper practice but left out of the 🔥 topic counts.

Not hosted any more on tnpsc.gov.in: Group 4 2013 and 2014 question papers (final keys only).
