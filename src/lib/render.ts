/**
 * Fills a template string.
 * Markers: @@ART:name:alt text@@, @@BLD:name@@, @@RUN@@, @@MQ@@, @@SM@@ and {{companyField}}.
 */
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

export function render(template: string): string {
  let s = template;
  s = s.replace(/@@ART:(\w+):([^@]+)@@/g, (_, n, alt) => drawing(n, alt));
  s = s.replace(/@@BLD:(\w+)@@/g, (_, n) => building(n));
  s = s.replace(/@@RUN@@/g, () => runFrames());
  s = s.replace(/@@SM@@/g, () => logoSubline());
  s = s.replace(/@@MQ@@/g, () => marquee(['Electrical', 'Lifts', 'Generators', 'Solar PV', 'Water heaters']));
  s = s.replace(/\{\{(\w+)\}\}/g, (m, k) => {
    if (!(k in fields)) throw new Error(`Unknown field ${m}`);
    return fields[k];
  });
  if (s.includes('@@')) throw new Error('Unresolved marker in template');
  return s;
}
