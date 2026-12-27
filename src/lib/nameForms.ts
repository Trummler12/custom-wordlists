// The name forms an entry may carry, from their one list (schema/name-variants.json), so
// resolving, rendering and matching all walk the same keys. "Name form", not "variant":
// a variant here is a way a language is written (locale/variants.ts: romaji, es-419).

import list from "../../schema/name-variants.json";
import type { ResolvedForms } from "./types";

export type FormKey = keyof ResolvedForms;

/** Every form key, in the list's order. */
export const FORM_KEYS = list.forms.map((f) => f.key) as FormKey[];

/** The forms that may hold several values (old names, others). */
export const LIST_FORMS: ReadonlySet<FormKey> = new Set(list.forms.filter((f) => f.list).map((f) => f.key as FormKey));

/** Whether an object entry is a named-forms entry (rather than a language map). */
export const isNamedForms = (obj: object): boolean => FORM_KEYS.some((k) => k in obj);

/** The form the `long` names mode reads: official, else full, else the hand-curated long. */
export const longForm = (w: ResolvedForms): string | undefined => w.official ?? w.full ?? w.long;

/** A value's rank as the data marks it: "+" preferred, "-" deprecated, none normal. */
export type Rank = "+" | "-" | undefined;

/** A value as the data writes it, unwrapped: `{ "+": v }` and `{ "-": v }` carry their rank,
 *  anything else is a plain value at normal rank (a language map has no such key). */
export function unmark<T>(v: T | { "+": T } | { "-": T }): { value: T; rank: Rank } {
  if (typeof v === "object" && v !== null) {
    if ("+" in v) return { value: v["+"], rank: "+" };
    if ("-" in v) return { value: v["-"], rank: "-" };
  }
  return { value: v as T, rank: undefined };
}

const segmenter = new Intl.Segmenter();
/** Length in visible characters (grapheme clusters), as a player counts it. */
const len = (s: string): number => [...segmenter.segment(s)].length;

/** The value a single form shows by default (#40 step 6c; #41's panel makes it a choice),
 *  first in the returned order, the rest after it as the data has them. Only the best rank
 *  present competes, so a preferred value wins within its language. `official` takes the
 *  shortest value still longer than pref, else the longest; `short` the label where Wikidata
 *  gives it as a short name too, else the longest still shorter than pref, else the
 *  shortest; any other form its first value. Ties alphabetical. Deprecated values are left
 *  out before this. */
export function pickFirst(form: FormKey, values: { name: string; rank: Rank }[], pref?: string): string[] {
  const names = values.map((v) => v.name);
  const best = values.some((v) => v.rank === "+") ? values.filter((v) => v.rank === "+").map((v) => v.name) : names;
  const sorted = [...best].sort((a, b) => len(a) - len(b) || a.localeCompare(b));
  let first = names[0];
  if (form === "official") first = sorted.find((n) => pref !== undefined && len(n) > len(pref)) ?? sorted[sorted.length - 1];
  else if (form === "short") {
    const shorter = sorted.filter((n) => pref === undefined || len(n) < len(pref));
    const top = shorter.length ? len(shorter[shorter.length - 1]) : 0;
    first = pref !== undefined && best.includes(pref) ? pref : shorter.length ? shorter.find((n) => len(n) === top)! : sorted[0];
  }
  return [first, ...names.filter((n) => n !== first)];
}
