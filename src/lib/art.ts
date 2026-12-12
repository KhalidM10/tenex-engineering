/**
 * Builds the inline SVG markup for the brush-ink illustrations.
 * Each drawing has three traced layers: white fill (la), orange (lo) and ink lines (lk).
 * The orange layer is what "switches on" when the current reaches a drawing.
 */
import art from '../data/art.json';
import buildings from '../data/buildings.json';
import logo from '../data/logo.json';

type Layer = { w: number; h: number; k: string; o: string; wt?: string };
type Hero = { w: number; h: number; b: { k: string; o: string; wt: string }; hd: { k: string; wt: string }; pg: { k: string; wt: string } };
const A = art as unknown as Record<string, Layer> & { hero: Hero };

const svg = (cls: string, vb: string, d: string | undefined, extra = '', par = 'xMidYMid') =>
  `<svg class="${cls}" ${vb} preserveAspectRatio="${par} meet" aria-hidden="true">` + (d ? `<path d="${d}"/>` : '') + extra + '</svg>';

/** A layer that points at /art/<name>.svg instead of carrying its paths. site.js sets href when the drawing nears the screen. */
const lazySvg = (cls: string, vb: string, name: string, layer: string, has: boolean, extra = '') =>
  `<svg class="${cls}" ${vb} preserveAspectRatio="xMidYMid meet" aria-hidden="true">` + (has ? `<use data-href="/art/${name}.svg#${layer}"/>` : '') + extra + '</svg>';

/** The hero engineer is split into body, head and plug so each can move on its own. */
function hero(alt: string): string {
  const o = A.hero, vb = `viewBox="0 0 ${o.w} ${o.h}"`, p = 'xMaxYMax';
  const lid = '<g class="lid"><ellipse cx="415" cy="211" rx="21" ry="12" fill="#fff"/><ellipse cx="494" cy="210" rx="26" ry="12" fill="#fff"/><path d="M395 211q20 14 40 0l-2 5q-18 11-36 0zM470 210q24 14 48 0l-2 5q-22 12-44 0z"/></g>';
  const zap = `<svg class="zs" viewBox="0 0 1000 ${o.h}" preserveAspectRatio="xMaxYMax meet" aria-hidden="true"><path class="zap" d="M688 42l-36-28M652 92l-46-8M742 8l-16-42M956 70l42-24M972 130l46-3M880 18l12-40"/></svg>`;
  // a clip hides two stray traced marks on the body layer
  const body = svg('lk', vb, o.b.k, '', p).replace('<path d=', '<clipPath id="hbc"><path clip-rule="evenodd" d="M0 0H1000V1018H0zM380 240H419V327H380zM604 296h40v50h-40z"/></clipPath><path clip-path="url(#hbc)" d=');
  return `<div class="art a-hero" role="img" aria-label="${alt}"><div class="hbr">` + svg('la', vb, o.b.wt, '', p) + svg('lo', vb, o.b.o, '', p) + body +
    '<div class="hl hdx">' + svg('la', vb, o.hd.wt, '', p) + svg('lk', vb, o.hd.k, lid, p) + '</div>' +
    '<div class="hl pgx">' + svg('la', vb, o.pg.wt, '', p) + svg('lk', vb, o.pg.k, '', p) + zap + '</div></div></div>';
}

const extras: Record<string, string> = {
  cut: '<path class="fl" transform="scale(1.333)" d="M271 386c9 12 12 21 5 28-5 4-12 2-13-5-1-8 6-13 8-23z"/>',
  bill: '<circle cx="628" cy="214" r="137"/>',
};

/**
 * eager: paths inline (use above the fold). Otherwise the layers reference /art/<name>.svg,
 * fetched shortly before the drawing scrolls into view, and cached across pages.
 */
export function drawing(name: string, alt: string, eager = false): string {
  if (name === 'hero') return hero(alt);
  const o = A[name];
  if (!o) throw new Error(`Unknown illustration: ${name}`);
  const vb = `viewBox="0 0 ${o.w} ${o.h}"`;
  const label = alt ? `role="img" aria-label="${alt}"` : 'aria-hidden="true"';
  const open = `<div class="art a-${name}" ${label}${eager ? '' : ' data-lazy'}>`;
  if (eager) return open + svg('la', vb, o.wt ?? '') + svg('lo', vb, o.o, extras[name] ?? '') + svg('lk', vb, o.k) + '</div>';
  return open + lazySvg('la', vb, name, 'la', !!o.wt) + lazySvg('lo', vb, name, 'lo', true, extras[name] ?? '') + lazySvg('lk', vb, name, 'lk', true) + '</div>';
}

/** The standalone file for one drawing: three paths with ids, no fill, so the page's CSS colours them. */
export function drawingFile(name: string): string {
  const o = A[name];
  const p = (id: string, d?: string) => (d ? `<path id="${id}" d="${d}"/>` : '');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${o.w} ${o.h}">${p('la', o.wt)}${p('lo', o.o)}${p('lk', o.k)}</svg>`;
}

export const drawingNames = (): string[] => Object.keys(A).filter((k) => k !== 'hero' && !/^r\d$/.test(k));

export const building = (name: string): string => {
  const b = (buildings as Record<string, string>)[name];
  if (!b) throw new Error(`Unknown building: ${name}`);
  return b;
};

/** Six frames of the loader runner. */
export const runFrames = (): string =>
  [1, 2, 3, 4, 5, 6].map((i) => {
    const f = A[`r${i}`];
    return `<div${i === 1 ? ' class=f' : ''}><svg viewBox="0 0 ${f.w} ${f.h}"><path fill="#fff" d="${f.wt}"/><path fill="#e7672a" d="${f.o}"/><path fill="#1f2129" d="${f.k}"/></svg></div>`;
  }).join('');

/** Footer marquee: services separated by the three Tenex stripes. */
export const marquee = (items: readonly string[]): string => {
  const x = '<svg viewBox="1771 112 362 188"><use href="#lg-s"/></svg>';
  return items.map((t) => `<span>${t}</span>${x}`).join('');
};

export const logoSubline = (): string => logo.sm;
