# Client handover

For Tenex Engineering Limited. Plain-language overview of what the website is, what Tenex owns, and what Tenex needs to do.

## What the website is

- A fast, secure company website at (planned) **https://tenexeng.co.ke**, built around the illustrated design Tenex approved.
- 14 pages: home, about, services overview, seven service pages, contact, request a quote, privacy policy, terms of use (plus a "page not found" page).
- Visitors can call, WhatsApp, email, or fill in a quote form. When the form is switched on, Tenex receives each enquiry by email with a reference number, and the customer gets a confirmation.
- No visitor tracking, no cookies, no customer accounts, no payments.

## What Tenex should own

| Item | Why |
|---|---|
| Domain `tenexeng.co.ke` | Already Tenex's; keep it that way |
| Cloudflare account (hosting) | So the site stays up regardless of who maintains it |
| Email sending account (Resend) | Sends quote emails from Tenex's domain |
| Business email | Unchanged; the website never alters it |
| Google Search Console and Business Profile | Tenex's presence on Google |
| Code repository | As agreed with the developer |

Give the developer member access, not ownership, and turn on two-factor login everywhere.

## What Tenex needs to provide or decide

1. Approve the page wording (`CONTENT-REGISTER.md`), especially what each service includes.
2. Licence details and copies (EPRA, NCA) to show the licences section.
3. Confirm the phone number works on WhatsApp.
4. Have a lawyer review the privacy policy and terms; decide how long enquiries are kept.
5. Check whether Tenex must register with the Office of the Data Protection Commissioner (`SECURITY.md`).
6. Keep copies of the KONE, Cummins and Perkins agreements.
7. Arrange DNS access for the domain when it is time to go live.
8. Give written approval to launch.

## Changing things later

| Change | Where (for the developer) |
|---|---|
| Phone, email, address | `src/config/company.ts`, one place |
| Service page wording | `src/data/services.ts` |
| Add a licence | `src/data/licences.ts` (number, class, expiry, document; must be verified) |
| Add a project | `src/data/projects.ts`, then enable project pages (currently off on purpose) |
| Legal pages | `src/pages/privacy-policy.astro`, `terms-of-use.astro`; then set `legalApproved: true` |

Every change goes through GitHub; tests run automatically; Cloudflare publishes a preview link to check before it goes live.

## Documents

| Document | Purpose |
|---|---|
| `ARCHITECTURE.md` | How it is built and why |
| `DEPLOYMENT.md` | Hosting, DNS, email records, go-live, rollback |
| `CONTENT-REGISTER.md` | Everything Tenex must approve |
| `OUTSTANDING.md` | Open items |
| `READINESS-CHECKLIST.md` | Launch criteria and status |
| `TESTING.md`, `PERFORMANCE.md`, `ACCESSIBILITY.md`, `SEO.md`, `SECURITY.md` | Reports |
| `MAINTENANCE.md` | Routine care |
