import { LocaleLang } from "@/components/LocaleLang";
import { isLocale, resolveLocale } from "@/lib/i18n/locale";
import { messages } from "@/lib/i18n/messages";
import type { Metadata } from "next";

export function generateStaticParams() {
  return [{ locale: "en" }, { locale: "es" }];
}

export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const locale = resolveLocale((await params).locale);
  return {
    title: { default: messages[locale].metaTitle, template: "%s | TENTH" },
    description: messages[locale].metaDescription,
  };
}

export default async function LocaleLayout({ children, params }: { children: React.ReactNode; params: Promise<{ locale: string }> }) {
  const value = (await params).locale;
  const locale = isLocale(value) ? value : "en";
  return (
    <>
      <LocaleLang locale={locale} />
      <a className="skip-link" href="#main">{messages[locale].skip}</a>
      {children}
    </>
  );
}
