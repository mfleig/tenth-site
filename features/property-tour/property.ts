import { hrefFor, type Locale } from "@/lib/i18n/locale";

export const property = {
  name: "Aster House",
  slug: "aster-house",
};

export const floors = [3, 2, 1] as const;
export type Floor = (typeof floors)[number];
export type RoomId = "living" | "bedroom" | "balcony" | "entry" | "bath" | "bedroom-2";
export type Room = {
  id: RoomId;
  x: number;
  z: number;
  width: number;
  depth: number;
};

function room(id: RoomId, x: number, z: number, width: number, depth: number): Room {
  return { id, x, z, width, depth };
}

export const unitPlan304 = [
  room("bedroom", 0, 0, 3.65, 3.8),
  room("bath", 0, 3.8, 2.45, 2.7),
  room("entry", 2.45, 3.8, 1.2, 2.7),
  room("living", 3.65, 0, 5.35, 6.5),
  room("balcony", 3.65, 6.5, 5.35, 1.5),
];

const studioPlan = [
  room("living", 0, 0, 6.4, 6.5),
  room("bath", 6.4, 0, 2.6, 3),
  room("entry", 6.4, 3, 2.6, 3.5),
];

const twoBedPlan = [
  room("bedroom", 0, 0, 3.05, 3.5),
  room("bedroom-2", 0, 3.5, 3.05, 3),
  room("bath", 3.05, 0, 2, 2.25),
  room("entry", 3.05, 2.25, 2, 4.25),
  room("living", 5.05, 0, 3.95, 6.5),
  room("balcony", 5.05, 6.5, 3.95, 1.5),
];

export const threeHotspots: readonly RoomId[] = ["living", "bedroom", "balcony"];

const layouts = [
  { number: 1, layout: "studio", beds: 0, area: 48, rooms: studioPlan },
  { number: 2, layout: "garden", beds: 2, area: 94, rooms: twoBedPlan },
  { number: 3, layout: "corner", beds: 2, area: 101, rooms: twoBedPlan },
  { number: 4, layout: "terrace", beds: 1, area: 76, rooms: unitPlan304 },
] as const;

export type LayoutId = (typeof layouts)[number]["layout"];

export const publicUnits = floors.flatMap((floor) => layouts.map(({ number, layout, beds, area, rooms }) => ({
  id: `${floor}0${number}`,
  floor,
  layout,
  beds,
  area,
  rooms,
  hasModel: floor === 3 && number === 4,
})));

export function getPublicUnit(id: string | null) {
  return publicUnits.find((unit) => unit.id === id);
}

export function tourPath(locale: Locale, unitId: string, roomId?: RoomId) {
  const search = new URLSearchParams({ unit: unitId });
  if (roomId) search.set("room", roomId);
  return `${hrefFor(locale, `/properties/${property.slug}/`)}?${search}`;
}
