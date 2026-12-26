// Resolving word entries to a language and rendering them to strings. Every
// function here is a pure function of its arguments — the active language is
// passed in rather than read from state, so a component's derived counts
// recompute on a language switch without any of this knowing about runes.

import type { Group, LocalizedString, NamePair, NamesMode, ResolvedForms, Word, WordEntry } from "./types";
import { FORM_KEYS, LIST_FORMS, isNamedForms, longForm, pickFirst, unmark } from "./nameForms";
import { baseTag, matchTag } from "./languages";
import { toRomaji } from "./languages/kana.mjs";
import { lengthClass, limitsOf, type LengthRules } from "./lengths";
import { resolveProse } from "../locale/topics";

/** The tag an entry carrying `keys` answers `lang` with, or undefined for none.
 *
 *  Memoized because the answer depends only on the language and the set of keys,
 *  and a list of two thousand items has two thousand entries carrying the same
 *  nine — one match per shape rather than one per entry per render. */
const matched = new Map<string, string | undefined>();
function tagFor(obj: Record<string, unknown>, lang: string): string | undefined {
  const keys = Object.keys(obj).filter((k) => k !== UNKNOWN);
  const cacheKey = `${lang}|${keys.join(",")}`;
  let hit = matched.get(cacheKey);
  if (hit === undefined && !matched.has(cacheKey)) {
    hit = matchTag(lang, keys);
    matched.set(cacheKey, hit);
  }
  return hit;
}

/** Resolve a leaf string to `lang`: a language map picks `lang` (falling back to
 *  the closest tag it does carry, then to its "en" base); a plain string is
 *  already neutral.
 *
 *  The closest tag matters the moment the picker offers a tag the data spells
 *  differently — a reader asking for `zh` on a list carrying `zh-Hans` wants the
 *  Chinese name, not the English one it would otherwise fall through to.
 *
 *  `derived` lets a list whose romaji are transliterated rather than sourced say
 *  so; see `transliterate`. It is off by default, because for most lists an
 *  absent `ja-Latn` means "the romaji is the English name" and deriving one would
 *  overwrite an official spelling with a reading of it. */
export function resolveStr(s: LocalizedString, lang: string, derived = false): string {
  if (typeof s === "string") return s;
  const own = s[lang];
  if (own !== undefined) return own;
  const made = derived ? transliterate(s, lang) : undefined;
  if (made !== undefined) return made;
  const tag = tagFor(s, lang);
  return tag !== undefined ? s[tag] : s.en;
}

/** The base of a Wikidata entity link — the language-type reasons wear one around
 *  their (now centralized) label. Kept in step with `WD` in build-languages.mjs. */
const WD = "https://www.wikidata.org/wiki";

/** Resolve an omission rule's `reason` to `lang` for rendering through `Msg`.
 *
 *  A bare string is a prose id ("sovereignty.deFactoRecognized"), resolved through
 *  the centralized topic-prose dictionary; a language map is a self-contained reason
 *  that lives with its own list (the Pokémon one-offs), resolved in place. A `wd`
 *  Q-id, present only where the label links to Wikidata, is composed back into the
 *  `[label](url)` markdown the data used to bake — the label is now localized, the
 *  link is not, so the two are joined here rather than in the data. */
export function resolveReason(reason: LocalizedString, lang: string, wd?: string): string {
  const label = typeof reason === "string" ? resolveProse(reason, lang) : resolveStr(reason, lang);
  return wd ? `[${label}](${WD}/${wd})` : label;
}

/** The romaji of an entry that carries none, read off its Japanese name.
 *
 *  After the entry's own key and before every fallback: a stored `ja-Latn` still
 *  wins, so a reading someone reports as wrong can be pinned in the data without
 *  turning the derivation off for the rest of the list. */
function transliterate(s: Record<string, string>, lang: string): string | undefined {
  if (!lang.toLowerCase().endsWith("-latn")) return undefined;
  const source = s[baseTag(lang)];
  return typeof source === "string" ? toRomaji(source) : undefined;
}

