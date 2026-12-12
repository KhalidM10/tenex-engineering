# Production upgrade plan

Principle from the brief: preserve the art, upgrade the engineering. Every phase ends with a visual comparison against `docs/baseline/`.

## Recommended architecture

| Layer | Choice | Why |
|---|---|---|
| Framework | **Astro + TypeScript, static output** | 15 real pages need one shared header, footer and SEO component. Hand-copying them into 15 HTML files would break the first time a phone number changes. Astro ships zero JS by default, so the existing vanilla animation scripts carry over unchanged as modules. |
| Styling | Existing CSS, split into token, layout and section files | No new design system |
| Illustrations | Existing traced SVGs, moved to files and loaded per page | Removes 711 KB from the first page load |
| Animations | Existing code, split into modules, loop pauses when idle | Same behaviour |
| Company data | `src/config/company.ts` | One place for name, address, phone, email |
| Service pages | Content collection, one file per service | Pages differ in illustration, layout and interaction, not just text |
| Quote backend | Serverless function | Validation, rate limit, reference number, emails |
| Spam protection | Cloudflare Turnstile | Free, no tracking cookies, works without a puzzle for most people |
| Email | Managed transactional provider (Resend recommended) | Needs SPF/DKIM records on tenexeng.co.ke |
| Hosting | **Cloudflare Pages** (recommended) | Free tier permits commercial use, CDN, HTTPS, previews, environment variables, functions, one-click rollback. GitHub Pages has no backend; Vercel's free plan forbids commercial use. |
| Database | None at first | Enquiries go to the company inbox; retention policy decides later |
| CMS | None | Content changes are rare |
| Tests | Playwright, axe-core, Lighthouse CI in GitHub Actions | Repeatable |

Projects: a data model and template are built but never routed, linked or listed in the sitemap.

## Phases and what each needs

| # | Phase | Can start now? | Blocked by |
|---|---|---|---|
| 2 | Move source into repo, Astro rebuild of the homepage with visual parity | Yes | — |
| 3 | Real pages, shared layout, header and footer | Yes | — |
| 4 | About page and 7 service pages, new illustrations in the same style | Yes, with copy marked "pending approval" | Final copy approval; new illustrations need image credits (about 1 left) |
| 5 | Licences component, unpublished | Yes | Licence documents |
| 6 | Quote backend | **Moved to the end, with the other Cloudflare work (owner, 12 Dec)** | Hosting account, email provider, DNS access |
| 7 | Technical and local SEO | Yes | Google Business Profile and Search Console access for submission |
| 8 | Responsive and accessibility fixes | Yes | — |
| 9 | Security headers, privacy policy, terms (drafts) | Drafts yes | Client and legal review; ODPC registration check |
| 10 | Performance | Yes | — |
| 11 | Automated tests and visual regression | Yes | Real-device testing needs physical phones |
| 12 | Staging deployment | No | Hosting account |
| 13 | Client content approval | No | Tenex |
| 14 | Production on tenexeng.co.ke | No | Domain/DNS access, written go-ahead |

## Owner decisions (12 Dec 2026, Khalid Rabe)

1. Framework: **Astro + TypeScript** approved.
2. Hosting: **Cloudflare Pages** approved. Account owner still to be set up (ideally Tenex, with developer access).
3. DNS and email for tenexeng.co.ke: **controlled by Tenex**; access can be arranged. Email provider still to confirm (Resend recommended).
4. Partners: **KONE, Cummins and Perkins** have written agreements with Tenex. **HP and Lenovo are removed.** Keep copies of the agreements on file before launch.

## Client content register (open items)

| Item | Status |
|---|---|
| Company details (name, address, P.O. box, phone, email) | Supplied, needs final sign-off |
| Service scope per service | Needs approval; draft copy will be marked |
| EPRA / NCA licence numbers, classes, expiry, documents | Not supplied |
| Reviews | Not supplied |
| Partners | KONE, Cummins, Perkins confirmed by owner as written agreements; copies to keep on file. HP, Lenovo removed |
| Projects | Not supplied; feature disabled |
| Opening hours, service area | Not supplied; not published |
| Office map pin | Not supplied; address search link only |
| WhatsApp on +254 722 470 949 | Not confirmed |
| Privacy contact, data retention period | Not supplied |

## Progress log

### Phase 1, 12 Dec 2026: done
Audit, baseline screenshots, rollback branch, plan. See `docs/AUDIT.md`.

### Phase 2, 12 Dec 2026: done
- Source moved into the repo; site now builds with Astro 5 + TypeScript (`npm run build`).
- Company details centralised in `src/config/company.ts`; the homepage and its script read from it.
- Styles split into six files, behaviour moved to `public/js/home.js`, fonts served as cacheable files instead of base64.
- **Visual parity:** legacy demo and new build screenshotted at 9 widths × 9 scroll positions with animations frozen at the same moment (`tools/parity.py`). 77 of 81 frames are identical (under 0.5% of pixels differ). The other 4 (max 6.1%) differ only in the swing angle of the hanging cards and window light timing, which depend on scroll physics, not layout. No JavaScript errors, no failed requests.
- Not yet changed on purpose: no SEO tags, no new pages, illustration data still inline (phase 10).

