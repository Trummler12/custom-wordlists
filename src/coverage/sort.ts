// Ordering the coverage rows. The default order surfaces the gaps a contributor came for —
// the URL language's missing labels first — and clicking a column header re-sorts by it.
// Pure and tested; the page just holds the SortState and renders sortItems' output.

import { type CoverageItem, needsWork, rankOf, severity } from "./states";

/** A row as the sort reads it; a missing `name` sorts as "". */
export type SortableItem = CoverageItem;

/** A sortable column: the name column, the numeric column, or a language code. */
export type SortKey = "name" | "num" | (string & {});
export type SortDir = "asc" | "desc";
export interface SortState {
  /** null is the initial, no-column-clicked state (most-gaps order). */
  key: SortKey | null;
  dir: SortDir;
}

// "Missing" means any cell that asks for work (states.ts); a row weighs by its most serious
// cells first, and a language column ranks its cells by how much: ✗ and ¿ first, a clean
// label last.
const missingCount = severity;
const isMissing = (it: SortableItem, lang: string) => needsWork(it, lang);

/** The direction a column takes on its first click: names A→Z, everything else "most
 *  first" — the largest number, or the missing labels on top. */
export function firstDir(key: SortKey): SortDir {
  return key === "name" ? "asc" : "desc";
}

interface Criterion {
  of: (it: SortableItem) => number | string;
  dir: SortDir;
}

// The ordered criteria for a sort state. The clicked column leads; shared tie-breakers —
// fewest gaps, then largest number, then name, then id — follow so the order is total and
// stable regardless of the input order. Under a language column the gaps count signed, so
// its missing labels run from the easy wins (otherwise well covered) to the hard cases and
// the rows that have it from the most other gaps to none: the fully covered sink to the
// end. A reversed click mirrors that.
function criteria(state: SortState): Criterion[] {
  const name = (i: SortableItem) => (i.name ?? "").toLowerCase();
  const byName: Criterion = { of: name, dir: "asc" };
  const byNum: Criterion = { of: (i) => i.num ?? -Infinity, dir: "desc" };
  const byGaps: Criterion = { of: missingCount, dir: "asc" };
  const byId: Criterion = { of: (i) => i.qid, dir: "asc" };
  if (state.key === "name") return [{ of: name, dir: state.dir }, byId];
  if (state.key === "num") return [{ of: (i) => i.num ?? -Infinity, dir: state.dir }, byName, byId];
  if (state.key === null) return [byGaps, byNum, byName, byId];
  const lang = state.key;
  const signedGaps = (i: SortableItem) => (isMissing(i, lang) ? missingCount(i) : -missingCount(i));
  const flip: SortDir = state.dir === "desc" ? "asc" : "desc";
  return [{ of: (i) => rankOf(i, lang), dir: state.dir }, { of: signedGaps, dir: flip }, byNum, byName, byId];
}

const cmp = (a: number | string, b: number | string): number =>
  typeof a === "string" || typeof b === "string" ? String(a).localeCompare(String(b)) : a - b;

/** A stable, total ordering of the items for the given sort state. Each criterion is read
 *  once per item, not once per comparison: a row's weight walks all its cells. */
export function sortItems<T extends SortableItem>(items: readonly T[], state: SortState): T[] {
  const crit = criteria(state);
  const keyed = items.map((item) => ({ item, keys: crit.map(({ of }) => of(item)) }));
  keyed.sort((a, b) => {
    for (let i = 0; i < crit.length; i++) {
      const d = cmp(a.keys[i], b.keys[i]) * (crit[i].dir === "desc" ? -1 : 1);
      if (d) return d;
    }
    return 0;
  });
  return keyed.map((k) => k.item);
}
