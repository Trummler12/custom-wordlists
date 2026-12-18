// How a coverage cell is drawn (#40 step 4b): its fill and the bands, corners and tiles its
// marks add, in the order they are painted. Pure, so the table, the legend's chips and the
// tests share it; CellMarks.svelte only paints what this returns.

import type { Cell } from "./states";

/** The fills, named by role; each maps to a `--fill-*` token in themes.css. "hole" is the
 *  page's own background, a gap in the cell. */
export type Fill = "in" | "mul" | "title" | "suggest" | "out" | "alias" | "foreign" | "redirect" | "form" | "hole";
/** A right triangle in a corner; `flip` turns it about its hypotenuse's midpoint, so its
 *  right angle points into the cell. */
export type Corner = { at: "tl" | "tr" | "bl" | "br"; size: keyof typeof LEG; fill: Fill; flip?: boolean };
export type Tile = "spCase" | "spDia" | "spPunct" | "spStem" | "more";
export interface Drawing {
  fill: Fill;
  /** The top band over a span of the width (thirds for a bracket). */
  top?: { fill: Fill; from: number; to: number };
  bottom?: { fill: Fill; half: boolean };
  corners: Corner[];
  tiles: Tile[];
  /** The square top right: an alias with a bracket. */
  square: boolean;
  /** The alias notches on the right edge: another script (the wide one, edge to edge),
   *  look-alike letters (the narrow one). */
  notches: ("script" | "look")[];
  /** The dashed frame of a duplicate label. */
  dashed: boolean;
}

/** Corner legs as a share of the side; the bands' height. `rim` and `inner` nest inside a
 *  small corner, so a coloured edge of it stays, wide enough to read. */
export const LEG = { mini: 0.15, tiny: 0.25, sub: 0.35, inner: 0.36, rim: 0.43, small: 0.5, large: 0.7 } as const;
/** The alias bracket's square (Trummler, 2026-12-17: a third under the first 0.4). */
export const SQUARE = 0.27;
export const BAND = 0.36;

const STATE_FILL: Record<NonNullable<Cell["s"]>, Fill> = { M: "mul", "~": "title", "↪": "redirect", "?": "suggest", "¿": "foreign", A: "alias" };

/** Marks that change nothing a reader of the word lists would see (the builds strip invisible
 *  characters); hidden unless the page's Cosmetic box is on. The `mul` corner is cosmetic on
 *  a label only. */
const COSMETIC = new Set(["inv", "inva", "invt", "brm", "case", "more", "dup", "en", "als", "alk", "alc", "alb", "alx", "alt", "abt", "mull", "muln", "rd", "rdi"]);
export const isCosmetic = (code: string, cell: Cell | undefined): boolean =>
  COSMETIC.has(code) && !((code === "mull" || code === "muln") && cell?.s);

/** "w" whose only point is that the title is the en label (the label a local form): a
 *  cosmetic case of its own, sign "✓", half the band. */
export const enTitleOnly = (cell: Cell | undefined): boolean =>
  !!cell?.k?.includes("w") && cell.k.includes("en") && !cell.k.some((m) => ["ws", "e", "l1", "l2", "x"].includes(m));

/** Whether a cell has a mark to show beyond its fill and sign. */
export const hasMarks = (cell: Cell | undefined, cosmetic: boolean): boolean =>
  !!cell?.k?.some((m) => cosmetic || !isCosmetic(m, cell));

