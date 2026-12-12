import type { Page } from '@playwright/test';

export const PAGES = [
  '/', '/about/', '/services/',
  '/services/electrical-installation/', '/services/lift-installation/', '/services/lift-maintenance/',
  '/services/generators/', '/services/solar-pv/', '/services/solar-water-heating/', '/services/electrical-engineering/',
  '/contact/', '/request-quote/', '/privacy-policy/', '/terms-of-use/',
];
export const INNER = PAGES.filter((p) => p !== '/');

/** Collects console errors and uncaught exceptions for the page's lifetime. */
export function watchErrors(page: Page) {
  const errors: string[] = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push(String(e)));
  return errors;
}

/** Opens a page and waits for the homepage loader if needed. */
export async function open(page: Page, path: string) {
  await page.goto(path);
  if (path === '/') await page.waitForFunction(() => !document.documentElement.classList.contains('boot'), null, { timeout: 15_000 });
}

/** Scrolls through the page so every reveal and lazy drawing has run, then waits for animations to settle. */
export async function scrollThrough(page: Page) {
  const h = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < h; y += 600) { await page.evaluate((v) => scrollTo(0, v), y); await page.waitForTimeout(40); }
  await page.waitForTimeout(1500);
}
