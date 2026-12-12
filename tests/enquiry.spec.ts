/** Unit tests for the quote backend (src/server/enquiry.ts), with stand-ins for Turnstile, email and KV. */
import { test, expect } from '@playwright/test';
import { handle, validate, makeReference, buildEmails, type Env, type KVLike } from '../src/server/enquiry';

test.beforeEach(async ({}, info) => { test.skip(info.project.name !== 'desktop', 'server tests run once'); });

const NOW = new Date('2026-12-12T10:00:00Z');
const good = { name: 'Amina Otieno', email: 'amina@example.com', phone: '0722 000 000', company: '', service: 'Lift maintenance', type: 'Maintenance and servicing', location: 'Syokimau', description: 'Six-floor block, the lift stops often.', contact: 'Phone', website: '', started: NOW.getTime() - 60_000, idempotency: 'abc-123', turnstile: 'token' };

class MemKV implements KVLike { m = new Map<string, string>(); async get(k: string) { return this.m.get(k) ?? null; } async put(k: string, v: string) { this.m.set(k, v); } }
const env = (kv = new MemKV()): Env => ({ TURNSTILE_SECRET: 's', RESEND_API_KEY: 'k', ENQUIRY_TO: 'info@tenexeng.co.ke', ENQUIRY_FROM: 'Tenex <enquiries@tenexeng.co.ke>', SITE_ORIGIN: 'https://tenexeng.co.ke', ENQUIRY_KV: kv });

function fakeFetch(opts: { turnstile?: boolean; mail?: number[]; throwMail?: boolean } = {}) {
  const mailStatus = [...(opts.mail ?? [200, 200])];
  const calls: { url: string; body: any }[] = [];
  const fn = async (url: string, init: RequestInit) => {
    if (url.includes('turnstile')) { calls.push({ url, body: null }); return new Response(JSON.stringify({ success: opts.turnstile ?? true })); }
    if (opts.throwMail) throw new Error('down');
    calls.push({ url, body: JSON.parse(String(init.body)) });
    return new Response('{}', { status: mailStatus.shift() ?? 200 });
  };
  return { fn, calls };
}
const req = (body: unknown, headers: Record<string, string> = {}) => new Request('https://tenexeng.co.ke/api/enquiry', {
  method: 'POST', headers: { 'Content-Type': 'application/json', Origin: 'https://tenexeng.co.ke', 'CF-Connecting-IP': '203.0.113.9', ...headers }, body: typeof body === 'string' ? body : JSON.stringify(body) });
const call = async (r: Request, e = env(), f = fakeFetch()) => { const res = await handle(r, e, { fetch: f.fn, now: () => NOW }); return { res, body: await res.json(), calls: f.calls }; };

test('a valid enquiry emails Tenex, acknowledges the customer and returns a reference', async () => {
  const { res, body, calls } = await call(req(good));
  expect(res.status).toBe(200);
  expect(body).toMatchObject({ ok: true, acknowledged: true });
  expect(body.reference).toMatch(/^TNX-261212-[2-9A-HJ-NP-Z]{5}$/);
  const mails = calls.filter((c) => c.url.includes('resend'));
  expect(mails).toHaveLength(2);
  expect(mails[0].body.to).toEqual(['info@tenexeng.co.ke']);
  expect(mails[0].body.reply_to).toBe('amina@example.com');
  expect(mails[1].body.to).toEqual(['amina@example.com']);
  expect(mails[0].body.subject).toContain(body.reference);
});

test('never reports success if Tenex was not notified', async () => {
  for (const f of [fakeFetch({ mail: [500] }), fakeFetch({ throwMail: true })]) {
    const { res, body } = await call(req(good), env(), f);
    expect(res.status).toBe(502);
    expect(body).toEqual({ ok: false, error: 'delivery' });
  }
});

