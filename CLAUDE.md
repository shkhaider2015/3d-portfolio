# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## Commands

```bash
npm run dev                            # http://localhost:3000
npm run build                          # production build
npm run lint                           # ESLint (next core-web-vitals + typescript)
npx next typegen && npx tsc --noEmit   # type-check
```

Run typegen before `tsc` on a fresh checkout. `src/app/layout.tsx` uses the global route type `LayoutProps`, which Next generates into `.next/types`.

There is no test suite. Check changes with type-check and lint, then look at them in the browser. Scene changes need checking in both themes: the nav toggles between `dusk`, which is night and the default, and `day`. Lighting, lit windows and glowing signs depend on the theme.

## What this is

A one-page portfolio drawn as a low-poly 3D Karachi city. Each content section is a stop that a rickshaw drives to. There is no database and there are no environment variables. All content lives in typed files under `src/data/`, with types in `src/data/types.ts`. `src/data/sections.ts` sets the nav order and the stop order. The README has a table of which data file holds which content.

## Architecture

### Two views, one page

`src/app/page.tsx` renders the whole `SimpleView` on the server, for SEO, no-JS visitors and screen readers. It wraps it in `ModeShell`.

`useViewMode` (`src/lib/useViewMode.ts`) picks the view in this order:

1. No WebGL means Simple view.
2. Otherwise the visitor's saved choice, stored in localStorage as `karachi-city:simple`.
3. Otherwise `prefers-reduced-motion` means Simple view.

In 3D mode the Simple view markup stays in the DOM, but `sr-only` and `inert`.

`CityCanvas` is loaded with `next/dynamic({ ssr: false })`. Once loaded it stays mounted: switching views hides it and sets `frameloop="never"`, so don't unmount it. After the first rendered frame, `ReadySignal` marks the scene ready, which hides the `Loader`, and starts the intro ride from `start` to About.

### Trip state

`src/store/useCityStore.ts` (zustand) is the single source of truth for the trip:

- `goTo(section, projectId?)` starts a drive. If a drive is already running, the request is queued in `pending`. If the rickshaw is already parked at that stop, it just opens the panel.
- `Rickshaw` calls `arrive()` when a drive ends. That sets `currentStop`, opens the section panel and runs any pending request.
- `theme` picks a palette from `src/components/scene/palette.ts`.

Data that changes every frame and is shared between scene components goes through mutable module objects, not React state. For example, `rickshawLive` in `Rickshaw.tsx` is read by `CameraRig`.

### World model

`src/lib/world.ts` holds the layout:

- **Coordinates:** a 36×36 grid. `(gx, gy)` has gx running east and gy running south, and is the north-west corner of a block. `toWorld()` centres the grid on the origin, with y up.
- **Building specs:**
  - `officeTowers` (the Experience companies, which can carry a `sign`)
  - `projectBuildings`, keyed by project id
  - `campusHall`
  - `postOffice`
- **Facade helpers:**
  - `windowRows` and `windowsFor`
  - `signBand`: top-floor logo signs replace the highest window rows.
- **Roads and stops:** three roads, and the `stops` table: where the rickshaw parks, plus the camera's focus point, distance and angle for each section.
- **Routing:** `routeBetween` runs Dijkstra over the road junctions, and polyline helpers drive the rickshaw along the result.

The camera always looks from the south-east (`AZIMUTH = π/4` in `CameraRig.tsx`). Visitors can orbit 90° either side of it (`ORBIT_RANGE`), from south-west round to north-east, but never to the north-west back. The south (+z) and east (+x) faces of buildings are the main view; the west and north faces only show at the ends of the orbit. Windows, logo signs and AC units are generated only on those two faces. Put new facade detail there.

### Scene (`src/components/scene/`)

`CityCanvas.tsx` puts the scene together. `Horizon.tsx` adds a far coast across the sea, made of plain skyline blocks and hills that the fog softens. It leaves a gap in the north-west where the dusk sun sets into open sea.

Conventions that keep it fast:

- Place boxes with `Block` and `Pad`, which take grid units.
- Reuse the shared `unitBox` geometry and the cached `flatMaterial(color)`, both in `primitives.tsx`. Don't create a new geometry or material per mesh.
- All windows are drawn by one instanced mesh, and all AC units by another (`Windows.tsx`).
- Canvas textures, such as logo signs and glows, are drawn in code and cached at module level (`Signs.tsx`, `Districts.tsx`). They are repainted once their image and font have loaded.
- Clickable 3D objects call `goTo(...)` but must first ignore camera drags with `if (wasDrag(e)) return` (`Ground.tsx`).

`CameraRig` follows the rickshaw while it drives. Then it frames the stop and shifts the view to make room for the panel: a side panel on desktop, a bottom sheet on phones.

### Labels

Floating labels are plain DOM in `LabelLayer`, which sits outside the Canvas. `LabelProjector`, inside the Canvas, projects them every frame and writes their transforms directly. This means no React renders while the camera moves. It also hides lower-priority labels that would overlap others. Don't use drei `<Html>` for labels: its per-label React roots break on unmount in React 19.

Label anchor positions are set in `zoneLabelPositions` and `featureLift` in `Labels.tsx`. When a building gets taller, or gains a sign or a rooftop feature, check that its labels still clear it.

### Overlay UI (`src/components/overlay/`)

- `NavBar`: the stops, the theme toggle and the 3D/Simple toggle.
- `SectionPanel`: the panel for `openSection`.
- `sections/*`: renders each section's content and is shared by the panel and `SimpleView`.

### Adding a project building

1. Add the project to `src/data/projects.ts` with a new `id`.
2. Add a `projectBuildings` entry for that id in `world.ts`.
3. Optional: add a rooftop feature in `ProjectBuilding` in `Districts.tsx`.
4. Optional: add a badge lift in `featureLift` in `Labels.tsx`.

## Next.js and styling

- **Next.js:** Next 16 with `cacheComponents` and `partialPrefetching` turned on in `next.config.ts`. Read the bundled docs (see AGENTS.md) before adding data fetching, caching, dynamic APIs or route segment config.
- **Tailwind:** Tailwind v4 is compiled by the `@tailwindcss/turbopack` loader rule in `next.config.ts`; there is no PostCSS config. Design tokens (`ink-*`, `cream`, `rickshaw`, `sky`, `font-display`, …) are defined in `@theme` in `src/app/globals.css`.
- **Site URL:** `SITE_URL` in `src/data/site.ts` feeds `metadataBase`, the canonical and Open Graph URLs (`layout.tsx`), the Person JSON-LD (`page.tsx`), `robots.ts` and `sitemap.ts`. Keep it in step with the production domain.

## Deployment

Hosted on Netlify as project `shakeelhaider-city` at <https://city.shakeelhaider.com>. The README's Vercel section is out of date. Netlify detects Next.js itself, and there is no `netlify.toml`.

Pushing or merging to `main` deploys to production. Pull requests into `main` get Deploy Previews. Day-to-day work happens on `dev` and reaches `main` through a pull request.
