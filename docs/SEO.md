# SEO implementation report

## Technical SEO (done)

| Item | How |
|---|---|
| Unique titles and descriptions | Per page; checked by `tests/pages.spec.ts` |
| Clean URLs | `/services/solar-pv/` style, trailing slash everywhere |
| Canonical URLs | Absolute, on `https://tenexeng.co.ke` |
| Sitemap | `/sitemap-index.xml` → `/sitemap-0.xml`; exactly the 14 public pages (no 404, no projects) |
| robots.txt | Production: allow all + sitemap. Any other build: disallow all |
| Indexing guard | `noindex` on every build unless `SITE_ENV=production`; tested both ways in CI |
| Open Graph / social | Title, description, 1200×630 image (`/og/tenex.png`), locale `en_KE` |
| Favicons | `favicon.ico`, SVG icon, Apple touch icon |
| Semantic HTML | Landmarks, one `h1`, logical headings, breadcrumbs |
| Internal links | Menu and footer link every key page; homepage service cards link to service pages; related-service links on each service page |
| Status codes | Real 404 for unknown URLs (custom page, `noindex`) |
| Content without JavaScript | All text is in the HTML; animations only decorate |
| Images | Drawings are inline SVG / SVG files with text descriptions; no stock photos |

Lighthouse SEO on the production build: **100**.

## Structured data

Built only from supplied details (`src/lib/seo.ts`):

- `LocalBusiness` on every page: name, URL, logo, image, phone, email, street address, Nairobi, KE. **No** coordinates, opening hours, ratings, reviews or area served.
- `Service` on each service page, linked to the business.
- `BreadcrumbList` on every inner page.

JSON-LD is parsed and checked for banned fields in `tests/seo.spec.ts`. After launch, also run each page through Google's Rich Results Test and the Schema.org validator (they cannot be reached from the build machine). Structured data does not guarantee rich results.

## Local SEO

Each page targets one theme in its title, heading and description, without stuffing:

| Theme | Page |
|---|---|
| Electrical contractors / electrical installation in Nairobi | `/services/electrical-installation/` |
| Lift installation companies in Kenya | `/services/lift-installation/` |
| Lift maintenance in Nairobi | `/services/lift-maintenance/` |
| Generator installation in Kenya | `/services/generators/` |
| Solar PV installation in Nairobi | `/services/solar-pv/` |
| Solar water heating in Kenya | `/services/solar-water-heating/` |
| Building electrical engineering | `/services/electrical-engineering/`, `/about/` |

These are starting themes, not researched search volumes. No artificial location pages were made.

Name, address and phone are identical everywhere because they all come from `src/config/company.ts`.

## After launch: Search Console and Business Profile

1. **Google Search Console**: add a *Domain* property for `tenexeng.co.ke`, verify with the DNS TXT record Google gives (Tenex adds it; it does not affect email). Submit `https://tenexeng.co.ke/sitemap-index.xml`. Check "Pages" for indexing after a few days.
2. **Bing Webmaster Tools**: import from Search Console.
3. **Google Business Profile**: Tenex creates or claims the profile with exactly the same name, address and phone as the site, category such as "Electrical engineer" or "Electrician", and the website URL. Once verified, replace `mapsUrl` in `src/config/company.ts` with the profile's share link.
4. Only add opening hours and service area to the site (and structured data) after Tenex confirms them.
5. Monitor: Search Console coverage and Core Web Vitals monthly.
