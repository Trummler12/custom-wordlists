// The coverage legend's cases (#40 step 4b): each with a sample cell the chip is drawn from,
// its parent where it is a subcase (shown with Details), and what the table view says about
// label, `mul`, Wikipedia and the special column. The texts live in the locale under the same
// ids; the cell hovers reuse them for the marks. docs/Coverage.md is generated from this list
// (scripts/build-coverage-doc.mjs, which also keeps the cases we chose not to define), so
// rerun that script after changing a case.

import type { Cell } from "./states";

/** The table view's conditions, one key per distinct entry (text and hover in the locale). */
export type Cond =
  | "any" | "lYes" | "lNo" | "lChars" | "lCase" | "lAbbr" | "lFull" | "lDup" | "lScript" | "lLook" | "lBrEnd" | "lBrStart"
  | "lBrMid" | "lBrAlias" | "lTwo" | "lEn" | "lCrossed"
  | "mLatin" | "mLatinNowhere" | "mNowhere" | "mNone" | "mForeign" | "mOther" | "mOtherNowhere"
  | "wCase" | "wDia" | "wPunct" | "wStem" | "wMore" | "wLess" | "wAlias" | "wFull" | "wEn" | "wEqual" | "wNear"
  | "wOther" | "wNone" | "wRedirect" | "wRedirectIntent" | "wLabelOther" | "wLabelNear" | "wScript" | "wCrossed"
  | "wChars" | "wAbbr" | "sAlias" | "sAliasScript" | "sAliasLook" | "sAliasChars" | "sAliasCase" | "sAliasBracket" | "sAliasOther" | "sAliasOtherTitle" | "sCodes" | "sFramed";

export interface Case {
  id: string;
  /** The sample cell its chip is drawn from; `miss` for "✗". */
  cell?: Cell;
  miss?: boolean;
  parent?: string;
  special?: boolean;
  /** Label, `mul`, Wikipedia, and the special column (where it says something). */
  cond: [Cond, Cond, Cond, Cond?];
}

const c = (id: string, cell: Cell | undefined, cond: Case["cond"], more: Partial<Case> = {}): Case => ({ id, cell, cond, ...more });
const sub = (parent: string) => ({ parent });

