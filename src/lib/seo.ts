import { company } from '../config/company';

/** Indexing is only allowed on a build made with SITE_ENV=production. Staging and local builds are noindex. */
export const isProduction = import.meta.env.SITE_ENV === 'production';

export const abs = (path: string) => new URL(path, company.site).href;

/** LocalBusiness built only from supplied details. No geo, opening hours, ratings or area served until Tenex confirms them. */
export const organization = () => ({
  '@context': 'https://schema.org',
  '@type': 'LocalBusiness',
  '@id': abs('/#business'),
  name: company.name,
  url: abs('/'),
  logo: abs('/icons/icon-512.png'),
  image: abs('/og/tenex.png'),
  telephone: company.phone,
  email: company.email,
  address: {
    '@type': 'PostalAddress',
    streetAddress: company.address.street,
    addressLocality: company.address.locality,
    addressCountry: company.address.country,
  },
});

export const breadcrumbs = (trail: { name: string; path: string }[]) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: trail.map((t, i) => ({ '@type': 'ListItem', position: i + 1, name: t.name, item: abs(t.path) })),
});

export const service = (name: string, description: string, path: string) => ({
  '@context': 'https://schema.org',
  '@type': 'Service',
  name,
  description,
  url: abs(path),
  provider: { '@id': abs('/#business') },
  areaServed: undefined,
});