/** The key an entry uses to name the languages its source had no name for. Not a
 *  language of its own: `resolveWord` never looks it up and `entryForms` skips it.
 *
 *  It exists because an absent key already means something else. An entry omits a
 *  language it agrees with English on, so `"Protein"` says *Protein everywhere* —
 *  and a bulk source that simply stops at Legends: Arceus would be saying the same
 *  about a name nobody has ever written down. This is how a list says "we have
 *  nothing here" instead of asserting the English word. */
export const UNKNOWN = "?";

/** The languages an entry declares it has no name for — empty for every entry
 *  that declares none, which is every hand-written one. */
export function unknownLangs(e: WordEntry): readonly string[] {
  if (typeof e === "string") return [];
  const v = (e as Record<string, unknown>)[UNKNOWN];
  return Array.isArray(v) ? (v as string[]) : [];
}

/** Whether the list has no name for this entry in `lang`. An own key wins where it
 *  carries a name (a `pref`): a name filled in by hand outranks a gap the bulk source
 *  reported, so correcting one entry needs no edit to the `?` beside it. An own key with
 *  other forms only (an official name, no label) leaves the gap: only `pref` speaks for it
 *  (#40 step 6c), and `ownPart` keeps what else the entry has. Except in English: every
 *  entry needs an `en`, so one the source has no English name for carries a stand-in
 *  there, and only the `?` tells it apart.
 *
 *  The two halves ask about different things, which is why one takes the whole tag
 *  and the other only its language. Having a name is a property of the *language*:
 *  an entry with no Spanish name has none in Latin American Spanish either, and one
 *  with no Japanese name has no reading to derive romaji from — and `?` never holds
 *  a variant tag, since a missing row is not a missing name. Whether *this* spelling
 *  is present is a property of the whole tag: an entry carrying `es-419` has a Latin
 *  American name whatever `?` says about `es`. */
export function isUnknownIn(e: WordEntry, lang: string): boolean {
  if (typeof e === "string") return false;
  const base = baseTag(lang);
  const v = (e as Record<string, unknown>)[lang];
  const own = lang !== "en" && v !== undefined && (typeof v === "string" || (v as NamePair).pref !== undefined);
  return !own && unknownLangs(e).includes(base);
}

/** What an entry with no name in `lang` still carries of its own there: its other forms
 *  written for that language or for every language (the constellations' Latin official
 *  name), the stand-in `pref` left out; undefined where nothing is left. The list hiding
 *  its gaps shows this instead, so a names mode that reads one of these forms still finds
 *  the entry and one that doesn't renders nothing for it (#40 step 6c). English has none:
 *  its block is the stand-in the `?` speaks of. */
export function ownPart(e: WordEntry, lang: string): WordEntry | undefined {
  const base = baseTag(lang);
  if (typeof e === "string" || base === "en") return undefined;
  const obj = e as Record<string, unknown>;
  const forLang = (x: unknown) =>
    typeof x === "string" || (typeof x === "object" && x !== null && Object.keys(x).some((k) => baseTag(k) === base));
  const strip = (pair: Record<string, unknown>): WordEntry | undefined => {
    const out: Record<string, unknown> = {};
    for (const k of FORM_KEYS) {
      const v = pair[k];
      if (k === "pref" || v === undefined) continue;
      const own = (Array.isArray(v) ? v : [v]).filter((x) => forLang(unmark(x).value));
      if (own.length) out[k] = Array.isArray(v) ? own : own[0];
    }
    return Object.keys(out).length ? (out as WordEntry) : undefined;
  };
  if (isNamedForms(obj)) return strip(obj);
  const tag = lang in obj ? lang : Object.keys(obj).find((k) => k !== UNKNOWN && baseTag(k) === base);
  const block = tag !== undefined ? obj[tag] : undefined;
  return typeof block === "object" && block !== null ? strip(block as Record<string, unknown>) : undefined;
}

