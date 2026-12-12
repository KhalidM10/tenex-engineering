import { test, expect } from '@playwright/test';
import { PAGES } from './site';

test('sitemap lists every public page and nothing else', async ({ request }) => {
  const index = await (await request.get('/sitemap-index.xml')).text();
  expect(index).toContain('sitemap-0.xml');
  const xml = await (await request.get('/sitemap-0.xml')).text();
  const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname).sort();
  expect(urls).toEqual([...PAGES].sort());
});

test('staging builds block crawlers; production builds allow them', async ({ request, page }) => {
  const robots = await (await request.get('/robots.txt')).text();
  await page.goto('/');
  const meta = await page.locator('meta[name=robots]').getAttribute('content');
  if (process.env.SITE_ENV === 'production') {
    expect(robots).toContain('Sitemap: https://tenexeng.co.ke/sitemap-index.xml');
    expect(meta).toBe('index, follow');
  } else {
    expect(robots).toContain('Disallow: /');
    expect(meta).toContain('noindex');
  }
});

test('structured data uses only supplied business details', async ({ page }) => {
  await page.goto('/');
  const org = JSON.parse(await page.locator('script[type="application/ld+json"]').first().textContent() ?? '{}');
  expect(org['@type']).toBe('LocalBusiness');
  expect(org.telephone).toBe('+254722470949');
  expect(org.address.addressLocality).toBe('Nairobi');
  for (const banned of ['aggregateRating', 'review', 'openingHours', 'openingHoursSpecification', 'geo']) expect(org[banned]).toBeUndefined();
  await page.goto('/services/solar-pv/');
  const types = (await page.locator('script[type="application/ld+json"]').allTextContents()).map((s) => JSON.parse(s)['@type']);
  expect(types).toEqual(expect.arrayContaining(['LocalBusiness', 'Service', 'BreadcrumbList']));
});

test('security headers are configured', async ({ request }) => {
  const h = (await request.get('/')).headers();
  expect(h['content-security-policy']).toContain("default-src 'self'");
  expect(h['content-security-policy']).toContain("frame-ancestors 'none'");
  expect(h['x-content-type-options']).toBe('nosniff');
  expect(h['referrer-policy']).toBe('strict-origin-when-cross-origin');
  expect(h['strict-transport-security']).toContain('max-age=');
});
