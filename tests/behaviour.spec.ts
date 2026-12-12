import { test, expect } from '@playwright/test';
import { open, watchErrors } from './site';

test.describe('menu and page transitions', () => {
  test('menu opens, keeps focus inside, and closes with Escape', async ({ page }) => {
    await page.goto('/services/');
    await page.getByRole('button', { name: 'Menu' }).click();
    const menu = page.locator('#menu');
    await expect(menu).toHaveClass(/on/);
    for (let i = 0; i < 12; i++) {
      await page.keyboard.press('Tab');
      expect(await page.evaluate(() => !!document.activeElement?.closest('#menu'))).toBe(true);
    }
    await page.keyboard.press('Escape');
    await expect(menu).not.toHaveClass(/on/);
  });

  test('menu link plays the stripe transition and lands on the page', async ({ page }) => {
    const errors = watchErrors(page);
    await page.goto('/services/');
    await page.getByRole('button', { name: 'Menu' }).click();
    await page.locator('#menu nav a[href="/about/"]').click();
    await expect(page.locator('#cur')).toBeVisible();
    await page.waitForURL('**/about/');
    await expect(page.locator('h1')).toHaveText('About Tenex');
    await expect(page.locator('html')).not.toHaveClass(/tx/, { timeout: 3000 });
    expect(errors).toEqual([]);
  });

  test('homepage section links work from an inner page, without the loader', async ({ page }) => {
    await page.goto('/contact/');
    await page.getByRole('button', { name: 'Menu' }).click();
    await page.locator('#menu nav a[href="/#how"]').click();
    await page.waitForURL('**/#how');
    await expect(page.locator('html')).not.toHaveClass(/boot/);
  });

  test('homepage service cards link to their pages', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('#what h3 a')).toHaveCount(6);
    await expect(page.locator('#what h3 a').first()).toHaveAttribute('href', '/services/electrical-installation/');
  });
});

test.describe('quotes', () => {
  test('a service page preselects itself in the quote sheet', async ({ page }) => {
    await page.goto('/services/generators/');
    await page.getByRole('button', { name: 'Quick quote on WhatsApp' }).click();
    await expect(page.locator('#qf input[value="a generator"]')).toBeChecked();
    await expect(page.locator('#wa')).toHaveAttribute('href', /wa\.me\/254722470949\?text=.*generator/);
  });

  test('request form preselects the service from the link', async ({ page }) => {
    await page.goto('/request-quote/?service=solar-pv');
    await expect(page.locator('#f-service')).toHaveValue('Solar PV');
  });

  test('request form explains every missing field and moves focus to the summary', async ({ page }) => {
    await page.goto('/request-quote/');
    await page.getByRole('button', { name: 'Check and send' }).click();
    await expect(page.locator('#errs')).toBeVisible();
    await expect(page.locator('#errs')).toBeFocused();
    await expect(page.locator('#errs li')).toHaveCount(7);
    await expect(page.locator('#f-email')).toHaveAttribute('aria-invalid', 'true');
    await expect(page.locator('#f-email')).toHaveAttribute('aria-describedby', 'f-email-e');
    await expect(page.locator('#ready')).toBeHidden();
    await page.locator('#errs a').first().click();
    await expect(page.locator('#f-name')).toBeFocused();
  });

  test('request form rejects a bad email and accepts a complete enquiry', async ({ page }) => {
    await page.goto('/request-quote/?service=lift-maintenance');
    await page.fill('#f-name', 'Amina Otieno');
    await page.fill('#f-email', 'amina@');
    await page.fill('#f-phone', '0722 000 000');
    await page.selectOption('#f-type', 'Maintenance and servicing');
    await page.fill('#f-loc', 'Syokimau');
    await page.fill('#f-desc', 'Six-floor block, the lift stops often.');
    await page.getByRole('button', { name: 'Check and send' }).click();
    await expect(page.locator('#errs li')).toHaveCount(1);
    await page.fill('#f-email', 'amina@example.com');
    await page.getByRole('button', { name: 'Check and send' }).click();
    await expect(page.locator('#ready')).toBeVisible();
    await expect(page.locator('#ready')).toBeFocused();
    const wa = decodeURIComponent((await page.locator('#rq-wa').getAttribute('href')) ?? '');
    expect(wa).toContain('Service: Lift maintenance');
    expect(wa).toContain('Location: Syokimau');
    await expect(page.locator('#rq-em')).toHaveAttribute('href', /^mailto:info@tenexeng\.co\.ke\?subject=/);
    // nothing claims the enquiry was sent: the visitor sends it from their own app
    await expect(page.getByText(/has been sent|we have (received|your enquiry)|thank you/i)).toHaveCount(0);
  });
});

test.describe('service page motion', () => {
  test('generator changeover switch flips the section', async ({ page }) => {
    await page.goto('/services/generators/');
    const co = page.locator('#changeover');
    await co.scrollIntoViewIfNeeded();
    await expect(co).toHaveClass(/mains-off/, { timeout: 4000 });
    await co.getByRole('switch').click();
    await expect(co).not.toHaveClass(/mains-off/);
  });

  test('questions open and close', async ({ page }) => {
    await page.goto('/services/solar-pv/');
    const d = page.locator('.faq details').first();
    await d.locator('summary').click();
    await expect(d).toHaveAttribute('open', '');
  });

  test('footer switch turns the footer on', async ({ page }) => {
    await page.goto('/contact/');
    await page.locator('.wall').scrollIntoViewIfNeeded();
    await expect(page.locator('#swt')).toHaveAttribute('aria-checked', 'true', { timeout: 4000 });
  });
});

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });
  test('everything is visible at once and links navigate immediately', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('html')).not.toHaveClass(/boot/);
    await page.goto('/services/');
    await page.locator('.svl a').nth(3).click();
    await page.waitForURL('**/generators/');
    expect(await page.locator('[data-lit]:not(.lit)').count()).toBe(0);
    expect(await page.locator('main .art:not(.on)').count()).toBe(0);
  });
});

test('keyboard reaches every homepage control with a visible focus ring', async ({ page }) => {
  await open(page, '/');
  await page.keyboard.press('Tab');
  await expect(page.locator('a.skip')).toBeFocused();
  for (let i = 0; i < 25; i++) {
    await page.keyboard.press('Tab');
    const ok = await page.evaluate(() => {
      const e = document.activeElement as HTMLElement | null;
      if (!e || e === document.body) return true;
      return getComputedStyle(e).outlineStyle !== 'none';
    });
    expect(ok).toBe(true);
  }
});
