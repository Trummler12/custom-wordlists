// The coverage page's check of one cell (an item in one content language): its state and
// the marks that add to it, as settled in #40 step 4b (2026-12-08). The build writes what
// this returns into data/coverage/; src/coverage/states.ts reads it back. Pure, so the
// tests run without a dump.

import { LANG_SRC, LATIN_LANGS, mulOf, titleConfirms, titleOf } from "./wikidata.mjs";

const BR_END = /\s*[(（][^()（）]*[)）]\s*$/u;
const BR_START = /^\s*[(（][^()（）]*[)）]\s*/u;
const BR_ANY = /[(（)）]/u;
const TWO_NAMES = /\p{L}\s*[/;]\s*\p{L}/u;
const CODE = /^[a-z]{2,3}$/;
// Codes and symbols any column may carry as an alias: ISO codes, element symbols, IAU
// abbreviations, language tags.
const SYMBOL = /^(?:[A-Za-z]{1,3}\.?|[a-z]{2,3}(?:-[a-z0-9]+)+)$/i;
const PINYIN_TONE = /[āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]/;
// No-break, zero-width and other invisible spaces, the soft hyphen, direction marks.
const INVIS = /[\u00A0\u00AD\u034F\u061C\u115F\u1160\u17B4\u17B5\u180E\u2000-\u200F\u2028-\u202F\u205F-\u206F\u3164\uFEFF]|\s{2}/u;
// Scripts written without spaces between words: a match inside them needs no word boundary.
const NOSPACE = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}\p{Script=Thai}]/u;

/** Words a column adds to a name without changing what it names (*Klingonische Sprache*,
 *  *język dzongkha*): taken as equal. Measured on the coverage topics (2026-12-08), each
 *  added at least three times in its column; extend by hand. */
export const CLASS_WORDS = {
  en: ["language", "languages", "dialect", "dialects"],
  de: ["sprache", "sprachen", "dialekt", "dialekte"],
  es: ["idioma", "lengua", "lenguas", "dialecto"],
  fr: ["langue", "langues", "dialecte"],
  it: ["lingua", "lingue", "dialetto"],
  pt: ["língua", "línguas", "idioma"],
  ru: ["язык"], tr: ["dili"], pl: ["język", "gwiazdozbiór"], bg: ["език"], cs: ["souhvězdí"],
  et: ["keel"], fi: ["kieli"], el: ["γλώσσα"], hu: ["nyelv", "nyelvjárás", "dialektus", "csillagkép"],
  mk: ["јазик"], ro: ["limba"], sr: ["језик"], tl: ["wikang"],
};

const low = (s) => s.toLocaleLowerCase();
const fold1 = (s) => { const [f = "", ...r] = s; return f.toLocaleLowerCase() + r.join(""); };
const plain = (s) => low(s).normalize("NFD").replace(/\p{M}/gu, "");
const bare = (s) => plain(s).replace(/[^\p{L}\p{N}]/gu, "");
const squash = (s) => s.replace(/\s+/g, " ").trim();

/** The title's cuts the label may equal: as it is, without its bracket, before its comma. */
const cutsOf = (title) => [...new Set([title, title.replace(BR_END, ""), title.split(",")[0].trim()])];

/** `inner` stands in `outer` at word boundaries (anywhere in scripts without spaces). */
function within(outer, inner) {
  const i = outer.indexOf(inner);
  if (i < 0 || !inner) return false;
  if (NOSPACE.test(inner)) return true;
  const b = outer[i - 1], a = outer[i + inner.length];
  return (b === undefined || !/[\p{L}\p{N}]/u.test(b)) && (a === undefined || !/[\p{L}\p{N}]/u.test(a));
}

const tok = (s) => low(s).split(/[\s\-‐]+/).filter(Boolean);
const stemOf = (w) => { const a = [...w]; return a.slice(0, a.length - Math.min(2, Math.max(0, a.length - 3))).join(""); };
/** The label's words found in the title with other endings (*Klingonisch* / *Klingonische
 *  Sprache*): the title's other words, "" when there are none, null when they don't align. */
