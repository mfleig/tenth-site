"use client";

import { useSyncExternalStore } from "react";
import { getPublicUnit } from "@/features/property-tour/property";
import { initialState, isSalePrice, parseDemoState, type Activity, type DemoState, type Lead, type Stage, type UnitStatus } from "./data";

const storageKey = "tenth:aster-house:v2";
const listeners = new Set<() => void>();
let current = initialState;
let stored: string | null | undefined;

function readStorage() {
  try {
    const raw = window.localStorage.getItem(storageKey);
    if (raw !== stored) {
      stored = raw;
      current = parseDemoState(raw);
    }
  } catch {
    // Keep an in-memory demo when browser storage is disabled.
  }
  return current;
}

function announce() {
  listeners.forEach((listener) => listener());
}

function onStorage(event: StorageEvent) {
  if (event.key === storageKey || event.key === null) {
    readStorage();
    announce();
  }
}

function subscribe(listener: () => void) {
  if (!listeners.size) window.addEventListener("storage", onStorage);
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (!listeners.size) window.removeEventListener("storage", onStorage);
  };
}

function commit(change: (data: DemoState) => DemoState) {
  const previous = readStorage();
  const changed = change(previous);
  current = changed;
  try {
    const raw = JSON.stringify(changed);
    window.localStorage.setItem(storageKey, raw);
    stored = raw;
  } catch {
    // The change stays available until a page reload.
  }
  announce();
}

export function useDemoState() {
  return useSyncExternalStore(subscribe, readStorage, () => initialState);
}

function newId() {
  return crypto.randomUUID?.() ?? Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

function withActivity(lead: Lead, event: Omit<Activity, "id" | "at">): Lead {
  return { ...lead, activity: [{ ...event, id: newId(), at: new Date().toISOString() }, ...lead.activity] };
}

function changeLead(id: string, change: (lead: Lead) => Lead) {
  commit((data) => ({ ...data, leads: data.leads.map((lead) => lead.id === id ? change(lead) : lead) }));
}

export function addLead(name: string) {
  const clean = name.trim().slice(0, 80);
  if (!clean) return null;
  const id = newId();
  const lead = withActivity({ id, name: clean, stage: "New", shortlist: [], nextAction: "", nextActionKey: null, activity: [] }, { kind: "added" });
  commit((data) => ({ ...data, leads: [lead, ...data.leads] }));
  return id;
}

export function setStage(id: string, stage: Stage) {
  changeLead(id, (lead) => lead.stage === stage ? lead : withActivity({ ...lead, stage }, { kind: "stage", stage }));
}

export function updateNextAction(id: string, nextAction: string) {
  const clean = nextAction.trim().slice(0, 160);
  changeLead(id, (lead) => lead.nextAction === clean && !lead.nextActionKey ? lead : withActivity({ ...lead, nextAction: clean, nextActionKey: null }, clean ? { kind: "next", text: clean } : { kind: "cleared-next" }));
}

export function addNote(id: string, text: string) {
  const clean = text.trim().slice(0, 400);
  if (clean) changeLead(id, (lead) => withActivity(lead, { kind: "note", text: clean }));
}

export function toggleShortlist(id: string, unitId: string) {
  if (!getPublicUnit(unitId)) return;
  changeLead(id, (lead) => lead.shortlist.includes(unitId)
    ? withActivity({ ...lead, shortlist: lead.shortlist.filter((unit) => unit !== unitId) }, { kind: "shortlist-remove", unitId })
    : withActivity({ ...lead, shortlist: [...lead.shortlist, unitId] }, { kind: "shortlist-add", unitId }));
}

export function logTourShare(id: string, unitId: string) {
  if (!getPublicUnit(unitId)) return;
  changeLead(id, (lead) => withActivity(lead, { kind: "tour", unitId }));
}

export function saveInventory(id: string, status: UnitStatus, salePrice: number | null) {
  if (!getPublicUnit(id) || (status === "Sold" && !isSalePrice(salePrice))) return false;
  commit((data) => ({
    ...data,
    inventory: { ...data.inventory, [id]: { status, salePrice: status === "Sold" ? salePrice : null } },
  }));
  return true;
}

export function resetDemo() {
  current = initialState;
  try {
    window.localStorage.removeItem(storageKey);
    stored = null;
  } catch {
    // Reset the in-memory demo when browser storage is disabled.
  }
  announce();
}
