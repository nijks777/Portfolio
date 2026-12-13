# Portfolio

Jalaj Sharma's portfolio site: a Next.js app whose content (profile, projects,
career timeline, certificates, photos and resume) is edited from a built-in
admin portal, with no database and no redeploy.

## Features

- **Admin portal** at `/admin` (or its own subdomain): edit the profile and
  photo, project sections and project tiles, the career timeline with photos,
  certificates, the "currently learning" topics, and upload a new resume.
  Changes show on the live site immediately.
- **File-based content**: everything is stored as JSON and uploads in a data
  folder, with automatic backups on every save.
- **AI engineering showcase**: animated cards for RAG, agents, multimodal,
  structured output, guardrails and evals, over a light interactive network
  background.
- **"Ask about me" chat**: suggested questions out of the box; with an
  Anthropic API key, visitors can ask free-form questions answered from the
  portfolio's own content and resume.
- Responsive, dark-first design that respects reduced-motion settings.

## Tech stack

Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, Framer Motion,
lucide-react, and the Anthropic TypeScript SDK for the chat.

## Getting started

```bash
npm install
cp .env.example .env.local      # then fill in the values
npm run admin:hash-password     # paste the printed line into .env.local
npm run dev
```

Open http://localhost:3000 for the site and http://localhost:3000/admin for
the portal.

Production: `npm run build && npm run start`. Setup for a server, the admin
subdomain, HTTPS, backups and every environment variable is in
[docs/admin.md](docs/admin.md); the Docker setup for the Hostinger VPS is in
[docs/deploy-vps.md](docs/deploy-vps.md).

## Project structure

```
app/
  (site)/          public pages
  admin/           admin portal (login + editors)
  api/             admin, media, resume and chat endpoints
content/seed/      committed default content
src/
  components/      UI (Admin, Focus, Background, ChatBot, Home, ...)
  lib/content/     file-based content store
  lib/admin/       auth and route guards
  lib/chat/        chat grounding and limits
proxy.ts           admin redirects and admin-host routing
```

## License

All rights reserved.
