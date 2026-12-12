# Accessibility report

Target: WCAG 2.2 level AA. Automated checks pass; manual screen-reader testing by a person is still needed before claiming conformance.

## Results

| Check | Result |
|---|---|
| axe-core 4 (WCAG 2.0/2.1/2.2 A + AA + best practice), all 14 pages, phone and desktop | **0 violations** (was 2 on the approved homepage) |
| Lighthouse accessibility, production build | 100 (homepage), 100 (service and quote pages) |
| Keyboard: Tab through every control on the homepage at 390 and 1024 px | All reachable, all with a visible orange focus ring; skip link first |
| Menu and quote sheet | Focus moves in, stays inside, Escape closes, focus returns to the opener |
| Reduced motion | Loader skipped, transitions skipped, everything visible immediately, scroll scenes become a normal page |
| Text sizes 320–1920 px | No clipped or overlapping headings |

## Fixes made

| Issue | Fix | Design impact |
|---|---|---|
| No skip link | "Skip to content" link, visible on focus | None until focused |
| Homepage problem heading hidden from screen readers (`visibility:hidden` until scrolled) | Faded with opacity instead, so it stays in the reading order | None |
| Statement words started at 10% opacity (contrast 1.2:1) | Start at 50% (3.2:1, passes for large text) | The ink-in now goes grey → black instead of near-white → black. One-line change in `04-story-who.css` and `home.js` if the client prefers the old look and accepts the failure |
| Dark "Who it's for" card text 4.1:1 | Lightened from `#7d818d` to `#888c98` (4.8:1) | Barely visible |
| Inner pages dimmed items before revealing them | Reveal with movement and an orange line instead of opacity | None (new pages) |
| Overlays did not keep focus inside | Focus trap added | None |
| Decorative drawings announced | Decorative drawings are `aria-hidden`; meaningful ones have descriptions | None |

## How it is built

- Landmarks on every page: header, nav (main, breadcrumb, footer), main, footer.
- One `h1` per page and a logical heading order.
- Forms: every input has a label; required fields are marked in text; errors appear next to the field, are linked with `aria-describedby`, and are listed in a focused summary; status messages use `role="status"`.
- Nothing essential depends on animation, colour or hover: the content is in the HTML and readable with JavaScript off (drawings are illustrative).
- Touch: no hover-only features; hanging cards and switches respond to taps.

## Still to do (needs people or devices)

- VoiceOver on iPhone, TalkBack on Android, NVDA on Windows
- 200% browser zoom and large system text on real phones
- A keyboard-only walk through every inner page by a person
