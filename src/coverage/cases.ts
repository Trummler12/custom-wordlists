// Counting the coverage cells per case (#40 step 7b): the case count page and docs/Coverage.md
// (scripts/build-coverage-doc.mjs) share this, so their numbers can't drift apart. Pure.

import { CASES, MARK_CASE, STATE_CASE, type Case } from "./legend";
import { enTitleOnly, isCosmetic } from "./marks";
import { type Cell, type CoverageItem, signOf } from "./states";

/** A case is cosmetic when all its marks are (or it is the en-title band alone). */
export const caseCosmetic = (c: Case): boolean =>
  !!c.cell?.k?.length && (enTitleOnly(c.cell) || c.cell.k.every((m) => isCosmetic(m, c.cell)));

/** Whether a cell falls under a case, read from the case's sample cell, by its state and
 *  marks alone (`countCases` narrows "✓" to the cells that show it). */
export function inCase(c: Case, item: CoverageItem, lang: string): boolean {
  const missing = !!item.miss?.includes(lang);
  if (c.miss || missing) return !!c.miss && missing;
  const cell = item.c?.[lang];
  if ((c.cell?.s ?? null) !== (cell?.s ?? null)) return false;
  const want = c.cell?.k ?? [];
  if (!want.length) return true;
  const k = cell?.k ?? [];
  if (c.id === "Mspell") return k.some((m) => ["sc", "sd", "sp"].includes(m));
  if (c.id === "wEn") return enTitleOnly(cell);
  if (c.id === "w") return k.includes("w") && !enTitleOnly(cell);
  if (c.id === "wL1") return k.includes("l1") || k.includes("l2");
  if (c.id === "e") return k.includes("e");
  return want.every((m) => k.includes(m));
}

/** One combination of state and marks: the sample cell its chip is drawn from, the cases its
 *  text joins (the base case first, "✓" only where the cell shows it), and how many cells
 *  carry exactly it. */
export interface Combo {
  key: string;
  missing: boolean;
  cell?: Cell;
  cases: string[];
  n: number;
}

/** What a topic's cells count to: a case its cells, a subcase every cell carrying its mark.
 *  `plain` is a base case's cells in none of its refining subcases (`nested`),
 *  with the cosmetic subcases counted (`on`) or folded into the base (`off`); `combos` is
 *  every cell once, likewise with or without its cosmetic marks. */
export interface CaseCounts {
  cells: number;
  byCase: Record<string, number>;
  plain: { on: Record<string, number>; off: Record<string, number> };
  combos: { on: Combo[]; off: Combo[] };
}

const sampleOf = (c: Case): CoverageItem => ({ qid: c.id, ...(c.miss ? { miss: ["x"] } : c.cell ? { c: { x: c.cell } } : {}) });
const BY_ID = new Map(CASES.map((c) => [c.id, c]));

/** Whether a subcase refines its case: its own sample cell falls under the case. Most do; the
 *  label subcases of "¿" and ")(" (a label in another script, a bracket at its start) and "M"
 *  spelt slightly otherwise are cells of another state, listed there for what they share. */
export const nested = (sub: Case): boolean => {
  const parent = sub.parent ? BY_ID.get(sub.parent) : undefined;
  return !!parent && inCase(parent, sampleOf(sub), "x") && (parent.id !== "check" || signOf(sampleOf(sub), "x") === "✓");
};

/** Per base case, the subcases that refine it. */
const SUBS = new Map(CASES.filter((c) => !c.parent).map((c) => [c.id, CASES.filter((s) => s.parent === c.id && nested(s))]));

/** The marks a cell shows: all, or without the cosmetic ones (the en-title band whole). */
function shownMarks(cell: Cell | undefined, cosmetic: boolean): string[] {
  const k = cell?.k ?? [];
  if (cosmetic) return k;
  if (enTitleOnly(cell)) return k.filter((m) => m !== "w" && m !== "en" && !isCosmetic(m, cell));
  return k.filter((m) => !isCosmetic(m, cell));
}