### Phases 3, 4 and 5, 12 Dec 2026: done (content awaiting approval)
- 15 real pages with their own URLs: `/`, `/about/`, `/services/`, seven service pages, `/contact/`, `/request-quote/`, `/privacy-policy/`, `/terms-of-use/`, 404.
- Shared layout: header, menu, quote sheet and footer come from `src/templates/partials/`; every page uses `src/layouts/Base.astro`. The menu now links to real pages; homepage sections still scroll in place behind the stripe transition.
- Page-to-page transition: the logo's three stripes cover the screen, the next page loads behind them, and they carry on off screen. Skipped with reduced motion; restored correctly on browser back.
- Service pages share one system but each has its own drawing and one piece of motion that belongs to the service: breakers trip on (electrical), a lift floor indicator rides beside the steps (lift installation), service items tick off (lift maintenance), a changeover switch hands the page to the generator (generators), the sun crosses the sky (solar PV), a thermometer fills (water heating), related services plug in (electrical engineering).
- Contextual quotes: each service page preselects itself in the quote sheet, and "Request a quote" links pass `?service=` to the form.
- Request-a-quote page: all fields from the brief, accessible validation with an error summary, privacy notice. Until the backend exists it hands the message to WhatsApp or email and never claims it was sent.
- Licences component built and empty (renders nothing). Projects data model built and disabled.
- SEO foundations added early: unique titles and descriptions, canonical URLs, Open Graph image, favicon and app icons, LocalBusiness / Service / BreadcrumbList structured data, sitemap, robots.txt. Every build is `noindex` unless built with `SITE_ENV=production`.
- Skip-to-content link, focus kept inside open overlays, Escape closes them.
- Draft privacy policy and terms with a visible "Draft" notice.

**Checks run (headless Chromium, not real devices):**
- Homepage parity against the approved baseline: 80 of 81 frames identical; the other differs only in a hanging card's swing angle.
- No horizontal overflow and no clipped text on any page at 320, 360, 390, 430, 768, 1024, 1280 and 1920px.
- No JavaScript errors or failed requests on any page.
- axe-core (WCAG 2.2 A/AA + best practice): all inner pages clean once animations have settled. Homepage keeps its 2 known issues from the audit (statement words start faint; one heading level), left for phase 8 because fixing them touches the approved animation.
- Interaction tests passed: menu → page transition, homepage anchors from inner pages, sheet preselect, changeover switch, form errors and success state, FAQ, skip link, focus trap, Escape, reduced-motion navigation.

See `docs/CONTENT-REGISTER.md` for everything Tenex must approve.

### Phases 7–11 and documents, 12 Dec 2026: done (Cloudflare items wait, by owner's choice)
- **Phase 10, speed:** drawings below the fold load on demand from `/art/*.svg`. Homepage first load 855 KB → 167 KB transferred; mobile Lighthouse 67 → 99; LCP 5.2 s → 1.6–1.8 s. Details: `PERFORMANCE.md`.
- **Phase 8, accessibility:** axe 0 violations on all pages (homepage had 2); keyboard pass at 390 and 1024 px. Statement words now start at 50% for contrast. Details: `ACCESSIBILITY.md`.
- **Phase 9, security:** CSP with inline-script hashes and the full header set, generated at build; Dependabot; npm audit in CI; Astro 7 upgrade cleared critical/high advisories. ODPC guidance for Tenex. Details: `SECURITY.md`.
- **Phase 7, SEO:** production build scores SEO 100; sitemap, robots, structured data tested; Search Console / Business Profile steps. Details: `SEO.md`.
- **Phase 11, tests:** 158 Playwright tests (pages, SEO, links, behaviour, axe, 9 widths, reduced motion, visual), Lighthouse CI thresholds, lint and type checks, GitHub Actions. Details: `TESTING.md`.
- **Phase 6 code (deployment waits):** quote backend with validation, Turnstile, rate limit, duplicates, references and emails; 10 unit tests and 12 browser tests with stand-ins. Off until `PUBLIC_ENQUIRY_API=true`.
- **Documents:** `ARCHITECTURE.md`, `DEPLOYMENT.md` (incl. domain and DNS), `TESTING.md`, `PERFORMANCE.md`, `ACCESSIBILITY.md`, `SEO.md`, `SECURITY.md`, `OUTSTANDING.md`, `READINESS-CHECKLIST.md`, `HANDOVER.md`, `MAINTENANCE.md`, `.env.example`.

**Next: Cloudflare account setup (phase 12), then the live quote test, client approval (13) and go-live (14).**
