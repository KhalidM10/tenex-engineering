# Tenex Engineering website

Corporate website for Tenex Engineering Limited. Built with [Astro](https://astro.build) and TypeScript as a static site; the illustrations and animations are hand-made SVG, CSS and plain JavaScript with no animation libraries.

## Run it

```sh
npm install
npm run dev      # local preview at http://localhost:4321
npm run build    # files in dist/, noindex by default
SITE_ENV=production npm run build   # only for the live site: allows search indexing
```

Node 22.12 or newer. Copy `.env.example` to `.env` for local settings; never commit real values.

## Where things live

| Path | What |
|---|---|
| `src/config/company.ts` | Company name, phone, email, address. Change contact details here only. |
| `src/templates/home.html` | Homepage markup. `@@ART:name:alt@@` inserts an illustration; `{{field}}` inserts a company detail. |
| `src/templates/partials/` | Header, menu, quote sheet and footer shared by every page |
| `src/layouts/Base.astro` | Page shell: SEO, shared parts, scripts |
| `src/pages/` | One file per page; service pages come from `src/data/services.ts` |
| `src/data/services.ts` | Service page content (draft, awaiting approval) |
| `src/data/licences.ts`, `partners.ts`, `projects.ts` | Licences (empty until verified), manufacturers, disabled project model |
| `src/styles/home.css`, `inner.css` | Stylesheet entries; the import order is the cascade order |
| `public/js/site.js` | Every page: page transition, menu, quote sheet, footer switch, service-page motion |
| `public/js/quote.js` | Request-a-quote form |
| `src/lib/art.ts` | Turns the traced illustration data into inline SVG |
| `src/data/` | Traced illustration paths, building drawings, logo |
| `src/styles/home/` | Homepage styles, in cascade order |
| `public/js/home.js` | Homepage behaviour: loader, scroll storytelling, menu, quote sheet, footer switch |
| `public/fonts/` | Montserrat and Instrument Serif (both SIL Open Font License) |
| `legacy/index.html` | The approved single-file demo, kept as the visual reference |
| `docs/` | Audit, plan, baseline screenshots |
| `tools/make_preview.py` | Copies `dist/` with relative links, for previews not served from a domain root |
| `tools/parity.py` | Screenshot comparison of the legacy demo against the new build |

## Documentation

Start with `docs/HANDOVER.md`. Architecture: `docs/ARCHITECTURE.md`. Deploying: `docs/DEPLOYMENT.md`. Open items: `docs/OUTSTANDING.md`. Launch criteria: `docs/READINESS-CHECKLIST.md`.

## Tests

```sh
npm run lint && npm run check
npm run build && npm test     # Playwright: pages, SEO, links, behaviour, accessibility, widths, visual, quote backend
npx lhci autorun               # Lighthouse thresholds
```

## Branches

- `main`: the approved demo, live on GitHub Pages
- `demo-approved-v1`: frozen copy of the approved demo, for rollback
- `production-upgrade`: this work
