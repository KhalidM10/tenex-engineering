# Deployment and domain guide

**Status: not deployed.** The owner decided Cloudflare work happens last. Everything below is ready to follow. Nothing here should be done on the live domain without staging approval and written go-ahead from Tenex.

## 1. Accounts (Tenex should own them)

| Account | Owner | Developer access |
|---|---|---|
| Cloudflare (Pages, Turnstile, KV) | Tenex | Invited member with Pages and Turnstile rights |
| Resend (email sending) | Tenex | Invited member |
| GitHub repository | per commercial agreement | Maintainer |
| Domain registrar for tenexeng.co.ke | Tenex (unchanged) | None needed |

Turn on **two-factor authentication** on every one of these accounts before anything else.

## 2. Cloudflare Pages project

1. Cloudflare dashboard → Workers & Pages → Create → Pages → Connect to Git → `KhalidM10/tenex-engineering`.
2. Production branch: `main`. Preview branches: all others (each push gets its own preview URL).
3. Build command: `npm run build`. Output directory: `dist`. Node version: 22 (`NODE_VERSION=22`).
4. Environment variables, **Preview**:
   - `SITE_ENV` = `staging`
   - `PUBLIC_ENQUIRY_API` = `true` (once steps 3–4 are done)
   - `PUBLIC_TURNSTILE_SITE_KEY` = staging site key
   - Secrets: `TURNSTILE_SECRET`, `RESEND_API_KEY`
   - `ENQUIRY_TO` = a test inbox first, then `info@tenexeng.co.ke`
   - `ENQUIRY_FROM` = `Tenex Engineering <enquiries@tenexeng.co.ke>`
   - `SITE_ORIGIN` = the preview's own origin
5. Environment variables, **Production**: the same, with `SITE_ENV=production`, the production Turnstile keys, and `SITE_ORIGIN=https://tenexeng.co.ke`.
6. KV: create a namespace `tenex-enquiries`, bind it to the project as `ENQUIRY_KV` (both environments, separate namespaces).
7. The build writes `dist/_headers`; Pages applies it automatically. Check with `curl -I https://<preview>/`.

## 3. Turnstile

Cloudflare → Turnstile → Add site, widget mode **Managed**, domains: the `pages.dev` preview domain and later `tenexeng.co.ke`. Copy the site key (public) and secret (server only).

## 4. Email sending (Resend)

1. Add domain `tenexeng.co.ke` in Resend. It shows DNS records (SPF include, DKIM keys, optionally a return-path subdomain).
2. **Read section 5 before adding them.** These records add to the domain; they must not replace Tenex's existing email records.
3. Verify the domain in Resend, then send a test enquiry on staging.

## 5. DNS rules for tenexeng.co.ke

Tenex controls DNS. Before changing anything:

1. Export or screenshot the full current zone.
2. Identify what runs email today (MX records: Google Workspace, Microsoft 365, cPanel host, etc.). **Do not change MX records.**
3. SPF: there must be only **one** `v=spf1` TXT record. Add Resend's include to the existing record instead of creating a second one, using exactly the value Resend shows. (Resend usually puts its SPF and bounce records on a separate `send.` subdomain, which avoids touching the main SPF record at all.)
4. DKIM: Resend's DKIM records use their own selector names, so they sit beside existing ones without conflict.
5. DMARC: leave an existing `_dmarc` record as it is. If there is none, suggest `v=DMARC1; p=none; rua=mailto:info@tenexeng.co.ke` to start monitoring, with Tenex's agreement.
6. Website: point `tenexeng.co.ke` and `www.tenexeng.co.ke` at the Pages project using Pages → Custom domains (Cloudflare shows the exact records). If the domain's DNS is not on Cloudflare, use CNAME records at the current DNS host; the apex may need CNAME flattening/ALIAS support or moving DNS to Cloudflare. **Moving DNS to Cloudflare means copying every existing record first, especially MX, SPF, DKIM and DMARC.**
7. Canonical hostname: `https://tenexeng.co.ke` (no www). Add a redirect rule `www.tenexeng.co.ke/*` → `https://tenexeng.co.ke/$1` (301).
8. Cloudflare issues HTTPS certificates automatically. HSTS is sent by `_headers`; do not add `preload` until the site has run on HTTPS without issues for a few weeks.

## 6. Staging acceptance before go-live

- [ ] Preview URL loads every page; `npm test` passes against it
- [ ] Response headers present (CSP, HSTS, nosniff, referrer, permissions, frame denial)
- [ ] Quote form: real submission reaches the test inbox with a reference; acknowledgement email arrives; wrong Turnstile is refused; sixth submission in an hour gets the rate-limit message
- [ ] Preview pages carry `noindex`
- [ ] Tenex approves all content (`docs/CONTENT-REGISTER.md`) and legal pages
- [ ] Privacy policy updated for the live form (processors: Cloudflare, Resend; international transfer)
- [ ] Written go-ahead from Tenex

## 7. Go-live

1. Merge `production-upgrade` into `main` (Pages builds production).
2. Confirm `https://tenexeng.co.ke/robots.txt` allows crawling and lists the sitemap, and pages show `index, follow`.
3. Add the custom domain and the www redirect.
4. Submit the sitemap in Google Search Console (`docs/SEO.md`).
5. Retire the GitHub Pages demo, or leave it but add `noindex` so it does not compete in search.

## 8. Rollback

- Cloudflare Pages → Deployments → choose the previous deployment → **Rollback**. Instant, no rebuild.
- Code: `git revert` on `main`, or reset `main` to the previous good commit. The approved demo is frozen on branch `demo-approved-v1`.
- DNS: keep the zone export from step 5.1; any DNS change can be reversed from it.
