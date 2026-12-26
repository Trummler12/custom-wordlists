// Ordering the coverage rows. A URL language opens sorted by its column, its missing labels
// on top; without one the rows run from the fewest gaps to the most. Clicking a column
// header re-sorts by it.
// Pure and tested; the page just holds the SortState and renders sortItems' output.

import { CASES, MARK_CASE } from "./legend";
import { isCosmetic } from "./marks";
import { type CoverageItem, cellOf, needsWork, rankOf, severity, stateRank } from "./states";

/** A row as the sort reads it; a missing `name` sorts as "". */
export type SortableItem = CoverageItem;

/** A sortable column: the name column, the numeric column, or a language code. */
export type SortKey = "name" | "num" | (string & {});
export type SortDir = "asc" | "desc";
export interface SortState {
  /** null is the initial, no-column-clicked state (fewest gaps first). */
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

/** The variant view's cells, for sorting by them (variants.ts): `c` the count the colour
 *  follows, `n` every value. */
export interface VariantCounts {
  langs: readonly string[];
  cell: (it: SortableItem, lang: string) => { n: number; c: number };
}

/** What else the order reads: the variant view's counts, or ("Sort subcases") a language
 *  column's subcases, the cosmetic ones only while they are shown. */
export interface SortOptions {
  variants?: VariantCounts;
  subcases?: { cosmetic: boolean };
}

// A subcase's place is its case's in the legend, so a sorted column groups its cells in the
// order the legend reads. A cell's key lists its shown marks' places, earliest first; a cell
// with none sorts after every cell with one.
const CASE_AT = new Map(CASES.map((c, i) => [c.id, i]));
function subcaseKey(item: SortableItem, lang: string, cosmetic: boolean): string {
  const cell = cellOf(item, lang);
  const at = (cell?.k ?? [])
    .filter((m) => cosmetic || !isCosmetic(m, cell))
    .map((m) => CASE_AT.get(MARK_CASE[m]) ?? CASES.length)
    .sort((a, b) => a - b);
  // Fixed-width digits only: the sort compares strings by locale, which weighs signs apart.
  return at.length ? at.map((i) => String(i).padStart(3, "0")).join("") : "999";
}

// The ordered criteria for a sort state. The clicked column leads; shared tie-breakers —
// fewest gaps, then largest number, then name, then id — follow so the order is total and
// stable regardless of the input order. Under a language column the gaps count signed, so
// its missing labels run from the easy wins (otherwise well covered) to the hard cases and
// the rows that have it from the most other gaps to none: the fully covered sink to the
// end. A reversed click mirrors that.
//
// In the variant view the counts take the place of the label states: the initial order puts
// the rows with the most competing values first (the largest colour count in any column, then
// all values together), and a language column sorts by its colour and number, then by the
// row's counts as the initial order does, so where the column is empty the rows with values
// elsewhere still come first. A reversed click mirrors all of it.
//
// "Sort subcases" splits a language column's states by their subcases before the number of
// marks breaks a tie; the order of the rest stays as it is.
function criteria(state: SortState, opts: SortOptions = {}): Criterion[] {
  const counts = opts.variants;
  const name = (i: SortableItem) => (i.name ?? "").toLowerCase();
  const byName: Criterion = { of: name, dir: "asc" };
  const byNum: Criterion = { of: (i) => i.num ?? -Infinity, dir: "desc" };
  const byGaps: Criterion = { of: missingCount, dir: "asc" };
  const byId: Criterion = { of: (i) => i.qid, dir: "asc" };
  if (state.key === "name") return [{ of: name, dir: state.dir }, byId];
  if (state.key === "num") return [{ of: (i) => i.num ?? -Infinity, dir: state.dir }, byName, byId];
  if (counts) {
    const most = (i: SortableItem) => Math.max(0, ...counts.langs.map((l) => counts.cell(i, l).c));
    const total = (i: SortableItem) => counts.langs.reduce((a, l) => a + counts.cell(i, l).n, 0);
    if (state.key === null) return [{ of: most, dir: "desc" }, { of: total, dir: "desc" }, byNum, byName, byId];
    const lang = state.key;
    return [
      { of: (i) => counts.cell(i, lang).c, dir: state.dir },
      { of: (i) => counts.cell(i, lang).n, dir: state.dir },
      { of: most, dir: state.dir },
      { of: total, dir: state.dir },
      byNum,
      byName,
      byId,
    ];
  }
  if (state.key === null) return [byGaps, byNum, byName, byId];
  const lang = state.key;
  const signedGaps = (i: SortableItem) => (isMissing(i, lang) ? missingCount(i) : -missingCount(i));
  const flip: SortDir = state.dir === "desc" ? "asc" : "desc";
  const byRank: Criterion = { of: (i) => rankOf(i, lang), dir: state.dir };
  const rest = [{ of: signedGaps, dir: flip }, byNum, byName, byId];
  const sub = opts.subcases;
  if (!sub) return [byRank, ...rest];
  return [{ of: (i) => stateRank(i, lang), dir: state.dir }, { of: (i) => subcaseKey(i, lang, sub.cosmetic), dir: flip }, byRank, ...rest];
}

const cmp = (a: number | string, b: number | string): number =>
  typeof a === "string" || typeof b === "string" ? String(a).localeCompare(String(b)) : a - b;

/** A stable, total ordering of the items for the given sort state. Each criterion is read
 *  once per item, not once per comparison: a row's weight walks all its cells. */
export function sortItems<T extends SortableItem>(items: readonly T[], state: SortState, opts?: SortOptions): T[] {
  const crit = criteria(state, opts);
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
