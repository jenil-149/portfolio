# Pixels & Projects --- Product Requirements Document (PRD)

**Document type:** PRD (Product Requirements Document)\
**Status:** Active --- tokens & sliding-stairs navigation implemented; phases 1--4 in progress\
**Portfolio:** Pixels & Projects\
**Framework:** Next.js 16 (App Router) + React 19 + TypeScript 5 + Tailwind CSS v4\
**Design system source:** `DESIGN.md` + `src/styles/design-tokens.css` + `src/styles/tokens.css` (MP206 palette + Helvetica headings)\
**Reference inspiration:** Olivier Larose's animation tutorials and the MP206 colour palette

------------------------------------------------------------------------

# 1. Creative direction

## 1.1 The overall idea

Create a portfolio that feels like a meeting point between **creative
photography, software engineering, and computational experimentation**.

The site should have two distinct but connected personalities:

-   **Projects / Engineering:** structured, clear, technical, with
    stacked project cards and carefully animated diagrams.
-   **Photography:** immersive, image-led, cinematic, with masked
    transitions, panoramic imagery, and a large scrolling gallery.
-   **Interactive experiments:** a small technical interlude featuring a
    continuously animated neural-network visual and an interactive
    gradient-descent explorer.

The site should not feel like a conventional developer portfolio or a
photography template. Use the colour palette and typography to unify the
different content types.

## 1.2 Design principles

1.  **Content first:** project descriptions, photography, and navigation
    must remain clear.
2.  **Motion with purpose:** each animation should introduce a section,
    show a relationship, or respond to an action.
3.  **Distinct section identities:** use the four palette colours to
    distinguish content areas without making every section a different
    theme.
4.  **Photography deserves space:** use large images and wide
    compositions instead of forcing all photography into small cards.
5.  **No fake functionality:** the neural-network scene is an ambient
    visual, while gradient descent is the genuinely interactive
    experiment.
6.  **Progressive enhancement:** if WebGL or advanced motion is
    unavailable, the page still works with static images and normal
    scrolling.
7.  **Performance and accessibility:** no animation should prevent
    reading, navigation, or touch interaction.

------------------------------------------------------------------------

# 2. Colour system --- MP206 palette (contrast-verified)

The **MP206** palette is the source of truth, with slight darkness adjustments where needed so every foreground/background pairing satisfies WCAG **AA / AAA**. See `src/styles/design-tokens.css` and `DESIGN.md` for live tokens.

| Colour | Token | Hex | Main role |
| --- | --- | --- | --- |
| **Canvas (Deep Midnight)** | `--color-ds-canvas` | `#03101A` | Primary dark background for photography & editorial depth |
| **Midnight Dreams** | `--color-ds-midnight` | `#002233` | Card/section surface, navigation overlay, text on light & accent |
| **Neptune's Wrath** | `--color-ds-neptune` | `#11425D` | Elevated section surface, interactive experiments background |
| **Cheviot** | `--color-ds-cheviot` | `#F6F2E8` | Light section surface, primary ink on dark |
| **Isotonic Water** | `--color-ds-isotonic` | `#DDFF55` | Primary accent on dark, solid CTA fill (with `#002233` text), focus rings |
| **Accent on Light (derived)** | `--color-ds-accent-on-light` | `#435600` | Darkened lime-olive accent for text/links on light `#F6F2E8` surfaces |
| **Pacific Panorama** | `--color-ds-pacific` | `#C0D6EA` | Secondary text on dark, subtle borders/hairlines, chart lines |
| **Grape Mist** | `--color-ds-grape-mist` | `#C5C0C9` | Muted metadata text on dark |
| **Muted on Light (derived)** | `--color-ds-on-light-mute` | `#304B5B` | Secondary/muted text on light `#F6F2E8`, `#C0D6EA`, `#C5C0C9` |

## 2.1 Colour tokens

```css
/* Core MP206 tokens (see src/styles/design-tokens.css for full Tailwind v4 @theme inline) */
:root {
  --color-cheviot: #f6f2e8;
  --color-grape-mist: #c5c0c9;
  --color-neptune: #11425d;
  --color-isotonic: #ddff55;
  --color-midnight: #002233;
  --color-pacific: #c0d6ea;

  --color-bg: #03101a;
  --color-surface-card: #002233;
  --color-surface-elevated: #11425d;
  --color-surface-deep: #020a11;
  --color-surface-light: #f6f2e8;

  --color-text-on-dark: #f6f2e8;
  --color-text-secondary-dark: #c0d6ea;
  --color-text-muted-dark: #c5c0c9;
  --color-text-on-light: #002233;
  --color-text-secondary-light: #11425d;
  --color-text-muted-light: #304b5b;

  --color-border-dark: rgba(192, 214, 234, 0.24);
  --color-border-dark-subtle: rgba(192, 214, 234, 0.12);
  --color-border-light: rgba(0, 34, 51, 0.16);

  --color-accent: #ddff55;
  --color-accent-hover: #c9ec3d;
  --color-accent-on-light: #435600;
  --color-focus: #ddff55;
}
```

## 2.2 Colour distribution

