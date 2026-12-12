import { test, expect } from '@playwright/test';
import { PAGES } from './site';

const WIDTHS = [320, 360, 390, 430, 768, 1024, 1280, 1440, 1920];
test.describe.configure({ mode: 'parallel' });
for (const w of WIDTHS) {
  test(`no sideways scrolling or clipped headings at ${w}px`, async ({ browser }) => {
    const page = await browser.newPage({ viewport: { width: w, height: 800 } });
    for (const path of PAGES) {
      await page.goto(path);
      const r = await page.evaluate(() => ({
        overflow: document.documentElement.scrollWidth - innerWidth,
        clipped: [...document.querySelectorAll('main h1, main h2, main h3')]
          .filter((e) => (e as HTMLElement).offsetParent && !e.closest('.vh') && e.scrollWidth - e.clientWidth > 2)
          .map((e) => e.textContent?.trim().slice(0, 30)),
      }));
      expect(r.overflow, path).toBeLessThanOrEqual(0);
      expect(r.clipped, path).toEqual([]);
    }
    await page.close();
  });
}
