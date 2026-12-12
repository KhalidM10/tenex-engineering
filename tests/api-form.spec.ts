/** The request-quote form with the server endpoint switched on. /api/enquiry and Turnstile are stood in. */
import { test, expect, type Page } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4175' });

async function setup(page: Page, reply: { status: number; body: unknown } | 'offline') {
  const calls: any[] = [];
  await page.route('https://challenges.cloudflare.com/**', (r) => r.fulfill({ contentType: 'text/javascript', body: '' }));
  await page.route('**/api/enquiry', async (r) => {
    calls.push(JSON.parse(r.request().postData() ?? '{}'));
    if (reply === 'offline') return r.abort('internetdisconnected');
    await new Promise((res) => setTimeout(res, 300));
    await r.fulfill({ status: reply.status, contentType: 'application/json', body: JSON.stringify(reply.body) });
  });
  await page.goto('/request-quote/?service=generators');
  // what the Turnstile widget would add after a successful check
  await page.evaluate(() => { const i = document.createElement('input'); i.type = 'hidden'; i.name = 'cf-turnstile-response'; i.value = 'test-token'; document.querySelector('.cf-turnstile')!.append(i); });
  await page.fill('#f-name', 'Amina Otieno'); await page.fill('#f-email', 'amina@example.com'); await page.fill('#f-phone', '0722 000 000');
  await page.selectOption('#f-type', 'New installation'); await page.fill('#f-loc', 'Syokimau'); await page.fill('#f-desc', 'Office block needs a standby generator.');
  return calls;
}

test('sends to the server, prevents double submission, and shows the reference', async ({ page }) => {
  const calls = await setup(page, { status: 200, body: { ok: true, reference: 'TNX-261212-ABCDE', acknowledged: true } });
  const btn = page.getByRole('button', { name: 'Send enquiry' });
  await btn.click();
  await expect(btn).toBeDisabled();
  await expect(page.locator('#status')).toHaveText(/Sending/);
  await btn.click({ force: true }).catch(() => {});
  await expect(page.locator('#done')).toBeVisible();
  await expect(page.locator('#ref')).toHaveText('TNX-261212-ABCDE');
  await expect(page.locator('#done')).toBeFocused();
  expect(calls).toHaveLength(1);
  expect(calls[0]).toMatchObject({ service: 'Generators', turnstile: 'test-token', website: '' });
  expect(typeof calls[0].idempotency).toBe('string');
});

test('server field errors are shown on the fields', async ({ page }) => {
  await setup(page, { status: 422, body: { ok: false, error: 'fields', fields: { email: 'Enter an email address like name@example.com.' } } });
  await page.getByRole('button', { name: 'Send enquiry' }).click();
  await expect(page.locator('#errs')).toBeVisible();
  await expect(page.locator('#f-email')).toHaveAttribute('aria-invalid', 'true');
  await expect(page.locator('#done')).toBeHidden();
});

for (const [name, reply, text] of [
  ['delivery failure', { status: 502, body: { ok: false, error: 'delivery' } }, /could not be delivered/],
  ['rate limit', { status: 429, body: { ok: false, error: 'rate' } }, /Too many/],
  ['offline', 'offline', /offline/],
] as const) {
  test(`${name}: says nothing was sent and offers WhatsApp and email`, async ({ page }) => {
    await setup(page, reply as any);
    await page.getByRole('button', { name: 'Send enquiry' }).click();
    await expect(page.locator('#status')).toHaveText(text);
    await expect(page.locator('#ready')).toBeVisible();
    await expect(page.locator('#done')).toBeHidden();
    await expect(page.getByRole('button', { name: 'Send enquiry' })).toBeEnabled();
  });
}

test('the switched-on build allows Turnstile in its security policy', async ({ request }) => {
  const csp = (await request.get('/request-quote/')).headers()['content-security-policy'];
  expect(csp).toContain('https://challenges.cloudflare.com');
});