/** Resolve an entry to `lang`. Two equivalent shapes are accepted: the preferred
 *  leaf form (a name pair whose fields each localize) and an entry-level language
 *  map { en, de, … } whose value is itself an entry — the latter is resolved by
 *  picking the language and recursing.
 *
 *  A derived reading (a `-Latn` tag the list says it transliterates) is read off the
 *  base-language sub-entry, whichever shape it is: a flat map's `ja` is a string, a
 *  name-pair map's `ja` is a pair whose forms each transliterate (`romanizeWord`).
 *  A form the table cannot read falls back to the Japanese itself, not to English,
 *  so an uncovered name shows its kana/kanji and stands out rather than hiding as a
 *  plausible-looking English word. */
export function resolveWord(e: WordEntry, lang: string, derived = false): Word {
  if (typeof e === "string") return e;
  const obj = e as Record<string, unknown>;
  if (isNamedForms(obj)) {
    // A named-forms entry, possibly single-form: resolve each form the entry carries and
    // leave the others absent, so `renderEntry` can bind or fall back per mode. The list
    // forms (old names, others) resolve to flat lists, for the `all` mode. A single form
    // holding several values shows one (`pickFirst`); the rest join `others`, so `all` still
    // shows them. Deprecated values stay out (the default threshold, #40 step 6c).
    const p = e as NamePair;
    const w: ResolvedForms = {};
    const pref = p.pref !== undefined ? resolveStr(p.pref, lang, derived) : undefined;
    const unshown: string[] = [];
    for (const k of FORM_KEYS) {
      const v = p[k];
      if (v === undefined) continue;
      const values = (Array.isArray(v) ? v : [v])
        .map(unmark)
        .filter((x) => x.rank !== "-")
        .map((x) => ({ name: resolveStr(x.value as LocalizedString, lang, derived), rank: x.rank }));
      if (!values.length) continue;
      if (LIST_FORMS.has(k)) (w as Record<string, string[]>)[k] = values.map((x) => x.name);
      else {
        const [first, ...rest] = pickFirst(k, values, pref);
        (w as Record<string, string>)[k] = first;
        unshown.push(...rest);
      }
    }
    if (unshown.length) w.others = [...unshown, ...(w.others ?? [])];
    return w;
  }
  const map = e as Record<string, WordEntry>;
  // A derived romaji reading comes off the base-language sub-entry — `ja` for a
  // `ja-Latn` request — romanized form by form. This reaches into a name-pair `ja`
  // that `transliterate` (which reads a leaf) cannot; a form the table can't read
  // keeps its Japanese, so it shows kana/kanji rather than the English name.
  if (map[lang] === undefined && derived && lang.toLowerCase().endsWith("-latn")) {
    const base = baseTag(lang);
    if (map[base] !== undefined) return romanizeWord(resolveWord(map[base], base));
  }
  const tag = map[lang] !== undefined ? lang : tagFor(map, lang);
  return resolveWord((tag !== undefined ? map[tag] : undefined) ?? map.en, lang);
}

/** A resolved Japanese word turned to romaji, form by form. Each string that the
 *  table can read becomes its reading; one it can't keeps its Japanese, so an
 *  uncovered kanji surfaces as itself instead of silently borrowing a neighbour's
 *  reading or the English name. The shape is preserved, so `renderEntry` binds the
 *  modes exactly as it would for a sourced language. */
function romanizeWord(w: Word): Word {
  if (typeof w === "string") return toRomaji(w) ?? w;
  const out: ResolvedForms = {};
  for (const k of FORM_KEYS) {
    const v = w[k];
    if (v === undefined) continue;
    if (Array.isArray(v)) (out as Record<string, string[]>)[k] = v.map((o) => toRomaji(o) ?? o);
    else (out as Record<string, string>)[k] = toRomaji(v) ?? v;
  }
  return out;
}