-   Canvas `#03101A` / Midnight Dreams `#002233`: 50--60% --- primary foundation, photography backdrop, sticky footer, navigation overlay.
-   Cheviot `#F6F2E8`: 20--30% --- light editorial chapters and text areas.
-   Neptune's Wrath `#11425D`: 10--15% --- interactive experiments and elevated panels.
-   Isotonic Water `#DDFF55`: 5--8% --- primary CTAs, active indices, focus rings, experiment signals.
-   Pacific Panorama `#C0D6EA` & Grape Mist `#C5C0C9`: supporting secondary text, metadata, hairlines, and chart axes only.

## 2.3 Section colour mapping

| Section | Background | Text | Accent |
| --- | --- | --- | --- |
| Navigation (header + stairs overlay) | Canvas `#03101A` / Midnight `#002233` | Cheviot `#F6F2E8` | Isotonic Water `#DDFF55` |
| Hero | Canvas `#03101A` | Cheviot `#F6F2E8` | Isotonic Water `#DDFF55` |
| Introduction / about | Cheviot `#F6F2E8` | Midnight `#002233` | Neptune `#11425D` / `#435600` |
| Featured projects | Canvas `#03101A` / Midnight `#002233` | Cheviot `#F6F2E8` | Isotonic Water `#DDFF55` |
| Project detail / architecture | Midnight `#002233` or Neptune `#11425D` | Cheviot `#F6F2E8` | Isotonic Water `#DDFF55` |
| Interactive experiments | Neptune's Wrath `#11425D` | Cheviot `#F6F2E8` | Isotonic Water `#DDFF55` |
| Photography transition | Canvas `#03101A` -> photography | Cheviot `#F6F2E8` | Isotonic Water `#DDFF55` |
| Photography gallery | Canvas `#03101A` or full-bleed | Cheviot `#F6F2E8` | Isotonic Water `#DDFF55` |
| Contact | Neptune's Wrath `#11425D` | Cheviot `#F6F2E8` | Isotonic Water `#DDFF55` |
| Sticky footer | Midnight Dreams `#002233` | Cheviot `#F6F2E8` | Isotonic Water `#DDFF55` |

## 2.4 Verified contrast rules

-   Cheviot `#F6F2E8` on Canvas `#03101A`: **17.19:1** (AAA) | on Midnight `#002233`: **14.71:1** (AAA) | on Neptune `#11425D`: **9.58:1** (AAA).
-   Isotonic Water `#DDFF55` on Canvas `#03101A`: **16.94:1** (AAA) | on Midnight `#002233`: **14.50:1** (AAA) | on Neptune `#11425D`: **9.44:1** (AAA).
-   Midnight Dreams `#002233` on Isotonic Water `#DDFF55`: **14.50:1** (AAA) --- primary button text.
-   Pacific Panorama `#C0D6EA` on Canvas `#03101A`: **12.85:1** (AAA) | on Neptune `#11425D`: **7.16:1** (AAA).
-   Grape Mist `#C5C0C9` on Canvas `#03101A`: **10.76:1** (AAA) | on Neptune `#11425D`: **6.00:1** (AA).
-   **Never** use bare `#DDFF55` text or thin icons on Cheviot `#F6F2E8` (**1.01:1** contrast). Use `#435600` (`7.31:1`) or `#002233` (`14.71:1`) on light surfaces.
-   Muted text on light surfaces uses `#304B5B` (**8.23:1** on Cheviot, **5.15:1** on Grape Mist).
-   Do not rely on colour alone for selected state; pair with a label, dot, underline, or `aria-current="page"`.
-   Add a dark overlay scrim behind text placed over photography.

------------------------------------------------------------------------

# 3. Typography and text hierarchy

## 3.1 Approved font stack --- Helvetica + Inter Tight + Inter + Geist Mono

**Selected direction:** Helvetica for main headings and display titles, paired with `Inter Tight` (editorial body/subtitles), `Inter` (UI/buttons/navigation), and `Geist Mono` (metadata, indices, and code).

-   **Headings and display:** `"Helvetica Neue", Helvetica, Arial, sans-serif` (system stack; bold, tight negative tracking)
-   **Editorial body & subtitles:** `Inter Tight` (`next/font/google`, variable)
-   **UI, navigation & buttons:** `Inter` (`next/font/google`, variable)
-   **Technical labels, metadata & code:** `Geist Mono` (`next/font/google`, variable; ligatures disabled)

## 3.2 Font weights and component roles

| Component | Font | Weight | Guidance |
| --- | --- | --- | --- |
| Hero headline | Helvetica | 700 | Tight tracking (`-0.045em`), `line-height: 0.96` |
| Section headings | Helvetica | 700 | Tight tracking (`-0.04em`), `line-height: 1.02` |
| Photography title | Helvetica | 700 | Oversized (`-0.045em`), suited for masked/clipped reveals |
| Project titles | Helvetica | 600 | Compact (`-0.03em`), `line-height: 1.15` |
| Card headings | Helvetica | 600 | Clear hierarchy without shouting |
| Body lead / subtitles | Inter Tight | 400 | Clean editorial rhythm (`-0.005em`) |
| Body text | Inter / Inter Tight | 400 | Comfortable reading (`line-height: 1.5`) |
| Navigation / buttons | Inter | 500--600 | Compact, legible UI labels |
| Metadata / indices | Geist Mono | 400--500 | Uppercase labels, dates, indices (`letter-spacing: 0.04em`) |
| Code / chart readouts | Geist Mono | 400 | No ligatures; iteration count, loss, numeric readouts |

