import { test, expect } from '@playwright/test';
import { open } from './site';

/** Visual regression against approved snapshots. Update deliberately with: npx playwright test visual --update-snapshots */
const freeze = async (page: import('@playwright/test').Page) =>
  page.evaluate(() => document.getAnimations().forEach((a) => { try { a.currentTime = 0; a.pause(); } catch { /* ignore */ } }));

test('homepage hero', async ({ page }) => {
  await open(page, '/');
  await page.waitForTimeout(1500);
  await freeze(page);
  await expect(page).toHaveScreenshot('home-hero.png');
});

for (const path of ['/services/', '/services/generators/', '/request-quote/', '/about/']) {
  test(`page top ${path}`, async ({ page }) => {
    await page.goto(path);
    await page.waitForTimeout(1500);
    await freeze(page);
    await expect(page).toHaveScreenshot(`${path.replace(/\//g, '_') || 'home'}.png`);
  });
}
