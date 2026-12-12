/**
 * Single source of truth for Tenex business details.
 * Supplied by the client; final sign-off is still pending (see docs/PLAN.md, content register).
 * Do not add opening hours, service area, map coordinates, licences or partners here until Tenex confirms them.
 */
export const company = {
  name: 'Tenex Engineering Limited',
  shortName: 'Tenex Engineering',
  industry: 'Electrical engineering and building engineering solutions',
  phone: '+254722470949',
  phoneDisplay: '+254 722 470 949',
  whatsapp: 'https://wa.me/254722470949',
  email: 'info@tenexeng.co.ke',
  address: {
    short: 'ICD Gate A, off Mombasa Road',
    street: 'ICD Gate A, off Mombasa Road',
    locality: 'Nairobi',
    country: 'KE',
    countryName: 'Kenya',
  },
  postal: 'P.O. Box 8586-00100',
  postalFull: 'P.O. Box 8586–00100, Nairobi, Kenya',
  /** Address search link only. Replace with the verified Google Business Profile link when Tenex supplies it. */
  mapsUrl: 'https://www.google.com/maps/search/?api=1&query=ICD+Gate+A+Mombasa+Road+Nairobi',
  /** Production hostname, used for canonical URLs. Not live yet. */
  site: 'https://tenexeng.co.ke',
  /** Flip to true only after Tenex (and their legal adviser) approve the privacy policy and terms. */
  legalApproved: false,
  /** Not supplied yet. Shown as 'to be confirmed' in the draft privacy policy. */
  retention: '',
  credit: { name: 'Khalid Rabe', url: 'https://maskamyll.com' },
} as const;

export type Company = typeof company;
