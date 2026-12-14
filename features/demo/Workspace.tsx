"use client";

import { ArrowUpRight, Building2, FlaskConical, RotateCcw, UsersRound } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { LanguageSwitch } from "@/components/LanguageSwitch";
import { Brand } from "@/components/studio";
import { property, tourPath } from "@/features/property-tour/property";
import { useI18n } from "@/lib/i18n/use-i18n";
import { resetDemo } from "./state";

export type Role = "agents" | "developers";

export function Workspace({ role, children }: { role: Role; children: React.ReactNode }) {
  const { locale, t, href } = useI18n();
  const [resetting, setResetting] = useState(false);
  const [resetVersion, setResetVersion] = useState(0);

  return (
    <>
      <header className="workspace-header">
        <div className="site-shell workspace-top">
          <div className="workspace-brand"><Brand href={href("/")} /><span>{t.labName}</span></div>
          <div className="workspace-tools">
            <LanguageSwitch />
            <Link className="text-link" href={tourPath(locale, "304")} target="_blank" rel="noopener noreferrer">{t.openTour} <ArrowUpRight size={16} /></Link>
          </div>
        </div>
      </header>
      <main id="main" className="site-shell workspace-main">
        <div className="workspace-context">
          <p className="eyebrow"><FlaskConical size={14} /> {t.demoEyebrow}</p>
          <div className="reset-area">
            {resetting ? (
              <>
                <span>{t.discard}</span>
                <button className="small-button" type="button" onClick={() => {
                  resetDemo();
                  setResetting(false);
                  setResetVersion((value) => value + 1);
                }}>{t.resetData}</button>
                <button className="small-button" type="button" onClick={() => setResetting(false)}>{t.cancel}</button>
              </>
            ) : <button className="small-button reset-button" type="button" onClick={() => setResetting(true)}><RotateCcw size={14} /> {t.reset}</button>}
          </div>
        </div>
        <div className="workspace-intro">
          <div>
            <h1>{role === "agents" ? t.agentTitle : t.developerTitle}</h1>
            <p>{role === "agents" ? t.agentIntro : t.developerIntro}</p>
          </div>
          <div className="property-chip"><Building2 size={20} /><div><strong>{property.name}</strong><span>{t.fictionalDevelopment}</span></div></div>
        </div>
        <nav className="role-nav" aria-label={t.workspaceNav}>
          <Link aria-current={role === "agents" ? "page" : undefined} href={href("/demo/agents/")}><UsersRound size={17} /> {t.agents}</Link>
          <Link aria-current={role === "developers" ? "page" : undefined} href={href("/demo/developers/")}><Building2 size={17} /> {t.developers}</Link>
        </nav>
        <div key={resetVersion}>{children}</div>
        <p className="workspace-footnote"><span className="signal-dot" /> {t.footnote}</p>
      </main>
    </>
  );
}

export function StatusChip({ status }: { status: string }) {
  const { t } = useI18n();
  const label = status in t.labels ? t.labels[status as keyof typeof t.labels] : status;
  return <span className={`status-chip status-${status.toLowerCase().replaceAll(" ", "-")}`}><span aria-hidden="true" />{label}</span>;
}
