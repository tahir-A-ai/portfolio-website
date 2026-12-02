# Frontend — Next.js website

Next.js 16 (App Router, TypeScript) with Cache Components. Styling is plain CSS: design tokens and shared classes in `src/app/globals.css`, component styles in CSS Modules.

## Setup

```powershell
npm install
copy .env.example .env.local
npm run dev          # http://localhost:3000 (the Django API must be running on :8000)
```

| Variable | Used by | Default |
| --- | --- | --- |
| `API_URL` | Server components and build | `http://127.0.0.1:8000` |
| `NEXT_PUBLIC_API_URL` | The browser ("More projects", blog filters and "Load more", contact form) | `http://127.0.0.1:8000` |

## Structure

```
src/
├── app/
│   ├── layout.tsx            fonts, header, footer, ambient light
│   ├── page.tsx              home: hero, work, experience, writing, about, contact
│   ├── blog/page.tsx         all posts (filters + load more)
│   ├── blog/[slug]/page.tsx  single post (Markdown)
│   └── not-found.tsx         404
├── components/
│   ├── layout/               SiteHeader (with mobile menu), SiteFooter
│   ├── home/                 Hero + HeroCanvas (WebGL) and the home sections
│   ├── projects/             ProjectGallery, ProjectCard, ProjectDialog, ProjectArt
│   ├── blog/                 PostIndex, PostRow, Markdown
│   ├── contact/              ContactForm
│   └── ui/                   Reveal, SpotlightPanel, CopyEmailButton, Icons…
└── lib/
    ├── api.ts                server-side data (cached, refreshed every minute)
    ├── api-client.ts         browser-side calls
    ├── content.ts            static content: links, experience, education
    ├── types.ts              API types
    └── webgl/chromeShader.ts liquid-chrome shader
```

## Data and caching

Server data helpers use `"use cache"` with `cacheLife("minutes")`, so a post published in the admin shows up within about a minute without rebuilding. If the API is down, sections fall back to friendly empty states instead of failing.

## Motion and accessibility

- Scroll reveals use one shared `IntersectionObserver` (`components/ui/Reveal.tsx`); content stays visible without JavaScript.
- The 3D hero renders at reduced resolution (lower on phones), pauses off-screen and in background tabs, draws one still frame for visitors who prefer reduced motion, and falls back to a CSS gradient without WebGL.
- Project details use the native `<dialog>` element (focus trap, Esc, focus return). Shareable links like `/#parcelpilot` open a project directly.

## Scripts

| Script | What it does |
| --- | --- |
| `npm run dev` / `build` / `start` | Develop, build, serve the production build |
| `npm run lint` / `typecheck` | ESLint, TypeScript |
| `npm run test:e2e` | End-to-end tests in Chrome, Edge and a mobile viewport (uses the installed browsers) |
| `npm run test:visual` | Screenshots of every section at desktop, tablet and phone sizes |
| `npm run test:report` | Open the last Playwright report |
