/**
 * Renders the homepage body from src/templates/home.html.
 * Markers: @@ART:name:alt text@@, @@BLD:name@@, @@RUN@@, @@MQ@@, @@SM@@ and {{companyField}}.
 */
import template from '../templates/home.html?raw';
import { company } from '../config/company';
import { drawing, building, runFrames, marquee, logoSubline } from './art';

const fields: Record<string, string> = {
  tel: `tel:${company.phone}`,
  phoneDisplay: company.phoneDisplay,
  whatsapp: company.whatsapp,
  email: company.email,
  postal: company.postal,
  addressShort: company.address.short,
  mapsUrl: company.mapsUrl.replace(/&/g, '&amp;'),
};

const once = (s: string, marker: string, value: string) => {
  const n = s.split(marker).length - 1;
  if (n !== 1) throw new Error(`Expected ${marker} once, found ${n}`);
  return s.replace(marker, () => value);
};

export function renderHome(): string {
  let s = template;
  s = s.replace(/@@ART:(\w+):([^@]+)@@/g, (_, n, alt) => drawing(n, alt));
  s = s.replace(/@@BLD:(\w+)@@/g, (_, n) => building(n));
  s = once(s, '@@RUN@@', runFrames());
  s = once(s, '@@SM@@', logoSubline());
  s = s.replace(/@@MQ@@/g, () => marquee(['Electrical', 'Lifts', 'Generators', 'Solar PV', 'Water heaters']));
  s = s.replace(/\{\{(\w+)\}\}/g, (m, k) => {
    if (!(k in fields)) throw new Error(`Unknown field ${m}`);
    return fields[k];
  });
  if (s.includes('@@')) throw new Error('Unresolved marker in home template');
  return s;
}