function stemAlign(title, label) {
  if (NOSPACE.test(label)) return null;
  const T = tok(title), L = tok(label);
  if (!L.length || (L.length === 1 && [...L[0]].length < 3)) return null;
  for (let i = 0; i + L.length <= T.length; i++) {
    const hit = L.every((w, j) => { const d = [...T[i + j]].length - [...w].length; return T[i + j].startsWith(stemOf(w)) && d <= 4 && d >= -2; });
    if (hit) return [...T.slice(0, i), ...T.slice(i + L.length)].join(" ");
  }
  return null;
}

const acronym = (s) => { const x = s.replace(/[.\s]/g, ""); return /^\p{Lu}{2,5}$/u.test(x) ? x : null; };
/** The letters of `abbr` appear in `phrase` in order, its first letter first. */
function abbreviates(abbr, phrase) {
  const A = [...low(abbr)], P = low(phrase);
  if (!A.length || P[0] !== A[0]) return false;
  let i = 1;
  for (const ch of A.slice(1)) { i = P.indexOf(ch, i); if (i < 0) return false; i++; }
  return true;
}

function distance(a, b) {
  a = [...a]; b = [...b];
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    for (let j = 1; j <= b.length; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    prev = cur;
  }
  return prev[b.length];
}

// --- scripts ------------------------------------------------------------------------------
const SCRIPTS = ["Latin", "Cyrillic", "Greek", "Hebrew", "Arabic", "Han", "Hiragana", "Katakana", "Hangul", "Canadian_Aboriginal"]
  .map((s) => [s, new RegExp(String.raw`\p{Script=${s}}`, "u")]);
const LOOKALIKE = ["Latin", "Cyrillic", "Greek"];
/** A letter's script; null for marks, digits, punctuation and the click letters ǀ ǁ ǂ ǃ. */
const scriptOf = (ch) =>
  /[ǀ-ǃ]/.test(ch) || !/\p{L}/u.test(ch) || /[\p{Script=Common}\p{Script=Inherited}]/u.test(ch)
    ? null
    : (SCRIPTS.find(([, r]) => r.test(ch))?.[0] ?? "Other");
const scriptsOf = (s) => [...new Set([...s].map(scriptOf).filter(Boolean))];

/** The scripts a content language writes in. */
export function columnScripts(tag) {
  if (LATIN_LANGS.has(tag)) return ["Latin"];
  if (["ru", "bg", "mk", "sr"].includes(tag)) return ["Cyrillic"];
  if (tag === "el") return ["Greek"];
  if (tag === "he") return ["Hebrew"];
  if (tag === "ja") return ["Han", "Hiragana", "Katakana"];
  if (tag === "ko") return ["Hangul", "Han"];
  return ["Han"];
}

/** A label's script finding against its column: "look" for look-alike Latin / Cyrillic /
 *  Greek letters within one word, "foreign" for a run of another script (2 to 5 capitals,
 *  Roman numerals and a lone Latin letter exempt), or a Latin name in a CJK label; else null. */
export function scriptFinding(label, tag) {
  const col = columnScripts(tag);
  for (const w of label.split(/[^\p{L}ǀ-ǃ]+/u).filter(Boolean)) {
    if (scriptsOf(w).filter((s) => LOOKALIKE.includes(s)).length > 1) return "look";
  }
  const ch = [...label];
  for (let i = 0; i < ch.length; ) {
    const s = scriptOf(ch[i]);
    if (!s || col.includes(s)) { i++; continue; }
    let j = i;
    while (j < ch.length && (scriptOf(ch[j]) === s || (ch[j] === "." && scriptOf(ch[j + 1] ?? "") === s))) j++;
    const run = ch.slice(i, j).join("").replace(/\./g, "");
    if (!(/^\p{Lu}{2,5}$/u.test(run) || /^[IVXLC]+$/.test(run) || ([...run].length === 1 && s === "Latin"))) return "foreign";
    i = j;
  }
  return null;
}

