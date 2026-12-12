/**
 * Licences and registrations. Only entries with published: true AND a verified document are shown.
 * Nothing has been supplied yet, so the list is empty and the component renders nothing.
 * Never add a number, class or date that Tenex has not supplied in writing with the document.
 */
export interface Licence {
  authority: 'EPRA' | 'NCA' | string;   // regulatory authority
  type: string;                          // licence or registration type
  number: string;                        // registration number, exactly as on the document
  category?: string;                     // class or category
  scope?: string;                        // approved scope
  validUntil?: string;                   // ISO date; expired entries are hidden automatically
  verifyUrl?: string;                    // public register link, where one exists
  document?: string;                     // path to the approved copy, e.g. /docs/licences/epra.pdf
  verified: boolean;                     // a person checked the document against the register
  published: boolean;
}

export const licences: Licence[] = [];

const today = () => new Date().toISOString().slice(0, 10);
export const publishedLicences = () =>
  licences.filter((l) => l.published && l.verified && l.document && (!l.validUntil || l.validUntil >= today()));
