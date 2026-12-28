# NaradWa website

Static marketing site for NaradWa, built with Astro 7.

## Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Dev server on port 4797 |
| `npm run build` | Builds the release into `dist/` |
| `npm run build:lab` | Builds the release plus lab pages into `dist-lab/` |
| `npm run preview` | Serves `dist/` on port 4798 |
| `npm run preview:lab` | Serves `dist-lab/` on `NW_PORT` or 4799 |
| `npm run test:unit` | Unit tests |
| `npm run test:site` | Checks on the built `dist/` |
| `npm run test:e2e` | Browser tests against `dist-lab/` |
| `npm run verify` | Build, unit, site, lab build, browser tests, in that order |
| `npm run budget` | Build, then the speed limits on five pages (Lighthouse, mobile setting) |

Setup: `npm install`, then `npx playwright install chromium`.