test('a failed acknowledgement still succeeds, and says so', async () => {
  const { body } = await call(req(good), env(), fakeFetch({ mail: [200, 500] }));
  expect(body).toMatchObject({ ok: true, acknowledged: false });
});

test('field errors come back per field, server-side', async () => {
  const { res, body } = await call(req({ ...good, email: 'nope', service: 'Plumbing', description: 'short' }));
  expect(res.status).toBe(422);
  expect(Object.keys(body.fields).sort()).toEqual(['description', 'email', 'service']);
});

test('spam traps: honeypot, too-fast submissions and failed Turnstile are refused', async () => {
  expect((await call(req({ ...good, website: 'http://spam' }))).res.status).toBe(400);
  expect((await call(req({ ...good, started: NOW.getTime() - 500 }))).res.status).toBe(400);
  const t = await call(req(good), env(), fakeFetch({ turnstile: false }));
  expect(t.res.status).toBe(403);
  expect(t.calls.some((c) => c.url.includes('resend'))).toBe(false);
});

test('rate limit: the sixth enquiry in an hour from one connection is refused', async () => {
  const kv = new MemKV();
  for (let i = 0; i < 5; i++) expect((await call(req({ ...good, idempotency: `id-${i}` }), env(kv))).res.status).toBe(200);
  const r = await call(req({ ...good, idempotency: 'id-6' }), env(kv));
  expect(r.res.status).toBe(429);
  expect(r.res.headers.get('Retry-After')).toBe('3600');
  expect([...kv.m.keys()].some((k) => k.includes('203.0.113.9'))).toBe(false); // the IP is stored only as a hash
});

test('a repeated submission returns the first reference without sending again', async () => {
  const kv = new MemKV();
  const a = await call(req(good), env(kv));
  const f = fakeFetch();
  const b = await call(req(good), env(kv), f);
  expect(b.body).toMatchObject({ ok: true, reference: a.body.reference, duplicate: true });
  expect(f.calls).toHaveLength(0);
});

test('request checks: method, origin, content type, size, JSON shape, configuration', async () => {
  expect((await handle(new Request('https://x/api/enquiry'), env())).status).toBe(405);
  expect((await call(req(good, { Origin: 'https://evil.example' }))).res.status).toBe(403);
  expect((await call(req(good, { 'Content-Type': 'text/plain' }))).res.status).toBe(415);
  expect((await call(req({ ...good, description: 'x'.repeat(20_000) }))).res.status).toBe(413);
  expect((await call(req('not json'))).res.status).toBe(400);
  expect((await call(req('[1,2]'))).res.status).toBe(400);
  const { res } = await call(req(good), { ...env(), RESEND_API_KEY: undefined });
  expect(res.status).toBe(503);
});

test('email content is escaped and logs carry no personal data', async () => {
  const logs: string[] = [];
  const orig = console.log; console.log = (s: string) => logs.push(s);
  const { calls } = await call(req({ ...good, name: 'Amina <script>alert(1)</script>', description: 'Job <img src=x onerror=alert(1)> details' }));
  console.log = orig;
  const html = calls.find((c) => c.url.includes('resend'))!.body.html as string;
  expect(html).not.toContain('<script>');
  expect(html).not.toContain('<img');
  expect(html).toContain('&lt;script&gt;');
  expect(logs.join('\n')).not.toMatch(/Amina|example\.com|0722|Syokimau/);
});

test('validation helpers', () => {
  expect(validate({ ...good, name: '  A\u0000mina\u0007  ' }).data.name).toBe('Amina');
  expect(validate({ ...good, phone: '0722; DROP TABLE' }).errors.phone).toBeTruthy();
  expect(makeReference(NOW, () => new Uint8Array([0, 1, 2, 3, 31]))).toBe('TNX-261212-2345Z');
  const m = buildEmails(validate(good).data, 'TNX-1', { ENQUIRY_TO: 't@x', ENQUIRY_FROM: 'f@x' });
  expect(m.toCustomer.text).toContain('TNX-1');
});
