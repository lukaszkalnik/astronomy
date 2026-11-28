/**
 * Site root (task 0014): go to the page language that best matches the
 * browser languages, English if none matches. `replace` keeps the root out of
 * the history, so "back" does not bounce here again.
 */
import { pickLanguage } from "../../i18n/locales";

const lang = pickLanguage(navigator.languages);
window.location.replace(
  `${import.meta.env.BASE_URL}${lang}/${window.location.search}${window.location.hash}`,
);
