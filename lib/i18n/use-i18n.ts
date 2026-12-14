"use client";

import { hrefFor, resolveLocale, type Locale } from "@/lib/i18n/locale";
import { messages } from "@/lib/i18n/messages";
import { useParams, usePathname } from "next/navigation";

export function useI18n() {
  const params = useParams();
  const pathname = usePathname();
  const locale = resolveLocale(typeof params.locale === "string" ? params.locale : undefined);
  return {
    locale,
    pathname,
    t: messages[locale],
    href: (path: string) => hrefFor(locale, path),
  };
}

export type { Locale };
