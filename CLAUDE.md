# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm install          # required on a fresh clone — node_modules is not committed
npm run dev          # dev server on http://localhost:3000
npm run build        # production build
npm run start        # serve the production build (run build first)
npm run lint         # eslint
npm run typecheck    # tsc --noEmit
npm run admin:hash-password   # prints an ADMIN_PASSWORD_HASH line
npx prettier --write .   # format (no npm script for this)
```

There is no test framework installed — no test runner, no test files, no `npm test`.

## Architecture

Next.js 16 App Router + React 19 + TypeScript (strict) + Tailwind CSS v4. There is no database: content lives in JSON files read at request time and edited through a password-protected admin portal. See `docs/admin.md` for setup, env vars and deployment.

**Two top-level source roots**, which is easy to trip over:

- `app/` — routes only. Public pages are in the `app/(site)/` route group (`/`, `/about`, `/projects`, `/resume`, `/contact`, `/learnings`); the admin portal is `app/admin/` (`login` plus the `(panel)` group); API routes are in `app/api/`.
- `src/` — all components and libs. The `@/*` path alias maps to `./src/*` (**not** to the repo root), so `@/components/Header` resolves to `src/components/Header`.

### Content store

All portfolio content (profile, projects and sections, career timeline, certificates, the "currently learning" focus topics, uploaded images and the resume) goes through `src/lib/content/`:

- `types.ts` describes every collection; `validate.ts` checks admin input (including URL schemes).
- `store.ts` reads `$DATA_DIR/<name>.json`, falling back to the committed seed in `content/seed/<name>.json`. Writes are atomic and keep rolling backups in `$DATA_DIR/backups/`.
- `media.ts` stores uploads in `$DATA_DIR/uploads/`, served by `app/api/media/[name]`. The resume falls back to `public/documents/Jalaj_Sharma_Resume.pdf` until one is uploaded.
- Public pages are server components marked `dynamic = 'force-dynamic'` that load content and pass it as props to client views (`src/components/*/…View.tsx`). **Don't inline content in components**; add a field to the types, the seed and the admin editor instead.

`DATA_DIR` defaults to `./data` (gitignored). Production should point it outside the checkout.

### Admin and auth

- `src/lib/admin/auth.ts`: scrypt password check against `ADMIN_PASSWORD_HASH` (or `ADMIN_PASSWORD`), HMAC-signed session cookie keyed by `ADMIN_SESSION_SECRET`, and a login throttle. `guard.ts` protects admin API routes (session plus Origin check).
- `proxy.ts` (Next 16's middleware) redirects unauthenticated `/admin` visits to the login, and when `ADMIN_HOST` is set it serves the portal only on that host.
- The editors live in `src/components/Admin/`. Never put credentials or secrets in code, seeds or `.env.example`.

`app/(site)/layout.tsx` renders `<NeuralBackground />`, `<Header />` and `<ChatBot />` around every public page.

**The header is `fixed` and `<main>` has no top padding**, so every page must clear it itself. Two coupled constants:

- `Header.tsx` pins the nav to `h-16 sm:h-20`. `MobileMenu.tsx` anchors its backdrop and panel to `top-16 sm:top-20`. Change one and you must change the other, or the mobile menu detaches from the header.
- Each page carries its own `pt-20 sm:pt-24 lg:pt-28`. The landing hero and the Contact page use `min-h-[100svh]`, vertically centred, with `pt-20 sm:pt-24`. A new route with no top padding will render underneath the header.
- Each page's main content must be visible on the first screen without scrolling (phones from 375x667 up to 1920x969 laptops). The hero photo is width-driven and capped by `100svh`, so it never gets cut off.

### Theming

The site is **dark-first**. `app/globals.css` defines the dark palette on `:root` and overrides it inside `@media (prefers-color-scheme: light)`; both are exposed as Tailwind utilities through `@theme inline`.

**Never use raw Tailwind greys (`bg-white`, `text-gray-600`, `border-gray-200`) or `dark:` variants.** They only work in one mode. Style against the semantic tokens instead, and both modes stay correct for free:

| Token | Use |
|---|---|
| `bg-bg` | page background |
| `bg-surface` / `bg-surface-2` | cards, raised panels |
| `bg-surface-hover` | hover state on a surface |
| `border-border` / `border-border-strong` | hairlines, outlines (also `ring-border`) |
| `text-fg-strong` / `text-fg` / `text-muted` | headings / body / secondary |
| `text-accent`, `bg-accent`, `bg-accent-soft` | the orange accent |
| `text-signal`, `bg-signal-soft` | secondary blue, used by the AI demos |
| `text-ok` / `text-bad` | pass / fail states in the demos |
| `text-accent-contrast` | text sitting *on* an accent fill |

Two things that bite on a dark background:

- **Gradient-filled text** (`from-orange-600 to-orange-800 bg-clip-text text-transparent`) renders nearly black. Headings use solid `text-fg-strong` with an accent word.
- **Pale decorative tints** (`orange-100`/`orange-200`) turn into grey smudges. Use `accent/20`-style alpha instead.

Fonts: Geist Sans/Mono are loaded in `layout.tsx` and applied via `font-sans` on `<body>`. `globals.css` previously hardcoded `font-family: Arial`, which silently overrode them — don't reintroduce a `font-family` on `body`.

### Component conventions

- Folder-per-component under `src/components/` with an `index.ts` re-export (`Header/`, `Footer/`, `ChatBot/`, `UI/`). Import via the folder: `@/components/ChatBot`.
- Tailwind classes are composed with `cn()` from `@/lib/utils` (clsx + tailwind-merge) — use it rather than template-string concatenation so conflicting classes merge correctly.
- Animation is Framer Motion (`motion`, `AnimatePresence`); icons are `lucide-react`. Both are already the established choice — don't introduce a second library for either.
- Most components need `'use client'` because nearly everything uses hooks or Framer Motion.
- Hover-only affordances need a touch fallback. Cards use the `[@media(hover:hover)]:` variant to show a hover overlay on pointer devices and an inline equivalent everywhere else — see the tech-stack list in `src/components/Projects/ProjectsView.tsx`.
- Modals render through `createPortal(…, document.body)` with a `mounted` state guard to avoid SSR hydration mismatch — see `src/components/EmailModal.tsx`. Follow that pattern for new overlays.

### ChatBot

`src/components/ChatBot/` shows suggested questions answered from `presetResponses.ts` (keyed by the **exact preset question string**, so a label change needs the matching key change). When `ANTHROPIC_API_KEY` is set, a free-text box appears and questions go to `POST /api/chat` (`app/api/chat/route.ts`), which grounds the answer in the content store (`src/lib/chat/context.ts`) plus the resume PDF, with per-IP and daily limits in `src/lib/chat/limits.ts`. Without a key the route returns 503 and the widget stays preset-only.

`docs/chatbot-plan.md` is an older aspirational plan (FastAPI, LangGraph, voice, MCP); treat it as a roadmap, not a description of the code.

### Home page animations

The `focus` collection holds the topics Jalaj is *learning* (labelled "Learning" in the admin). `src/components/Focus/FocusSection.tsx` lists them compactly on the home page; their animations (`demos.tsx`, keyed by `FocusKind`) run faintly behind every page via `src/components/Background/AmbientDemos.tsx`, which mounts only the edge tiles that fit the screen and masks out the centre so text stays readable. `src/components/Background/NeuralBackground.tsx` is the canvas network: the pointer links to nearby nodes, a click on empty background adds a neuron and fires signals along the links, and a random node fires every few seconds. Both pause when the tab is hidden and respect `prefers-reduced-motion`; `ReducedMotion.tsx` applies the setting to all Framer Motion animations.

### Resume flow

- `GET /api/resume/download` and `GET /api/resume/view` serve the uploaded resume, or the committed PDF until one is uploaded.
- `src/components/Header/NavMenu.tsx` also POSTs to `/api/resume/send` from the email-capture modal — **that route does not exist**, so email requests currently 404. `RESUME_REQUESTS.md` documents the intended DB-backed behavior and an `npm run resume-requests` CLI; neither the route, the database, nor the script exists yet.

## Known documentation drift

Several docs describe things that are not in the repo. Verify against `package.json` before relying on them:

- `Steps.md` (20 phases) and `docs/chatbot-plan.md` are forward-looking plans.
- `src/components/Footer/Footer.tsx` exists but is never rendered — `layout.tsx` does not include it.
- `.gitignore` ignores `/src/generated/prisma`, left over from the planned Prisma setup.

## Style

Prettier is configured with `singleQuote: true`, `semi: true`, `printWidth: 80`, plus `prettier-plugin-tailwindcss` for class sorting. The existing code is inconsistent about this — `app/` files largely use double quotes and long lines. Match the file you're editing rather than reformatting it wholesale.
