"use client";

import { localeStorageKey, resolveLocale } from "@/lib/i18n/locale";
import { withBasePath } from "@/lib/site";
import { messages } from "@/lib/i18n/messages";
import Link from "next/link";
import { useEffect } from "react";

export default function LocaleGate() {
  useEffect(() => {
    const saved = localStorage.getItem(localeStorageKey);
    const locale = saved ? resolveLocale(saved) : navigator.language.toLowerCase().startsWith("es") ? "es" : "en";
    localStorage.setItem(localeStorageKey, locale);
    window.location.replace(`${withBasePath(`/${locale}/`)}${window.location.search}`);
  }, []);

  return (
    <main id="main" className="locale-gate">
      <p className="brand">TENTH<span className="brand-period">.</span></p>
      <h1>{messages.en.gatePrompt}</h1>
      <div className="locale-choices">
        <Link href="/en/">{messages.en.english}</Link>
        <Link href="/es/">{messages.es.spanish}</Link>
      </div>
    </main>
  );
}
