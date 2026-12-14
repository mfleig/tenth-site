"use client";

import { floors, publicUnits, tourPath, type Floor } from "@/features/property-tour/property";
import { fill, formatMoney } from "@/lib/i18n/messages";
import { useI18n } from "@/lib/i18n/use-i18n";
import { ArrowUpRight, Building2, CircleCheck, Layers3, Tag, Wallet } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { askingPrice, isSalePrice, statuses, type Inventory, type UnitStatus } from "./data";
import { saveInventory, useDemoState } from "./state";
import { StatusChip } from "./Workspace";

const slots = [[29, 28], [241, 28], [29, 129], [241, 129]];

export function DeveloperDashboard() {
  const { locale, t } = useI18n();
  const { inventory } = useDemoState();
  const [floor, setFloor] = useState<Floor>(3);
  const [filter, setFilter] = useState<"All" | UnitStatus>("All");
  const [picked, setPicked] = useState("304");
  const [notice, setNotice] = useState("");
  const levelUnits = publicUnits.filter((unit) => unit.floor === floor);
  const visible = levelUnits.filter((unit) => filter === "All" || inventory[unit.id].status === filter);
  const unit = visible.find((item) => item.id === picked) ?? visible[0];
  const records = Object.values(inventory);
  const money = (value: number) => formatMoney(locale, value);
  const stats = [
    { key: "Available" as const, value: records.filter((item) => item.status === "Available").length, icon: Building2 },
    { key: "Reserved" as const, value: records.filter((item) => item.status === "Reserved").length, icon: Tag },
    { key: "Sold" as const, value: records.filter((item) => item.status === "Sold").length, icon: CircleCheck },
    { key: "sales" as const, value: money(records.reduce((sum, item) => sum + (item.salePrice ?? 0), 0)), icon: Wallet },
  ];

  function select(id: string) {
    setPicked(id);
    setNotice("");
  }

  return (
    <>
      <div className="inventory-metrics" aria-label={t.summary}>
        {stats.map(({ key, value, icon: Icon }) => (
          <div className="pipeline-card" key={key}><span><Icon size={15} />{key === "sales" ? t.recordedSales : t.labels[key]}</span><strong>{value}</strong></div>
        ))}
      </div>
      <div className="developer-grid">
        <section className="dash-panel" aria-labelledby="inventory-heading">
          <div className="panel-heading">
            <div><h2 id="inventory-heading">{t.inventory}</h2><p>{t.inventoryHint}</p></div>
            <div className="select-field">
              <label htmlFor="status-filter">{t.availability}</label>
              <select id="status-filter" value={filter} onChange={(event) => {
                setFilter(event.target.value as typeof filter);
                setNotice("");
              }}>
                <option value="All">{t.allStatuses}</option>
                {statuses.map((status) => <option key={status} value={status}>{t.labels[status]}</option>)}
              </select>
            </div>
          </div>
          <div className="panel-section floor-section">
            <div className="floor-toolbar">
              <span><Layers3 size={16} /> {fill(t.level, { level: String(floor).padStart(2, "0") })}</span>
              <div className="floor-switch" role="group" aria-label={t.selectFloor}>
                {floors.map((level) => <button key={level} type="button" className="small-button" aria-pressed={floor === level} onClick={() => {
                  setFloor(level);
                  setNotice("");
                }}>{fill(t.floor, { floor: level })}</button>)}
              </div>
            </div>
            <svg className="inventory-plan" viewBox="0 0 442 229" role="group" aria-label={fill(t.floorPlan, { floor })}>
              <rect x="14" y="13" width="414" height="202" rx="4" className="inventory-outline" />
              <path d="M221 13v202M14 114h414" className="inventory-corridor" />
              {levelUnits.map(({ id }, index) => {
                const [x, y] = slots[index];
                const status = inventory[id].status;
                const enabled = filter === "All" || filter === status;
                return (
                  <g key={id} role="button" tabIndex={enabled ? 0 : -1} aria-label={fill(t.mapUnit, { unit: id, status: t.labels[status] })}
                    aria-pressed={unit?.id === id} aria-disabled={!enabled} className={`plan-tile map-${status.toLowerCase()}`}
                    onClick={() => { if (enabled) select(id); }}
                    onKeyDown={(event) => {
                      if (enabled && (event.key === "Enter" || event.key === " ")) {
                        event.preventDefault();
                        select(id);
                      }
                    }}>
                    <rect x={x} y={y} width="172" height="72" rx="5" />
                    <text x={x + 14} y={y + 30} className="map-unit">{fill(t.unitLabel, { unit: id })}</text>
                    <circle cx={x + 17} cy={y + 50} r="3" />
                    <text x={x + 27} y={y + 54} className="map-status">{t.labels[status]}</text>
                  </g>
                );
              })}
            </svg>
          </div>
          <div className="inventory-list" aria-label={t.floorUnits}>
            {visible.length ? visible.map(({ id, layout }) => (
              <button key={id} className="inventory-row" type="button" aria-pressed={unit?.id === id} onClick={() => select(id)}>
                <span><strong>{fill(t.unitLabel, { unit: id })}</strong><span>{t.layouts[layout]}</span></span>
                <span className="inventory-row-price">{money(askingPrice(id))}</span>
                <StatusChip status={inventory[id].status} />
              </button>
            )) : <p className="empty-row">{fill(t.noFloorUnits, { floor })}</p>}
          </div>
        </section>
        <section className="dash-panel" aria-labelledby="unit-heading">
          {unit ? (
            <>
              <div className="panel-heading"><div><p className="eyebrow">{t.unitDetails}</p><h2 id="unit-heading">{fill(t.unitLabel, { unit: unit.id })}</h2><p>{t.layouts[unit.layout]} · {fill(t.area, { area: unit.area })}</p></div><StatusChip status={inventory[unit.id].status} /></div>
              <div className="panel-section price-grid">
                <div><span>{t.askingPrice}</span><strong>{money(askingPrice(unit.id))}</strong></div>
                <div><span>{t.soldPrice}</span><strong>{inventory[unit.id].salePrice === null ? "—" : money(inventory[unit.id].salePrice!)}</strong></div>
              </div>
              <InventoryEditor key={`${unit.id}:${inventory[unit.id].status}:${inventory[unit.id].salePrice}`} id={unit.id} record={inventory[unit.id]} onSave={() => setNotice(fill(t.unitUpdated, { unit: unit.id }))} />
              <div className="panel-section">
                <Link className="small-button" href={tourPath(locale, unit.id)} target="_blank" rel="noopener noreferrer">{t.previewBuyer} <ArrowUpRight size={15} /></Link>
              </div>
            </>
          ) : <div className="empty-detail"><h2 id="unit-heading">{t.noUnit}</h2><p>{t.changeFilter}</p></div>}
          <div className="save-notice" role="status">{notice}</div>
        </section>
      </div>
    </>
  );
}