function comboOf(item: CoverageItem, lang: string, cosmetic: boolean): Omit<Combo, "n"> {
  if (item.miss?.includes(lang)) return { key: "✗", missing: true, cases: ["x"] };
  const cell = item.c?.[lang];
  const k = [...shownMarks(cell, cosmetic)].sort();
  const base = cell?.s ? STATE_CASE[cell.s] : "check";
  // A label showing another sign ("w", ")(") is that sign's case, not also "✓", as it counts.
  const own = base === "check" && signOf(item, lang) !== "✓" ? [] : [base];
  const cases = [...new Set([...own, ...k.map((m) => MARK_CASE[m] ?? m)])];
  const sample: Cell = { ...(cell?.s ? { s: cell.s } : { l: "" }), ...(k.length ? { k } : {}) };
  return { key: [cell?.s ?? "✓", ...k].join(" "), missing: false, cell: sample, cases };
}

function addCombo(map: Map<string, Combo>, c: Omit<Combo, "n">) {
  const had = map.get(c.key);
  if (had) had.n++;
  else map.set(c.key, { ...c, n: 1 });
}

/** Every cell of a topic (its items × its languages) counted per case and per combination.
 *  A cell's cases depend on its state and marks alone, so each distinct pair is worked out
 *  once: a few hundred kinds against some 100,000 cells (the page counts them all on load). */
export function countCases(langs: readonly string[], items: readonly CoverageItem[]): CaseCounts {
  const byCase: Record<string, number> = Object.fromEntries(CASES.map((c) => [c.id, 0]));
  const on: Record<string, number> = Object.fromEntries([...SUBS.keys()].map((id) => [id, 0]));
  const off = { ...on };
  const comboOn = new Map<string, Combo>();
  const comboOff = new Map<string, Combo>();
  interface Kind {
    hit: string[];
    plainOn: string[];
    plainOff: string[];
    comboOn: Omit<Combo, "n">;
    comboOff: Omit<Combo, "n">;
  }
  const kinds = new Map<string, Kind>();
  const kindOf = (item: CoverageItem, lang: string): Kind => {
    const missing = !!item.miss?.includes(lang);
    const cell = missing ? undefined : item.c?.[lang];
    const key = missing ? "\u0000" : `${cell?.s ?? ""}|${(cell?.k ?? []).join(",")}`;
    const had = kinds.get(key);
    if (had) return had;
    const hit = new Set(CASES.filter((c) => inCase(c, item, lang)).map((c) => c.id));
    // "✓" holds the cells that show it: a label with another sign ("w", ")(") counts under
    // that sign's case. A mark counts wherever it is drawn, so "= alias" also counts the
    // cells where it sits beside a "w".
    if (hit.has("check") && signOf(item, lang) !== "✓") hit.delete("check");
    const plainOn: string[] = [];
    const plainOff: string[] = [];
    for (const [id, subs] of SUBS) {
      if (!hit.has(id)) continue;
      if (!subs.some((s) => hit.has(s.id))) plainOn.push(id);
      if (!subs.some((s) => hit.has(s.id) && !caseCosmetic(s))) plainOff.push(id);
    }
    const kind = { hit: [...hit], plainOn, plainOff, comboOn: comboOf(item, lang, true), comboOff: comboOf(item, lang, false) };
    kinds.set(key, kind);
    return kind;
  };
  let cells = 0;
  for (const item of items) {
    for (const lang of langs) {
      cells++;
      const k = kindOf(item, lang);
      for (const id of k.hit) byCase[id]++;
      for (const id of k.plainOn) on[id]++;
      for (const id of k.plainOff) off[id]++;
      addCombo(comboOn, k.comboOn);
      addCombo(comboOff, k.comboOff);
    }
  }
  const sorted = (m: Map<string, Combo>) => [...m.values()].sort((a, b) => b.n - a.n || a.key.localeCompare(b.key));
  return { cells, byCase, plain: { on, off }, combos: { on: sorted(comboOn), off: sorted(comboOff) } };
}

/** Several topics' combinations as one list: per key the count in each topic, most cells in
 *  all first. */
export function mergeCombos(per: readonly (readonly Combo[])[]): { combo: Combo; counts: number[]; total: number }[] {
  const rows = new Map<string, { combo: Combo; counts: number[]; total: number }>();
  per.forEach((list, i) => {
    for (const c of list) {
      const row = rows.get(c.key) ?? { combo: c, counts: per.map(() => 0), total: 0 };
      row.counts[i] += c.n;
      row.total += c.n;
      rows.set(c.key, row);
    }
  });
  return [...rows.values()].sort((a, b) => b.total - a.total || a.combo.key.localeCompare(b.combo.key));
}
