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
| 6 | Quote backend | Code yes, live no | Hosting account, email provider, DNS access |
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
