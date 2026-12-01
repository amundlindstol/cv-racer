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
- **Esc**: close the project card
- Phones and tablets get on-screen buttons. An **All projects** list view is always available, for recruiters in a hurry and for accessibility.

## Project data
`src/data/projects.ts` holds the `Project` type and placeholder data. To use the API:

1. Create `.env.local` with `VITE_PROJECTS_API_URL=https://…/projects`
2. Adjust `mapApiProject()` to match the response shape.

The map lays out one zone per project. It is tuned for 4–10 projects.

## Where to tune things
- **Driving feel**: the `T` constants at the top of `src/car.ts`. `grip` and `driftGrip` matter most.
- **Camera**: `camOffset` in `src/main.ts`. The camera follows the car's position and never rotates with it.
- **Layout** (ring road, zones, ramps, clutter): `src/world.ts`. Ramps are height profiles (`[distance, height]` pairs), so a new jump type is just a new profile.

## Assets
3D models from [Kenney](https://kenney.nl) (Car Kit, Toy Car Kit, Racing Kit), CC0.
