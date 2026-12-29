# Studydeck · SWE131

[Practice on GitHub Pages](https://aboelsoad-swe.github.io/software-requitements/)

Choose a calendar year or all questions. Choose an individual paper from the Questions menu. The profile menu separates progress on shared devices. Profiles have no passwords and are stored in localStorage. Clearing site data removes progress.

## Coverage

The bank contains 180 multiple-choice items, 11 written and diagram prompts from the 2026 final, and 65 visible undated essay exercises. All questions groups 256 appearances into 150 unique questions, including equivalent rewordings. Essays contains 64 unique exercises. The online order and order lifecycle state diagrams share one entry with both sources. Expand the source list to see other appearances. The most recently attempted version is shown with its original answer choices. Exam views keep each paper and response intact. Duplicate scans of the same paper count once. The November midterms are grouped under the calendar year in which they were held. The typed fall 2025 midterm is treated as the first version alongside the scanned Model 2.

The June 2025 final is missing its last page in the supplied collection. Only questions 1–30 are available. Source numbers refer to PDF pages. The 2026 written questions use the numbering on the photographed paper. Slide references use file numbers, since SRA_08 and SRA_09 have different lecture numbers on their title slides.

The explanations use lectures SRA_02 through SRA_09. Some choices in the compiled key disagree with the slides. For example, SRA_02 slide 7 gives three application engineering phases, SRA_03 slide 14 identifies focus group experts and SRA_06 slide 22 explicitly names cost. Five ambiguous multiple-choice entries have no automatic grade. Written answers and drawings have a Show answer button. Only a right or wrong rating counts toward accuracy. Ratings are stored on essay records, while MCQ choices stay on their original records. Related lecture diagrams are labeled when the slides show a different scenario. Six prompts with no lecture reference are excluded from practice, scores and bookmarks. Their original IDs and order remain available to restore older saved positions without deleting local responses.

## Development

Use Node 24 and run `npm ci`, then `npm run dev`. Visit /software-requitements on the development server. Run `npm run build` for the Next.js static export and the standalone Vite build in out/offline/index.html. Run `node test.mjs` with Google Chrome installed for a smoke test, optionally passing the deployed URL. Run `node upgrade-test.mjs` to check that old answers survive self-marking. GitHub Actions publishes out on pushes to main.
