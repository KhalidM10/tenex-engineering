# Performance report

Lighthouse 12, simulated mobile (slow 4G, 4× CPU slowdown) and desktop presets, served with gzip like production (`tools/serve.py`). These are **lab** measurements on a cloud machine. The Core Web Vitals targets in the brief are field targets (75th percentile of real visitors), which can only be measured after launch.

## Before and after

| Homepage | Before (approved demo) | After |
|---|---|---|
| Page weight, first load | 855 KB (345 KB gzipped), one file | 167 KB transferred in total |
| Mobile performance | 67 | 99 |
| Mobile Largest Contentful Paint | 5.2 s | 1.8 s (staging) / 1.6 s (production build) |
| Mobile Total Blocking Time | 120 ms | 60 ms |
| Desktop performance | 96 | 100 |
| Cumulative Layout Shift | 0 (mobile), 0.078 (desktop) | 0 / 0 |

Other pages (production build or staging, mobile):

| Page | Performance | LCP | Transfer |
|---|---|---|---|
| Generators service page | 100 | 1.7 s | 96 KB |
| Request a quote | 100 | 1.7 s | 87 KB |

Production build homepage, mobile: performance 99, accessibility 100, best practices 100, SEO 100. Desktop: 100 / 100 / 100 / 100.

(Staging builds score 66 for SEO only because they deliberately tell search engines not to index them.)

## What changed

1. **Drawings load on demand.** Each illustration below the fold is a small SVG file under `/art/`, referenced with `<use>` and fetched when it is within 1.5 screen heights of view. The hero and loader drawings stay inline so the opening is instant. Files are cached across pages.
2. **Fonts and styles are separate, cacheable files** instead of base64 inside the HTML; fonts are preloaded.
3. **One stylesheet per page type**, hashed and cached for a year.
4. **Long-term caching** headers for fonts and hashed assets; shorter, revalidated caching for scripts and drawings.
5. The homepage loader and every approved animation are unchanged.

## Animation lifecycle

- The homepage scroll scenes compute only while on screen (`see()` check in `home.js`).
- Inner pages use IntersectionObserver and a single passive, rAF-throttled scroll listener, only on pages with a scroll-linked signature.
- Reduced motion turns all of it off.

Known remaining item: the homepage's main animation loop keeps running every frame even when nothing on screen is moving. CPU cost measured as low (TBT 60 ms), so it was left unchanged to avoid touching the approved motion; pausing it when idle is a safe later improvement.

## Not yet measured

- Real devices on Kenyan mobile networks
- Field data (Chrome UX Report / Search Console Core Web Vitals) after launch
- Cloudflare's own compression (Brotli) and edge caching, which should be at least as good as these gzip figures
