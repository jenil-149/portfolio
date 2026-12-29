# Pixels & Projects — Design System

This document reflects the live design system implemented in `src/styles/design-tokens.css`, `src/styles/tokens.css`, `src/styles/globals.css`, and `src/app/layout.tsx`.

---

## 1. Visual Identity & Theme System

Pixels & Projects uses a sharp, editorial aesthetic built on **dual light/dark themes** toggled via `[data-theme="light" | "dark"]` on `<html>` (persisted in `localStorage`, defaulting to system preference).

- **Light theme:** Warm cream paper canvas (`#F8F5EA`) with near-black ink (`#111111`).
- **Dark theme:** Obsidian canvas (`#111111`) with warm cream ink (`#F8F5EA`).
- **Inverted sections:** Select bands intentionally invert theme polarity (`bg-ink text-cream` or `bg-[var(--theme-ink)] text-[var(--theme-bg)]`) to establish chapter rhythm (e.g., `EditorialIntroSection`, `EditorialPhotographyShowcase`, `SkillsParallaxBand`, `StreetSection`, `CarouselFilmstripBands`).
- **Accent cards:** Orange, purple, green, and yellow accent fills always use `#111111` ink in both themes for consistent contrast.

---

## 2. Color Tokens

### Theme-Aware Surfaces & Text (`src/styles/tokens.css`)

| Role | CSS Variable | Tailwind Alias | Light | Dark |
| --- | --- | --- | --- | --- |
| Page background | `--theme-bg` / `--color-bg` | `bg-cream` | `#F8F5EA` | `#111111` |
| Soft surface | `--theme-surface` / `--color-surface` | `bg-cream-soft` | `#F0ECE0` | `#1B1B18` |
| Raised surface | `--theme-raised` / `--color-surface-raised` | — | `#FFFFFF` | `#22221E` |
| Primary ink | `--theme-ink` / `--color-ink` | `text-ink` | `#111111` | `#F8F5EA` |
| Soft ink | `--theme-ink-soft` / `--color-ink-soft` | `text-ink-soft` | `#262624` | `#E2DFD3` |
| Hairline border | `--theme-border` / `--color-border` | `border-muted-grey` | `#BDBDB5` | `#3A3A34` |
| Muted text | `--theme-muted-text` / `--color-muted-text` | `text-muted-text` | `#595952` (6.47:1) | `#BDBDB5` (9.99:1) |
| Header backdrop | `--theme-header-bg` | — | `rgba(248,245,234,0.92)` | `rgba(17,17,17,0.92)` |
| Transition curtain | `--theme-curtain-bg` | — | `#111111` | `#1B1B18` |

### Theme-Invariant & Category Accents (`src/styles/design-tokens.css`)

| Token | Value | Primary Mapping | Contrast w/ `#111111` |
| --- | --- | --- | --- |
| `--color-paper` | `#F8F5EA` | Cinema frames, overlays, light ink | — |
| `--color-obsidian` | `#111111` | Dark backdrops, lightboxes, curtain | — |
| `--color-accent-ink` | `#111111` | Text on all accent fills | — |
| `--color-accent-orange` | `#F28C28` | Concerts / Photography | 7.69:1 |
| `--color-accent-purple` | `#B07EF0` | Street / Tech | 6.37:1 |
| `--color-accent-green` | `#8FD168` | Birding / Nature / About | 10.33:1 |
| `--color-accent-yellow` | `#E8C547` | Home / Highlight / Selection | 11.25:1 |
| `--color-rec` | `#D92D20` | Live timecode REC dot only | — |

> Note: Some inline decorative accents in components also use `#9B72CF` (purple) and `#83A96B` (green) for dots, bars, and subtle borders.

---

## 3. Typography

Loaded via `next/font/google` in `src/app/layout.tsx` with `display: "swap"`:

| Role | Font Family | Weights | CSS Variable |
| --- | --- | --- | --- |
| Display / Headings | **Space Grotesk** | 400, 500, 600, 700 | `--font-space-grotesk` → `--font-display` |
| Body / UI / Nav | **Inter** | 400, 500, 600, 700 | `--font-inter` → `--font-body` |
| Metadata / Mono | **IBM Plex Mono** | 400, 500, 600 | `--font-ibm-plex-mono` → `--font-mono` |

### Responsive Scale (`src/styles/tokens.css`)

