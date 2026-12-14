export const locales = ["en", "es"] as const;
export type Locale = (typeof locales)[number];
export const localeStorageKey = "tenth:locale";

export function isLocale(value: string | undefined | null): value is Locale {
  return value === "en" || value === "es";
}

export function resolveLocale(value: string | undefined | null): Locale {
  return isLocale(value) ? value : "en";
}

export function hrefFor(locale: Locale, path = "/") {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  const suffix = normalized === "/" ? "/" : normalized.endsWith("/") ? normalized : `${normalized}/`;
  return `/${locale}${suffix}`;
}

export function replaceLocale(pathname: string, locale: Locale) {
  if (/^\/(en|es)(?=\/|$)/.test(pathname)) return pathname.replace(/^\/(en|es)(?=\/|$)/, `/${locale}`);
  return hrefFor(locale, pathname);
}