/** The string(s) an entry contributes in a names mode. A single-form mode falls back
 *  to `pref` when its own form is absent — and only to pref, so a `{ long }`-only
 *  plate still drops out of `short` and a `{ short }`-only continent out of `long`,
 *  exactly as before pref existed (there, pref is absent and the fallback is a no-op).
 *  `both` emits the explicit pref, short and long (no fallback), `all` those plus every
 *  `others` variant — both deduplicated, so a form shared across the three shows once. */
export function renderEntry(
  e: WordEntry,
  mode: NamesMode,
  lang: string,
  derived = false,
): string[] {
  const w = resolveWord(e, lang, derived);
  if (typeof w === "string") return [w];
  // The long mode's form is the official name, else a full one, else the curated long
  // (nameForms.longForm); everything below reads it where it read `long`.
  const long = longForm(w);
  if (mode === "pref") {
    const v = w.pref ?? w.short ?? long;
    return v !== undefined ? [v] : [];
  }
  if (mode === "short") {
    const v = w.short ?? w.pref;
    return v !== undefined ? [v] : [];
  }
  if (mode === "long") {
    const v = long ?? w.pref;
    return v !== undefined ? [v] : [];
  }
  if (mode === "all") {
    const forms: string[] = [];
    for (const v of [w.pref, w.short, w.official, w.full, w.long, ...(w.old ?? []), ...(w.shold ?? []), ...(w.others ?? [])]) {
      if (v !== undefined && !forms.includes(v)) forms.push(v);
    }
    return forms;
  }
  // both: pref, short and long — the explicit forms, deduplicated. Unlike the
  // single-form modes it does not fall back, so a pref-less {short}/{long} pair still
  // yields just its one form. Where all three differ (a country with a distinct short)
  // it renders three, which is the point of the mode sitting below pref in the dropdown.
  const forms: string[] = [];
  for (const v of [w.pref, w.short, long]) {
    if (v !== undefined && !forms.includes(v)) forms.push(v);
  }
  return forms;
}

/** The distinct strings a list contributes, first appearance first. */
export function renderedForms(
  entries: WordEntry[],
  mode: NamesMode,
  lang: string,
  derived = false,
): string[] {
  const seen = new Set<string>();
  for (const e of entries) for (const w of renderEntry(e, mode, lang, derived)) seen.add(w);
  return [...seen];
}

/** How many of them the counters show. `fit` turns each form into what the Output
 *  would hold (null: left out), so a form the rules drop isn't counted and two that
 *  end up the same are counted once — see `selection.fitFor`. Leave it out to count
 *  them all as they are. */
export function renderCount(
  entries: WordEntry[],
  mode: NamesMode,
  lang: string,
  derived = false,
  fit?: (form: string) => string | null,
): number {
  const forms = renderedForms(entries, mode, lang, derived);
  if (fit === undefined) return forms.length;
  const out = new Set<string>();
  for (const w of forms) {
    const f = fit(w);
    if (f !== null) out.add(f);
  }
  return out.size;
}

/** The forms outside the character limits, for the panel that names them and offers
 *  them back.
 *
 *  Forms rather than entries, which is what sets this apart from every other
 *  omission: an entry whose long form runs past the limit is perfectly usable
 *  under its short one, so what leaves the list is one of its two names. */
export function outOfLimits(
  entries: WordEntry[],
  mode: NamesMode,
  lang: string,
  derived: boolean,
  rules: Pick<LengthRules, "limits" | "script">,
): { short: string[]; long: string[] } {
  const out = { short: [] as string[], long: [] as string[] };
  for (const w of renderedForms(entries, mode, lang, derived)) {
    const cls = lengthClass(w, limitsOf(w, rules));
    if (cls) out[cls].push(w);
  }
  return out;
}

/** The entries a variant spells differently, as `base → variant` pairs.
 *
 *  Only entries carrying the tag: a variant is written into the data solely where
 *  it deviates, so its presence *is* the difference. That makes the count worth
 *  showing — it says where a variant matters, which is the question nobody can
 *  answer from the outside. */
