# Testing report

Run on 12 Dec 2026 against `production-upgrade`. **All browser testing so far is automated Chromium (desktop and phone emulation). No physical phones, Safari, Firefox or Edge have been tested yet.**

## How to run

```sh
npm ci
npm run lint && npm run check      # ESLint, Astro/TypeScript check
npm run build                      # staging build (noindex)
npm test                           # builds the switched-on copy, then all Playwright tests
npx lhci autorun                   # Lighthouse, 3 pages x 3 runs, with thresholds
python3 tools/parity.py            # (needs both servers, see the file) screenshot comparison with the approved demo
```

Locally you can point Playwright at an installed Chromium with `PW_CHROMIUM=/path/to/chrome`.

## Automated suite (`tests/`)

| File | What it covers | Result |
|---|---|---|
| `pages.spec.ts` | All 14 pages return 200, one `h1`, unique title/description, canonical, Open Graph image, valid JSON-LD, skip link, no console errors; 404 status and page; `/projects/` not published; loader runs | Pass |
| `seo.spec.ts` | Sitemap lists exactly the public pages; staging blocks crawlers, production allows them; structured data has no ratings/hours/geo; security headers present | Pass |
| `links.spec.ts` | Every internal link, script, stylesheet, font and drawing on every page returns 200 | Pass |
| `behaviour.spec.ts` | Menu focus trap and Escape; page transition; homepage anchors from inner pages; homepage cards link to services; quote sheet preselect; form preselect, error summary, bad email, success state, no false "sent" claim; changeover switch; FAQ; footer switch; reduced motion; keyboard focus rings | Pass |
| `a11y.spec.ts` | axe-core WCAG 2.0/2.1/2.2 A and AA plus best practice on all 14 pages after animations settle | Pass, 0 violations |
| `responsive.spec.ts` | No sideways scroll and no clipped headings on all pages at 320, 360, 390, 430, 768, 1024, 1280, 1440, 1920px | Pass |
| `visual.spec.ts` | Screenshot snapshots of the homepage hero and four page tops | Pass locally; skipped in CI (see below) |
| `enquiry.spec.ts` | Quote backend: success, Tenex-notification failure never reports success, failed acknowledgement, per-field errors, honeypot, timing trap, Turnstile failure, rate limit (and IP stored only hashed), duplicate protection, method/origin/type/size/shape/config checks, HTML escaping in emails, no personal data in logs | Pass (10) |
| `api-form.spec.ts` | Form with the server switched on: single submission while sending, reference shown, server field errors, delivery failure, rate limit, offline: each says nothing was sent and offers WhatsApp/email; CSP allows Turnstile only in that build | Pass (12) |

Last full local run: **158 passed, 10 skipped** (server unit tests run once, not per device), 0 failed.

Visual snapshots are made on this Linux build machine. CI runs a different Chromium build, so CI uses `--ignore-snapshots` to avoid false failures; regenerate them on the machine that checks them with `npm run test:visual:update`, after confirming the change is intended.

## Homepage parity with the approved demo (`tools/parity.py`)

81 frames (9 widths × 9 scroll positions), animations frozen at the same moment, legacy demo vs new build.

| Run | Result |
|---|---|
| After phase 2 (Astro rebuild) | 77/81 identical; 4 differ only in hanging-card swing angle |
| After phases 3–5 (shared layout) | 80/81 identical |
| After phases 8–10 and Astro 7 | Identical except **the statement section at every width** (intended accessibility change: words now start at 50% instead of 10%) and one swing-angle frame |

## Lighthouse

See `docs/PERFORMANCE.md`. Lighthouse CI thresholds (performance ≥ 0.9, accessibility ≥ 0.95, best practices ≥ 0.95, LCP ≤ 2.5 s, CLS ≤ 0.1) pass on 3 pages × 3 runs.

## Continuous integration

`.github/workflows/ci.yml` on every push and pull request: dependency audit (fails on high/critical), lint, type check, staging build, switched-on build, Playwright, Lighthouse CI, and a check that the production build is indexable. Reports are uploaded as an artifact.

## Not yet tested

- Physical iPhone (Safari) and Android (Chrome) devices
- Firefox, Safari and Edge desktop (Playwright projects can be added: WebKit and Firefox)
- Real email delivery and real Turnstile (needs Cloudflare and Resend; staging step in `docs/DEPLOYMENT.md`)
- Screen readers (VoiceOver, TalkBack, NVDA) by a person
- Slow real networks in Kenya (Lighthouse simulates a slow 4G connection)
