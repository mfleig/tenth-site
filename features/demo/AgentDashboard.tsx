"use client";

import { activityText, nextActionText } from "@/lib/i18n/activity";
import { fill, formatDate, formatMoney } from "@/lib/i18n/messages";
import { useI18n } from "@/lib/i18n/use-i18n";
import { withBasePath } from "@/lib/site";
import { getPublicUnit, publicUnits, tourPath } from "@/features/property-tour/property";
import { askingPrice, stages, type DemoState, type Lead, type Stage } from "./data";
import { addLead, addNote, logTourShare, setStage, toggleShortlist, updateNextAction, useDemoState } from "./state";
import { StatusChip } from "./Workspace";
import { ArrowUpRight, Check, Clipboard, ListFilter, Plus, X } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

export function AgentDashboard() {
  const { t } = useI18n();
  const { leads, inventory } = useDemoState();
  const [picked, setPicked] = useState("maya");
  const [filter, setFilter] = useState<Stage | "All">("All");
  const [adding, setAdding] = useState(false);
  const [name, setName] = useState("");
  const visible = leads.filter((lead) => filter === "All" || lead.stage === filter);
  const lead = visible.find((item) => item.id === picked) ?? visible[0];

  return (
    <>
      <div className="pipeline" role="group" aria-label={t.filterStages}>
        {(["All", ...stages] as const).map((stage) => (
          <button type="button" className="pipeline-card" aria-pressed={filter === stage} key={stage} onClick={() => setFilter(stage)}>
            <span>{t.labels[stage]}</span>
            <strong>{stage === "All" ? leads.length : leads.filter((item) => item.stage === stage).length}</strong>
          </button>
        ))}
      </div>
      <div className="agent-grid">
        <section className="dash-panel" aria-labelledby="leads-heading">
          <div className="panel-heading">
            <div><h2 id="leads-heading">{t.leads}</h2><p>{filter === "All" ? t.pipeline : fill(t.stageFilter, { stage: t.labels[filter] })}</p></div>
            <button type="button" className="small-button" aria-expanded={adding} aria-controls={adding ? "new-lead" : undefined} onClick={() => setAdding((value) => !value)}>
              {adding ? <X size={15} /> : <Plus size={15} />} {adding ? t.close : t.addLead}
            </button>
          </div>
          {adding && <form className="panel-section stack" id="new-lead" onSubmit={(event) => {
            event.preventDefault();
            const id = addLead(name);
            if (!id) return;
            setPicked(id);
            setFilter("All");
            setName("");
            setAdding(false);
          }}>
            <label htmlFor="lead-name">{t.leadName}</label>
            <div className="inline-form"><input id="lead-name" value={name} onChange={(event) => setName(event.target.value)} maxLength={80} required /><button className="small-button" disabled={!name.trim()}>{t.create}</button></div>
          </form>}
          <div className="lead-list">
            {visible.length ? visible.map((item) => (
              <button className="lead-row" key={item.id} type="button" aria-pressed={item.id === lead?.id} onClick={() => setPicked(item.id)}>
                <span className="lead-avatar" aria-hidden="true">{item.name.split(/\s+/).slice(0, 2).map((part) => Array.from(part)[0]).join("").toUpperCase()}</span>
                <span className="lead-row-name"><strong>{item.name}</strong><span>{fill(t.shortlistedCount, { count: item.shortlist.length })}</span></span>
                <StatusChip status={item.stage} />
              </button>
            )) : <p className="empty-row"><ListFilter size={16} /> {t.noLeads}</p>}
          </div>
        </section>
        {lead ? <LeadDetail key={lead.id} lead={lead} inventory={inventory} onStageChange={() => {
          setPicked(lead.id);
          setFilter("All");
        }} /> : (
          <section className="dash-panel empty-detail"><h2>{t.noLeadSelected}</h2><p>{t.chooseStage}</p></section>
        )}
      </div>
    </>
  );
}

