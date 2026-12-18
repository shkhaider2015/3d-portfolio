# Karachi City — 3D portfolio

A low-poly, Karachi-inspired city where each building is a project. A rickshaw drives
visitors between stops: Sea View beach (About), the Project District (Work), the
business district (Experience), the bazaar (Skills), the campus (Education), workshop
row (Services) and the post office (Contact).

Next.js (App Router) · React Three Fiber · drei · zustand · motion · Tailwind v4. No database:
all content lives in typed files under `src/data/`.

## Run

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build
npm start
```

## Edit content

| What | File |
| --- | --- |
| Name, bio, stats, contact links | `src/data/profile.ts` |
| Projects | `src/data/projects.ts` |
| Jobs and freelance | `src/data/experience.ts` |
| Skills, services, education, certifications | `src/data/skills.ts`, `services.ts`, `education.ts`, `certifications.ts` |
| Stop names, places, colours | `src/data/sections.ts` |
| SEO strings and site URL | `src/data/site.ts` |

Images go in `public/images/`. The résumé is `public/shakeel-haider-resume.pdf`.

## Add a project building

1. Add the project to `src/data/projects.ts` with a new `id`.
2. Add a block for that `id` to `projectBuildings` in `src/lib/world.ts` (grid position,
   footprint, height and colour). It renders automatically with lit windows, a number badge
   and click-to-open.
3. Optional: give it a rooftop feature in `ProjectBuilding` in
   `src/components/scene/Districts.tsx`, and a badge lift in `featureLift` in
   `src/components/scene/Labels.tsx`.

## How it fits together

- `src/app/page.tsx` renders the full Simple view on the server (SEO, no-JS, screen readers),
  plus Person JSON-LD.
- `ModeShell` picks the 3D city or Simple view. It uses Simple view if WebGL is missing,
  reduced motion is preferred, or the visitor chose it (saved in localStorage).
- `src/store/useCityStore.ts` holds the trip state: destination, current stop, open panel,
  theme.
- `src/lib/world.ts` holds the city layout, road graph and stops. The rickshaw route uses
  Dijkstra over the roads.
- Scene components live in `src/components/scene/`. Overlay UI (nav, panels) lives in
  `src/components/overlay/`.

## Deploy

Push to GitHub and import the repo on Vercel. No environment variables are needed. If the
domain changes, update `SITE_URL` in `src/data/site.ts`.
