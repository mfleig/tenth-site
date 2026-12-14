"use client";

import type { Locale } from "@/lib/i18n/locale";
import { useLayoutEffect } from "react";

export function LocaleLang({ locale }: { locale: Locale }) {
  useLayoutEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  return null;
}
