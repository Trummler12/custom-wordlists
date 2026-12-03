// The state of one coverage cell, read back from the exceptions the build stores
// (scripts/geography/coverage.mjs decides them; this side only reads). Pure, so the page
// and the sort share it and the tests run in node.

/** An item as data/coverage/<topic>.json carries it. A field lists the languages in that
 *  state, or maps them to what the cell's hover shows; a language in none has a label. */
export interface CoverageItem {
  qid: string;
  /** Absent when Wikidata has no label in any covered language. */
  name?: string;
  num?: number;
  /** ✗: no label, no article, no `mul` that could apply. */
  miss?: string[];
  /** O: no label, but the article's title confirms `mul` (the builds use it). */
  o?: string[];
  /** ~: no label, an article whose title is a candidate. */
  t?: Record<string, string>;
  /** A: no label, but aliases in that language. */
  a?: Record<string, string[]>;
  /** ?: no label, no article, `mul` as an unconfirmed suggestion. */
  m?: string[];
  /** ¿: as "?", but the `mul` label is in a non-Latin script. */
  q?: string[];
  /** )(: a label ending in a disambiguator in brackets. */
  d?: Record<string, string>;
  /** The `mul` label, where a hover or the row mark needs it. */
  mul?: string;
}

export type CellState = "label" | "bracket" | "mul" | "title" | "alias" | "suggest" | "foreign" | "none";

export const SIGN: Record<CellState, string> = {
  label: "✓",
  bracket: ")(",
  mul: "O",
  title: "~",
  alias: "A",
  suggest: "?",
  foreign: "¿",
  none: "✗",
};

/** How much work a cell takes, most first: the order a language column sorts by. */
const RANK: Record<CellState, number> = {
  none: 6,
  foreign: 6,
  alias: 5,
  suggest: 4,
  title: 3,
  bracket: 2,
  mul: 1,
  label: 0,
};

export function cellState(item: CoverageItem, lang: string): CellState {
  if (item.miss?.includes(lang)) return "none";
  if (item.q?.includes(lang)) return "foreign";
  if (item.a?.[lang]) return "alias";
  if (item.m?.includes(lang)) return "suggest";
  if (item.t?.[lang] !== undefined) return "title";
  if (item.d?.[lang] !== undefined) return "bracket";
  if (item.o?.includes(lang)) return "mul";
  return "label";
}

export const rankOf = (item: CoverageItem, lang: string): number => RANK[cellState(item, lang)];

/** Whether a state asks for work: everything but a clean label and a confirmed `mul`. */
export const needsWork = (s: CellState): boolean => RANK[s] >= RANK.bracket;

/** The cells of an item that ask for work, across all its languages. */
export function gapCount(item: CoverageItem): number {
  const n = (x?: object) => (x ? Object.keys(x).length : 0);
  return n(item.miss) + n(item.q) + n(item.a) + n(item.m) + n(item.t) + n(item.d);
}

/** A `mul` label in a non-Latin script concerns every Latin-script language of the item,
 *  so its whole row is marked. */
export const foreignMul = (item: CoverageItem): boolean => !!item.mul && !/\p{Script=Latin}/u.test(item.mul);

/** What a cell's hover shows beyond its state: the candidate to check. */
export function hoverValue(item: CoverageItem, lang: string): { kind: "title" | "mul" | "aliases" | "label"; value: string } | null {
  switch (cellState(item, lang)) {
    case "title":
      return { kind: "title", value: item.t![lang] };
    case "suggest":
    case "foreign":
      return item.mul ? { kind: "mul", value: item.mul } : null;
    case "alias":
      return { kind: "aliases", value: item.a![lang].join(", ") };
    case "bracket":
      return { kind: "label", value: item.d![lang] };
    default:
      return null;
  }
}