function LeadDetail({ lead, inventory, onStageChange }: { lead: Lead; inventory: DemoState["inventory"]; onStageChange: () => void }) {
  const { locale, t } = useI18n();
  const [unitId, setUnitId] = useState("304");
  const shownNext = nextActionText(locale, lead.nextAction, lead.nextActionKey);
  const [nextAction, setNextAction] = useState<string | null>(null);
  const [note, setNote] = useState("");
  const [share, setShare] = useState<{ url: string; message: string } | null>(null);
  const selectedUnit = getPublicUnit(unitId)!;
  const shortlisted = lead.shortlist.includes(unitId);
  const draft = nextAction ?? shownNext;

  async function copyTour() {
    const url = new URL(withBasePath(tourPath(locale, unitId)), window.location.origin).href;
    setShare({ url, message: "" });
    try {
      await navigator.clipboard.writeText(url);
      setShare((previous) => previous?.url === url ? { url, message: t.copied } : previous);
    } catch {
      setShare((previous) => previous?.url === url ? { url, message: t.clipboard } : previous);
    }
  }

  return (
    <section className="dash-panel" aria-labelledby="lead-heading">
      <div className="panel-heading">
        <div><p className="eyebrow">{t.leadDetails}</p><h2 id="lead-heading">{lead.name}</h2></div>
        <div className="select-field"><label htmlFor="lead-stage">{t.leadStage}</label>
          <select id="lead-stage" value={lead.stage} onChange={(event) => {
            setStage(lead.id, event.target.value as Stage);
            onStageChange();
          }}>
            {stages.map((stage) => <option key={stage} value={stage}>{t.labels[stage]}</option>)}
          </select>
        </div>
      </div>
      <div className="panel-section stack">
        <form className="stack" onSubmit={(event) => {
          event.preventDefault();
          updateNextAction(lead.id, draft);
          setNextAction(null);
        }}>
          <label htmlFor="next-action">{t.nextAction}</label>
          <div className="inline-form"><input id="next-action" value={draft} onChange={(event) => setNextAction(event.target.value)} maxLength={160} placeholder={t.nextPlaceholder} />
            <button className="small-button" disabled={nextAction === null || nextAction.trim() === shownNext}>{t.save}</button></div>
        </form>
      </div>
      <div className="panel-section stack">
        <h3>{t.shortlistShare}</h3>
        <div className="inline-form shortlist-picker">
          <div className="stack"><label htmlFor="share-unit">{t.chooseUnit}</label>
            <select id="share-unit" value={unitId} onChange={(event) => {
              setUnitId(event.target.value);
              setShare(null);
            }}>
              {publicUnits.map((unit) => <option key={unit.id} value={unit.id}>{fill(t.unitOption, { unit: unit.id, name: t.layouts[unit.layout] })}</option>)}
            </select>
          </div>
          <button className="small-button" type="button" onClick={() => toggleShortlist(lead.id, unitId)}>
            {shortlisted ? <Check size={15} /> : <Plus size={15} />}{shortlisted ? t.removeShortlist : t.addShortlist}
          </button>
        </div>
        <div className="unit-share-summary">
          <div><strong>{fill(t.unitLabel, { unit: unitId })}</strong><span>{fill(t.askingPlan, { price: formatMoney(locale, askingPrice(unitId)), plan: selectedUnit.hasModel ? t.modelPlan : t.planOnly })}</span></div>
          <StatusChip status={inventory[unitId].status} />
        </div>
        {lead.shortlist.length > 0 && <div className="shortlist-chips" aria-label={t.shortlistedUnits}>
          {lead.shortlist.map((id) => <button key={id} type="button" className="small-button" aria-pressed={unitId === id} onClick={() => {
            setUnitId(id);
            if (unitId !== id) setShare(null);
          }}>{fill(t.unitLabel, { unit: id })} <StatusChip status={inventory[id].status} /></button>)}
        </div>}
        <div className="share-actions">
          <button type="button" className="small-button" onClick={copyTour}><Clipboard size={15} /> {t.copyLink}</button>
          <Link className="small-button" href={tourPath(locale, unitId)} target="_blank" rel="noopener noreferrer">{t.previewTour} <ArrowUpRight size={15} /></Link>
          <button type="button" className="small-button" onClick={() => logTourShare(lead.id, unitId)}>{t.logShare}</button>
        </div>
        {share && <div className="stack"><p className="field-note" role="status">{share.message}</p><label htmlFor="copied-link">{t.buyerLink}</label><input id="copied-link" value={share.url} readOnly onFocus={(event) => event.target.select()} /></div>}
        <p className="field-note">{t.shareNote}</p>
      </div>
      <div className="panel-section stack">
        <h3>{t.activity}</h3>
        <form className="stack" onSubmit={(event) => {
          event.preventDefault();
          addNote(lead.id, note);
          setNote("");
        }}>
          <label htmlFor="lead-note">{t.addNote}</label>
          <div className="inline-form"><input id="lead-note" value={note} onChange={(event) => setNote(event.target.value)} maxLength={400} placeholder={t.notePlaceholder} />
            <button className="small-button" disabled={!note.trim()}>{t.addNoteButton}</button></div>
        </form>
        <ol className="activity-list" aria-live="polite">
          {lead.activity.map((item) => (
            <li key={item.id}><time dateTime={item.at}>{formatDate(locale, item.at)}</time><span>{activityText(locale, item)}</span></li>
          ))}
        </ol>
      </div>
    </section>
  );
}