export function drawingOf(cell: Cell | undefined, missing: boolean, cosmetic: boolean): Drawing {
  const d: Drawing = { fill: missing ? "out" : cell?.s ? STATE_FILL[cell.s] : "in", corners: [], tiles: [], square: false, notches: [], dashed: false };
  const k = new Set((cell?.k ?? []).filter((m) => cosmetic || !isCosmetic(m, cell)));
  const has = (...ms: string[]) => ms.some((m) => k.has(m));

  // A label in another script: violet from the top left, a large green corner left for the
  // label at the bottom right, painted first so the other bottom-right marks go over it.
  if (has("scr")) {
    d.fill = "foreign";
    d.corners.push({ at: "br", size: "large", fill: "in" });
  }
  // The label's writing: the top band.
  if (has("two")) d.top = { fill: "alias", from: 0, to: 1 };
  else if (has("br")) d.top = { fill: has("bra") ? "alias" : "title", from: 2 / 3, to: 1 };
  else if (has("brs")) d.top = { fill: "title", from: 0, to: 1 / 3 };
  else if (has("brm")) d.top = { fill: "title", from: 1 / 3, to: 2 / 3 };
  // Top left, nested large > small > tiny.
  if (has("look")) d.corners.push({ at: "tl", size: "large", fill: "foreign" });
  if (has("codes")) d.corners.push({ at: "tl", size: "large", fill: "out" });
  // Invisible characters or stray space: a hole; in an alias or the title, the hole edged
  // in their colour (magenta, yellow).
  const rims = [has("inva") && "alias", has("invt") && "title"].filter((f): f is Fill => !!f);
  rims.forEach((fill, i) => d.corners.push({ at: "tl", size: i ? "rim" : "small", fill }));
  if (rims.length) d.corners.push({ at: "tl", size: "inner", fill: "hole" });
  else if (has("inv")) d.corners.push({ at: "tl", size: "small", fill: "hole" });
  if (has("alc")) d.corners.push({ at: "tl", size: "sub", fill: "alias" });
  if (has("case")) d.corners.push({ at: "tl", size: "tiny", fill: "title" });
  // Top right: an alias with a bracket (a square under the rest), then `mul`; large and red
  // on "?", where it is the cell's only lead.
  d.square = has("alb");
  if (has("mull")) d.corners.push({ at: "tr", size: "small", fill: "mul" });
  if (has("muln")) d.corners.push(cell?.s === "?" ? { at: "tr", size: "large", fill: "out" } : { at: "tr", size: "small", fill: "suggest" });
  // The title names the item otherwise: the bottom band; half its height for the en title alone.
  if (has("ws")) d.bottom = { fill: "foreign", half: false };
  else if (enTitleOnly(cell)) {
    if (has("en")) d.bottom = { fill: "title", half: true };
  } else if (has("w")) d.bottom = { fill: "title", half: false };
  // Bottom left: the spelling kinds; bottom right: the title as another form. Without a
  // label ("~") the page spells `mul` otherwise: a yellow-green corner top right, since a
  // yellow tile would vanish in the yellow fill.
  if (cell?.s === "~" && has("sc", "sd", "sp")) d.corners.push({ at: "tr", size: "small", fill: "mul" });
  else for (const [m, t] of [["sc", "spCase"], ["sd", "spDia"], ["sp", "spPunct"], ["ss", "spStem"]] as const) if (has(m)) d.tiles.push(t);
  if (has("more")) d.tiles.push("more");
  // Nested from the outside in: the title's other form, an alias naming another item (with a
  // yellow corner inside where it names it by its title), the alias or abbreviation the
  // title is (the abbreviation's corner flipped where the title abbreviates the label), and
  // last the redirect, smaller where it is intentional.
  const forms = has("less", "al", "ab", "abt");
  if (forms) d.corners.push({ at: "br", size: "large", fill: "title" });
  if (has("alx", "alt")) d.corners.push({ at: "br", size: "small", fill: "alias" });
  if (has("alt")) d.corners.push({ at: "br", size: "sub", fill: "title" });
  if (has("ab")) d.corners.push({ at: "br", size: "sub", fill: "form" });
  else if (has("abt")) d.corners.push({ at: "br", size: "sub", fill: "form", flip: true });
  else if (has("al")) d.corners.push({ at: "br", size: "sub", fill: "alias" });
  const nested = forms || has("alx", "alt");
  if (has("rd")) d.corners.push({ at: "br", size: nested ? "tiny" : "small", fill: "redirect" });
  else if (has("rdi")) d.corners.push({ at: "br", size: nested ? "mini" : "sub", fill: "redirect" });
  if (has("als")) d.notches.push("script");
  if (has("alk")) d.notches.push("look");
  d.dashed = has("dup");
  return d;
}