/** An alias in a script its column doesn't use (the alias mark, cosmetic): look-alike
 *  letters, or a run of another script that none of the legitimate kinds explains: a code
 *  or symbol, Serbian in Latin, Han mixed with Latin, pinyin with its tones, the `mul` or
 *  the en label. */
function aliasOffScript(alias, tag, item) {
  const f = scriptFinding(alias, tag);
  if (f !== "foreign") return f === "look";
  const same = (x) => !!x && low(x) === low(alias);
  if (SYMBOL.test(alias) || same(mulOf(item)) || same(labelIn(item, "en"))) return false;
  const s = scriptsOf(alias);
  if (tag === "sr") return s.some((x) => x !== "Latin" && x !== "Cyrillic");
  if (s.length > 1 && s.some((x) => columnScripts(tag).includes(x))) return false;
  return !(tag.startsWith("zh") && PINYIN_TONE.test(alias) && s.every((x) => x === "Latin"));
}

/** The first letter's case: "U", "l", or null where it has none. */
const caseOf = (s) => { const c = [...s].find((x) => /\p{L}/u.test(x)); return !c ? null : c !== low(c) ? "U" : c !== c.toLocaleUpperCase() ? "l" : null; };

// --- the topic ----------------------------------------------------------------------------
const termsIn = (item, tag) => LANG_SRC[tag].flatMap((src) => item?.names?.[src] ?? []);
const labelIn = (item, tag) => termsIn(item, tag).find((t) => t.pref)?.name;
const aliasesIn = (item, tag) => termsIn(item, tag).filter((t) => t.alias).map((t) => t.name);

/** What a cell's check needs to know about the rest of the topic: per language the labels
 *  (duplicates, "⇄"), the case most labels start with, and the Chinese characters each
 *  Chinese column uses (the other Chinese script). */
export function topicContext(dump, langs) {
  const byLabel = {};
  const caseMajority = {};
  for (const tag of langs) {
    let U = 0, l = 0;
    const index = (byLabel[tag] = new Map());
    for (const [qid, item] of Object.entries(dump)) {
      const label = labelIn(item, tag);
      if (!label) continue;
      const c = caseOf(label);
      if (c === "U") U++; else if (c === "l") l++;
      const k = low(label);
      index.set(k, [...(index.get(k) ?? []), qid]);
    }
    caseMajority[tag] = U + l >= 8 && Math.max(U, l) / (U + l) >= 0.75 ? (U > l ? "U" : "l") : null;
  }
  const corpus = (tags) => {
    const m = new Map();
    for (const item of Object.values(dump)) for (const t of tags) for (const x of item.names?.[t] ?? []) if (x.pref) for (const c of x.name) m.set(c, (m.get(c) ?? 0) + 1);
    return m;
  };
  return { dump, byLabel, caseMajority, hans: corpus(["zh-hans", "zh-cn"]), hant: corpus(["zh-hant", "zh-tw", "zh-hk"]) };
}

/** A character this column's script would not use: frequent in the other Chinese column, rare in its own. */
function otherChineseScript(s, tag, ctx) {
  const [mine, other] = tag === "zh-Hans" ? [ctx.hans, ctx.hant] : [ctx.hant, ctx.hans];
  return [...s].some((c) => (other.get(c) ?? 0) >= 5 && (mine.get(c) ?? 0) * 20 < other.get(c));
}

/** `mul` may stand in for this column: Latin, in a Latin-script column. A non-Latin `mul`
 *  is a data error (the row's frame shows it), never a fallback (Trummler, 2026-12-08). */
const mulFits = (mul, tag) => LATIN_LANGS.has(tag) && /\p{Script=Latin}/u.test(mul) && scriptsOf(mul).length === 1;

/** Some language has `mul` as its label or as its title (a cut, any case): confirmed. */
function mulConfirmed(item, mul) {
  return Object.keys(LANG_SRC).some((t) => {
    const l = labelIn(item, t), ti = titleOf(item, t);
    return (l && low(l) === low(mul)) || (ti && cutsOf(ti).some((x) => low(x) === low(mul)));
  });
}

