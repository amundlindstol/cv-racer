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
Each project is a file in `src/content/projects/<slug>.ts`, and these files are the source of truth. Every file holds both languages (`no` is the default, `en` is the alternative). The texts are a small Markdown subset: paragraphs, `-` lists, `**bold**`, `*italic*`, `[links](https://…)`.

- **Edit:** open the file and change the text.
- **Add:** copy an existing file, rename it, and change `slug`. Put an optional cover image in `public/covers/`.
- **`size`:** `'major'` places the project on the ring road. `'minor'` places it farther out, where it is easier to miss.
- **Remove:** delete the file.

### One-time import from Sanity
`npm run import:sanity` reads `SANITY_TOKEN` from `.env.local` (gitignored and never bundled). It writes any *missing* project files and covers. Existing files are skipped unless you pass `-- --force`.

## Language
Norwegian is the default; English is behind the NO/EN toggle. The choice is saved in localStorage. All UI strings live in `src/i18n.ts`.

## Old links / hosting
Old URLs keep working: `/project/<slug>` and `/en/project/<slug>` open that project in the list view. This needs an SPA fallback on the host, so that all paths serve `index.html`. On Netlify, use `/* /index.html 200`. On Vercel, use a rewrite to `/index.html`.

## Hidden stuff
There is a timed drift track east of the hub. Some hidden achievements unlock extra cars, which you swap at the garage. The conditions live in `src/achievements.ts`; spoilers.

## Where to tune things
- **Driving feel**: the `T` constants at the top of `src/car.ts`. `grip` and `driftGrip` matter most.
- **Camera**: `camOffset` in `src/main.ts`. The camera follows the car's position and never rotates with it.
- **Layout** (ring road, zones, ramps, clutter): `src/world.ts`. Ramps are height profiles (`[distance, height]` pairs), so a new jump type is just a new profile.

## Assets
3D models from [Kenney](https://kenney.nl) (Car Kit, Toy Car Kit, Racing Kit), CC0.

Sound lives in `public/audio/` (converted to mono 22 kHz for the loops, 128k MP3 for the music) and is played by `src/audio.ts`:
- `engine.wav`: engine loop, pitched by speed
- `squeal.wav`: tyre squeal loop while drifting
- `music.mp3`: background music, "drift phonk" by sub_clair (check its licence and add credit if it asks for one)
- `crash.wav`: crash, from qubodup's crash sound
- `unlock.mp3`: car unlock