## 3.3 Responsive type scale

| Role | Desktop | Tablet | Mobile |
| --- | --- | --- | --- |
| Hero headline | 72--96 px | 56--72 px | 52--64 px |
| Section heading | 56--77 px | 44--56 px | 40--48 px |
| Photography title | 72--96 px | 56--76 px | 52--64 px |
| Project title | 26--32 px | 24--28 px | 24 px |
| Body lead | 18 px | 17--18 px | 16--18 px |
| Body | 15--16 px | 15--16 px | 15--16 px |
| Navigation | 14--16 px | 14--16 px | 14 px |
| Metadata | 11--13 px | 11--12 px | 11--12 px |

## 3.4 Font loading in Next.js (`src/app/layout.tsx`)

`Inter Tight`, `Inter`, and `Geist Mono` are loaded via `next/font/google` with CSS variables (`--font-inter-tight`, `--font-inter`, `--font-geist-mono`). Helvetica uses the local system stack (`"Helvetica Neue", Helvetica, Arial, sans-serif`) mapped in `src/styles/design-tokens.css`.

## 3.5 CSS typography tokens

See `src/styles/design-tokens.css` (`--font-ds-*`, `--text-ds-*`) and `src/styles/globals.css` (`.hero-title`, `.section-title`, `.photography-title`, `.project-title`, `.metadata`).

# 4. Global layout and UI system

## 4.1 Grid and spacing

-   Maximum content width: 1240 px.
-   Desktop page gutters: 48--64 px.
-   Tablet gutters: 28--36 px.
-   Mobile gutters: 18--22 px.
-   Spacing rhythm: multiples of 8 px.
-   Section spacing: 100--140 px desktop; 64--88 px mobile.
-   Card radius: 12--18 px.
-   Button radius: 4--8 px or pill only where it suits the component.
-   Borders: 1 px, low contrast.
-   Use full-bleed photography where it improves the composition.

## 4.2 Buttons

Primary button: - Isotonic Water background. - Midnight Dreams text. - Clear hover
state: slightly darker lime (`#C9EC3D`) or subtle 2 px lift. - No large glow.

Secondary button: - Transparent. - Cheviot or Midnight Dreams text depending on
background. - Thin border. - Hover fills with a low-opacity surface.

Text link: - Underline or small directional arrow on hover. - Use a
clear focus indicator.

## 4.3 Navigation --- sliding stairs menu

**Concept:** A compact menu trigger opens a full-screen or large
overlay. Several vertical panels (the "stairs") animate in with
staggered timing, then the menu links appear.

Visual: - Midnight Dreams or Neptune's Wrath background. - Cheviot links. -
Isotonic Water active index / hover marker. - Large, editorial navigation
labels.

Interaction: 1. User activates the menu icon. 2. Staggered vertical
panels cover the viewport. 3. Menu links enter with a slight vertical
reveal. 4. Hovering a link can reveal a small image preview or a short
descriptor. 5. Selecting a link closes the menu and scrolls / navigates
to the destination. 6. Escape closes the menu; focus remains managed and
keyboard accessible.

Animation: - Stair panels: staggered 40--70 ms. - Link reveal: 250--400
ms. - Exit: slightly faster than entrance. - Avoid delaying navigation
with a long transition.

Implementation: - Motion / Framer Motion `AnimatePresence`. - CSS
transforms for the stair panels. - Keep the menu functional without
animation.

