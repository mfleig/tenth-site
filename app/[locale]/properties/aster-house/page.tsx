import { LanguageSwitch } from "@/components/LanguageSwitch";
import { Brand } from "@/components/studio";
import { PropertyOverview, PropertyTour } from "@/features/property-tour/PropertyTour";
import { property } from "@/features/property-tour/property";
import "@/features/property-tour/tour.css";
import { hrefFor, resolveLocale } from "@/lib/i18n/locale";
import { messages } from "@/lib/i18n/messages";
import { ArrowUpRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const t = messages[resolveLocale((await params).locale)];
  return { title: t.propertyMetaTitle, description: t.propertyMetaDescription };
}

export default async function PropertyPage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = resolveLocale((await params).locale);
  const t = messages[locale];

  return (
    <>
      <header className="tour-header">
        <div className="site-shell tour-nav">
          <Brand href={hrefFor(locale, "/")} />
          <div className="tour-nav-actions">
            <LanguageSwitch />
            <Link className="text-link" href={hrefFor(locale, "/")}>{t.studioLink} <ArrowUpRight size={15} /></Link>
          </div>
        </div>
      </header>
      <main id="main" className="site-shell tour-main">
        <div className="tour-title">
          <div>
            <p className="eyebrow"><span className="signal-dot" /> {t.privateSpaces}</p>
            <h1>{property.name}<span>.</span></h1>
            <p>{t.propertyDescription}</p>
          </div>
          <span className="tour-badge">{t.fictionalProperty}</span>
        </div>
        <Suspense fallback={<PropertyOverview />}>
          <PropertyTour />
        </Suspense>
      </main>
      <footer className="tour-footer"><div className="site-shell">{t.tourFooter}</div></footer>
    </>
  );
}
