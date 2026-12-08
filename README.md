# Projects — the drivable edition

A top-down, drift-friendly driving game (three.js + Vite + TypeScript) that works as a portfolio. You drive into glowing spots to open project cards.

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # static site in dist/
```

## Controls
- **W A S D / arrows**: drive
- **Space / Shift**: handbrake drift
- **R**: reset car
- **Esc**: close the project card, or go back from a project page
- **M**: sound on/off (also the 🔊 button; the choice is remembered)
- Phones and tablets get on-screen buttons. An **All projects** list view is always available, for recruiters in a hurry and for accessibility.

## Projects (edit here)
Each project is a folder in `src/content/projects/<slug>/` with two Markdown files: `no.md` (Norwegian, the default) and `en.md` (English). These files are the source of truth, and the folder name is the slug.

```markdown
---
title: Givy
customer: Givy
from: 2025-03
to: 2025-04
size: major
tech: Kotlin, Ktor, Next.js
cover: covers/givy.png
coverAlt:
---

## Kunde

Who the customer is.

## Prosjekt

What the project was.

## Rolle: Fullstack-utvikler

What Amund did. Add one `## Rolle: …` section per role.
```

- **Fields:** `title`, `customer` and an optional `tagline` go in both files. The shared fields (`from`, `to`, `size`, `featured`, `hobby`, `tech`, `cover`, `coverAlt`, `color`) go in `no.md` only. Dates are `YYYY-MM`; leave `to` empty while a project is ongoing. `tech` is a comma-separated list of the few most relevant technologies (at most 4, checked by the build), shown as chips on the project page. An optional `cvTech` holds the full list shown in the CV; the CV falls back to `tech` without it.
- **Headings:** `no.md` uses `## Kunde`, `## Prosjekt` and `## Rolle: <title>`. `en.md` uses `## Customer`, `## Project` and `## Role: <title>`.
- **Text:** a small Markdown subset: paragraphs, `### headings`, `-` and `1.` lists, `**bold**`, `*italic*`, `[links](https://…)`.
- **`size`:** `major` places the project on the ring road. `minor` places it farther out, where it is easier to miss.
- **`featured`:** `true` puts a star by the project in the project list. Use it for the biggest projects.
- **`hobby`:** `true` marks a spare-time project. It gets a stop on the hobby road west of the start, its own group in the project list and its own section in the CV. Hobby projects have no `customer`, `from` or `to` field and no `## Kunde` section, and are sorted by folder name; the `tagline` is shown on the list card instead.
- **Add:** copy a folder, rename it, and edit both files. Put an optional cover image in `public/covers/`.
- **Remove:** delete the folder.
- **Check:** `npm run check:content` validates every file and names the file and the problem if one is malformed. `npm run build` runs it first.

## CV (edit here)
The printable CV lives at `/cv/` (`cv/index.html`, `src/cv/`). It has a NO/EN toggle and links to downloadable PDFs.
- **Texts:** `src/content/cv/no.md` and `en.md`. The frontmatter holds `heading`, `name`, `photoAlt` and `projectsTitle`. The intro is the text before the first `##`. `## Fakta` (`## Facts` in `en.md`) is the list shown beside the photo. Every other `##` section is shown in file order. A section is either all `- left | right` rows or ordinary Markdown text.
- **Projects:** the CV uses the same project files as the game: work newest first, then hobby projects. Each customer's `## Kunde` text appears once, on that customer's newest project. The project list uses `cvTech` (or `tech`).
- **Photo:** `public/cv/portrait.jpg`.
- **PDFs:** after any edit to the CV or a project, run `npm run cv:pdf` and commit `public/cv/Amund-Lindstol-CV.pdf` and `Amund-Lindstol-CV-en.pdf`. The script builds the site, prints `/cv/` with headless Chrome (set `CHROME=/path` if it isn't found), and uses the print styles in `src/cv/cv.css`. The hosted build does not regenerate the PDFs.
- **Check:** `npm run check:content` also validates the two CV files.

## Language
Norwegian is the default; English is behind the NO/EN toggle. The choice is saved in localStorage. All UI strings live in `src/i18n.ts`.

## Old links / hosting
Old URLs keep working: `/project/<slug>` and `/en/project/<slug>` open that project in the list view. This needs an SPA fallback on the host, so that all paths serve `index.html`. On Netlify, use `/* /index.html 200`. On Vercel, use a rewrite to `/index.html`.

## Hidden stuff
Projects sit in pit stops along a road north of the hub, oldest first. It ends at a crossroads: a timed racing track to the east, and a tight drift track to the south that scores drift points made while moving along the track, times a pace factor for the lap time (a crash costs the combo in progress and a tenth of the rest). Hobby projects have their own loop west of the hub, with empty stops for the next ones (`HOBBY_ROAD` and `emptyHobbyPits` in `src/world.ts`). Some hidden achievements unlock extra cars, which you swap at the garage. The conditions live in `src/achievements.ts`; spoilers.

## Where to tune things
- **Driving feel**: the `T` constants at the top of `src/car.ts`. `grip` and `driftGrip` matter most.
- **Camera**: `camOffset` in `src/main.ts`. The camera follows the car's position and never rotates with it.
- **Layout** (ring road, zones, ramps, clutter): `src/world.ts`. Ramps are height profiles (`[distance, height]` pairs), so a new jump type is just a new profile.

## Assets
3D models from [Kenney](https://kenney.nl) (Car Kit, Toy Car Kit, Racing Kit, Train Kit), CC0.

Sound lives in `public/audio/` (converted to mono 22 kHz for the loops, 128k MP3 for the music) and is played by `src/audio.ts`:
- `engine.wav`: engine loop, pitched by speed
- `squeal.wav`: tyre squeal loop while drifting
- `music.mp3`: background music, "drift phonk" by sub_clair (check its licence and add credit if it asks for one)
- `crash.wav`: crash, from qubodup's crash sound
- `unlock.mp3`: car unlock

## Fullscreen
A ⛶ button (and the **F** key) toggles fullscreen where the browser allows it: desktop and Android Chrome. On phones the game also goes fullscreen when you press Start. iPhone Safari has no fullscreen API for web pages, so there the player has to use Share, then "Add to Home Screen": `public/manifest.webmanifest` and the `apple-mobile-web-app-*` tags make that install open without browser bars.

## SEO
- `index.html` holds the title, description, canonical URL (`https://lindstol.dev/`, change it if the domain differs), Open Graph / Twitter tags and JSON-LD (`Person`, `ProfilePage`, `WebSite`) with the full name and the LinkedIn and GitHub links.
- `public/og.jpg` is the share image (1200×630). `public/robots.txt` and `public/sitemap.xml` point at the domain.
- After deploying: add the site to Google Search Console, verify it, and submit the sitemap.

## Contact details
Email and phone live in `src/contact.ts`, scrambled (XOR + hex), and only appear after a real click on "Show contact info". They are not in the HTML, the structured data or the sitemap. Scripted clicks get nothing. This stops search engines and simple scrapers, not someone who opens the page and clicks. To change them, re-encode with the same key.
