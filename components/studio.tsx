"use client";

import { LanguageSwitch } from "@/components/LanguageSwitch";
import { useI18n } from "@/lib/i18n/use-i18n";
import { ArrowUpRight } from "lucide-react";
import Link from "next/link";

export function Brand({ href = "/" }: { href?: string }) {
  const { t } = useI18n();
  return (
    <Link className="brand" href={href} aria-label={t.homeAria}>
      <svg viewBox="0 0 32 32" width="31" height="31" fill="none" aria-hidden="true">
        <path d="M1 1h14v4H5v10H1V1Zm16 0h14v14h-4V5H17V1ZM1 17h4v10h10v4H1V17Zm26 0h4v14H17v-4h10V17Z" fill="currentColor"/>
        <path d="M9 10h14v4h-5v9h-4v-9H9v-4Z" fill="currentColor"/>
      </svg>
      <span>TENTH<span className="brand-period">.</span></span>
    </Link>
  );
}

export function StudioHeader() {
  const { t, href } = useI18n();
  return (
    <header className="studio-header">
      <div className="site-shell studio-nav">
        <Brand href={href("/")} />
        <nav aria-label={t.navLabel}>
          <Link className="nav-work" href={`${href("/")}#work`}>{t.navWork}</Link>
          <Link className="nav-experience" href={href("/experience/")}>{t.navExperience}</Link>
          <Link className="nav-demo" href={href("/demo/agents/")}>{t.navDemo} <ArrowUpRight size={14} /></Link>
          <LanguageSwitch />
        </nav>
      </div>
    </header>
  );
}

export function StudioFooter() {
  const { t, href } = useI18n();
  return (
    <footer className="studio-footer">
      <div className="site-shell footer-inner">
        <Brand href={href("/")} />
        <p>{t.footer}</p>
        <Link href={`${href("/")}#main`}>{t.backHome} <ArrowUpRight size={14} /></Link>
      </div>
    </footer>
  );
}

export function PortalArt() {
  const arch = "M 118 407 L 118 194 C 118 93 198 30 302 30 C 406 30 486 93 486 194 L 486 407";

  return (
    <svg className="portal-art" viewBox="0 0 720 580" fill="none" aria-hidden="true">
      <defs>
        <radialGradient id="portal-haze">
          <stop stopColor="#783deb" stopOpacity=".67" />
          <stop offset=".52" stopColor="#3a168d" stopOpacity=".33" />
          <stop offset="1" stopColor="#120b23" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="portal-lights" x1="120" y1="66" x2="494" y2="412" gradientUnits="userSpaceOnUse">
          <stop stopColor="#462482" stopOpacity=".46" />
          <stop offset=".35" stopColor="#9b62fb" />
          <stop offset=".58" stopColor="#e9ceff" />
          <stop offset="1" stopColor="#5830a4" />
        </linearGradient>
        <radialGradient id="portal-core">
          <stop stopColor="#f4d8ff" />
          <stop offset=".15" stopColor="#cb8bff" stopOpacity=".7" />
          <stop offset=".44" stopColor="#8d4ff7" stopOpacity=".27" />
          <stop offset="1" stopColor="#7134f0" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="portal-ground" x1="348" y1="401" x2="348" y2="575" gradientUnits="userSpaceOnUse">
          <stop stopColor="#9461ed" stopOpacity=".52" />
          <stop offset="1" stopColor="#7742da" stopOpacity="0" />
        </linearGradient>
        <filter id="portal-glow" x="-.42" y="-.42" width="1.84" height="1.84">
          <feGaussianBlur stdDeviation="7" />
        </filter>
      </defs>
      <ellipse cx="371" cy="279" rx="340" ry="265" fill="url(#portal-haze)" />
      <g stroke="url(#portal-ground)">
        {Array.from({ length: 19 }, (_, i) => <path key={i} d={`M ${290 + i * 9} 408 L ${-265 + i * 70} 579`} />)}
        {[412, 417, 425, 437, 453, 476, 506, 547].map((y) => <path key={y} d={`M 26 ${y} H 705`} opacity=".58" />)}
      </g>
      <path d="M 75 408 H 681 M 371 24 V 441" stroke="#a27ced" opacity=".17" strokeDasharray="3 7" />
      <g className="portal-core">
        <ellipse cx="371" cy="310" rx="118" ry="126" fill="url(#portal-core)" opacity=".78" />
        <path d="M371 286v48m-24-24h48" stroke="#edceff" opacity=".66" />
        <circle cx="371" cy="310" r="3" fill="#f3d9ff" />
      </g>
      {Array.from({ length: 23 }, (_, i) => {
        const scale = 1 - i * .035;
        const transform = `translate(${371 - 302 * scale} ${407 - 407 * scale}) scale(${scale})`;
        return (
          <g key={i} transform={transform}>
            {[0, 3, 7, 13].includes(i) && <path d={arch} stroke="#9e62ff" strokeWidth="8" opacity=".72" filter="url(#portal-glow)" />}
            <path d={arch} stroke="url(#portal-lights)" strokeWidth={i % 3 === 0 ? 2.2 : 1.05} opacity={i % 3 === 0 ? .92 : .5} />
          </g>
        );
      })}
      <path d="M189 407h364" stroke="#b48cff" opacity=".66" />
      {[[131, 146], [180, 90], [579, 318], [548, 122], [480, 64], [617, 210], [257, 157], [478, 240], [145, 338], [586, 375]].map(([x, y], i) => (
        <path key={x} d={`M${x - 3} ${y}h6m-3 -3v6`} stroke="#d4b8ff" opacity={i % 3 === 0 ? .65 : .26} />
      ))}
    </svg>
  );
}
