"use client";

import { localeStorageKey, locales, replaceLocale } from "@/lib/i18n/locale";
import { messages } from "@/lib/i18n/messages";
import { useI18n } from "@/lib/i18n/use-i18n";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";

function LanguageLinks({ query }: { query: string }) {
  const { locale, pathname } = useI18n();
  const suffix = query ? `?${query}` : "";

  return (
    <div className="language-switch" role="group" aria-label={messages[locale].languageLabel}>
      {locales.map((code) => (
        <Link
          key={code}
          href={`${replaceLocale(pathname, code)}${suffix}`}
          hrefLang={code}
          lang={code}
          aria-current={locale === code ? "true" : undefined}
          onClick={() => localStorage.setItem(localeStorageKey, code)}
        >
          {code.toUpperCase()}
        </Link>
      ))}
    </div>
  );
}

function LanguageLinksFromUrl() {
  return <LanguageLinks query={useSearchParams().toString()} />;
}

export function LanguageSwitch() {
  return (
    <Suspense fallback={<LanguageLinks query="" />}>
      <LanguageLinksFromUrl />
    </Suspense>
  );
}
