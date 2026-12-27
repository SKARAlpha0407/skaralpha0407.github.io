# Pink City, after dark

Portfolio of Shreyas Kumar Rai (Roy). The page is one night in Jaipur: scrolling moves the sky from sunset to sunrise.

Next.js 16 (App Router), React 19, strict TypeScript, Tailwind CSS 4, GSAP 3, Lenis and one hand-written WebGL2 shader. There are no stock pictures: the city is drawn in code.

## Run it

Needs Node.js 20.9 or newer.

```bash
npm install
npm run dev
```

Open http://localhost:3000.

| Command | Does |
|---|---|
| `npm run export` | The finished site as plain files, in `out/` |
| `npm run build`, `npm run start` | The same site on a Node.js server |
| `npm run typecheck` | Type check |
| `npm run lint` | Lint |
| `npm test` | Browser tests against `out/`. Run `npm run export` first, and `npx playwright install chromium` once |

## Change the content

Everything you can read on the site comes from `src/data`:

| File | Holds |
|---|---|
| `site.ts` | Name, email, links, availability, section order and hours |
| `projects.ts` | The five case studies |
| `benchmarks.ts` | Measured results behind the interactive charts |
| `experience.ts`, `education.ts`, `skills.ts` | The rest |

- **Résumé:** put the PDF in `public/` and set `resume` in `site.ts` to its path, for example `"/shreyas-rai-resume.pdf"`. The download button appears by itself.
- **Missing links:** a project link with `href: null` shows its `note` as plain text. Set `href` when there is something to link to.

## How it works

- `components/scene` is the city. `silhouettes.ts` draws the skyline, palace and palms once into three small textures. `shader.ts` lights them, moves the water and casts the light rays. `palette.ts` holds the colours of the night. `renderer.ts` runs only while a part of the scene is on screen, lowers its resolution if frames run late, and recovers from a lost WebGL context.
- `lib/story-time.ts` turns scroll position into the hour that the sky, clock and minimap share.
- `lib/motion-preference.ts` combines the system's reduced-motion setting with the site's own switch. With motion off there is no smooth scrolling, no pinning and no render loop.
- `animations/gsap-config.ts` is the only place GSAP plugins are registered. One ticker drives Lenis, ScrollTrigger and the scene.

## Publishing

Every push to `main` runs `.github/workflows/deploy.yml`, which checks, builds and publishes the site to GitHub Pages at https://skaralpha0407.github.io.

The repository has to be called `skaralpha0407.github.io`, because the site is built to live at the root of its address. To host it somewhere else, set `NEXT_PUBLIC_SITE_URL` to the new address (canonical links, the sitemap and sharing images use it) and upload `out/`, or import the repository in Vercel, which needs no other settings.

There are no secrets and no backend.

## Fonts

Rozha One, Mukta and Rajdhani, under the SIL Open Font License. Two of them are bundled for drawing the sharing images; their licences are in `licenses/`.
