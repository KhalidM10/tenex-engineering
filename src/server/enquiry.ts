/**
 * Quote enquiry handler. Framework-free so it can be unit tested; functions/api/enquiry.ts wires it
 * to Cloudflare Pages Functions. Secrets come only from the environment and never reach the browser.
 *
 * Flow: method/origin/size checks -> parse -> honeypot + timing -> validate -> rate limit ->
 * duplicate check -> Turnstile -> email Tenex (must succeed) -> acknowledge customer (best effort) -> reference.
 * Nothing reports success unless Tenex's notification email was accepted by the provider.
 */

export interface Env {
  TURNSTILE_SECRET?: string;
  RESEND_API_KEY?: string;
  ENQUIRY_TO?: string;            // where enquiries go, e.g. info@tenexeng.co.ke
  ENQUIRY_FROM?: string;          // verified sender, e.g. "Tenex Engineering <enquiries@tenexeng.co.ke>"
  SITE_ORIGIN?: string;           // e.g. https://tenexeng.co.ke; requests from other origins are refused
  ENQUIRY_KV?: KVLike;            // rate limit and duplicate store (Cloudflare KV)
}
export interface KVLike {
  get(key: string): Promise<string | null>;
  put(key: string, value: string, opts?: { expirationTtl?: number }): Promise<void>;
}
export type Fetch = (url: string, init: RequestInit) => Promise<Response>;

export const SERVICES = ['Electrical installation', 'Lift procurement and installation', 'Lift maintenance', 'Generators', 'Solar PV', 'Solar water heating', 'Other electrical engineering'] as const;
export const TYPES = ['New installation', 'Maintenance and servicing', 'Engineering upgrade', 'Equipment replacement', 'Site assessment', 'Tender or procurement enquiry', 'General technical consultation'] as const;
export const CONTACT = ['', 'Phone', 'Email', 'WhatsApp'] as const;

export interface Enquiry {
  name: string; email: string; phone: string; company: string; service: string; type: string;
  location: string; description: string; contact: string;
}

const LIMITS: Record<keyof Enquiry, number> = { name: 100, email: 160, phone: 30, company: 120, service: 60, type: 60, location: 120, description: 3000, contact: 20 };
const MAX_BODY = 16_000;
const RATE = { max: 5, windowSeconds: 3600 };
const MIN_FILL_MS = 3000;

/** Removes control characters (keeps newlines in the description) and trims. */
export const clean = (v: unknown, multiline = false): string =>
  String(v ?? '').replace(multiline ? /[\u0000-\u0009\u000b-\u001f\u007f]/g : /[\u0000-\u001f\u007f]/g, '').trim();

export function validate(raw: Record<string, unknown>): { data: Enquiry; errors: Partial<Record<keyof Enquiry, string>> } {
  const data = {} as Enquiry;
  for (const k of Object.keys(LIMITS) as (keyof Enquiry)[]) data[k] = clean(raw[k], k === 'description').slice(0, LIMITS[k] + 1);
  const e: Partial<Record<keyof Enquiry, string>> = {};
  for (const k of Object.keys(LIMITS) as (keyof Enquiry)[]) if (data[k].length > LIMITS[k]) e[k] = 'This is too long.';
  if (data.name.length < 2) e.name = 'Enter your full name.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(data.email)) e.email = 'Enter an email address like name@example.com.';
  if (data.phone.replace(/\D/g, '').length < 9 || /[^\d\s+()-]/.test(data.phone)) e.phone = 'Enter a phone number we can call.';
  if (!(SERVICES as readonly string[]).includes(data.service)) e.service = 'Choose the service you need.';
  if (!(TYPES as readonly string[]).includes(data.type)) e.type = 'Choose the type of enquiry.';
  if (data.location.length < 2) e.location = 'Tell us where the building is.';
  if (data.description.length < 10) e.description = 'Tell us a little about the job (at least 10 characters).';
  if (!(CONTACT as readonly string[]).includes(data.contact)) e.contact = 'Choose phone, email or WhatsApp.';
  return { data, errors: e };
}

const ALPHABET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
export function makeReference(now = new Date(), rand: (n: number) => Uint8Array = (n) => crypto.getRandomValues(new Uint8Array(n))): string {
  const d = now.toISOString().slice(2, 10).replace(/-/g, '');
  return `TNX-${d}-${[...rand(5)].map((b) => ALPHABET[b % 32]).join('')}`;
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

export function buildEmails(q: Enquiry, ref: string, env: Required<Pick<Env, 'ENQUIRY_TO' | 'ENQUIRY_FROM'>>) {
  const rows: [string, string][] = [['Reference', ref], ['Name', q.name], ['Email', q.email], ['Phone', q.phone], ['Company', q.company || '—'], ['Service', q.service], ['Enquiry type', q.type], ['Location', q.location], ['Reply by', q.contact || 'Not specified']];
  const table = rows.map(([k, v]) => `<tr><th align="left" style="padding:4px 12px 4px 0">${esc(k)}</th><td style="padding:4px 0">${esc(v)}</td></tr>`).join('');
  const toCompany = {
    from: env.ENQUIRY_FROM, to: [env.ENQUIRY_TO], reply_to: q.email,
    subject: `Quote request ${ref}: ${q.service}, ${q.location}`.slice(0, 180),
    html: `<h2 style="font-family:sans-serif">New quote request</h2><table style="font-family:sans-serif;font-size:14px">${table}</table><h3 style="font-family:sans-serif">About the job</h3><p style="font-family:sans-serif;white-space:pre-wrap">${esc(q.description)}</p>`,
    text: rows.map(([k, v]) => `${k}: ${v}`).join('\n') + `\n\nAbout the job:\n${q.description}`,
  };
  const toCustomer = {
    from: env.ENQUIRY_FROM, to: [q.email], reply_to: env.ENQUIRY_TO,
    subject: `We received your quote request (${ref})`,
    html: `<p style="font-family:sans-serif">Hello ${esc(q.name)},</p><p style="font-family:sans-serif">Thank you for contacting Tenex Engineering about <strong>${esc(q.service.toLowerCase())}</strong>. Your reference is <strong>${esc(ref)}</strong>. We will reply using the details you gave us.</p><p style="font-family:sans-serif">If anything changes, reply to this email and quote your reference.</p><p style="font-family:sans-serif">Tenex Engineering Limited</p>`,
    text: `Hello ${q.name},\n\nThank you for contacting Tenex Engineering about ${q.service.toLowerCase()}. Your reference is ${ref}. We will reply using the details you gave us.\n\nIf anything changes, reply to this email and quote your reference.\n\nTenex Engineering Limited`,
  };
  return { toCompany, toCustomer };
}

const json = (status: number, body: unknown, extra: Record<string, string> = {}) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...extra } });

