# Pixels & Projects — Product Requirements Document (PRD)

**Status:** Active — v1 implemented and validated  
**Owner:** Jenil Mistry  
**Framework:** Next.js 16 (App Router) · React 19 · TypeScript 5 · Tailwind CSS v4  
**Design System:** [DESIGN.md](DESIGN.md) · `src/styles/design-tokens.css` · `src/styles/tokens.css`

---

## 1. Product Vision

**Pixels & Projects** is a personal portfolio uniting **photography** and **software engineering** inside a single sharp, editorial web experience.

### Core Principles
1. **Content first:** Imagery, project summaries, and navigation remain legible at all times.
2. **Purposeful motion:** Scroll-linked wipes, parallax tracks, and page transitions clarify hierarchy rather than decorating blindly.
3. **Dual identity:** Engineering and photography share the same typography, tokens, and grid while alternating light/dark polarity for rhythm.
4. **Real data only:** GitHub activity is fetched live via `/api/github-contributions`; no mocked metrics.
5. **Performance & accessibility:** Respect `prefers-reduced-motion`, manage focus/keyboard navigation on overlays, and keep runtime assets lean.

---

## 2. Information Architecture & Routes

| Route | Type | Purpose |
| --- | --- | --- |
| `/` | Static | Editorial landing page introducing both disciplines |
| `/tech` | Static | Technical skills parallax bands and sticky stacked project cards |
| `/photography` | Static | Multi-section photography archive (Birding, Street, Nature, Concerts) |
| `/about` | Static | Profile portrait, overview, disciplines, and stack summary |
| `/projects` | Redirect | Redirects to `/tech` |
| `/experiments` | Redirect | Redirects to `/tech` |
| `/api/github-contributions` | Revalidated (1h) | Fetches live GitHub contribution calendar & profile stats |
| `/api/health` | Dynamic | Healthcheck endpoint returning `{ "status": "ok" }` |

---

## 3. Feature Specification (Current State)

### 3.1 Global Shell & Navigation
- **Theme toggle (`ThemeProvider`):** Light (warm cream `#F8F5EA`) and dark (obsidian `#111111`) modes with pre-hydration script to prevent flash of wrong theme.
- **Sticky header (`Header`):** Brand link, live 24fps-style timecode (isolated in `LiveTimecode`), theme toggle, and a GSAP sliding-stairs accordion navigation panel with SVG liquid wave edge and hover keyword marquees.
- **Route transitions (`PageTransitionProvider` + `TransitionLink`):** Full-screen GSAP shutter wipe displaying destination index, label, and accent bar.
- **Initial preloader (`PagePreloader`):** Circular JM emblem with SVG progress ring synced to font and image loading.
- **Custom cursor (`ViewfinderCursor`):** Camera focus brackets on `/photography` and a blend-mode mask cursor on other routes (disabled on touch and reduced-motion devices).
- **Sticky reveal footer (`Footer`):** Inverse-themed on `/tech`; includes social links (Instagram, GitHub, LinkedIn, Email), client-side validated `mailto:` contact form, footer navigation, and back-to-top button.

### 3.2 Home Page (`/`)
1. **Hero:** Full-viewport layout with `BitmapPortrait` (pixel-reveal mosaic + silhouette particle field reacting to pointer movement) and `HeroParallaxLines` ("Framing Reality." / "Reimagining Possibility.").
2. **Editorial Intro (`EditorialIntroSection`):** Scroll-linked SVG mask wipes transitioning Hero → inverted intro chapter ("01 / About My Perspective") → active-theme pillar cards ("02 / Where Curiosity Leads") linking to `/tech` and `/photography`. Falls back to a clean static layout under `prefers-reduced-motion`.
3. **Technology (`TechnologySection`):** Live GitHub contribution heatmap (last 36 weeks) fetched from `/api/github-contributions`, editorial summary card, floating interactive skill icon strip with brand-color hover tooltips, and link to `/tech`.
4. **Photography Showcase (`EditorialPhotographyShowcase`):** Inverted-theme editorial typography interwoven with 5 proportionally matched inline preview frames (`public/images/showcase/`) and link to `/photography`.

