"use client";

import { hrefFor } from "@/lib/i18n/locale";
import { fill } from "@/lib/i18n/messages";
import { useI18n } from "@/lib/i18n/use-i18n";
import { getPublicUnit, publicUnits, threeHotspots, tourPath, type Room, type RoomId } from "./property";
import { ArrowLeft, ArrowRight, Box, Grid2X2, Layers3, Ruler, ScanLine } from "lucide-react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Component, useState, type ReactNode } from "react";

function SceneLoading() {
  const { t } = useI18n();
  return <div className="scene-message" role="status">{t.loading}</div>;
}

const PropertyScene = dynamic(() => import("./PropertyScene"), {
  ssr: false,
  loading: () => <SceneLoading />,
});

export function PropertyTour() {
  const search = useSearchParams();
  const unit = getPublicUnit(search.get("unit"));
  if (!unit) return <PropertyOverview />;
  const room = unit.rooms.find((entry) => entry.id === search.get("room"));
  return <UnitTour key={unit.id} unit={unit} room={room} />;
}

export function PropertyOverview() {
  const { locale, t } = useI18n();
  const featured = publicUnits.find((unit) => unit.hasModel)!;
  return (
    <div className="property-overview">
      <section className="tour-panel featured-unit" aria-labelledby="featured-unit">
        <div>
          <p className="eyebrow">{t.featuredEyebrow}</p>
          <h2 id="featured-unit">{t.featuredTitle}</h2>
          <p>{t.featuredText}</p>
          <Link className="button button-primary" href={tourPath(locale, featured.id)}>{fill(t.exploreUnit, { unit: featured.id })} <ArrowRight size={17} /></Link>
        </div>
        <FloorPlan rooms={featured.rooms} />
      </section>
      <section className="tour-panel property-index" aria-labelledby="all-residences">
        <h2 id="all-residences">{t.allResidences}</h2>
        <div className="residence-links">
          {publicUnits.map((unit) => (
            <Link href={tourPath(locale, unit.id)} key={unit.id}>
              <span><strong>{fill(t.unitLabel, { unit: unit.id })}</strong><span>{t.layouts[unit.layout]} · {fill(t.area, { area: unit.area })}</span></span>
              <ArrowRight size={15} />
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}

function UnitTour({ unit, room }: { unit: (typeof publicUnits)[number]; room: Room | undefined }) {
  const { locale, t } = useI18n();
  const [showScene, setShowScene] = useState(false);
  const roomCopy = room ? t.rooms[room.id] : undefined;

  return (
    <>
      <Link className="text-link tour-back" href={hrefFor(locale, "/properties/aster-house/")}><ArrowLeft size={16} /> {t.allResidences}</Link>
      <div className="unit-tour-grid">
        <section className="tour-panel tour-viewer" aria-label={t.viewer}>
          <div className="tour-panel-heading">
            <div><p className="eyebrow">{fill(t.residence, { unit: unit.id })}</p><h2>{showScene ? t.threeD : t.floorPlanTitle}</h2></div>
            {unit.hasModel && (
              <button className={`button ${showScene ? "button-quiet" : "button-primary"}`} type="button" aria-expanded={showScene} aria-controls={showScene ? "scene-stage" : undefined} onClick={() => setShowScene(!showScene)}>
                {showScene ? <Grid2X2 size={16} /> : <Box size={17} />} {showScene ? t.showPlan : t.explore3d}
              </button>
            )}
          </div>
          {showScene && (
            <div className="scene-stage" id="scene-stage">
              <SceneBoundary><PropertyScene room={room?.id} /></SceneBoundary>
            </div>
          )}
          <div className={showScene ? "tour-floor-compact" : "tour-floor"}>
            {showScene && <h3>{t.floorPlanTitle}</h3>}
            <FloorPlan rooms={unit.rooms} active={room?.id} />
            <p className="tour-plan-note"><ScanLine size={14} /> {t.planNote}</p>
          </div>
        </section>
        <section className="tour-panel tour-details" aria-labelledby="residence-heading">
          <div className="tour-panel-heading">
            <div><p className="eyebrow">{t.detailsEyebrow}</p><h2 id="residence-heading">{fill(t.unitLabel, { unit: unit.id })}</h2><p>{t.layouts[unit.layout]}</p></div>
          </div>
          <div className="tour-facts">
            <span><Layers3 size={16} /> {fill(t.floor, { floor: unit.floor })}</span>
            <span><Ruler size={16} /> {fill(t.area, { area: unit.area })}</span>
            <span><Box size={16} /> {unit.beds === 0 ? t.studioBed : unit.beds === 1 ? t.bedOne : fill(t.bed, { count: unit.beds })}</span>
          </div>
          <nav className="tour-rooms" aria-label={t.selectRoom}>
            <h3>{t.exploreLayout}</h3>
            <Link scroll={false} href={tourPath(locale, unit.id)} aria-current={!room ? "location" : undefined}>{t.overview} <ArrowRight size={15} /></Link>
            {unit.rooms.map((item) => (
              <Link scroll={false} key={item.id} href={tourPath(locale, unit.id, item.id)} aria-current={room?.id === item.id ? "location" : undefined}>
                {t.rooms[item.id].name} {unit.hasModel && threeHotspots.includes(item.id) ? <Box size={15} /> : <ArrowRight size={15} />}
              </Link>
            ))}
          </nav>
          <div className="room-detail" aria-live="polite">
            <h3>{roomCopy?.name ?? t.overview}</h3>
            <p>{roomCopy?.detail ?? t.overviewDetail}</p>
            {!unit.hasModel && <p>{t.planFallback}</p>}
          </div>
        </section>
      </div>
    </>
  );
}

function FloorPlan({ rooms, active }: { rooms: readonly Room[]; active?: RoomId }) {
  const { t } = useI18n();
  const depth = Math.max(...rooms.map((room) => room.z + room.depth));
  const point = 40;
  const activeName = active ? t.rooms[active].name : "";
  return (
    <svg className="unit-plan" role="img" aria-label={active ? fill(t.planHighlighted, { room: activeName }) : t.planLabel}
      viewBox={`0 0 404 ${depth * point + 44}`}>
      {rooms.map((room) => (
        <g key={room.id} className={active === room.id ? "active-room" : undefined} data-room={room.id}>
          <rect x={22 + room.x * point} y={22 + room.z * point} width={room.width * point} height={room.depth * point} />
          <text x={22 + (room.x + room.width / 2) * point} y={22 + (room.z + room.depth / 2) * point} dominantBaseline="middle" textAnchor="middle">{t.rooms[room.id].name}</text>
        </g>
      ))}
    </svg>
  );
}

class SceneBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (this.state.failed) return <SceneFallback />;
    return this.props.children;
  }
}

function SceneFallback() {
  const { t } = useI18n();
  return <div className="scene-message" role="status">{t.unavailable}</div>;
}