async function sha256(s: string) {
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');
}

/** Logs carry no personal data: only an outcome and, where one exists, the reference. */
const log = (outcome: string, ref = '') => console.log(JSON.stringify({ at: 'enquiry', outcome, ref }));

export async function handle(req: Request, env: Env, deps: { fetch?: Fetch; now?: () => Date } = {}): Promise<Response> {
  const f = deps.fetch ?? ((u, i) => fetch(u, i));
  const now = deps.now ?? (() => new Date());
  if (req.method !== 'POST') return json(405, { ok: false, error: 'method' }, { Allow: 'POST' });
  const origin = req.headers.get('Origin');
  if (env.SITE_ORIGIN && origin && origin !== env.SITE_ORIGIN) { log('bad-origin'); return json(403, { ok: false, error: 'origin' }); }
  if (!(req.headers.get('Content-Type') ?? '').includes('application/json')) return json(415, { ok: false, error: 'type' });
  if (Number(req.headers.get('Content-Length') ?? 0) > MAX_BODY) return json(413, { ok: false, error: 'size' });
  if (!env.TURNSTILE_SECRET || !env.RESEND_API_KEY || !env.ENQUIRY_TO || !env.ENQUIRY_FROM) { log('not-configured'); return json(503, { ok: false, error: 'unavailable' }); }

  let raw: Record<string, unknown>;
  try {
    const text = await req.text();
    if (text.length > MAX_BODY) return json(413, { ok: false, error: 'size' });
    raw = JSON.parse(text);
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) throw new Error('shape');
  } catch { return json(400, { ok: false, error: 'invalid' }); }

  // bots: a hidden field people never fill, and a form sent faster than a person could fill it
  const started = Number(raw.started);
  if (clean(raw.website) !== '' || !Number.isFinite(started) || now().getTime() - started < MIN_FILL_MS) { log('trap'); return json(400, { ok: false, error: 'invalid' }); }

  const { data, errors } = validate(raw);
  if (Object.keys(errors).length) return json(422, { ok: false, error: 'fields', fields: errors });

  const ip = req.headers.get('CF-Connecting-IP') ?? 'unknown';
  const kv = env.ENQUIRY_KV;
  if (kv) {
    const key = `rate:${await sha256(ip)}`;
    const n = Number((await kv.get(key)) ?? 0);
    if (n >= RATE.max) { log('rate-limited'); return json(429, { ok: false, error: 'rate' }, { 'Retry-After': String(RATE.windowSeconds) }); }
    await kv.put(key, String(n + 1), { expirationTtl: RATE.windowSeconds });
  }

  // the browser sends one id per enquiry; a repeat returns the first reference instead of a second email
  const idem = clean(raw.idempotency).slice(0, 64);
  const dupKey = idem ? `dup:${await sha256(idem)}` : '';
  if (kv && dupKey) { const prev = await kv.get(dupKey); if (prev) { log('duplicate', prev); return json(200, { ok: true, reference: prev, duplicate: true }); } }

  const token = clean(raw.turnstile).slice(0, 2048);
  const form = new FormData();
  form.append('secret', env.TURNSTILE_SECRET); form.append('response', token); if (ip !== 'unknown') form.append('remoteip', ip);
  try {
    const v = await (await f('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body: form })).json() as { success?: boolean };
    if (!v.success) { log('turnstile-failed'); return json(403, { ok: false, error: 'challenge' }); }
  } catch { log('turnstile-unreachable'); return json(502, { ok: false, error: 'unavailable' }); }

  const ref = makeReference(now());
  const mails = buildEmails(data, ref, { ENQUIRY_TO: env.ENQUIRY_TO, ENQUIRY_FROM: env.ENQUIRY_FROM });
  const send = (body: unknown) => f('https://api.resend.com/emails', { method: 'POST', headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' }, body: JSON.stringify(body) });

  try {
    const r = await send(mails.toCompany);
    if (!r.ok) { log(`notify-failed-${r.status}`, ref); return json(502, { ok: false, error: 'delivery' }); }
  } catch { log('notify-unreachable', ref); return json(502, { ok: false, error: 'delivery' }); }

  if (kv && dupKey) await kv.put(dupKey, ref, { expirationTtl: 1800 });
  let acknowledged = false;
  try { acknowledged = (await send(mails.toCustomer)).ok; } catch { acknowledged = false; }
  log(acknowledged ? 'sent' : 'sent-no-ack', ref);
  return json(200, { ok: true, reference: ref, acknowledged });
}
