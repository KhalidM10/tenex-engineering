# Tenex Engineering website

Corporate website for Tenex Engineering Limited. Built with [Astro](https://astro.build) and TypeScript as a static site; the illustrations and animations are hand-made SVG, CSS and plain JavaScript with no animation libraries.

## Run it

```sh
npm install
npm run dev      # local preview at http://localhost:4321
npm run build    # production files in dist/
```

Node 20 or newer.

## Where things live

| Path | What |
|---|---|
| `src/config/company.ts` | Company name, phone, email, address. Change contact details here only. |
| `src/templates/home.html` | Homepage markup. `@@ART:name:alt@@` inserts an illustration; `{{field}}` inserts a company detail. |
| `src/lib/art.ts` | Turns the traced illustration data into inline SVG |
| `src/data/` | Traced illustration paths, building drawings, logo |
| `src/styles/home/` | Homepage styles, in cascade order |
| `public/js/home.js` | Homepage behaviour: loader, scroll storytelling, menu, quote sheet, footer switch |
| `public/fonts/` | Montserrat and Instrument Serif (both SIL Open Font License) |
| `legacy/index.html` | The approved single-file demo, kept as the visual reference |
| `docs/` | Audit, plan, baseline screenshots |
| `tools/parity.py` | Screenshot comparison of the legacy demo against the new build |

## Branches

- `main`: the approved demo, live on GitHub Pages
- `demo-approved-v1`: frozen copy of the approved demo, for rollback
- `production-upgrade`: this work
