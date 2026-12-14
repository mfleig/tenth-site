import type { Activity } from "@/features/demo/data";
import type { Locale } from "./locale";
import { fill, messages } from "./messages";

export function activityText(locale: Locale, item: Activity) {
  const copy = messages[locale];
  switch (item.kind) {
    case "note":
      return item.text ?? "";
    case "added":
      return copy.events.added;
    case "stage":
      return fill(copy.events.stage, { stage: item.stage ? copy.labels[item.stage] : "" });
    case "next":
      return fill(copy.events.next, { text: item.text ?? "" });
    case "cleared-next":
      return copy.events.clearedNext;
    case "shortlist-add":
      return fill(copy.events.shortlistAdd, { unit: item.unitId ?? "" });
    case "shortlist-remove":
      return fill(copy.events.shortlistRemove, { unit: item.unitId ?? "" });
    case "tour":
      return fill(copy.events.tour, { unit: item.unitId ?? "" });
    case "seed":
      return item.key ? copy.events[item.key] : "";
  }
}

export function nextActionText(locale: Locale, nextAction: string, key: "maya" | "jordan" | null) {
  return key ? messages[locale].seedNext[key] : nextAction;
}
