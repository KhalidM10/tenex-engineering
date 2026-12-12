import { test, expect } from '@playwright/test';
import { PAGES } from './site';

test('no broken internal links or assets', async ({ page, request }) => {
  const seen = new Set<string>(), broken: string[] = [];
  for (const path of [...PAGES, '/no-such-page/']) {
    await page.goto(path);
    const refs = await page.evaluate(() => [...document.querySelectorAll('[href],[src],use[data-href]')]
      .map((e) => e.getAttribute('href') || e.getAttribute('src') || e.getAttribute('data-href') || ''));
    for (const r of refs) {
      if (!r.startsWith('/') || r.startsWith('//')) continue;
      const u = r.split('#')[0];
      if (!u || seen.has(u)) continue;
      seen.add(u);
      const res = await request.get(u);
      if (res.status() !== 200) broken.push(`${path} -> ${u} (${res.status()})`);
    }
  }
  expect(broken).toEqual([]);
  expect(seen.size).toBeGreaterThan(30);
});
