import { getPublicUnit, publicUnits } from "@/features/property-tour/property";

export const statuses = ["Available", "Reserved", "Sold"] as const;
export type UnitStatus = (typeof statuses)[number];
export const stages = ["New", "Tour shared", "Offer made", "Won", "Lost"] as const;
export type Stage = (typeof stages)[number];

export type Inventory = { status: UnitStatus; salePrice: number | null };
export type SeedKey = "maya" | "jordan" | "sam";
export type NextSeed = Exclude<SeedKey, "sam">;
export type ActivityKind = "note" | "added" | "stage" | "next" | "cleared-next" | "shortlist-add" | "shortlist-remove" | "tour" | "seed";
export type Activity = {
  id: string;
  at: string;
  kind: ActivityKind;
  text?: string;
  stage?: Stage;
  unitId?: string;
  key?: SeedKey;
};
export type Lead = {
  id: string;
  name: string;
  stage: Stage;
  shortlist: string[];
  nextAction: string;
  nextActionKey: NextSeed | null;
  activity: Activity[];
};
export type DemoState = {
  version: 2;
  inventory: Record<string, Inventory>;
  leads: Lead[];
};

const initialInventory: Record<string, Inventory> = {
  "102": { status: "Sold", salePrice: 651000 },
  "201": { status: "Reserved", salePrice: null },
  "203": { status: "Sold", salePrice: 718000 },
  "302": { status: "Reserved", salePrice: null },
};

export const initialState: DemoState = {
  version: 2,
  inventory: Object.fromEntries(publicUnits.map(({ id }) => [id, initialInventory[id] ?? { status: "Available", salePrice: null }])),
  leads: [
    { id: "maya", name: "Maya Chen", stage: "New", shortlist: [], nextAction: "", nextActionKey: "maya", activity: [{ id: "maya-1", at: "2026-03-16T12:00:00Z", kind: "seed", key: "maya" }] },
    { id: "jordan", name: "Jordan Lee", stage: "Tour shared", shortlist: ["303"], nextAction: "", nextActionKey: "jordan", activity: [{ id: "jordan-1", at: "2026-03-15T12:00:00Z", kind: "seed", key: "jordan" }] },
    { id: "sam", name: "Sam Rivera", stage: "Won", shortlist: ["102"], nextAction: "", nextActionKey: null, activity: [{ id: "sam-1", at: "2026-03-14T12:00:00Z", kind: "seed", key: "sam" }] },
  ],
};

export function askingPrice(id: string) {
  return id === "304" ? 695000 : 465000 + (Number(id[0]) - 1) * 28000 + [0, 0, 194000, 218000, 151000][Number(id[2])];
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function isSalePrice(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value) && value > 0 && value <= 1_000_000_000 && Math.abs(Math.round(value * 100) - value * 100) < .0001;
}

const activityKinds = ["note", "added", "stage", "next", "cleared-next", "shortlist-add", "shortlist-remove", "tour", "seed"] as const;

function isActivity(value: unknown): value is Activity {
  if (!isRecord(value) || typeof value.id !== "string" || typeof value.at !== "string" || !Number.isFinite(Date.parse(value.at))) return false;
  if (!activityKinds.some((kind) => kind === value.kind)) return false;
  if (value.kind === "note" || value.kind === "next") return typeof value.text === "string" && value.text.trim().length > 0;
  if (value.kind === "stage") return stages.some((stage) => stage === value.stage);
  if (value.kind === "shortlist-add" || value.kind === "shortlist-remove" || value.kind === "tour") return typeof value.unitId === "string" && Boolean(getPublicUnit(value.unitId));
  if (value.kind === "seed") return value.key === "maya" || value.key === "jordan" || value.key === "sam";
  return true;
}

export function parseDemoState(raw: string | null): DemoState {
  if (!raw) return initialState;
  try {
    const data: unknown = JSON.parse(raw);
    if (!isRecord(data) || data.version !== 2 || !isRecord(data.inventory) || !Array.isArray(data.leads)) return initialState;
    const inventory = data.inventory;
    if (!publicUnits.every(({ id }) => {
      const item = inventory[id];
      return isRecord(item) && statuses.some((status) => status === item.status) &&
        (item.status === "Sold" ? isSalePrice(item.salePrice) : item.salePrice === null);
    })) return initialState;
    const ids = new Set<string>();
    for (const lead of data.leads as unknown[]) {
      if (!isRecord(lead) || typeof lead.id !== "string" || ids.has(lead.id) ||
        typeof lead.name !== "string" || !lead.name.trim() || typeof lead.nextAction !== "string" ||
        !(lead.nextActionKey === null || lead.nextActionKey === "maya" || lead.nextActionKey === "jordan") ||
        !stages.some((stage) => stage === lead.stage) ||
        !Array.isArray(lead.shortlist) || !lead.shortlist.every((id: unknown) => typeof id === "string" && getPublicUnit(id)) ||
        !Array.isArray(lead.activity) || !lead.activity.every(isActivity)) return initialState;
      ids.add(lead.id);
    }
    return data as DemoState;
  } catch {
    return initialState;
  }
}