| Utility / Token | Scale (`clamp`) | Notes |
| --- | --- | --- |
| `.hero-title` / `--text-hero` | `clamp(3.25rem, 8.2vw, 7.5rem)` | `line-height: 0.92`, `tracking: -0.045em` |
| `.section-title` / `--text-section` | `clamp(2.5rem, 5.4vw, 5rem)` | `line-height: 0.95`, `tracking: -0.04em` |
| `--text-subheading` | `clamp(1.5rem, 2.5vw, 2.25rem)` | Display subheadings |
| `body` / `--text-body` | `clamp(1rem, 1.15vw, 1.125rem)` | `line-height: 1.55` |
| `.nav-label` / `--text-nav` | `clamp(0.75rem, 0.9vw, 0.875rem)` | Medium weight UI nav labels |
| `.metadata` / `--text-meta` | `clamp(0.625rem, 0.78vw, 0.75rem)` | Uppercase mono, `tabular-nums`, `tracking: 0.06em` |

---

## 4. Layout, Spacing & Shapes

- **Container:** `.page-shell` (`max-width: 1600px`, `margin-inline: auto`, `padding-inline: clamp(1.125rem, 4.5vw, 5vw)`).
- **Sticky Header:** `--header-height` (`4rem` collapsed, dynamically updated via `ResizeObserver` when expanded).
- **Section Rhythm:** `--section-py: clamp(4.5rem, 9vw, 10rem)`, `--grid-gap: clamp(1rem, 1.6vw, 1.5rem)`.
- **Border Radius:** Intentionally sharp/editorial (`--radius-sharp: 0px` default for cards, buttons, badges; `2px` / `4px` / `8px` utilities available; circular only for portrait emblem, REC dot, and cursor).
- **Depth:** Built from 1px hairline borders (`border-muted-grey`), surface polarity inversions, and subtle offset stair-card backplates — minimal drop shadows.

---

## 5. Motion & Interaction Tokens

```css
--motion-fast: 160ms;
--motion-base: 260ms;
--motion-enter: 620ms;
--motion-transition: 820ms;
--ease-out-expo: cubic-bezier(0.16, 1, 0.3, 1);
--ease-in-out-expo: cubic-bezier(0.76, 0, 0.24, 1);
```

### Reusable Interaction Patterns (`src/styles/globals.css`)
- **`.creative-btn`:** Bottom-to-top curved fill sweep using `--btn-accent` and `--btn-accent-ink`.
- **`.creative-text-roll` (`<RollingText />`):** Dual-span vertical text roll on hover/focus.
- **`.creative-link`:** Left-to-right hairline underline reveal in `--link-accent`.
- **`.carousel-marquee-left` / `.carousel-marquee-right`:** Continuous panoramic concert marquee, paused on hover.
- **`.nature-float-a/b/c`:** Gentle vertical column drift in `NatureMouseGallery`.
- **Reduced Motion:** `@media (prefers-reduced-motion: reduce)` disables CSS marquee/float/blink animations, sets `scroll-behavior: auto`, and short-circuits JS timelines in `gsap` and `motion/react`.

---

## 6. Core UI Components

- **Primitives (`src/components/ui/`):**
  - `Badge` (`default`, `orange`, `purple`, `green`, `yellow`, `solid`)
  - `Button` (`default`, `orange`, `purple`, `green`, `yellow`, `outline`, `ghost`, `link`; `asChild` via Radix `Slot`)
  - `RollingText` (hover rolling label)
  - `TextMaskReveal` (in-view vertical mask reveal)
- **Navigation & Chrome (`src/components/layout/`):**
  - `Header` (sticky top bar, isolated `LiveTimecode`, theme toggle, GSAP sliding-stairs accordion nav with SVG liquid wave edge)
  - `Footer` (fixed reveal footer on desktop with contact form via `mailto:`, social links, nav links, back-to-top)
  - `PagePreloader` (first-load circular emblem progress ring synced to fonts/images)
  - `PageTransitionProvider` + `TransitionLink` (GSAP full-screen shutter curtain route wipe)
  - `ViewfinderCursor` (focus-bracket cursor on `/photography`; mask cursor elsewhere; fine-pointer devices only)
- **Photography (`src/components/photography/`):**
  - `PhotoLightbox` (shared accessible portal dialog with keyboard navigation, scroll lock, and focus restoration)

---

## 7. Accessibility Standards

- High-contrast text tokens verified for both light and dark modes.
- `:focus-visible` outlines (`2px solid var(--color-ink)`, `3px` offset) across interactive elements.
- Escape key closes navigation drawer and photo lightboxes; focus returns to the triggering control.
- Full `prefers-reduced-motion` support across CSS, GSAP, and Motion animations.
- Decorative icons, watermarks, and duplicate marquee tracks use `aria-hidden="true"`.