const classWordIn = (tag, rest) => !!rest && (CLASS_WORDS[tag] ?? []).includes(rest);

/** The label against the title, the first that applies (step 4b): the marks it adds. */
function compareTitle(item, tag, label, title, ctx) {
  const cuts = cutsOf(title);
  const forms = (item.titleForms?.[tag] ?? []).flatMap((x) => [x, x.replace(BR_END, "")]);
  if (tag.startsWith("zh")) {
    if (forms.includes(label)) return [];
    const otherTag = tag === "zh-Hans" ? "zh-Hant" : "zh-Hans";
    const theirs = (item.titleForms?.[otherTag] ?? []).flatMap((x) => [x, x.replace(BR_END, "")]);
    if (theirs.includes(label) && otherChineseScript(label, tag, ctx)) return ["look"];
    cuts.push(...forms);
  }
  if (cuts.some((t) => fold1(t) === fold1(label))) return [];
  if (cuts.some((t) => low(t) === low(label))) return ["sc"];
  if (cuts.some((t) => plain(t) === plain(label))) return ["sd"];
  if (cuts.some((t) => bare(t) === bare(label))) return ["sp"];
  const T = low((forms[0] ?? title).replace(BR_END, "")), L = low(label);
  if (within(T, L)) return classWordIn(tag, squash(T.replace(L, " "))) ? [] : ["more"];
  const stem = stemAlign(T, L);
  if (stem) return classWordIn(tag, stem) ? [] : ["more"];
  const alias = aliasesIn(item, tag).some((a) => cuts.some((c) => low(c) === low(a)));
  if (within(L, T)) return classWordIn(tag, squash(L.replace(T, " "))) ? [] : alias ? ["less", "al"] : ["less"];
  if (stem === "") return ["ss"];
  const base = title.replace(BR_END, "");
  const la = acronym(label), ta = acronym(base);
  if ((la && abbreviates(la, base)) || (ta && abbreviates(ta, label))) return ["ab"];
  if (alias) return ["al"];
  // A word of the title with the label's other ending (*Teheran* / *Teherán*), not a compound it starts.
  const head = low([...label].slice(0, -2).join(""));
  if (!tag.startsWith("zh") && [...label].length >= 4 && tok(T).some((w) => w.startsWith(head) && Math.abs([...w].length - [...L].length) <= 2)) return ["ss"];
  return ["w"];
}

/** The marks "w" takes on top: the title in another script, the en label as title, letters
 *  apart, crossed with another item. */
function wMarks(qid, item, tag, label, title, ctx) {
  const marks = [];
  const T = title.replace(BR_END, "");
  const sT = scriptsOf(T), sL = scriptsOf(label);
  if (!sT.some((x) => sL.includes(x)) || scriptFinding(T, tag) === "look") marks.push("ws");
  const en = labelIn(item, "en");
  if (tag !== "en" && en && low(T) === low(en) && en !== label) marks.push("en");
  const bl = bare(label), bt = bare(T);
  if (Math.min([...bl].length, [...bt].length) >= 5) { const d = distance(bl, bt); if (d === 1 || d === 2) marks.push(`l${d}`); }
  // Crossed: another item carries this title as its label, while its own page goes by another name.
  const other = (ctx.byLabel[tag].get(low(T)) ?? []).find((q) => q !== qid);
  const otherTitle = other && titleOf(ctx.dump[other], tag);
  return { marks, crossed: otherTitle && low(otherTitle.replace(BR_END, "")) !== low(T) ? other : null };
}

/** One cell: null for a plain label, "miss" for "✗", else `{ s?, k?, t?, l?, a?, o? }`
 *  (step 4b's data format). A label's cell carries the label; `a` holds every alias on "A",
 *  those in another script with the alias mark. */
