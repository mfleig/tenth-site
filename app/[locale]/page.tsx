import { PortalArt, StudioFooter, StudioHeader } from "@/components/studio";
import { hrefFor, resolveLocale } from "@/lib/i18n/locale";
import { messages } from "@/lib/i18n/messages";
import { ArrowDown, ArrowRight, ArrowUpRight, Box, ScanLine, Shapes } from "lucide-react";
import Link from "next/link";

const icons = [Box, Shapes, ScanLine];

export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const locale = resolveLocale((await params).locale);
  const t = messages[locale];
  const href = (path: string) => hrefFor(locale, path);

  return (
    <>
      <StudioHeader />
      <main id="main">
        <section className="studio-hero" aria-labelledby="studio-headline">
          <div className="site-shell hero-inner">
            <div className="hero-visual">
              <PortalArt />
              <span className="visual-tag visual-tag-top" aria-hidden="true">{t.portalFigure}</span>
              <span className="visual-tag visual-tag-bottom" aria-hidden="true"><span className="signal-dot" /> {t.experiencePreview}</span>
            </div>
            <div className="hero-content">
              <p className="eyebrow"><span className="signal-dot" /> {t.heroEyebrow}</p>
              <h1 id="studio-headline">{t.heroLead}<br /> <span>{t.heroAccent}</span></h1>
              <p className="hero-description">{t.heroText}</p>
              <div className="hero-actions">
                <Link className="button button-primary" href={href("/experience/")}>{t.enter} <ArrowUpRight size={17} /></Link>
                <a className="text-link" href="#work">{t.exploreWork} <ArrowDown size={16} /></a>
              </div>
            </div>
            <div className="hero-index" aria-hidden="true">
              <span>{t.studioIndex}</span><span>{t.indexModes}</span>
            </div>
          </div>
        </section>

        <section className="site-shell work-section" id="work" aria-labelledby="work-heading">
          <p className="eyebrow section-label"><span>01</span> {t.workLabel}</p>
          <div className="section-lead">
            <h2 id="work-heading">{t.workHeading}</h2>
            <p>{t.workText}</p>
          </div>
          <div className="service-grid">
            {t.services.map(({ title, text }, i) => {
              const Icon = icons[i];
              return (
                <article className="service-card" key={title}>
                  <div className="service-top"><Icon size={24} strokeWidth={1.5} /><span>0{i + 1} / 03</span></div>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </article>
              );
            })}
          </div>
        </section>

        <section className="site-shell lab-section" aria-labelledby="lab-heading">
          <div className="lab-card">
            <div className="lab-copy">
              <p className="eyebrow section-label"><span>02</span> {t.labLabel}</p>
              <h2 id="lab-heading">{t.labHeading}</h2>
              <p>{t.labText}</p>
              <Link className="button button-quiet" href={href("/demo/agents/")}>{t.tryDemo} <ArrowRight size={17} /></Link>
            </div>
            <div className="lab-blueprint" aria-hidden="true">
              <svg viewBox="0 0 360 245" fill="none">
                <path d="M37 33H323V210H37z M49 45H311V198H49z M49 120H311 M135 45V198 M220 45V198 M135 162H220 M220 92h91" />
                <path className="blueprint-accent" d="M220 120H311V198H220z" />
                <path d="M18 45h11m-11 153h11m-5-153v153m25 21v10m262-10v10M49 224h262M323 33h14m-7-7v14M30 33h14m-7-7v14" opacity=".6" />
                <text x="231" y="146">UNIT 304</text>
                <text x="145" y="185">LEVEL 03</text>
              </svg>
            </div>
          </div>
        </section>
      </main>
      <StudioFooter />
    </>
  );
}
