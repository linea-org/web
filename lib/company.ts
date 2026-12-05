/** Who we are and how to reach us. One place, so the pages, the footer and the structured data say the same thing. */
export const COMPANY_NAME = "Linea Labs";

export const CONTACT_EMAIL = "contact@getlinea.app";

export type PostalAddress = {
  streetAddress: string;
  addressLocality: string;
  addressRegion?: string;
  postalCode?: string;
  addressCountry: string;
};

/**
 * Linea Labs has no postal address to publish yet. Set one here and it appears in the Organization structured data;
 * until then nothing is claimed.
 */
export const POSTAL_ADDRESS: PostalAddress | null = null;
