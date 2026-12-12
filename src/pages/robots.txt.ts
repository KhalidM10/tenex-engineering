import type { APIRoute } from 'astro';
import { isProduction } from '../lib/seo';
/** Production allows crawling and points at the sitemap; every other build blocks it. */
export const GET: APIRoute = ({ site }) => new Response(
  isProduction ? `User-agent: *\nAllow: /\n\nSitemap: ${new URL('/sitemap-index.xml', site)}\n` : 'User-agent: *\nDisallow: /\n',
  { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
