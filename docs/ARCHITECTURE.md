# Architecture

## Decision

**Astro 7 + TypeScript, static output, plain CSS and JavaScript for the art and motion, one serverless function for quotes.** Approved by the owner on 12 Dec 2026.

Why:

- The approved demo was one generated 855 KB file whose real source lived outside the repo. Nobody could safely edit it.
- The brief needs 15 real pages sharing one header, footer and SEO setup. Astro gives layouts and components at build time and ships **no framework JavaScript** to the browser, so the hand-written animations carry over unchanged.
- Static files are fast, cheap to host, and have almost no attack surface. The only server code is the quote endpoint.
- No CMS, database, login or admin panel: content changes are rare and the brief rules them out unless needed.

## How a request is served

```
Browser ──► Cloudflare Pages (CDN, HTTPS, _headers)
              ├─ static HTML/CSS/JS/SVG from dist/
              └─ POST /api/enquiry ──► functions/api/enquiry.ts ──► src/server/enquiry.ts
                                          ├─ Cloudflare Turnstile (spam check)
                                          ├─ Cloudflare KV (rate limit, duplicates)
                                          └─ Resend (email to Tenex, acknowledgement to customer)
```

Until Cloudflare is set up, the quote form hands the message to WhatsApp or email instead (`PUBLIC_ENQUIRY_API=false`).

## Source layout

| Path | Role |
|---|---|
| `src/config/company.ts` | The only place business details live |
| `src/data/services.ts` | Content for the seven service pages |
| `src/data/licences.ts` | Licences; empty until verified, component renders nothing |
| `src/data/partners.ts` | KONE, Cummins, Perkins (owner-confirmed) |
| `src/data/projects.ts` | Project model, **disabled**: no route, link or sitemap entry |
| `src/data/art.json`, `buildings.json`, `logo.json` | Traced illustration paths |
| `src/lib/art.ts` | Turns drawings into SVG: inline for above-the-fold, `/art/<name>.svg` references for the rest |
| `src/lib/render.ts` | Fills `@@ART…@@` and `{{field}}` markers in templates |
| `src/lib/seo.ts`, `src/components/Seo.astro` | Titles, canonical, Open Graph, structured data, robots |
| `src/templates/home.html` | Approved homepage markup |
| `src/templates/partials/` | Header + menu + quote sheet, footer, logo symbols |
| `src/layouts/Base.astro` | Page shell used by every page |
| `src/pages/` | One file per route; `services/[slug].astro` builds the seven service pages; `art/[name].svg.ts` writes drawing files |
| `src/styles/home.css`, `inner.css` | Entry stylesheets; **import order is the cascade order** |
| `src/styles/home/01…06` | Approved homepage styles, split but unchanged in order |
| `src/styles/site.css` | Skip link, transitions, inner page layouts |
| `public/js/site.js` | Every page: page transition, menu, quote sheet, footer switch, lazy drawings, service motion |
| `public/js/home.js` | Homepage only: loader, scroll storytelling, pulley wheel, hanging cards |
| `public/js/quote.js` | Request-a-quote form |
| `src/server/enquiry.ts` | Quote backend logic (framework-free, unit tested) |
| `functions/api/enquiry.ts` | Cloudflare Pages Function wrapper |
| `integrations/headers.mjs` | Writes `dist/_headers` (CSP with inline-script hashes, security and cache headers) |
| `tools/serve.py` | Local server that behaves like production (gzip, clean URLs, 404, headers) |
| `tools/parity.py` | Screenshot comparison against the approved demo |
| `tools/make_preview.py` | Copy of `dist/` with relative links for previews |
| `legacy/index.html` | The approved demo, kept as the visual reference |

## Animation systems

All plain JavaScript, no libraries, all switched off by `prefers-reduced-motion`.

| System | Where | Notes |
|---|---|---|
| Loader, hero, scroll scenes, pulley wheel, hanging cards | `home.js` | One `requestAnimationFrame` loop; each scene computes only while on screen |
| Page-to-page stripe transition | `site.js` | Covers, navigates, uncovers on arrival; cleans up on back/forward cache |
| Drawings switching on, items lighting up | `site.js` | IntersectionObserver |
| Service signatures (breakers, floor indicator, checklist, changeover, sun, thermometer, plugs) | `site.js` + `site.css` | One per service page |
| Footer switch | `site.js` | |

Scripts are classic (non-module) scripts sharing one global scope: `site.js` defines `$`, `$$`, `sweep`, `shut` and friends, and `home.js` (loaded after it) uses them.

## Environments

| Variable | Effect |
|---|---|
| `SITE_ENV=production` | Allows indexing (robots meta and robots.txt). Every other build is `noindex`. |
| `PUBLIC_ENQUIRY_API=true` + `PUBLIC_TURNSTILE_SITE_KEY` | Form posts to `/api/enquiry`; CSP adds Turnstile |
| `TURNSTILE_SECRET`, `RESEND_API_KEY`, `ENQUIRY_TO`, `ENQUIRY_FROM`, `SITE_ORIGIN`, `ENQUIRY_KV` binding | Server-side only, set in Cloudflare |

See `.env.example`.
