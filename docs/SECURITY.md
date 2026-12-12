# Security and privacy summary

## Website (done, verified locally)

| Control | Implementation |
|---|---|
| HTTPS | Automatic on Cloudflare Pages; HSTS header sent (`max-age=31536000; includeSubDomains`) |
| Content-Security-Policy | `default-src 'self'`; scripts only from the site plus SHA-256 hashes of the three inline scripts (generated at build by `integrations/headers.mjs`); no objects; `base-uri 'none'`; `frame-ancestors 'none'`; `form-action 'self'`; frames none (Turnstile allowed only when the server form is on). Inline style attributes are allowed because drawings set per-element CSS variables |
| Other headers | `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy` (camera, microphone, geolocation, payment, USB off), `X-Frame-Options: DENY`, `Cross-Origin-Opener-Policy: same-origin` |
| Third parties | None loaded on the page. Fonts are self-hosted. Turnstile only when the form goes live |
| Verification | Every page loaded under these headers with zero console errors or CSP violations; header presence tested in `tests/seo.spec.ts` |

## Quote backend (written and unit tested, not deployed)

| Control | Implementation |
|---|---|
| Secrets | Only in Cloudflare environment secrets; never in the repo or the browser. `.env.example` has names only |
| Input validation | Server-side for every field: required, lengths, allowed values for service/type/contact, email and phone shape; control characters stripped |
| Output encoding | All values HTML-escaped in emails; JSON responses only |
| Injection | No database, no shell, no templates evaluated; values never reach a query or command |
| Spam | Cloudflare Turnstile, hidden honeypot field, minimum fill time |
| Rate limiting | 5 enquiries per connection per hour (Cloudflare KV); IP stored only as a SHA-256 hash |
| Duplicates | Client disables the button while sending; per-enquiry id makes repeats return the first reference without sending again |
| Cross-origin | Requests from other origins refused (`SITE_ORIGIN`); JSON content type required; 16 KB body limit |
| Errors | Generic messages to the visitor; no stack traces; success only after the provider accepts Tenex's email |
| Logging | Outcome and reference only, never names, emails, phones or descriptions |
| Uploads | Not offered (brief: only with secure storage and validation) |

## Dependencies

- `npm audit` runs in CI and fails the build on high or critical advisories. Dependabot opens weekly update PRs.
- Current state: 0 critical, 0 high. **4 moderate** advisories inside Astro's bundled `svgo`/`css-select` (used only when optimising imported SVG files at build time, which this site does not do). No fix exists upstream yet; nothing ships to visitors. Recheck when Astro updates.

## Operations (to do at the Cloudflare stage)

- Two-factor authentication on Cloudflare, Resend, GitHub and the domain registrar
- Least-privilege members: developer gets Pages/Turnstile rights, not account ownership
- No test credentials, debug routes or admin pages exist in the code; keep it that way
- Do not disable a header to fix an integration: extend the policy for the specific host instead

## Privacy and Kenyan data protection

- The draft privacy policy (`/privacy-policy/`) describes what the site does **today**: no analytics, no cookies, no tracking; session storage only for the page transition; enquiries sent by the visitor through WhatsApp or email.
- **No cookie banner is needed**: nothing on the site requires consent. Re-check if analytics are ever added.
- Marketing consent is never preselected or implied; a quote request is not consent to marketing.
- **When the server form goes live, update the policy first**: name Cloudflare (hosting, spam check, rate limiting) and Resend (email) as processors, note that their servers may be outside Kenya (international transfer), and set the retention period.

### ODPC registration (action for Tenex)

Under the Data Protection (Registration of Data Controllers and Data Processors) Regulations, 2021, an organisation is exempt from registering with the Office of the Data Protection Commissioner **only if it has both** annual turnover below KES 5 million **and** fewer than 10 employees, and does not process data for any purpose in the regulations' Third Schedule (operating security CCTV is one of them). Otherwise registration is mandatory, through the ODPC portal (odpc.go.ke), with a fee based on size.

Tenex should check its turnover, staff count and whether it runs CCTV, and register if required. This is general information, not legal advice; Tenex's lawyer should confirm. Legal pages must be approved by Tenex before launch; they do not by themselves guarantee compliance.
