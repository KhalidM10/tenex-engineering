# Outstanding requirements register

Updated 12 Dec 2026. Owner's instruction: all Cloudflare work happens last.

## Blockers for launch

| # | Item | Waiting on | Notes |
|---|---|---|---|
| B1 | Cloudflare account (Pages, Turnstile, KV) in Tenex's name | Owner / Tenex | Next step. See `DEPLOYMENT.md` §1–3 |
| B2 | Email provider account (Resend recommended) and DNS records | Tenex DNS access | `DEPLOYMENT.md` §4–5; do not touch MX |
| B3 | Staging deployment and real end-to-end quote test | B1, B2 | Code and tests ready |
| B4 | Content approval: every item in `CONTENT-REGISTER.md` | Tenex | Service scopes, About copy, safety line |
| B5 | Licences (EPRA, NCA): numbers, classes, expiry, documents | Tenex | Component built, hidden. Regulated services should not be advertised until verified |
| B6 | Privacy policy and terms: legal review and approval; retention period; update for the live form | Tenex / lawyer | `SECURITY.md` |
| B7 | ODPC registration check | Tenex | `SECURITY.md` |
| B8 | Copies of KONE, Cummins, Perkins agreements on file | Tenex | Owner confirmed they exist |
| B9 | Confirm +254 722 470 949 is on WhatsApp | Tenex | Quote sheet and contact page use it |
| B10 | Domain go-live: DNS change, canonical redirect, written authorisation | Tenex | `DEPLOYMENT.md` §5–7 |

## Not blocking, to do at or after launch

| # | Item | Notes |
|---|---|---|
| N1 | Monitoring: uptime, backend errors, enquiry delivery, broken links | Cloudflare stage. Suggested: Cloudflare Pages/Workers logs + a free uptime monitor on `/` and a daily synthetic test enquiry to a test inbox; Resend delivery webhooks or dashboard; the CI link test on a weekly schedule |
| N2 | Privacy-conscious analytics (events: form started/submitted/failed, phone/WhatsApp/email clicks, service page views, site assessment requests) | Only with Tenex's agreement; Cloudflare Web Analytics is cookieless (page views only). Event tracking needs a cookieless tool such as Plausible or Umami. Never send names, numbers, emails or descriptions. Update the privacy policy first |
| N3 | Search Console, Bing, Google Business Profile | `SEO.md` |
| N4 | Real-device and cross-browser testing (iPhone Safari, Android Chrome, Firefox, Edge, desktop Safari) | `TESTING.md` |
| N5 | Screen-reader testing by a person | `ACCESSIBILITY.md` |
| N6 | Opening hours, service area, map pin | Only after Tenex confirms |
| N7 | Reviews section | Only with real, permitted reviews |
| N8 | Projects / case studies | Model ready, disabled until real approved projects exist |
| N9 | Manufacturer logos | After checking each brand's usage rules |
| N10 | Pause the homepage animation loop when idle | Small efficiency gain; left to avoid touching approved motion |
| N11 | 4 moderate npm advisories in Astro's svgo | Build-time only; no upstream fix yet |
| N12 | Retire or `noindex` the GitHub Pages demo after launch | Avoids duplicate content |

## Accepted limitations

| Item | Decision |
|---|---|
| Statement words start at 50% instead of 10% | Needed for contrast; reversible on request |
| Visual snapshots not compared in CI | Different Chromium builds; compared locally and by `tools/parity.py` |
| Tender document uploads | Not offered, per brief, until secure storage exists |