function InventoryEditor({ id, record, onSave }: { id: string; record: Inventory; onSave: () => void }) {
  const { t } = useI18n();
  const [status, setStatus] = useState(record.status);
  const [price, setPrice] = useState(record.salePrice?.toString() ?? "");
  const [problem, setProblem] = useState("");
  const salePrice = status === "Sold" ? Number(price) : null;
  const unchanged = status === record.status && salePrice === record.salePrice;

  return (
    <form className="panel-section stack" onSubmit={(event) => {
      event.preventDefault();
      if (status === "Sold" && !isSalePrice(salePrice)) {
        setProblem(t.invalidPrice);
        return;
      }
      if (saveInventory(id, status, salePrice)) {
        setProblem("");
        onSave();
      }
    }}>
      <h3>{t.updateInventory}</h3>
      <label htmlFor="unit-status">{t.unitStatus}</label>
      <select id="unit-status" value={status} onChange={(event) => {
        setStatus(event.target.value as UnitStatus);
        setProblem("");
      }}>
        {statuses.map((value) => <option key={value} value={value}>{t.labels[value]}</option>)}
      </select>
      {status === "Sold" && <>
        <label htmlFor="sold-price">{t.salePrice}</label>
        <input id="sold-price" type="number" step=".01" min=".01" max="1000000000" inputMode="decimal" value={price} onChange={(event) => {
          setPrice(event.target.value);
          setProblem("");
        }} required />
      </>}
      {status !== "Sold" && record.status === "Sold" && <p className="field-note">{t.clearSale}</p>}
      {problem && <p className="field-note" role="alert">{problem}</p>}
      <button className="button button-primary form-submit" type="submit" disabled={unchanged}>{t.saveUnit}</button>
    </form>
  );
}
