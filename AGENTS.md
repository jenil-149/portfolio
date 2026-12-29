<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Project Overview

**Pixels & Projects** is Jenil Mistry's personal photography and software engineering portfolio built with Next.js 16 (App Router), React 19, TypeScript 5, Tailwind CSS v4, GSAP, and Motion (`motion/react`).

- **Design system:** Dual light (warm cream `#F8F5EA`) / dark (obsidian `#111111`) theme via `[data-theme]`, Space Grotesk (display), Inter (body/UI), and IBM Plex Mono (metadata/code). Full spec in [DESIGN.md](DESIGN.md).
- **Product requirements:** Current scope, routes, features, and status in [PRD.md](PRD.md).
- **Setup & deployment:** Local dev, Docker, and Vercel notes in [README.md](README.md).

## Routes

- `/` — Home (hero with `BitmapPortrait` + `HeroParallaxLines`, scroll-linked `EditorialIntroSection` SVG mask wipe, `TechnologySection` with live GitHub heatmap, inverted `EditorialPhotographyShowcase`)
- `/tech` — Technical skills parallax bands (`SkillsParallaxBand`) and sticky stacked project cards (`TechProjectsShowcase`)
- `/photography` — `BirdingCanvas2D` (32 plates), `StreetSection` (24 plates), `NatureMouseGallery` (29 plates), and `CarouselFilmstripBands` (7 stitched concert strips)
- `/about` — Profile, portrait, disciplines, and stack
- `/projects`, `/experiments` — Server redirects to `/tech`
- `/api/github-contributions` — Revalidated (1h) GitHub activity API (GraphQL with optional `GITHUB_TOKEN`, public JSON + REST fallback)
- `/api/health` — Docker/service healthcheck endpoint

## Directory Structure

```text
src/
├── app/                   # App Router pages, layout.tsx, and API routes
├── components/
│   ├── home/              # BitmapPortrait, HeroParallaxLines, EditorialIntroSection,
│   │                      # TechnologySection, EditorialPhotographyShowcase
│   ├── layout/            # Header (with isolated LiveTimecode), Footer, PagePreloader,
│   │                      # PageTransitionProvider, ThemeProvider, TransitionLink, ViewfinderCursor
│   ├── photography/       # BirdingCanvas2D, StreetSection, NatureMouseGallery,
│   │                      # CarouselFilmstripBands, PhotoLightbox
│   ├── tech/              # SkillsParallaxBand, TechProjectsShowcase
│   └── ui/                # Badge, Button, RollingText, TextMaskReveal
├── data/                  # birding.ts, street.ts, nature.ts, carousels.ts, navigation.ts, projects.ts
├── lib/utils.ts           # cn() class-merging utility
└── styles/                # design-tokens.css, tokens.css, globals.css
public/images/             # 101 optimized WebP/SVG runtime assets (~14 MB)
assets/                    # Raw source photography (~619 MB, gitignored — do not commit or import directly)
```

## Coding & Architecture Conventions

- **Design tokens first:** Use semantic variables from `src/styles/tokens.css` and `src/styles/design-tokens.css` (`bg-cream`, `bg-cream-soft`, `text-ink`, `text-muted-text`, `border-muted-grey`, `--color-orange/purple/green/yellow`). Accent surfaces use `#111111` ink in both light and dark themes.
- **Navigation:** Use `TransitionLink` for internal page navigation so the GSAP curtain wipe runs consistently.
- **Motion & accessibility:** Always respect `prefers-reduced-motion` (`useReducedMotion()` or `matchMedia`). Pause off-screen or idle `requestAnimationFrame` loops. Avoid updating React state inside high-frequency animation loops; isolate ticking state (e.g. `LiveTimecode`) to leaf components.
- **Modals & lightboxes:** Reuse `src/components/photography/PhotoLightbox.tsx` for photo overlays (handles portal, scroll lock, Escape/Arrow keys, and focus restore).
- **Assets:** Keep only actively referenced, web-optimized derivatives in `public/images/`. Do not leave unused images or components in the repo.
- **TypeScript & linting:** Maintain strict typing; no unused imports, dead CSS classes, or unreferenced dependencies.
- **Dependencies:** Prefer existing libraries (`motion`, `gsap`, `lucide-react`, `@icons-pack/react-simple-icons`, Tailwind CSS v4) before adding new packages.

## Validation Commands

Run before completing any change:

```bash
npm run lint
npm run typecheck
npm run build
```

No automated test suite is currently configured in `package.json`.
