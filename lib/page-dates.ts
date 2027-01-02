/**
 * When each page's content last changed, for the sitemap's <lastmod>.
 *
 * Search engines stop trusting <lastmod> once every URL reports the build
 * time, so these are fixed dates, not `new Date()`. Bump a page's date in the
 * same commit that materially changes it (new claims, new sections, changed
 * facts), not for typo fixes or styling. The blog index and posts take their
 * dates from the posts themselves (see app/sitemap.ts).
 */
export const PAGE_DATES = {
  "/": "2027-01-02",
  "/about": "2027-01-02",
  "/audience": "2027-01-02",
  "/research": "2027-01-02",
  "/careers": "2027-01-02",
  "/pricing": "2027-01-02",
  "/architecture": "2027-01-02",
  "/sdk": "2027-01-02",
  "/faq": "2027-01-02",
  "/runtime": "2027-01-02",
  "/replay": "2027-01-02",
  "/memory": "2027-01-02",
  "/developers": "2027-01-02",
  "/contact": "2027-01-02",
  "/privacy": "2027-01-02",
  "/terms": "2026-12-05",
} as const;

export type DatedPath = keyof typeof PAGE_DATES;
