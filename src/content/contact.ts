/**
 * Controller and contact of the site (task 0017), supplied by the owner
 * (2026-12-01 / 2026-12-02). The single place for this personal data: the
 * privacy policy gets the name and the spam-safe fallback at build time
 * (build/i18nPages.ts), the page script assembles the e-mail link at runtime
 * (src/pages/privacy/main.ts). Imported by vite.config.ts: explicit `.ts`
 * imports only.
 *
 * Spam protection (req. 3a): the address is kept in parts and joined only in
 * the browser, so it appears in clear neither in the generated HTML nor in a
 * built script (`join` is not constant-folded by the minifier; checked by
 * build/i18nPages.test.ts and tests/e2e/privacy.spec.ts).
 */

/** Controller under Art. 13 (1) (a) GDPR. */
export const CONTROLLER_NAME = "Lukasz Kalnik";

const EMAIL_PARTS = { user: "everyday.astronomy.website", domain: ["gmail", "com"] } as const;

/** The contact e-mail address – call it in the browser only. */
export function contactEmail(): string {
  return [EMAIL_PARTS.user, EMAIL_PARTS.domain.join(".")].join("@");
}

/** `mailto:` link target of the contact address – browser only. */
export const contactMailto = (): string => `mailto:${contactEmail()}`;

/** Readable stand-in without JavaScript: "user [at] gmail [dot] com". */
export function obfuscatedEmail(): string {
  return [EMAIL_PARTS.user, EMAIL_PARTS.domain.join(" [dot] ")].join(" [at] ");
}