export function checkCell(qid, item, tag, ctx) {
  const label = labelIn(item, tag);
  const title = titleOf(item, tag);
  const mul = mulOf(item);
  const fits = !!mul && mulFits(mul, tag);
  const cell = {};
  const k = [];
  if (label) {
    let core = label;
    if (TWO_NAMES.test(label)) k.push("two");
    if (BR_END.test(label)) {
      k.push("br");
      const inner = low(label.match(/[(（]([^()（）]*)[)）]\s*$/u)[1].trim());
      const otherNames = [...aliasesIn(item, tag), ...Object.keys(LANG_SRC).map((t) => labelIn(item, t)).filter(Boolean)].map(low);
      if (otherNames.includes(inner)) k.push("bra");
      core = label.replace(BR_END, "");
    } else if (BR_START.test(label)) {
      k.push("brs");
      core = label.replace(BR_START, "");
    } else if (BR_ANY.test(label)) k.push("brm");
    const sf = scriptFinding(core, tag);
    if (sf) k.push(sf === "foreign" ? "scr" : "look");
    if (INVIS.test(label)) k.push("inv");
    const c = caseOf(label), maj = ctx.caseMajority[tag];
    if (!sf && maj === "l" && c === "U") {
      const first = label.split(/[\s-]/)[0];
      const isAcronym = /\p{Lu}.*\p{Lu}/u.test(first) && first === first.toLocaleUpperCase();
      const properAdjective = ["en", "nl"].includes(tag) && /[\s-]/.test(label);
      const enCopy = tag !== "en" && label === labelIn(item, "en");
      if (!isAcronym && !properAdjective && !enCopy) k.push("case");
    }
    if (fits && low(mul) !== low(label)) k.push(mulConfirmed(item, mul) ? "mull" : "muln");
    if ((ctx.byLabel[tag].get(low(label)) ?? []).length > 1) k.push("dup");
    if (title) {
      const t = compareTitle(item, tag, core, title, ctx);
      if (t.includes("look") && !k.includes("look") && !k.includes("scr")) k.push("look");
      const titleMarks = t.filter((m) => m !== "look");
      k.push(...titleMarks);
      if (titleMarks.includes("w")) {
        const { marks, crossed } = wMarks(qid, item, tag, core, title, ctx);
        k.push(...marks);
        if (crossed) { k.push("x"); cell.o = crossed; }
      }
      const otherName = ["w", "less", "al", "ab", "ss"].some((m) => titleMarks.includes(m));
      if (otherName && tag !== "en" && label === labelIn(item, "en")) k.push("e");
      if (titleMarks.length) cell.t = title;
    }
    const off = aliasesIn(item, tag).filter((a) => aliasOffScript(a, tag, item));
    if (off.length) { k.push("als"); cell.a = off; }
    if (!k.length) return null;
    // Every mark concerns the label one way or another, so the hover shows it (Trummler, 2026-12-16).
    return { ...cell, l: label, k };
  }
  const aliases = aliasesIn(item, tag);
  if (aliases.length) {
    const k = [...(aliases.every((a) => CODE.test(a)) ? ["codes"] : []), ...(aliases.some((a) => aliasOffScript(a, tag, item)) ? ["als"] : [])];
    return { s: "A", a: aliases, ...(k.length ? { k } : {}) };
  }
  const unconfirmed = fits && !mulConfirmed(item, mul) ? ["muln"] : [];
  if (title) {
    const cuts = cutsOf(title);
    // The builds' fallback takes `mul` exactly where this holds, so "M" uses its test.
    if (fits && titleConfirms(title, mul)) return { s: "M" };
    if (fits) {
      const spell = [["sc", low], ["sd", plain], ["sp", bare]].find(([, f]) => cuts.some((x) => f(x) === f(mul)))?.[0];
      if (spell) return { s: "~", k: [spell], t: title };
    }
    if (item.redirects?.includes(tag)) return { s: "↪", t: title };
    return { s: "~", t: title, ...(unconfirmed.length ? { k: unconfirmed } : {}) };
  }
  if (fits) return { s: "?", ...(unconfirmed.length ? { k: unconfirmed } : {}) };
  if (mul && !/\p{Script=Latin}/u.test(mul) && !scriptsOf(mul).some((x) => columnScripts(tag).includes(x))) return { s: "¿" };
  return "miss";
}
