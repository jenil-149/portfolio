# Portfolio

Personal photography and engineering portfolio built with Next.js App Router, React 19, TypeScript, Tailwind CSS v4, GSAP, and Motion.

## Stack

- **Framework:** Next.js 16 (App Router) + React 19 + TypeScript 5
- **Styling:** Tailwind CSS v4 + custom design tokens in `src/styles/`
- **Fonts:** Space Grotesk, Inter, and IBM Plex Mono via `next/font/google`
- **Motion:** `gsap` and `motion` (`motion/react`)
- **Images:** `sharp` + `next/image` (101 optimized WebP/SVG assets in `public/images/`, ~14 MB total)
- **UI & Icons:** Radix Slot, `class-variance-authority`, `clsx`, `tailwind-merge`, `lucide-react`, `@icons-pack/react-simple-icons`

> **Routes:** `/` (Home), `/photography` (Street, birding, nature & carousel galleries), `/tech` (Engineering & experiments), `/about` (Profile & stack). Legacy `/projects` and `/experiments` redirect to `/tech`. API endpoints: `/api/health`, `/api/github-contributions`, `/api/contact`.

## Local Development

Requires Node.js `>=20.9.0`.

```bash
npm install
cp .env.example .env.local
npm run dev
```

Available scripts:

- `npm run dev` — start the development server on http://localhost:3000
- `npm run lint` — run ESLint
- `npm run typecheck` — run TypeScript checks (`tsc --noEmit`)
- `npm run build` — create a production build (`.next/standalone`)
- `npm run start` — serve the production build

## Environment Variables

Copy `.env.example` to `.env.local` and configure as needed. All profile and GitHub variables are optional:

- `NEXT_PUBLIC_SITE_URL` — canonical site URL
- `NEXT_PUBLIC_INSTAGRAM_URL` — Instagram profile link shown in the footer
- `NEXT_PUBLIC_LINKEDIN_URL` — LinkedIn profile link shown in the footer
- `NEXT_PUBLIC_CONTACT_EMAIL` — contact email displayed in the footer
- `GITHUB_USERNAME` — GitHub username for `/api/github-contributions`
- `GITHUB_TOKEN` — optional server-side GitHub token (keep secret; never expose to the client)
- `RESEND_API_KEY` — server-side Resend API key required for `POST /api/contact` (keep secret; never use `NEXT_PUBLIC_`)
- `CONTACT_FROM_EMAIL` — verified sender address for Resend (defaults to `"Portfolio Contact <onboarding@resend.dev>"` for testing; Resend's free sandbox sender only delivers to your Resend account email until you verify a custom domain)
- `CONTACT_TO_EMAIL` — recipient inbox for contact form submissions (defaults to `NEXT_PUBLIC_CONTACT_EMAIL` or `jenil140509@gmail.com`)

### Contact Form (`POST /api/contact`)

The footer contact form posts JSON (`name`, `email`, `subject`, `message`, plus hidden honeypot `website`) to `/api/contact`, which validates/sanitizes input, applies a lightweight per-IP in-memory rate limit (5 requests / 10 minutes), and forwards the email via the Resend REST API with `reply_to` set to the visitor's email. Add `RESEND_API_KEY` (and optional `CONTACT_FROM_EMAIL` / `CONTACT_TO_EMAIL`) in `.env.local`, Docker environment variables, or Vercel **Project Settings → Environment Variables**.

## Vercel Deployment

1. Import the GitHub repository in Vercel.
2. Keep the default **Next.js** framework preset (`npm install`, `npm run build`, default output directory).
3. Add any desired environment variables from `.env.example` in **Project Settings → Environment Variables** (especially `NEXT_PUBLIC_SITE_URL` and optional `GITHUB_TOKEN`).
4. Deploy. `next.config.ts` uses `output: "standalone"` for Docker compatibility and also works on Vercel.

## Docker Setup

Requires Docker Desktop (with WSL2 integration enabled if running inside WSL).

### Production container

```bash
npm run docker:prod
```

- Uses the multi-stage `runner` target on `node:24-alpine` with Next.js standalone output.
- Runs as a non-root user (`nextjs`).
- Exposes `http://localhost:3000` with a healthcheck at `/api/health`.

### Development container (hot reload)

```bash
npm run docker:dev
```

- Mounts the workspace into `/app` with polling enabled for WSL2/Windows bind mounts.

### Stop containers

```bash
npm run docker:down
```

## Documentation

- [AGENTS.md](AGENTS.md) — conventions, architecture, and instructions for coding agents
- [PRD.md](PRD.md) — current product requirements, routes, features, and asset inventory
- [DESIGN.md](DESIGN.md) — live design tokens, typography, colors, motion, and component patterns

## Photography Assets

Raw high-resolution originals in `assets/` (~619 MB) are excluded from Git via `.gitignore` (and Docker builds via `.dockerignore`). Only the 101 optimized web-ready derivatives actually referenced by the application live in `public/images/` and are committed to the repository.