const pairsByGroups = new WeakMap<Group[], Map<string, { from: string; to: string }[]>>();

export function variantPairs(
  groups: Group[],
  tag: string,
  base: string,
): { from: string; to: string }[] {
  // Keyed on the topic's own groups array, which is loaded once and never
  // replaced: without this the scan runs per row per render, over lists of two
  // thousand entries, for every topic on screen.
  let byTag = pairsByGroups.get(groups);
  if (!byTag) pairsByGroups.set(groups, (byTag = new Map()));
  const hit = byTag.get(tag);
  if (hit) return hit;

  const out: { from: string; to: string }[] = [];
  for (const g of groups) {
    for (const e of [...(g.words ?? []), ...(g.tiers ?? []).flat()]) {
      if (typeof e === "string" || (e as Record<string, unknown>)[tag] === undefined) continue;
      // Fall back to the long form for a short-less entry, so a single-form entry
      // that ever carries a variant still yields a name rather than undefined.
      const from = renderEntry(e, "short", base)[0] ?? renderEntry(e, "long", base)[0];
      const to = renderEntry(e, "short", tag)[0] ?? renderEntry(e, "long", tag)[0];
      out.push({ from, to });
    }
  }
  byTag.set(tag, out);
  return out;
}

/** A name resolved for display: what a row shows, and what its hover reveals.
 *  `long` repeats `short` when the name has only one form. */
export interface DisplayName {
  short: string;
  long: string;
}

/** Resolve a title. Titles are `WordEntry` like the entries themselves, so a name
 *  that translates, or that has a crowded long form and a short one to put on a
 *  row, needs no shape of its own. */
export function displayName(e: WordEntry, lang: string): DisplayName {
  const w = resolveWord(e, lang);
  if (typeof w === "string") return { short: w, long: w };
  // A title is always two-form, but a single-form entry can reach this through
  // an omission sample — fill the missing half from the present one so the row
  // and its hover both have something to show.
  const short = w.short ?? w.long!;
  const long = w.long ?? w.short!;
  return { short, long };
}

/** Whether any entry in the group has a short/long form — the condition for
 *  showing that group's names dropdown. */
export function groupHasNames(g: Group, lang: string): boolean {
  const entries = groupEntries(g);
  return entries.some((e) => typeof resolveWord(e, lang) !== "string");
}

/** Whether any entry in the group carries a `pref` name — the condition for offering
 *  the `pref` option (and defaulting to it) in that group's names dropdown. */
export function groupHasPref(g: Group, lang: string): boolean {
  return groupEntries(g).some((e) => {
    const w = resolveWord(e, lang);
    return typeof w !== "string" && w.pref !== undefined;
  });
}

/** Whether any entry in the group carries a form only the `all` mode shows (an old
 *  official name, an `others` variant) — the condition for offering that option in the
 *  group's names dropdown, the way the ruler tooltip appears only when it has something
 *  to say. */
export function groupHasVariants(g: Group, lang: string): boolean {
  return groupEntries(g).some((e) => {
    const w = resolveWord(e, lang);
    return typeof w !== "string" && ((w.others?.length ?? 0) > 0 || (w.old?.length ?? 0) > 0 || (w.shold?.length ?? 0) > 0);
  });
}

// Groups are immutable after load, so each group's flattened entries are cached
// instead of re-flattening its tiers on every render. One WeakMap for the whole
// app — a per-caller instance would defeat the point.
const entriesCache = new WeakMap<Group, WordEntry[]>();

/** Every entry of a group, tiers flattened. Cached per group. */
export function groupEntries(g: Group): WordEntry[] {
  let entries = entriesCache.get(g);
  if (!entries) {
    entries = g.tiers ? g.tiers.flat() : (g.words ?? []);
    entriesCache.set(g, entries);
  }
  return entries;
}
