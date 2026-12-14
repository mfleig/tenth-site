import { PortalArt, StudioFooter, StudioHeader } from "@/components/studio";
import { hrefFor, resolveLocale } from "@/lib/i18n/locale";
import { messages } from "@/lib/i18n/messages";
import { tourPath } from "@/features/property-tour/property";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const t = messages[resolveLocale((await params).locale)];
  return { title: t.experienceMetaTitle, description: t.experienceMetaDescription };
}

export default async function ExperiencePage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = resolveLocale((await params).locale);
  const t = messages[locale];

  return (
    <>
      <StudioHeader />
      <main id="main" className="site-shell experience-page">
        <Link className="text-link" href={hrefFor(locale, "/")}><ArrowLeft size={16} /> {t.backStudio}</Link>
        <div className="experience-grid">
          <div>
            <p className="eyebrow"><span className="signal-dot" /> {t.previewEyebrow}</p>
            <h1>The Tenth<br /><span>{t.experienceAccent}</span></h1>
            <p className="hero-description">{t.experienceText}</p>
            <Link className="button button-quiet" href={tourPath(locale, "304")}>{t.workingDemo} <ArrowUpRight size={17} /></Link>
          </div>
          <div className="experience-visual"><PortalArt /><span className="visual-tag visual-tag-bottom">{t.portalStudy}</span></div>
        </div>
      </main>
      <StudioFooter />
    </>
  );
}
