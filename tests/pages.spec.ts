import { test, expect } from '@playwright/test';
import { PAGES, watchErrors, open } from './site';

test.describe('every page', () => {
  for (const path of PAGES) {
    test(`${path} loads with its own metadata and no errors`, async ({ page }) => {
      const errors = watchErrors(page);
      const res = await page.goto(path);
      expect(res?.status()).toBe(200);
      await expect(page.locator('h1')).toHaveCount(1);
      const title = await page.title();
      expect(title.length).toBeGreaterThan(10);
      expect(title).toContain('Tenex');
      const desc = await page.locator('meta[name=description]').getAttribute('content');
      expect(desc && desc.length).toBeGreaterThan(50);
      expect(await page.locator('link[rel=canonical]').getAttribute('href')).toBe(new URL(path, 'https://tenexeng.co.ke').href);
      expect(await page.locator('meta[property="og:image"]').getAttribute('content')).toContain('/og/tenex.png');
      for (const s of await page.locator('script[type="application/ld+json"]').allTextContents()) {
        const j = JSON.parse(s);
        expect(j['@context']).toBe('https://schema.org');
        expect(j['@type']).toBeTruthy();
      }
      await expect(page.locator('a.skip')).toHaveAttribute('href', '#main');
      await expect(page.locator('#main')).toHaveCount(1);
      await page.waitForTimeout(path === '/' ? 5500 : 500);
      expect(errors).toEqual([]);
    });
  }

  test('titles and descriptions are unique', async ({ page }) => {
    const titles = new Set<string>(), descs = new Set<string>();
    for (const path of PAGES) {
      await page.goto(path);
      titles.add(await page.title());
      descs.add((await page.locator('meta[name=description]').getAttribute('content')) ?? '');
    }
    expect(titles.size).toBe(PAGES.length);
    expect(descs.size).toBe(PAGES.length);
  });

  test('unknown addresses get the 404 page with a 404 status', async ({ page }) => {
    const res = await page.goto('/no-such-page/');
    expect(res?.status()).toBe(404);
    await expect(page.locator('h1')).toContainText('not wired up');
    await expect(page.locator('meta[name=robots]')).toHaveAttribute('content', /noindex/);
  });

  test('project pages are not published', async ({ request }) => {
    expect((await request.get('/projects/')).status()).toBe(404);
  });

  test('the homepage keeps its loader and hero', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('html')).toHaveClass(/boot/);
    await open(page, '/');
    await expect(page.locator('#fig .art')).toHaveClass(/on/);
  });
});