Reference: [Olivier Larose --- Sliding Stairs
Menu](https://blog.olivierlarose.com/tutorials/sliding-stairs-menu)

------------------------------------------------------------------------

# 5. Page architecture and component animation plan

## 5.1 Hero --- editorial introduction

**Background:** Midnight Dreams\
**Text:** Cheviot\
**Accent:** Isotonic Water

Content: - Portfolio name / identity. - One strong headline about
building software and exploring visual / data-driven ideas. - Two clear
actions: Projects and Photography (or About). - Optional small
availability / location metadata if desired.

Animation: - Headline enters with a masked line reveal, staggered by
line. - Supporting copy fades upward after the headline. - CTA buttons
enter with a short delay. - A subtle computational line / particle
visual may run behind or beside the copy. - Do not use an elaborate
camera or 3D transition on the hero; reserve the aperture transition for
Photography.

Hero visual: - A small, low-contrast animated neural-network / node
field can be used here if it does not compete with the headline. - Keep
the network visual consistent with the dedicated experiment section. -
Pause when out of view and reduce particle count on mobile.

## 5.2 Introduction / about section

**Background:** Cheviot\
**Text:** Midnight Dreams\
**Accent:** Neptune's Wrath / Isotonic Water

Layout: - Large statement on one side. - Short paragraph on the other. -
Optional small metadata: interests, tools, or current focus.

Animation: - Large text reveals by line using overflow masks. -
Paragraph fades in with a slight upward movement. - Small decorative
line draws across the section. - Keep the text readable; avoid
per-character animation for long paragraphs.

## 5.3 Featured projects --- stacked / parallax cards

**Background:** Midnight Dreams\
**Text:** Cheviot\
**Accent:** Isotonic Water

Use a vertical stacked-card sequence for the featured projects. Each
card becomes sticky as the visitor scrolls, while the next card moves
over it.

Card content: - Project number / category. - Project name. - One or two
sentence explanation. - Screenshot / cover image. - Technology chips. -
GitHub link. - Live demo link only when verified.

Animation: - Cards pin at a consistent top offset. - As the next card
approaches, the previous card scales down slightly (for example 1 →
0.94), with a subtle vertical shift. - Use minimal rotation or none;
keep project text and links stable. - Image can have a small internal
parallax shift. - The active card remains readable and clickable. -
Finish the stack with a clear transition into the next section.

Do not use a stack for every project. Use it for 3--4 featured projects,
then use a normal responsive grid or compact repository list for the
rest.

Implementation: - CSS `position: sticky`. - Motion `useScroll` /
`useTransform` for scroll-linked scale and image movement. - Avoid a
heavy smooth-scroll dependency unless native scrolling is
insufficient. - Ensure sticky stacking does not trap scroll or break
mobile.

Reference: [Olivier Larose --- Cards
Parallax](https://blog.olivierlarose.com/tutorials/cards-parallax)

## 5.4 Project explorer / repository list

**Background:** Midnight Dreams or Cheviot, depending on adjacent sections.

Layout: - Filter controls at the top. - Responsive project grid. -
Compact repository list for smaller projects. - Clear technology tags.

Animation: - Filtered cards use a short opacity + vertical transition. -
Layout changes animate smoothly without large movement. - Hover reveals
a small arrow, image zoom, or border accent. - Do not hide critical
links until hover. - On touch screens, all actions remain visible.

Avoid excessive card tilt and magnetic hover effects. Keep the project
information primary.

## 5.5 Interactive experiments

**Background:** Neptune's Wrath\
**Text:** Cheviot\
**Accent:** Isotonic Water

Only two experiences are in scope:

### A. Continuous neural-network visual (ambient, non-interactive)

Purpose: - A visual representation of connected nodes and signal flow. -
Decorative / atmospheric, not a real model-training interface. - It
should not claim to train, learn, or produce predictions.

Visual: - 3--5 vertical layers of nodes. - Thin curved connections
between layers. - Small pulses travel along selected connections. -
Nodes brighten briefly when a pulse passes. - Occasional connection
paths activate in a non-uniform pattern. - Subtle depth / parallax may
respond to pointer position on desktop.

Behaviour: - Runs continuously at a calm pace. - Use a predictable loop
with varied signal paths. - Pause when outside the viewport or when the
tab is hidden. - Reduce node count and pulse frequency on mobile. -
Provide a static SVG fallback. - Respect `prefers-reduced-motion`; show
a still network diagram.

Colour: - Nodes: Cheviot. - Active signal: Isotonic Water. - Secondary /
inactive links: low-opacity Cheviot. - Neptune's Wrath remains the
background. - Do not introduce blue/purple gradients.

Implementation: - SVG for a light implementation. - Canvas if the number
of nodes / pulses requires it. - Three.js is unnecessary unless a real
3D scene is specifically approved.

### B. Gradient Descent Explorer (genuinely interactive)

Purpose: - Demonstrate how an optimization process moves towards a
minimum. - This is the only experiment with user controls and changing
algorithm parameters.

Visual: - Main 2D loss curve with a visible minimum. - A point moves
along the curve during each iteration. - A trail shows previous steps. -
Optional secondary panel shows iteration and loss. - An optional 3D loss
surface can be considered later, not required for first release.

Controls: - Learning rate slider. - Starting point control. - Step / run
/ pause / reset. - Optional selection of a small set of optimization
methods only if each is implemented correctly.

Display: - Iteration count. - Current loss. - Gradient / step
direction. - Converged, diverging, or running state.

Animation: - Each update moves the point along the curve. - Draw the
trail progressively. - Highlight the minimum when convergence occurs. -
Use Isotonic Water (`#DDFF55`) for the current point and path; Cheviot for axes / labels;
Midnight Dreams or Neptune's Wrath for the panel. - Keep the animation tied to the
actual calculation rather than playing a pre-scripted path.

Implementation: - D3.js or SVG for the chart and axes. - Motion for
controls and state transitions. - Keep the mathematical calculation
separate from the chart component. - Explain when the visualization uses
a toy function rather than training a real model.

## 5.6 Photography section --- camera aperture mask transition

**Background:** transition from Midnight Dreams into full-bleed photography\
**Text:** Cheviot\
**Accent:** Isotonic Water used for a small label or index

This should be a signature transition.

Concept: - As the visitor scrolls from the previous section into
Photography, a circular camera-aperture / iris mask opens to reveal the
photography section. - The aperture starts small and expands until the
next section fills the viewport. - Use a real photograph beneath the
mask so the transition feels connected to the work.

Sequence: 1. A small circular opening appears over the next section. 2.
The opening expands smoothly. 3. The photograph becomes fully visible.
4. The Photography heading enters with a short masked text reveal. 5.
Normal page scrolling resumes.

Implementation options: - CSS `clip-path: circle()` for a simple radial
reveal. - SVG mask for more controlled aperture blades. - Motion /
Framer Motion to bind the mask radius to scroll progress. - Avoid a
complicated shader for the first implementation.

Important: - The transition must not block scrolling. - Use a simpler
fade / circular reveal on mobile if the full iris is too expensive. -
Provide a non-animated fallback. - Do not use a camera aperture
transition between every section; reserve it for the Photography
entrance.

## 5.7 Photography feature --- text clipping over images

Purpose: - Introduce photography with a large editorial title layered
over an image. - Use text as a window or mask revealing the photograph,
or use a masked image reveal behind the title.

Possible treatment: - Large text such as "Photography" or a short
section phrase. - Image visible through the text, or image revealed by a
clipped text block. - A second layer of normal readable text explains
the gallery.

Animation: - Text mask reveals from left to right or bottom to top. -
Image scales gently from 1.06 to 1.0. - Text and image should not move
at the same speed; keep the effect restrained. - Use one large title
only.

Implementation: - CSS `clip-path`, CSS masks, or SVG mask. - Motion
scroll progress for reveal. - Avoid relying on blend modes that make the
title unreadable on some images.

## 5.8 Photography panoramic carousel --- continuous rotation

The user has wide concert photographs. Use them in a dedicated panoramic
strip.

Purpose: - Showcase wide concert photographs in a continuous horizontal
movement. - Create a visual rhythm between the large gallery and other
content.

Layout: - Wide images in a horizontal track. - Consistent height with
natural wide aspect ratio. - No unnecessary card frames. - Optional
caption / event label below each image.

Animation: - Continuous left-to-right or right-to-left movement at a
slow, constant speed. - Seamless loop by duplicating the image
sequence. - Pause on hover / focus on desktop. - On mobile, support
touch dragging and allow the animation to pause. - Avoid abrupt resets
or visible gaps. - Add a subtle image scale on hover only if it does not
disrupt the loop.

Implementation: - CSS keyframes for a simple continuous marquee. -
Motion or GSAP only if scroll-scrubbing is needed. - Use optimized
responsive images. - Respect reduced motion by turning the carousel into
a static horizontally scrollable strip.

Important: - This is a panoramic strip, not the only photography
gallery. - Avoid placing text over every moving image. - Keep the
movement slow enough for the photographs to be viewed.

## 5.9 Photography infinite-scroll gallery

Purpose: - Allow visitors to explore a larger body of photographs. - The
user wants the photos to be deeply browsable, not just represented by a
few thumbnails.

Recommended layout: - Masonry-like or multi-column image grid. - Several
columns with varied image heights. - Load more images as the visitor
approaches the end. - Use a lightbox / full-screen viewer when an image
is selected. - Include keyboard navigation, close action, image counter,
and captions where useful.

Animation: - Images reveal with a subtle opacity transition as they
enter the viewport. - Avoid animating every image with a large upward
movement. - Lightbox opens with a short scale + opacity transition. -
Previous / next image transitions should be quick and predictable. - Use
progressive image loading: low-resolution placeholder, then full image.

Implementation: - CSS columns or a measured masonry layout. -
Intersection Observer for incremental loading. - Next.js Image for
responsive optimization. - Motion for lightbox transitions. - Do not
load the full-resolution image set at initial page load.

Infinite browsing behaviour: - Use pagination / incremental loading
rather than an unbounded network request. - Keep a visible loading
state. - Provide an end state or "Load more" fallback. - Preserve a way
to navigate back to the previous scroll position after closing the
lightbox.

## 5.10 Contact section

**Background:** Neptune's Wrath\
**Text:** Cheviot\
**Accent:** Isotonic Water

Layout: - One clear closing statement. - Email contact. - GitHub and
other relevant links. - Optional short availability note.

Animation: - Heading reveals by line. - Email link gets a small arrow /
underline animation. - Social links enter with a short stagger. - Keep
the contact action immediate; no long animated outro.

## 5.11 Sticky footer --- reveal effect

Use the footer as a final reveal beneath the main page rather than a
conventional footer that simply appears at the bottom.

Concept: - Main content ends with a section that has enough height to
scroll away. - Footer is positioned behind / beneath the final
section. - As the final section moves up, the footer is gradually
revealed. - Footer content remains stable and readable.

Footer content: - Pixels & Projects. - Short closing line. - Navigation
shortcuts. - GitHub / social links. - Copyright.

Implementation: - CSS sticky / relative positioning and layered
sections. - Motion only for small opacity or transform adjustments. - Do
not use fixed positioning that covers content or causes mobile viewport
issues.

Reference inspiration: [Olivier Larose --- Sticky
Footer](https://blog.olivierlarose.com/tutorials/sticky-footer)

------------------------------------------------------------------------

# 6. Other useful animations --- what to use and what to avoid

  -----------------------------------------------------------------------
  Component         Proposed          Use?              Reason
                    animation                           
  ----------------- ----------------- ----------------- -----------------
  Hero heading      Masked line       Yes               Strong first
                    reveal                              impression, low
                                                        visual clutter

  Hero background   Subtle particle / Optional          Connects
                    node field                          engineering
                                                        identity

  Navigation        Sliding stairs    Yes               Distinctive
                                                        navigation moment

  About statement   Text reveal +     Yes               Editorial rhythm
                    line draw                           

  Featured projects Sticky stacked    Yes               Makes selected
                    cards                               projects feel
                                                        like chapters

  Project grid      Small hover /     Yes               Useful feedback
                    filter                              
                    transitions                         

  Skills / tech     Highlight related Yes               Functional
  stack             projects on                         relationship, not
                    selection                           decoration

  RAG diagram       Sequential path   Optional          Explains a real
                    activation                          project concept

  Photography       Camera aperture   Yes               Signature
  entrance          mask                                transition

  Photography title Text / image clip Yes               Strong visual
                    mask                                treatment

  Concert panorama  Continuous        Yes               Uses wide concert
                    horizontal                          imagery
                    carousel                            effectively

  Photography       Incremental       Yes               Makes the full
  archive           masonry +                           collection
                    lightbox                            browsable

  Contact           Short text / link Yes               Finishes cleanly
                    reveal                              

  Footer            Sticky reveal     Yes               Creates a
                                                        deliberate ending

  Custom cursor     Magnetic /        No for first      Accessibility and
                    blend-mode cursor release           touch complexity

  Heavy image       Shader distortion Later / optional  Can distract from
  distortion                                            photography

  3D page           Perspective       No for first      Adds complexity
  transitions       transforms        release           without enough
                                                        benefit

  Constant parallax Multi-layer       No                Can make the site
  everywhere        scroll movement                     tiring and harm
                                                        usability
  -----------------------------------------------------------------------

------------------------------------------------------------------------

# 7. Motion system and timing

Use a small motion vocabulary across the entire site.

## 7.1 Timing tokens

``` css
:root {
  --motion-fast: 140ms;
  --motion-base: 220ms;
  --motion-enter: 420ms;
  --motion-section: 700ms;

  --ease-standard: cubic-bezier(0.22, 1, 0.36, 1);
  --ease-exit: cubic-bezier(0.4, 0, 1, 1);
}
```

Suggested use: - Hover / focus feedback: 120--180 ms. - Buttons and
filters: 160--240 ms. - Card reveal: 300--450 ms. - Section entrance:
450--700 ms. - Aperture reveal: 700--1100 ms, scroll-linked where
possible. - Continuous carousel: slow, constant movement; speed tuned by
image width and viewing time.

## 7.2 Motion rules

-   Prefer opacity and transform over animating layout properties.
-   Avoid animating large blocks of text character by character.
-   Use scroll-linked animation only when the scroll position has a
    clear visual relationship to the effect.
-   Do not hijack the browser's scroll behaviour.
-   Avoid long delays before a user can interact.
-   Keep hover effects subtle.
-   Use one dominant animation per section.
-   Never run multiple high-cost WebGL scenes simultaneously.

## 7.3 Reduced-motion behaviour

When `prefers-reduced-motion: reduce` is enabled: - Disable the
continuous neural-network pulses. - Stop the panoramic auto-scroll and
show a static horizontally scrollable strip. - Replace the aperture with
a simple opacity / instant reveal. - Remove parallax and card scaling. -
Keep the stacked projects readable as normal cards. - Make the gallery
and lightbox usable without animated transitions. - Keep
gradient-descent controls functional, but update the chart immediately
or with minimal motion.

------------------------------------------------------------------------

# 8. Library and implementation choices

Do not add every animation library. Choose one tool for each job.

  ---------------------------------------------------------------------
  Tool                               Recommended use
  ---------------------------------- ----------------------------------
  Motion (`motion/react`)            UI transitions, menu, card stack,
                                     scroll-linked masks, lightbox

  CSS                                Hover states, simple loops, sticky
                                     layout, marquee, clip-path

  SVG                                Neural-network visual, icons,
                                     masks, simple diagrams

  D3.js                              Gradient descent chart, axes, data
                                     visualization

  Canvas                             Neural-network pulses if SVG
                                     becomes too heavy

  Three.js / React Three Fiber       Not required for the first
                                     release; consider only for a
                                     specific approved 3D visual

  GSAP                               Optional for complex pinned
                                     timelines or advanced horizontal
                                     scroll; avoid duplicating Motion
                                     features

  Next.js Image                      Responsive photography and project
                                     images
  ---------------------------------------------------------------------

### Recommended baseline

-   Next.js + TypeScript.
-   Existing CSS / Tailwind setup.
-   Motion for interactive transitions.
-   CSS and SVG for most effects.
-   D3.js or SVG for gradient descent.
-   Next.js Image for photography.
-   No Three.js in the first release unless the visual design genuinely
    requires 3D.

### Smooth scrolling

Native browser scrolling should be the default. If Lenis is
introduced: - Test keyboard, touch, anchor links, and reduced motion. -
Do not combine multiple scroll engines. - Do not use smooth scrolling to
compensate for poor section layout. - Ensure sticky sections and
scroll-linked animations remain stable.

------------------------------------------------------------------------

# 9. Responsive and accessibility behaviour

## Desktop

-   Full sliding-stairs menu.
-   Sticky stacked project cards.
-   Full aperture mask.
-   Panoramic auto-scroll strip.
-   Multi-column photography gallery.
-   Full gradient-descent chart.

## Tablet

-   Reduce project stack depth and image parallax.
-   Use a simpler aperture reveal.
-   Reduce carousel speed and image count.
-   Keep gallery columns responsive.
-   Reduce neural-network node count.

## Mobile

-   Menu becomes a full-screen overlay with simple staggered links;
    stairs can be simplified.
-   Project cards become normal stacked cards if sticky stacking becomes
    cramped.
-   Aperture transition becomes a short circular or opacity reveal.
-   Panoramic strip can be touch-dragged and should not auto-scroll
    aggressively.
-   Gallery uses one or two columns depending on width.
-   Lightbox controls remain visible and touch-friendly.
-   Gradient descent controls stack vertically above or below the chart.
-   All important actions must be visible without hover.

Accessibility: - Semantic headings and landmarks. - Keyboard-operable
menu, filters, gallery, and controls. - Escape closes the menu and
lightbox. - Focus is trapped appropriately inside modal overlays and
restored after close. - Visible focus rings using Isotonic Water with
adequate contrast. - Do not rely on colour alone for chart states. -
Provide image alt text and captions where appropriate. - Provide static
fallbacks for Canvas / WebGL. - Support `prefers-reduced-motion`. -
Avoid flashing and fast high-contrast pulses.

------------------------------------------------------------------------

# 10. Performance rules

Photography and animation can make the site heavy. Treat performance as
a core requirement.

-   Use Next.js Image with responsive sizes and modern formats.
-   Load gallery images incrementally.
-   Use low-resolution placeholders for large photography.
-   Lazy-load below-the-fold sections.
-   Pause neural-network animation when off-screen or when the tab is
    hidden.
-   Cap particle / node counts on mobile.
-   Use `requestAnimationFrame` only while an animation is active.
-   Avoid React state updates for every animation frame.
-   Use CSS transforms and SVG attributes where possible.
-   Avoid running the neural visual, image distortion, and other heavy
    scenes at the same time.
-   Reserve image dimensions to prevent layout shifts.
-   Keep a static fallback for all canvas / WebGL visuals.
-   Test on a mid-range mobile device and a normal laptop.

------------------------------------------------------------------------

# 11. Proposed component inventory

``` text
src/
├── app/
│   ├── page.tsx
│   ├── projects/
│   ├── photography/
│   └── experiments/
│
├── components/
│   ├── layout/
│   │   ├── Header
│   │   ├── StairsMenu
│   │   ├── StickyFooter
│   │   └── SectionShell
│   ├── home/
│   │   ├── Hero
│   │   └── AboutIntro
│   ├── projects/
│   │   ├── FeaturedProjectStack
│   │   ├── ProjectCard
│   │   ├── ProjectGrid
│   │   └── ProjectFilters
│   ├── experiments/
│   │   ├── NeuralNetworkVisual
│   │   └── GradientDescentExplorer
│   ├── photography/
│   │   ├── ApertureTransition
│   │   ├── PhotographyHero
│   │   ├── PanoramicCarousel
│   │   ├── InfinitePhotoGallery
│   │   └── PhotoLightbox
│   └── ui/
│       ├── Button
│       ├── SectionHeading
│       └── MetadataLabel
│
├── data/
│   ├── projects.ts
│   ├── photos.ts
│   └── navigation.ts
│
├── lib/
│   ├── animations/
│   ├── gradient-descent/
│   └── image-loading/
│
└── styles/
    ├── globals.css
    └── tokens.css
```

This is a proposed component map. Adapt it to the existing repository
rather than restructuring working code unnecessarily.

------------------------------------------------------------------------

# 12. Implementation phases

## Phase 0 --- Audit and design foundation

-   Inspect the existing portfolio codebase, pages, routes, and styling.
-   Preserve existing working functionality.
-   Apply the MP206 + DESIGN.md tokens.
-   Apply typography and spacing rules.
-   Establish reusable section, button, card, and metadata components.
-   Build the base responsive layout.

**Review gate:** Approve colour, typography, and section hierarchy
before complex animation work.

## Phase 1 --- Navigation and core page

-   Implement the sliding-stairs menu.
-   Implement hero and introduction.
-   Implement project stack and project explorer.
-   Add basic section reveal and card interactions.
-   Add sticky footer.

**Review gate:** Test navigation, content readability, and project links
on mobile and desktop.

## Phase 2 --- Photography experience

-   Implement camera-aperture section entrance.
-   Implement large photography heading with text clipping.
-   Implement panoramic concert carousel.
-   Implement incremental masonry gallery.
-   Implement accessible lightbox.
-   Optimize photography assets.

**Review gate:** Confirm the transition and gallery do not harm loading,
scrolling, or mobile usability.

## Phase 3 --- Interactive experiments

-   Implement the ambient neural-network visual.
-   Implement the actual gradient-descent calculation and explorer.
-   Add reduced-motion and static fallbacks.
-   Keep the neural network decorative and the gradient-descent demo
    mathematically accurate.

**Review gate:** Confirm the distinction between decorative animation
and real interaction is clear.

## Phase 4 --- Polish and verification

-   Tune animation durations and easing.
-   Check contrast and focus states.
-   Test keyboard navigation.
-   Test reduced motion.
-   Test mobile and tablet layouts.
-   Test slow network and image-loading behaviour.
-   Check layout shifts and runtime errors.
-   Run lint, type checks, tests, and production build.

------------------------------------------------------------------------

# 13. Definition of done

## Brand and UI

-   [ ] The MP206 palette colours (with contrast-verified dark/light variants) are used consistently.
-   [ ] Helvetica, Inter Tight, Inter, and Geist Mono have clear roles.
-   [ ] Heading weights, body text, metadata, and buttons are
    consistent.
-   [ ] Light and dark sections have readable contrast.
-   [ ] Isotonic Water (`#DDFF55`) is an accent, not an overused background.

## Navigation and page motion

-   [ ] Sliding-stairs menu opens and closes reliably.
-   [ ] Keyboard and Escape behaviour work.
-   [ ] Project cards stack correctly on desktop.
-   [ ] Mobile project cards remain easy to use.
-   [ ] Sticky footer does not cover content.

## Photography

-   [ ] Aperture transition reveals the photography section.
-   [ ] Text clipping remains readable.
-   [ ] Panoramic carousel loops without visible gaps.
-   [ ] Carousel pauses or becomes manually browsable as appropriate.
-   [ ] Gallery loads incrementally.
-   [ ] Lightbox supports keyboard, touch, and focus restoration.
-   [ ] Images have appropriate alt text and dimensions.

## Interactive experiments

-   [ ] Neural network visual runs continuously at a controlled pace.
-   [ ] Neural network is clearly decorative, not presented as a trained
    model.
-   [ ] Neural animation pauses off-screen and respects reduced motion.
-   [ ] Gradient descent uses real calculations.
-   [ ] Learning rate and starting position affect the result.
-   [ ] Run, pause, step, and reset work.
-   [ ] Chart remains usable on mobile.

## Quality

-   [ ] No major layout shifts.
-   [ ] No animation blocks scrolling or reading.
-   [ ] Static fallbacks exist for advanced visuals.
-   [ ] Performance is acceptable on a mid-range phone.
-   [ ] Production build and automated checks pass.

------------------------------------------------------------------------

# 14. Decisions for review

These are proposed defaults, not final implementation decisions.

  -----------------------------------------------------------------------
  Area                    Proposed direction      Review
  ----------------------- ----------------------- -----------------------
  Colour palette          MP206 (`#03101A`,       Approved
                          `#002233`, `#11425D`,
                          `#F6F2E8`, `#DDFF55`)

  Typography              Helvetica / Inter Tight Approved
                          / Inter / Geist Mono

  Navigation              Sliding-stairs menu     Implemented

  Projects                Sticky stacked cards    Pending
                          for featured work; grid 
                          for remaining projects  

  Footer                  Sticky reveal footer    Pending

  Photography entrance    Camera-aperture mask    Pending
                          transition              

  Photography heading     Text clipping / image   Pending
                          mask                    

  Concert photos          Continuous panoramic    Pending
                          carousel                

  Photo archive           Incremental masonry     Pending
                          gallery + lightbox      

  Neural network          Continuous ambient      Pending
                          visual only             

  Gradient descent        Interactive             Pending
                          mathematical explorer   

  3D visuals              Not required in first   Pending
                          release                 

  Smooth scrolling        Native first; optional  Pending
                          Lenis only if justified 
  -----------------------------------------------------------------------

## Recommended first-release scope

Build the following first:

1.  Updated palette, typography, spacing, and responsive layout.
2.  Sliding-stairs navigation.
3.  Hero and introduction with restrained text reveal.
4.  Featured projects using stacked cards.
5.  Photography aperture entrance and large masked heading.
6.  Continuous panoramic concert-photo carousel.
7.  Incremental photography gallery with lightbox.
8.  Sticky reveal footer.
9.  Ambient neural-network visual.
10. Interactive gradient-descent explorer.

Do not add extra neural-network training controls, K-Means, word
embeddings, attention maps, or reinforcement learning to this version.
The two selected experiments are enough for the intended experience.

------------------------------------------------------------------------

# 15. Animation references

These links are implementation inspiration, not instructions to copy a
design. Adapt the techniques to the Pixels & Projects palette, content,
and accessibility requirements.

-   [Olivier Larose --- All
    Tutorials](https://blog.olivierlarose.com/tutorials)
-   [Sliding Stairs
    Menu](https://blog.olivierlarose.com/tutorials/sliding-stairs-menu)
    --- staggered vertical panels and animated navigation links.
-   [Cards
    Parallax](https://blog.olivierlarose.com/tutorials/cards-parallax)
    --- sticky stacked project cards with scroll-linked scaling.
-   [Sticky
    Footer](https://blog.olivierlarose.com/tutorials/sticky-footer) ---
    footer reveal using layered sticky sections.
-   [Mask Section Transition](https://blog.olivierlarose.com/tutorials)
    --- SVG mask section transition inspiration.
-   [Mask Entry](https://blog.olivierlarose.com/tutorials) --- clipped
    image entrance.
-   [Background Image
    Parallax](https://blog.olivierlarose.com/tutorials/background-image-parallax)
    --- restrained image movement tied to scroll.
-   [Perspective Section
    Transition](https://blog.olivierlarose.com/tutorials/perspective-section-transition)
    --- section transitions; use only if the simpler aperture transition
    is not sufficient.
-   [Motion documentation](https://motion.dev/) --- React animation and
    scroll-linked motion.
-   [D3.js documentation](https://d3js.org/) --- interactive data
    visualization.
-   [Next.js Image
    documentation](https://nextjs.org/docs/app/api-reference/components/image)
    --- responsive image loading and optimization.

------------------------------------------------------------------------

**Status: Active PRD.** Approve or revise the decisions in Section 14
before implementation. The implementation agent should first audit the
existing repository and then build in phases, preserving working code
and validating each phase before continuing.
