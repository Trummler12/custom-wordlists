// The state of one coverage cell, read back from the exceptions the build stores
// (scripts/lib/coverage-check.mjs decides them, #40 step 4b; this side only reads). Pure, so
// the page and the sort share it and the tests run in node.

import { MARK_CASE, STATE_CASE } from "./legend";
import { enTitleOnly, isCosmetic } from "./marks";

/** A cell that isn't a plain label. `s` is the state where there is no label; `k` the marks
 *  (short codes, see coverage-check.mjs); `t` the article title, `l` the label where a
 *  mark concerns its writing, `a` aliases, `o` the other item of a crossed label. */
export interface Cell {
  s?: "M" | "~" | "↪" | "?" | "¿" | "A";
  k?: string[];
  t?: string;
  l?: string;
  a?: string[];
  o?: string;
}

/** An item as data/coverage/<topic>.json carries it; a language in neither `miss` nor `c`
 *  has a plain label. */
export interface CoverageItem {
  qid: string;
  /** Absent when Wikidata has no label in any covered language. */
  name?: string;
  num?: number;
  /** ✗: no label, no article, no `mul` that could apply. */
  miss?: string[];
  c?: Record<string, Cell>;
  /** The `mul` label, where a hover or the row mark needs it. */
  mul?: string;
}

export type CellState = "label" | "bracket" | "mul" | "title" | "alias" | "suggest" | "foreign" | "none";

export const SIGN: Record<CellState, string> = {
  label: "✓",
  bracket: ")(",
  mul: "M",
  title: "~",
  alias: "A",
  suggest: "?",
  foreign: "¿",
  none: "✗",
};

const BY_S: Record<NonNullable<Cell["s"]>, CellState> = { M: "mul", "~": "title", "↪": "title", "?": "suggest", "¿": "foreign", A: "alias" };

export const cellOf = (item: CoverageItem, lang: string): Cell | undefined => item.c?.[lang];

// A label's sign names its most serious mark, in this order; "✓" when none of them applies.
const LABEL_SIGNS: [string, string[]][] = [
  ["¿", ["scr", "look"]],
  [")(", ["br", "brs", "bra"]],
  ["/", ["two"]],
  ["e", ["e"]],
  ["⇄", ["x"]],
  ["2", ["l2"]],
  ["1", ["l1"]],
  ["w", ["w"]],
];

/** What the cell shows: the state's sign, or for a label its most serious mark's. */
export function signOf(item: CoverageItem, lang: string): string {
  if (item.miss?.includes(lang)) return SIGN.none;
  const cell = cellOf(item, lang);
  if (cell?.s) return cell.s;
  const k = enTitleOnly(cell) ? cell!.k!.filter((m) => m !== "w") : cell?.k;
  return LABEL_SIGNS.find(([, codes]) => codes.some((m) => k?.includes(m)))?.[0] ?? SIGN.label;
}

export function cellState(item: CoverageItem, lang: string): CellState {
  if (item.miss?.includes(lang)) return "none";
  const s = cellOf(item, lang)?.s;
  if (s) return BY_S[s];
  return signOf(item, lang) === SIGN.bracket ? "bracket" : "label";
}

/** Whether a cell asks for work: every sign but "✓" and "M". */
export function needsWork(item: CoverageItem, lang: string): boolean {
  const sign = signOf(item, lang);
  return sign !== SIGN.label && sign !== SIGN.mul;
}

/** How much work a cell takes, most first: ✗ and ¿, A, ?, ~ and ↪, a label needing work,
 *  M, ✓. */
function stateRank(item: CoverageItem, lang: string): number {
  const s = cellState(item, lang);
  if (s === "none" || s === "foreign") return 6;
  if (s === "alias") return 5;
  if (s === "suggest") return 4;
  if (s === "title") return 3;
  if (s === "mul") return 1;
  return needsWork(item, lang) ? 2 : 0;
}

const markCount = (item: CoverageItem, lang: string): number => cellOf(item, lang)?.k?.length ?? 0;

/** A language column's order: the state, ties by the number of marks (fewer than 100). */
export const rankOf = (item: CoverageItem, lang: string): number => stateRank(item, lang) * 100 + markCount(item, lang);

const langsOf = (item: CoverageItem): string[] => [...(item.miss ?? []), ...Object.keys(item.c ?? {})];

/** The cells of an item that ask for work, across all its languages. */
export const gapCount = (item: CoverageItem): number => langsOf(item).filter((l) => needsWork(item, l)).length;

/** A row's weight: its count of the most serious state, ties by the next one and so on, no
 *  weights between them. One number, base 100 (a topic has fewer than 100 columns), so it
 *  compares in one step. */
export function severity(item: CoverageItem): number {
  const counts = [0, 0, 0, 0, 0];
  for (const l of langsOf(item)) {
    const r = stateRank(item, l);
    if (r >= 2) counts[6 - r]++;
  }
  return counts.reduce((acc, n) => acc * 100 + n, 0);
}

/** A `mul` label in a non-Latin script concerns every Latin-script language of the item,
 *  so its whole row is marked. */
export const foreignMul = (item: CoverageItem): boolean => !!item.mul && !/\p{Script=Latin}/u.test(item.mul);

/** What a cell's hover shows: the case its state is explained by, every field its case
 *  and marks involve, and the case each mark is explained by (src/coverage/legend.ts).
 *  `crossed` is the other item's id; the page names it. */
export interface Hover {
  state: string;
  fields: { kind: "label" | "title" | "mul" | "aliases" | "crossed"; value: string }[];
  marks: { id: string; cosmetic: boolean }[];
}

export function hoverOf(item: CoverageItem, lang: string): Hover {
  if (item.miss?.includes(lang)) return { state: "x", fields: [], marks: [] };
  const cell = cellOf(item, lang);
  const fields: Hover["fields"] = [];
  if (cell?.l) fields.push({ kind: "label", value: cell.l });
  if (cell?.t) fields.push({ kind: "title", value: cell.t });
  const readsMul = cell?.s === "M" || cell?.s === "?" || cell?.s === "¿" || (cell?.s === "~" && !!cell.k) || !!cell?.k?.some((m) => m === "mull" || m === "muln");
  if (readsMul && item.mul) fields.push({ kind: "mul", value: item.mul });
  if (cell?.a) fields.push({ kind: "aliases", value: cell.a.join(", ") });
  if (cell?.o) fields.push({ kind: "crossed", value: cell.o });
  const enOnly = enTitleOnly(cell);
  const ids = new Map<string, boolean>();
  for (const m of cell?.k ?? []) {
    if (enOnly && m === "w") continue;
    let id = MARK_CASE[m];
    if (m === "muln" && cell?.s) id = cell.s === "?" ? "qNowhere" : "tildeNowhere";
    if (["sc", "sd", "sp"].includes(m) && cell?.s === "~") id = "Mspell";
    if (id && !ids.has(id)) ids.set(id, isCosmetic(m, cell) || (enOnly && m === "en"));
  }
  return { state: cell?.s ? STATE_CASE[cell.s] : "check", fields, marks: [...ids].map(([id, cosmetic]) => ({ id, cosmetic })) };
}
