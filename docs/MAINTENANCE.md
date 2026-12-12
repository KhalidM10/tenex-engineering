# Maintenance instructions

## Making a change

1. Branch from `main`, make the change, `npm run lint && npm run check && npm run build && npm test`.
2. Push. CI runs the same checks; Cloudflare (once set up) builds a preview URL.
3. Check the preview, then merge into `main` to publish.
4. If anything goes wrong: Cloudflare Pages → Deployments → Rollback (see `DEPLOYMENT.md` §8).

## Rules that keep the site safe and honest

- Business details only in `src/config/company.ts`.
- Never add projects, reviews, licences, figures, response times or guarantees that Tenex has not supplied in writing.
- Stylesheet order matters: add homepage styles to the right file in `src/styles/home/`, inner-page styles to `src/styles/site.css`.
- New inline `<script>`? The build hashes it into the CSP automatically. New outside script or service? Add its host to `integrations/headers.mjs` deliberately; never loosen `default-src`.
- After a visual change, run `tools/parity.py` (homepage) and update snapshots only if the change is intended: `npm run test:visual:update`.
- Keep `SITE_ENV=production` only on the production environment.

## Routine

| When | Task |
|---|---|
| Weekly | Review Dependabot pull requests; merge when CI passes |
| Monthly | Search Console: coverage, Core Web Vitals, search queries. Check that test enquiries still arrive |
| Quarterly | Run Lighthouse and the full test suite; check licence expiry dates in `src/data/licences.ts` (expired ones hide automatically) |
| Yearly | Review the privacy policy and terms with Tenex; renew the domain |
| When Astro releases a major version | Upgrade on a branch, run `tools/parity.py` and the suite before merging |

## Adding a drawing

New illustrations must match the existing brush-ink style (traced into three layers: white fill `wt`, orange `o`, ink `k`). Add them to `src/data/art.json`; `/art/<name>.svg` is generated automatically. Use `<Art name="…" alt="…" />`, with `eager` only for drawings above the fold.

## Switching on the server quote form

After the Cloudflare and email setup in `DEPLOYMENT.md`: set `PUBLIC_ENQUIRY_API=true` and the Turnstile/Resend variables in the Preview environment, test, then Production. Update the privacy policy at the same time.