### 3.3 Tech Page (`/tech`)
1. **Compact Header:** Editorial split heading with concise subtitle.
2. **Skills & Tools (`SkillsParallaxBand`):** Inverse-themed scroll-linked horizontal parallax rows grouped by Languages, Frontend, Backend & Data, and Tools, with brand-colored hover highlights and GitHub profile link.
3. **Projects (`TechProjectsShowcase`):** Sticky stacked parallax cards (`position: sticky` + `useScroll`/`useTransform` scale) showcasing 6 projects from `src/data/projects.ts` (Trackwise, Pattern++, StreamDB, Next Beat, LeetCommit, Chef AI) with summaries, highlights, tech tags, source links, and live demo links.

### 3.4 Photography Page (`/photography`)
1. **Compact Header:** Editorial split heading matching `/tech`.
2. **Birding (`BirdingCanvas2D`):** 32 plates in a pinned 5-column infinite vertical masonry parallax layout on desktop/tablet and a 2-column masonry grid on mobile. Clicking any plate opens `PhotoLightbox`.
3. **Street (`StreetSection`):** 24 plates in an inverse-themed pinned two-row vertical-to-horizontal scroll track on desktop/tablet and native horizontal scroll on mobile. Clicking any plate opens `PhotoLightbox`.
4. **Nature (`NatureMouseGallery`):** 29 plates featuring a floating 5-column Pinterest preview backdrop and a smooth pointer-trail reveal pool (max 6 visible frames, idle fade-out, live frame counter).
5. **Concerts (`CarouselFilmstripBands`):** 7 stitched panoramic concert strips balanced across 3 alternating continuous CSS marquee rows with scroll-linked horizontal drift (pauses on hover).
6. **Shared Lightbox (`PhotoLightbox`):** Portaled accessible modal with keyboard navigation (`Escape`, `ArrowLeft`, `ArrowRight`), body scroll locking, and focus restoration.

### 3.5 About Page (`/about`)
- Profile header with badge, vertical street portrait (`/images/street-092827.webp`), bio, disciplines list, current stack summary (`Next.js 16 · React 19 · TypeScript · Tailwind CSS v4 · shadcn/ui · GSAP · Motion · Sharp · WebP Pipeline · Docker`), and CTAs to `/photography` and `/tech`.

---

## 4. Technical Stack & Libraries

| Area | Choice |
| --- | --- |
| Framework | Next.js 16.5.3 (App Router, `output: "standalone"`) |
| UI Runtime | React 19.3.1, TypeScript 5.9.3 |
| Styling | Tailwind CSS v4 + CSS custom properties (`src/styles/`) |
| Fonts | Space Grotesk, Inter, IBM Plex Mono (`next/font/google`) |
| Animation | `gsap` + `motion` (`motion/react`) + CSS keyframes |
| Icons | `lucide-react`, `@icons-pack/react-simple-icons` |
| UI Utilities | `@radix-ui/react-slot`, `class-variance-authority`, `clsx`, `tailwind-merge` |
| Images | `sharp` + `next/image` (AVIF/WebP configured in `next.config.ts`) |
| Deployment | Docker (`node:24-alpine` multi-stage standalone) & Vercel |

---

## 5. Assets Inventory

Only optimized runtime assets referenced by the app live in `public/images/` (**101 files, ~14 MB**):
- `birding/` — 32 WebP plates
- `street/` — 24 WebP plates
- `nature/` — 29 WebP plates
- `carousels/` — 7 stitched panoramic WebP strips
- `showcase/` — 5 inline preview WebPs for the home page
- Top-level — `portrait-gemini.webp`, `street-092827.webp`, `jenil-logo.webp`, `perspective-mask.svg`

Raw high-resolution originals remain in `assets/` (~619 MB) and are excluded from Git and Docker builds.

---

## 6. Performance, Accessibility & Quality Rules

- **Idle animation discipline:** Stop `requestAnimationFrame` loops when settled or off-screen (e.g., `EditorialIntroSection`, `BitmapPortrait`, `NatureMouseGallery`).
- **Render isolation:** Isolate frequent state ticks (`LiveTimecode`) and guard unchanged frame updates (`PagePreloader`).
- **No forced layout thrashing:** Cache element rects on resize rather than calling `getBoundingClientRect()` on every animation frame.
- **Reduced motion:** All major CSS, GSAP, and Motion effects gracefully degrade when `prefers-reduced-motion: reduce` is active.
- **Keyboard & screen readers:** Semantic landmarks, visible focus rings, `aria-current="page"` on active nav items, accessible modal lightbox with Escape/Arrow support and focus restoration.
- **Validation:** `npm run lint`, `npm run typecheck`, and `npm run build` must all pass with zero errors.