export const CASES: Case[] = [
  c("check", undefined, ["lYes", "any", "any"]),
  c("invis", { l: "", k: ["inv"] }, ["lChars", "any", "any"], sub("check")),
  c("invisAlias", { l: "", k: ["inva"] }, ["lYes", "any", "any", "sAliasChars"], sub("check")),
  c("invisTitle", { l: "", k: ["invt"] }, ["lYes", "any", "wChars"], sub("check")),
  c("case", { l: "", k: ["case"] }, ["lCase", "any", "any"], sub("check")),
  c("spCase", { l: "", k: ["sc"] }, ["lYes", "any", "wCase"], sub("check")),
  c("spDia", { l: "", k: ["sd"] }, ["lYes", "any", "wDia"], sub("check")),
  c("spPunct", { l: "", k: ["sp"] }, ["lYes", "any", "wPunct"], sub("check")),
  c("spStem", { l: "", k: ["ss"] }, ["lYes", "any", "wStem"], sub("check")),
  c("more", { l: "", k: ["more"] }, ["lYes", "any", "wMore"], sub("check")),
  c("less", { l: "", k: ["less"] }, ["lYes", "any", "wLess"], sub("check")),
  c("abbr", { l: "", k: ["ab"] }, ["lAbbr", "any", "wFull"], sub("check")),
  c("abbrTitle", { l: "", k: ["abt"] }, ["lFull", "any", "wAbbr"], sub("check")),
  c("alias", { l: "", k: ["al"] }, ["lYes", "any", "wAlias"], sub("check")),
  c("aliasOther", { l: "", k: ["alx"] }, ["lYes", "any", "any", "sAliasOther"], sub("check")),
  c("aliasOtherTitle", { l: "", k: ["alt"] }, ["lYes", "any", "any", "sAliasOtherTitle"], sub("check")),
  c("redirectLabel", { l: "", k: ["rd"] }, ["lYes", "any", "wRedirect"], sub("check")),
  c("redirectIntent", { l: "", k: ["rdi"] }, ["lYes", "any", "wRedirectIntent"], sub("check")),
  c("mulLocal", { l: "", k: ["mull"] }, ["lYes", "mOther", "any"], sub("check")),
  c("mulNowhere", { l: "", k: ["muln"] }, ["lYes", "mOtherNowhere", "any"], sub("check")),
  c("aliasCase", { l: "", k: ["alc"] }, ["lYes", "any", "any", "sAliasCase"], sub("check")),
  c("dup", { l: "", k: ["dup"] }, ["lDup", "any", "any"], sub("check")),
  c("wEn", { l: "", k: ["w", "en"] }, ["lYes", "any", "wEn"], sub("check")),
  c("M", { s: "M" }, ["lNo", "mLatin", "wEqual"]),
  c("Mspell", { s: "~", k: ["sd"] }, ["lNo", "mLatin", "wNear"], sub("M")),
  c("tilde", { s: "~" }, ["lNo", "any", "wOther"]),
  c("tildeNowhere", { s: "~", k: ["muln"] }, ["lNo", "mNowhere", "wOther"], sub("tilde")),
  c("q", { s: "?" }, ["lNo", "mLatin", "wNone"]),
  c("qNowhere", { s: "?", k: ["muln"] }, ["lNo", "mLatinNowhere", "wNone"], sub("q")),
  c("x", undefined, ["lNo", "mNone", "wNone"], { miss: true }),
  c("A", { s: "A" }, ["lNo", "any", "any", "sAlias"], { special: true }),
  c("Acodes", { s: "A", k: ["codes"] }, ["lNo", "any", "any", "sCodes"], { special: true, parent: "A" }),
  c("inv", { s: "¿" }, ["lNo", "mForeign", "wNone", "sFramed"], { special: true }),
  c("script", { l: "", k: ["scr"] }, ["lScript", "any", "any"], { special: true, parent: "inv" }),
  c("scriptLook", { l: "", k: ["look"] }, ["lLook", "any", "any"], { special: true, parent: "inv" }),
  c("aliasScript", { l: "", k: ["als"] }, ["any", "any", "any", "sAliasScript"], { special: true, parent: "inv" }),
  c("aliasLook", { l: "", k: ["alk"] }, ["any", "any", "any", "sAliasLook"], { special: true, parent: "inv" }),
  c("redirect", { s: "↪" }, ["lNo", "any", "wRedirect"], { special: true }),
  c("brEnd", { l: "", k: ["br"] }, ["lBrEnd", "any", "any"], { special: true }),
  c("brStart", { l: "", k: ["brs"] }, ["lBrStart", "any", "any"], { special: true, parent: "brEnd" }),
  c("brMid", { l: "", k: ["brm"] }, ["lBrMid", "any", "any"], { special: true, parent: "brEnd" }),
  c("brAlias", { l: "", k: ["br", "bra"] }, ["lBrAlias", "any", "any"], { special: true, parent: "brEnd" }),
  c("aliasBracket", { l: "", k: ["alb"] }, ["lYes", "any", "any", "sAliasBracket"], { special: true, parent: "brEnd" }),
  c("twoNames", { l: "", k: ["two"] }, ["lTwo", "any", "any"], { special: true, parent: "brEnd" }),
  c("w", { l: "", k: ["w"] }, ["lYes", "any", "wLabelOther"], { special: true }),
  c("wScript", { l: "", k: ["w", "ws"] }, ["lYes", "any", "wScript"], { special: true, parent: "w" }),
  c("wL1", { l: "", k: ["w", "l1"] }, ["lYes", "any", "wLabelNear"], { special: true, parent: "w" }),
  c("wCrossed", { l: "", k: ["w", "x"] }, ["lCrossed", "any", "wCrossed"], { special: true, parent: "w" }),
  // Not under "w": the mark comes with any other name of the page (an alias, another ending).
  c("e", { l: "", k: ["w", "e"] }, ["lEn", "any", "wLabelOther"], { special: true }),
];

/** The case a mark is explained by in a cell's hover. */
export const MARK_CASE: Record<string, string> = {
  inv: "invis", case: "case", sc: "spCase", sd: "spDia", sp: "spPunct", ss: "spStem", more: "more", less: "less", al: "alias",
  ab: "abbr", mull: "mulLocal", muln: "mulNowhere", dup: "dup", en: "wEn", scr: "script", look: "scriptLook", als: "aliasScript",
  br: "brEnd", brs: "brStart", brm: "brMid", bra: "brAlias", two: "twoNames", w: "w", e: "e", ws: "wScript", l1: "wL1", l2: "wL1",
  x: "wCrossed", codes: "Acodes", rd: "redirectLabel",
  inva: "invisAlias", invt: "invisTitle", alc: "aliasCase", alb: "aliasBracket", alx: "aliasOther", alt: "aliasOtherTitle",
  alk: "aliasLook", abt: "abbrTitle", rdi: "redirectIntent",
};

/** The case a cell's state is explained by. */
export const STATE_CASE: Record<NonNullable<Cell["s"]>, string> = { M: "M", "~": "tilde", "↪": "redirect", "?": "q", "¿": "inv", A: "A" };
