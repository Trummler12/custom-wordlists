// The coverage page's variant view (#40 step 7): per item and language, how many values a name
// form has there, and which. Pure and tested; the page loads data/coverage/<topic>.variants.json
// (scripts/geography/coverage.mjs `variantData`) only when a variant is picked.

/** The forms the view offers, as the variant file names them. */
export type VariantForm = "official" | "short" | "old" | "shold";

/** A value as the file writes it: the bare name, or `{ n, r?, s?, e?, t? }` (rank "+" preferred
 *  / "-" deprecated, start, end, `t` an article title standing in for a short name). */
export type VariantValue = string | VariantDetail;
export interface VariantDetail {
  n: string;
  r?: "+" | "-";
  s?: string;
  e?: string;
  t?: 1;
}

export interface VariantItem {
  qid: string;
  /** Per language (or "*" for a form every language shares), per form, the values. */
  v: Record<string, Partial<Record<VariantForm, VariantValue[]>>>;
}

export interface Variants {
  meta: { topic: string; forms: VariantForm[]; shared?: string };
  items: VariantItem[];
}

/** The column key of a form every language shares (the constellations' Latin name). */
export const SHARED = "*";

/** One cell: `n` the values counted (deprecated ones aside), `c` those its colour follows,
 *  `values` all of them for the hover. */
export interface VariantCell {
  n: number;
  c: number;
  values: VariantDetail[];
}

const detail = (v: VariantValue): VariantDetail => (typeof v === "string" ? { n: v } : v);

/** A cell from its values. The number counts every value but the deprecated ones; the colour
 *  follows the values that make the form: the preferred ones where there are any, and for the
 *  ended forms the largest group sharing an end time (two renamings are two groups of one). */
export function variantCell(values: VariantValue[] | undefined, form: VariantForm): VariantCell {
  const all = (values ?? []).map(detail);
  const live = all.filter((v) => v.r !== "-");
  let c: number;
  if (form === "old" || form === "shold") {
    const groups = new Map<string, number>();
    for (const v of live) groups.set(v.e ?? "", (groups.get(v.e ?? "") ?? 0) + 1);
    c = Math.max(0, ...groups.values());
  } else {
    const best = live.filter((v) => v.r === "+");
    c = best.length || live.length;
  }
  return { n: live.length, c, values: all };
}

/** The colour step of a count: 0 grey, 1 green, 2 yellow, 3 orange, 4 and more red. */
export const scaleOf = (c: number): number => Math.min(c, 4);

/** The cell of an item's form in a language column, or the shared column. */
export function cellOf(item: VariantItem | undefined, lang: string, form: VariantForm): VariantCell {
  return variantCell(item?.v[lang]?.[form], form);
}

/** The ⏱ of a cell: a preferred value of the form in view that has ended, a contradiction
 *  worth a fix on Wikidata (preferred marks the current value). Not "every official name has
 *  ended" (#40's draft): the dumps read only the content languages, so Kyiv's current
 *  Ukrainian name is out of sight and the item would look nameless. */
export function clockOf(item: VariantItem | undefined, lang: string, form: VariantForm): boolean {
  return (item?.v[lang]?.[form] ?? []).map(detail).some((v) => v.r === "+" && !!v.e);
}

/** What the hover says about one value beside its name, in the page's words. */
export interface ValueWords {
  preferred: string;
  deprecated: string;
  from: (date: string) => string;
  until: (date: string) => string;
  title: string;
}

/** A value's hover line: its name, then rank, dates and origin in brackets. */
export function valueLine(v: VariantDetail, w: ValueWords): string {
  const notes = [
    v.r === "+" ? w.preferred : v.r === "-" ? w.deprecated : undefined,
    v.s ? w.from(v.s) : undefined,
    v.e ? w.until(v.e) : undefined,
    v.t ? w.title : undefined,
  ].filter((x): x is string => x !== undefined);
  return notes.length ? `${v.n} (${notes.join(", ")})` : v.n;
}
