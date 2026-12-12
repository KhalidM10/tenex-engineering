# Production readiness checklist

From section 22 of the brief. **The site is not production-ready yet**: the open items are listed honestly below.

| Acceptance criterion | Status | Evidence / what is left |
|---|---|---|
| Client-approved homepage design preserved | ✅ Done | `tools/parity.py`: identical except the intended statement contrast change |
| All required public pages implemented | ✅ Done | 15 routes incl. 404; `tests/pages.spec.ts` |
| Service pages contain approved information | ⏳ Waiting | Draft copy; Tenex approval (`CONTENT-REGISTER.md`) |
| Corporate information verified | ⏳ Waiting | Supplied; final sign-off and WhatsApp check |
| Licensing requirements addressed | ⏳ Waiting | Component ready and hidden; documents not supplied |
| No fictional projects or credentials displayed | ✅ Done | Projects disabled and tested; licences empty; no reviews |
| All navigation works | ✅ Done | Menu, footer, breadcrumbs, related links, link checker |
| All business contact channels work | 🟡 Partly | `tel:`, `mailto:`, WhatsApp links correct; WhatsApp number to confirm |
| Quotation system operates end to end | 🟡 Partly | Backend and form built and tested with stand-ins; live test needs Cloudflare + email |
| Responsive layouts tested | ✅ Done (automated) | 9 widths, all pages; real devices still to do |
| Accessibility issues addressed | ✅ Done (automated) | axe 0 violations, Lighthouse 100; manual screen-reader test still to do |
| SEO infrastructure validated | ✅ Done | Lighthouse SEO 100 on production build; tests; Search Console after launch |
| Security controls configured and tested | 🟡 Partly | Headers and backend controls built and tested locally; live check on Cloudflare |
| Privacy and legal content approved | ⏳ Waiting | Drafts; legal review; ODPC check |
| Production performance measured | 🟡 Partly | Lab: mobile 99, LCP 1.6 s. Field data after launch |
| Hosting and domain configuration verified | ⏳ Waiting | Cloudflare stage |
| Monitoring and rollback procedures exist | 🟡 Partly | Rollback documented; monitoring set up at Cloudflare stage |
| Client handover documentation complete | ✅ Done | `HANDOVER.md`, `MAINTENANCE.md` |
| Final client authorisation received | ⏳ Waiting | Tenex |
