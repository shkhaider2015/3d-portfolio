# Karachi City — 3D portfolio

A detailed 3D model of a Karachi-inspired city where each building is a project. A rickshaw drives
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
3. Optional: add `doors` and a `facade` style to that block. For its own colours, signs or
   rooftop features, add an entry to `features` in `src/components/scene/build/projects.ts`.
   If the roof gets something tall, lift the badge with `featureLift` in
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
- Scene components live in `src/components/scene/`. The scenery itself is drawn in code, one
  file per district, in `src/components/scene/build/`. Overlay UI (nav, panels) lives in
  `src/components/overlay/`.

## Deploy

The site runs on Netlify at <https://city.shakeelhaider.com> (Netlify project
`shakeelhaider-city`). Netlify detects Next.js by itself. There is no `netlify.toml` and no
environment variables are needed.

- A push or merge to `main` deploys to production.
- A pull request into `main` gets a Deploy Preview link and leaves the live site alone.
- Work happens on `dev`. To ship it, open a pull request from `dev` into `main`.

DNS for `shakeelhaider.com` is at GoDaddy. The record `city` is a CNAME pointing to
`shakeelhaider-city.netlify.app`. Netlify issues and renews the HTTPS certificate (Let's
Encrypt). If the domain changes, update `SITE_URL` in `src/data/site.ts`.