// --- geometry ------------------------------------------------------------------------------
// Every shape in a 100 × 100 cell (stretched to the real one), painted in this order.

/** One painted shape: a polygon (always edged white) or a rectangle (a band without an edge,
 *  the bracket square edged white, the duplicate's frame dashed and unfilled). */
export type Shape =
  | { kind: "poly"; points: string; fill: Fill }
  | { kind: "rect"; x: number; y: number; w: number; h: number; fill?: Fill; edge: "none" | "white" | "dashed" };

/** A corner: its right angle at the cell's corner, legs along the edges; flipped, the right
 *  angle moves across the hypotenuse (the two other points stay). */
function cornerPoints({ at, size, flip }: Corner): string {
  const k = LEG[size] * 100;
  const [x, y] = { tl: [0, 0], tr: [100, 0], bl: [0, 100], br: [100, 100] }[at];
  const dx = x ? -k : k, dy = y ? -k : k;
  const right = flip ? [x + dx, y + dy] : [x, y];
  return `${right.join(",")} ${x + dx},${y} ${x},${y + dy}`;
}

/** The spelling kinds cut the bottom-left quarter into four triangles. */
const TILE_POINTS: Record<Exclude<Tile, "more">, string> = {
  spCase: "0,100 0,75 25,100", // in the corner
  spDia: "0,75 25,75 25,100", // inward
  spPunct: "0,75 0,50 25,50", // above
  spStem: "25,100 50,75 50,100", // beside
};

/** The alias notches on the right edge, tip at 2/3 of the width, as [outer from, to, core
 *  from, to] in height: another script reaches the corners, look-alikes span the middle half. */
const NOTCH = { script: [0, 100, 25, 75], look: [25, 75, 37.5, 62.5] } as const;
const notch = (y0: number, y1: number) => `100,${y0} 100,${y1} 66.67,${(y0 + y1) / 2}`;

/** What a drawing paints, shape by shape. */
export function shapesOf(d: Drawing): Shape[] {
  const out: Shape[] = [];
  const b = BAND * 100;
  if (d.top) out.push({ kind: "rect", x: d.top.from * 100, y: 0, w: (d.top.to - d.top.from) * 100, h: b, fill: d.top.fill, edge: "none" });
  if (d.bottom) {
    const h = d.bottom.half ? b / 2 : b;
    out.push({ kind: "rect", x: 0, y: 100 - h, w: 100, h, fill: d.bottom.fill, edge: "none" });
  }
  if (d.square) out.push({ kind: "rect", x: 100 - SQUARE * 100, y: 0, w: SQUARE * 100, h: SQUARE * 100, fill: "alias", edge: "white" });
  for (const c of d.corners) out.push({ kind: "poly", points: cornerPoints(c), fill: c.fill });
  for (const t of d.tiles) {
    // "more" is a square of a third in the bottom right.
    if (t === "more") out.push({ kind: "rect", x: 66.67, y: 66.67, w: 33.33, h: 33.33, fill: "title", edge: "none" });
    else out.push({ kind: "poly", points: TILE_POINTS[t], fill: "title" });
  }
  for (const n of d.notches) {
    const [o0, o1, i0, i1] = NOTCH[n];
    out.push({ kind: "poly", points: notch(o0, o1), fill: "alias" }, { kind: "poly", points: notch(i0, i1), fill: "foreign" });
  }
  if (d.dashed) out.push({ kind: "rect", x: 3, y: 3, w: 94, h: 94, edge: "dashed" });
  return out;
}
