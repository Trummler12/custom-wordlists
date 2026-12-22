// The state of one coverage cell, read back from the exceptions the build stores
// (scripts/lib/coverage-check.mjs decides them, #40 step 4b; this side only reads). Pure, so
// the page and the sort share it and the tests run in node.

import { MARK_CASE } from "./legend";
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
  /** The other item an alias names: by its label (`oa`), by its title (`ot`). */
  oa?: string;
  ot?: string;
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
  /** A plain label's text where it isn't `name`, for the hover. */
  p?: Record<string, string>;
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
export function stateRank(item: CoverageItem, lang: string): number {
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

/** A hover's fields, in its order. */
export type HoverKind = "label" | "mul" | "aliases" | "wiki";
/** What a hover says under a field: a legend case's text (`id`), or one of the hover's own
 *  notes (`own`, ui.cellHover.notes); `other` the qid a note names. */
export interface HoverNote {
  id: string;
  own?: boolean;
  cosmetic?: boolean;
  other?: string;
}
/** A field with its value ("- no …" without one) and what is wrong with it. */
export interface HoverField {
  kind: HoverKind;
  value?: string;
  notes: HoverNote[];
}

/** The field each mark speaks about. */
const FIELD_OF: Record<string, HoverKind> = {
  inv: "label", case: "label", dup: "label", scr: "label", look: "label", br: "label", brs: "label", brm: "label", bra: "label",
  two: "label", e: "label",
  mull: "mul", muln: "mul",
  als: "aliases", alk: "aliases", alc: "aliases", alb: "aliases", alx: "aliases", alt: "aliases", inva: "aliases", codes: "aliases",
  sc: "wiki", sd: "wiki", sp: "wiki", ss: "wiki", more: "wiki", less: "wiki", al: "wiki", ab: "wiki", abt: "wiki", rd: "wiki", rdi: "wiki", w: "wiki",
  ws: "wiki", l1: "wiki", l2: "wiki", x: "wiki", en: "wiki", invt: "wiki",
};

/** States whose meaning rests on `mul` and the Wikipedia page, so the hover shows both. */
const READS_MUL_AND_WIKI = new Set(["M", "~", "↪", "?", "¿", "x"]);

/** A cell's hover after the language: the label, then `mul`, the aliases and the Wikipedia
 *  page where the case involves them, each with what is wrong with it (Trummler,
 *  2026-12-17). A plain label shows the label alone. */
export function hoverOf(item: CoverageItem, lang: string): HoverField[] {
  const missing = !!item.miss?.includes(lang);
  const cell = missing ? undefined : cellOf(item, lang);
  const s = missing ? "x" : cell?.s;
  const notes: Record<HoverKind, HoverNote[]> = { label: [], mul: [], aliases: [], wiki: [] };
  const note = (kind: HoverKind, n: HoverNote) => {
    if (!notes[kind].some((x) => x.id === n.id)) notes[kind].push(n);
  };

  const enOnly = enTitleOnly(cell);
  for (const m of cell?.k ?? []) {
    if (enOnly && m === "w") continue;
    if (m === "x" && cell?.o) { note("wiki", { id: "crossed", own: true, other: cell.o }); continue; }
    if (m === "alx" && cell?.oa) { note("aliases", { id: "aliasOther", own: true, cosmetic: true, other: cell.oa }); continue; }
    if (m === "alt" && cell?.ot) { note("aliases", { id: "aliasOtherTitle", own: true, cosmetic: true, other: cell.ot }); continue; }
    let id = MARK_CASE[m];
    if (m === "muln" && s) id = s === "?" ? "qNowhere" : "tildeNowhere";
    if (["sc", "sd", "sp"].includes(m) && s === "~") id = "Mspell";
    if (id && FIELD_OF[m]) note(FIELD_OF[m], { id, cosmetic: isCosmetic(m, cell) || (enOnly && m === "en") });
  }
  if (s === "M") note("wiki", { id: "M", own: true });
  if (s === "~" && !notes.wiki.some((n) => n.id === "Mspell")) note("wiki", { id: item.mul ? "tilde" : "tildeNoMul", own: true });
  if (s === "↪") note("wiki", { id: "redirect", own: true });
  if (s === "?") note("mul", { id: "q", own: true });
  if (s === "¿") note("mul", { id: "foreign", own: true });
  if (s === "A") note("aliases", { id: "A", own: true });
  if (s === "x" && item.mul) note("mul", { id: "mulUnfit", own: true });

  const both = !!s && READS_MUL_AND_WIKI.has(s);
  const label = s ? undefined : cell ? cell.l : (item.p?.[lang] ?? item.name);
  const fields: HoverField[] = [{ kind: "label", value: label, notes: notes.label }];
  if (both || notes.mul.length) fields.push({ kind: "mul", value: item.mul, notes: notes.mul });
  if (s === "A" || cell?.a || notes.aliases.length) fields.push({ kind: "aliases", value: cell?.a?.join(", "), notes: notes.aliases });
  if (both || cell?.t || notes.wiki.length) fields.push({ kind: "wiki", value: cell?.t, notes: notes.wiki });
  return fields;
}
