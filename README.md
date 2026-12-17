# Webtrivo Technologies – company website

React 19 + Vite + TypeScript single-page site, hosted on GitHub Pages
(<https://webtrivotechnologies.github.io/>). Plain CSS design system (no CSS framework), `lucide-react` icons,
self-hosted Inter & Geist variable fonts. No animation library – all motion is CSS transforms/opacity.

## Commands

| Command | What it does |
| --- | --- |
| `npm install` | install dependencies |
| `npm run dev` | local dev server (<http://localhost:3000> via Vite defaults) |
| `npm run lint` | TypeScript type-check (`tsc --noEmit`) |
| `npm run build` | production build into `dist/` **and** mirrors it to the repository root (see "Deployment") |
| `npm run preview` | serve `dist/` locally on <http://127.0.0.1:4173> |
| `npm run assets` | regenerate favicon / app icons / social share image (`scripts/brand-assets.mjs`) |
| `npm run qa` | automated functional tests against a running preview (`qa/functional.mjs`) |

## Project layout

```
app.html                 Vite HTML entry (emitted as index.html)
src/data/site.ts         Company details, services, FAQs, tech stack – single source of truth for copy
src/data/portfolioProjects.ts   Portfolio entries (+ derived slug / technology tags)
src/styles/              tokens.css (design tokens) · base.css · components.css · hero.css · sections.css
src/components/          Header, Hero, Services, Sections (Why/Tech/Industries/Process/Engagement/About/FAQ),
                         Projects, Contact, Footer, FloatingActions, JsonLd
src/lib/                 hooks (Reveal, CountUp, focus trap, scroll lock), nav helpers, service pre-select store
src/admin/               Firebase admin dashboard, reachable at /#admin (lazy-loaded, unchanged)
public/                  static files copied as-is (favicons, og-image.png, robots.txt, sitemap.xml, 404.html, portfolio WebPs)
qa/                      Playwright / Lighthouse scripts used to verify the site
```

## Contact form

GitHub Pages is static, so the form needs an external service. Set **`VITE_FORM_ENDPOINT`** to a
Formspree-compatible endpoint (JSON `POST`, e.g. `https://formspree.io/f/xxxxxxxx`).

* Local: put it in `.env.local` (git-ignored).
* CI: add a repository **variable** (not secret) named `VITE_FORM_ENDPOINT`; the workflow passes it to the build.
* The endpoint URL is public by design. Never place private API keys in any `VITE_*` variable.

Until an endpoint is configured the form validates the input and then offers pre-filled **email** and **WhatsApp**
links, telling the visitor that nothing has been sent. It never shows a fake success message.

## Deployment

Two Pages modes are supported and kept in sync:

1. **GitHub Actions** (`.github/workflows/pages.yml`) – type-checks, builds and deploys `dist/`.
2. **Branch deploy from the repository root** (what the live site currently uses) – `npm run build` also copies the finished
   build into the repo root (`index.html`, `assets/`, `portfolio/`, icons…). Commit those generated files together with your
   source changes. Set `SYNC_ROOT=0` to skip the mirror.

The site uses hash anchors (`#services`, `#work/<project>`), so refreshes and deep links never 404.
