# Aakash — Electronics & Systems | Portfolio v2

A new, standalone portfolio front end. It contains a curated selection of the public engineering work from the previous portfolio, with an original responsive design, interactive signal lab, project filtering, and light/dark theme. The Prism motion assets and public portrait were retained from the original.

## Run locally
Open `index.html` directly or run `python -m http.server 8000` from this directory. No package installation, accounts or API keys are needed.

## Files
- `index.html`: all project content and real links
- `styles.css`: responsive design
- `app.js`: scene selection, filters and theme
- `prism-motion.js`, `prism-motion.css`: nonblocking Prism interactions retained from the original
- `assets/aakash.jpg`: existing public portrait

The canonical Test Centre, Aangan, Figure Studio and detailed case studies are linked to the existing hosting. No duplicate exam database, Firebase configuration, learner records, question banks, backend or keys are included.

## Publish
Create a separate repository. Upload these files to its main branch; once reviewed, enable GitHub Pages from the root of main. This does not alter the old portfolio repository.

For future revisions: use a feature branch and a pull request, review the diff and test before merging. Git keeps prior commits even when a file is updated. A new repo provides isolation, not a substitute for commit history.

## Design references (January 2027)
Aakash shared Aribrix Ops Labs' short about React Bits, MotionSites and the Anthropic frontend-design guide. This revision uses their design ideas as references, with original vanilla CSS/JS: staggered headline entrance, scroll reveals, a pointer-responsive signal board, signal pulses and a featured editorial project layout. No restricted template, third-party executable code, API or paid service is included; reduced-motion preferences remain supported.
- https://reactbits.dev/get-started/introduction
- https://www.motionsites.ai/templates/3d
- https://github.com/anthropics/skills/tree/main/skills/frontend-design
