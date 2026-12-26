// What every Wikidata dump needs, in one place: the content languages and where Wikidata
// keeps each of them, a SPARQL query that survives the endpoint's bad moments, and the
// labels of a list of items in the shape coverage.mjs and the builds read. The chemical
// elements, the Olympic sports and the geography dumps all read it.
//
// A `mul` LABEL STANDS IN ONLY WHERE A WIKIPEDIA CONFIRMS IT (withMul, #38's rule of
// 2026-11-27): an item with no label in a language takes its `mul` label ("default for all
// languages") only if that language's Wikipedia article on it bears exactly that title, a
// disambiguator removed, and never in a non-Latin script. Editors now remove labels equal to
// `mul` (Oslo lost its en label on 2026-11-23), while a blind `mul` would put one script's
// spelling into every language (Tagalog Sumo as 相撲, Linnaeus where de says Linné).

const UA = { "User-Agent": "custom-wordlists/1.0 (https://github.com/Trummler12/custom-wordlists)" };
const SPARQL = "https://query.wikidata.org/sparql";
const API = "https://www.wikidata.org/w/api.php";

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** The languages a generated list carries a name in, in display order: skribbl.io's. */
export const NAME_LANGS = [
  "en", "de", "es", "fr", "it", "ja", "ko", "zh-Hans", "zh-Hant",
  "pt", "ru", "tr", "pl", "nl", "bg", "cs", "da", "et", "fi", "el", "he",
  "hu", "lv", "mk", "no", "ro", "sr", "sk", "sv", "tl",
];

/** Our content tag => the Wikidata label tags to read it from, first hit wins. Wikidata
 *  splits some languages by region or script where we don't (Chinese by region, Norwegian
 *  into Bokmål and Nynorsk, Tagalog under Filipino). `zh` comes last for Simplified: it is
 *  not reliably Simplified, so it only fills a gap.
 *
 *  Hard per-language labels only, never `mul` (Wikidata's "default for all languages"): a
 *  `mul` label is written in one script and would land as a wrong name in a language that
 *  writes it differently (サウスパーク, Саут Парк), so a name we have none for is left
 *  missing rather than filled from there. */
export const LANG_SRC = {
  en: ["en"], de: ["de"], es: ["es"], fr: ["fr"], it: ["it"], ja: ["ja"], ko: ["ko"],
  "zh-Hans": ["zh-hans", "zh-cn", "zh-sg", "zh-my", "zh"],
  "zh-Hant": ["zh-hant", "zh-tw", "zh-hk", "zh-mo"],
  pt: ["pt", "pt-br", "pt-pt"], ru: ["ru"], tr: ["tr"], pl: ["pl"], nl: ["nl"],
  bg: ["bg"], cs: ["cs"], da: ["da"], et: ["et"], fi: ["fi"], el: ["el"], he: ["he"],
  hu: ["hu"], lv: ["lv"], mk: ["mk"], no: ["no", "nb", "nn"], ro: ["ro"], sr: ["sr"],
  sk: ["sk"], sv: ["sv"], tl: ["tl", "fil"],
};

/** Every Wikidata tag LANG_SRC reads, which is all a dump needs to fetch. */
export const WD_TAGS = [...new Set(Object.values(LANG_SRC).flat())];

/** Our content tag => the Wikipedias whose article title it reads, first hit wins. */
export const WIKI_SRC = {
  ...Object.fromEntries(NAME_LANGS.map((t) => [t, [`${t}wiki`]])),
  "zh-Hans": ["zhwiki"], "zh-Hant": ["zhwiki"], no: ["nowiki", "nnwiki"],
};

/** The content languages written in the Latin script: the only ones `mul` may stand in for. */
export const LATIN_LANGS = new Set([
  "en", "de", "es", "fr", "it", "pt", "tr", "pl", "nl", "cs", "da", "et", "fi", "hu", "lv",
  "no", "ro", "sk", "sv", "tl",
]);

/** `Q…` from a Wikidata entity URI. */
export const qid = (uri) => uri.replace(/^.*\/entity\//, "");

/** A GET that retries what the Wikimedia endpoints answer under load (429, 5xx) and
 *  network hiccups, backing off a little longer each time. */
async function getJson(url, tries = 5) {
  for (let attempt = 1; ; attempt++) {
    let res;
    try {
      res = await fetch(url, { headers: UA });
      // The body inside the try too: a connection dropped mid-answer fails here.
      if (res.ok) return await res.json();
    } catch (err) {
      if (attempt >= tries) throw err;
      await sleep(attempt * 2000);
      continue;
    }
    if (attempt >= tries || ![429, 500, 502, 503, 504].includes(res.status)) {
      throw new Error(`HTTP ${res.status} ${res.statusText} — ${url.slice(0, 120)}`);
    }
    await sleep(attempt * 2000);
  }
}

/** A SPARQL query's result bindings. */
export async function sparql(query) {
  return (await getJson(`${SPARQL}?${new URLSearchParams({ format: "json", query })}`)).results.bindings;
}

/** A Wikipedia's site id ("dewiki", "zh_yuewiki"), as opposed to a sister project's
 *  ("dewikiquote") or a non-language wiki's ("commonswiki"). */
const NOT_WIKIPEDIA = ["commonswiki", "specieswiki", "metawiki", "mediawikiwiki", "wikidatawiki", "sourceswiki", "wikifunctionswiki", "outreachwiki", "incubatorwiki"];
const isWikipedia = (site) => /^[a-z_]+wiki$/.test(site) && !NOT_WIKIPEDIA.includes(site);

/** An entity's article titles per content tag (WIKI_SRC), or undefined when it has none. */
function sitelinkTitles(sitelinks) {
  const titles = {};
  for (const tag of NAME_LANGS) {
    const site = WIKI_SRC[tag].find((w) => sitelinks?.[w]);
    if (site) titles[tag] = sitelinks[site].title;
  }
  return Object.keys(titles).length ? titles : undefined;
}

/** The article titles of `ids` per content tag, `{ Q…: { tag: title } }`, for the dumps that
 *  read their labels through SPARQL rather than `terms()`. */
export async function articleTitles(ids) {
  const out = {};
  for (let i = 0; i < ids.length; i += 45) {
    const r = await getJson(
      `${API}?${new URLSearchParams({ format: "json", action: "wbgetentities", props: "sitelinks", ids: ids.slice(i, i + 45).join("|") })}`,
    );
    for (const [q, e] of Object.entries(r.entities)) {
      const titles = sitelinkTitles(e.sitelinks);
      if (titles) out[q] = titles;
    }
    await sleep(300);
  }
  return out;
}

/** The labels and aliases of `ids` in every tag LANG_SRC reads, plus in how many language
 *  editions of Wikipedia each item has an article (`wikipedias`, a rough measure of how
 *  widely known it is; sister projects such as Commons or Wikiquote don't count).
 *  `{ qid: { wikipedias, names: { <wd-tag>: [{ name, pref } | { name, alias }] } } }`,
 *  the label first in each tag: the shape coverage.mjs and the builds read. Through the
 *  entity API rather than SPARQL, which has no cheap way to fetch many items' terms. */
export async function terms(ids) {
  const out = {};
  for (let i = 0; i < ids.length; i += 45) {
    const r = await getJson(
      `${API}?${new URLSearchParams({
        format: "json",
        action: "wbgetentities",
        props: "labels|aliases|sitelinks",
        languages: [...WD_TAGS, "mul"].join("|"),
        ids: ids.slice(i, i + 45).join("|"),
      })}`,
    );
    for (const [q, e] of Object.entries(r.entities)) {
      const names = {};
      for (const tag of [...WD_TAGS, "mul"]) {
        const label = e.labels?.[tag]?.value;
        const aliases = (e.aliases?.[tag] ?? []).map((a) => ({ name: a.value, alias: true }));
        if (label || aliases.length) names[tag] = [...(label ? [{ name: label, pref: true }] : []), ...aliases];
      }
      const titles = sitelinkTitles(e.sitelinks);
      out[q] = { wikipedias: Object.keys(e.sitelinks ?? {}).filter(isWikipedia).length, names, ...(titles ? { titles } : {}) };
    }
    await sleep(300);
  }
  return out;
}

// Wikidata's badges for a sitelink that leads to a redirect: *sitelink to redirect* and
// *intentional sitelink to redirect*. The title then names the item, the page behind it is
// about something wider; the second says an editor meant it so.
const REDIRECT_BADGES = new Set(["Q70893996", "Q70894304"]);
const INTENTIONAL_BADGE = "Q70894304";

/** An entity's redirect badges per content tag: `redirects`, the tags whose article is a
 *  sitelink to a redirect, and `intentional`, those of them marked as meant so. */
export function redirectBadges(entity) {
  const badges = (tag) => {
    const site = WIKI_SRC[tag].find((w) => entity.sitelinks?.[w]);
    return site ? (entity.sitelinks[site].badges ?? []) : [];
  };
  return {
    redirects: NAME_LANGS.filter((tag) => badges(tag).some((b) => REDIRECT_BADGES.has(b))),
    intentional: NAME_LANGS.filter((tag) => badges(tag).includes(INTENTIONAL_BADGE)),
  };
}

// zhwiki stores a title in one script and converts it on display; the converted forms per
// Chinese content tag, by the variants that tag's label chain reads.
const ZH_FORMS = { "zh-Hans": ["zh-hans", "zh-cn", "zh-sg", "zh-my"], "zh-Hant": ["zh-hant", "zh-tw", "zh-hk", "zh-mo"] };

async function postJson(url, params, tries = 5) {
  for (let attempt = 1; ; attempt++) {
    let res;
    try {
      res = await fetch(url, { method: "POST", headers: UA, body: new URLSearchParams(params) });
      if (res.ok) return await res.json();
    } catch (err) {
      if (attempt >= tries) throw err;
      await sleep(attempt * 2000);
      continue;
    }
    if (attempt >= tries || ![429, 500, 502, 503, 504].includes(res.status)) {
      throw new Error(`HTTP ${res.status} ${res.statusText} — ${url.slice(0, 120)}`);
    }
    await sleep(attempt * 2000);
  }
}

/** What the coverage check reads beside the article titles, added in place to the items of
 *  a dump `{ Q…: item }` (other keys are left alone): `redirects` and `intentional`
 *  (redirectBadges), and `titleForms`, zhwiki's converted forms of the
 *  title per Chinese content tag where they differ from the stored title. Sorted, so a
 *  re-dump only diffs on real change. */
export async function addTitleExtras(byQid) {
  const ids = Object.keys(byQid).filter((k) => /^Q\d+$/.test(k));
  for (let i = 0; i < ids.length; i += 45) {
    const r = await getJson(
      `${API}?${new URLSearchParams({ format: "json", action: "wbgetentities", props: "sitelinks", ids: ids.slice(i, i + 45).join("|") })}`,
    );
    for (const [q, e] of Object.entries(r.entities)) {
      const { redirects, intentional } = redirectBadges(e);
      if (redirects.length && byQid[q]) byQid[q].redirects = redirects;
      if (intentional.length && byQid[q]) byQid[q].intentional = intentional;
    }
    await sleep(300);
  }
  const zhTitles = [...new Set(ids.map((q) => titleOf(byQid[q], "zh-Hans")).filter(Boolean))].sort();
  const variants = {};
  for (let i = 0; i < zhTitles.length; i += 50) {
    const r = await postJson("https://zh.wikipedia.org/w/api.php", {
      format: "json", action: "query", prop: "info", inprop: "varianttitles", titles: zhTitles.slice(i, i + 50).join("|"),
    });
    const asAsked = Object.fromEntries((r.query?.normalized ?? []).map((n) => [n.to, n.from]));
    for (const p of Object.values(r.query?.pages ?? {})) if (p.varianttitles) variants[asAsked[p.title] ?? p.title] = p.varianttitles;
    await sleep(1000);
  }
  for (const q of ids) {
    const title = titleOf(byQid[q], "zh-Hans");
    const v = title && variants[title];
    if (!v) continue;
    const forms = {};
    for (const [tag, keys] of Object.entries(ZH_FORMS)) {
      const list = [...new Set(keys.map((k) => v[k]).filter((x) => x && x !== title))].sort();
      if (list.length) forms[tag] = list;
    }
    if (Object.keys(forms).length) byQid[q].titleForms = forms;
  }
}

/** An item's article title in a content tag: from `titles` (`terms()`, `articleTitles()`), or
 *  where the country dump keeps it, as a `title` flag among the names. zhwiki serves both
 *  Chinese columns and its flag sits on `zh`, which only the zh-Hans chain reads. */
export function titleOf(item, tag) {
  const chain = tag === "zh-Hant" ? [...LANG_SRC[tag], "zh"] : LANG_SRC[tag];
  return item?.titles?.[tag] ?? chain.map((s) => item?.names?.[s]?.find((t) => t.title)?.name).find(Boolean);
}

// --- name statements (P1448 official, P1813 short) -------------------------------------
// The geography dumps read these through their statements, not `wdt:`, so a build can weigh
// what #40 steps 6b/6c ask for: rank, start (P580) and end time (P582). A term's flag is
// `true` for one plain statement (normal rank, no dates); otherwise the list of its
// statements, each `{ rank?, start?, end? }`, `rank` "+" for preferred and "-" for
// deprecated (the marks the topics carry too). Deprecated ones come in: a build weighs them,
// by default leaving them out.

/** The SPARQL branch for one name statement; select ?st ?rank ?start ?end beside it. */
export const nameStatements = (prop, type) => `UNION { ?item p:${prop} ?st. ?st ps:${prop} ?term; wikibase:rank ?rank.
    OPTIONAL { ?st pq:P580 ?start } OPTIONAL { ?st pq:P582 ?end }
    BIND("${type}" AS ?type) }`;

/** One result row into its term: a label or alias sets its flag, a statement is collected
 *  (several rows of one statement, one per qualifier value, fold into it: earliest start,
 *  latest end). */
export function foldNameRow(entry, r) {
  const type = r.type.value;
  if (!r.st) return void (entry[type] = true);
  const st = ((entry.statements ??= {})[type] ??= {})[r.st.value] ??= {};
  if (r.rank.value.endsWith("#PreferredRank")) st.rank = "+";
  else if (r.rank.value.endsWith("#DeprecatedRank")) st.rank = "-";
  const day = (b) => b?.value.slice(0, 10);
  if (r.start && !(st.start <= day(r.start))) st.start = day(r.start);
  if (r.end && !(st.end >= day(r.end))) st.end = day(r.end);
}

/** A folded term as the dump writes it, flags in `flags` order. */
export function canonTerm(t, flags) {
  const out = { name: t.name };
  for (const f of flags) {
    const sts = Object.values(t.statements?.[f] ?? {});
    if (t[f]) out[f] = true;
    else if (sts.length === 1 && !Object.keys(sts[0]).length) out[f] = true;
    else if (sts.length) {
      const key = (s) => `${s.start ?? ""}|${s.end ?? ""}|${s.rank === "+" ? 0 : s.rank === "-" ? 2 : 1}`;
      out[f] = sts.map((s) => ({ ...(s.rank ? { rank: s.rank } : {}), ...(s.start ? { start: s.start } : {}), ...(s.end ? { end: s.end } : {}) })).sort((a, b) => key(a).localeCompare(key(b)));
    }
  }
  return out;
}

/** Whether a term's flag holds: set, or one of its statements not deprecated. */
export const truthy = (flag) => flag === true || (Array.isArray(flag) && flag.some((s) => s.rank !== "-"));

/** Whether a term's flag has a preferred statement. */
export const preferred = (flag) => Array.isArray(flag) && flag.some((s) => s.rank === "+");

/** The item's `mul` label, if it has one. */
export const mulOf = (item) => item?.names?.mul?.find((t) => t.pref)?.name;

/** Whether an article title confirms a `mul` label: as it is, without a trailing bracket
 *  ("Caribou (Maine)"), or without what follows its first comma ("Caribou, Maine"). The cuts
 *  are safe because what is left must still equal `mul`. */
export function titleConfirms(title, mul) {
  if (!title || !mul) return false;
  // Wikipedia capitalizes every title's first letter, Wikidata labels follow the language (toki pona)
  const fold = (s) => { const [first = "", ...rest] = s; return first.toLocaleLowerCase() + rest.join(""); };
  const m = fold(mul);
  return [title, title.replace(/\s*\([^()]*\)$/, ""), title.split(",")[0].trim()].some((t) => fold(t) === m);
}

// Characters no one types in a name and the game would not match: format characters
// (direction marks, zero-width ones, the soft hyphen, a byte-order mark) and the
// combining-grapheme joiner and Hangul / Khmer / Mongolian fillers that render as nothing.
const INVISIBLE = /[\p{Cf}\u034F\u115F\u1160\u17B4\u17B5\u180E\u3164]/gu;

/** A name as one would type it: invisible characters out, every run of spaces (no-break,
 *  thin, ideographic …) one plain space, none at the ends. */
export const cleanName = (s) => s.replace(INVISIBLE, "").replace(/\s+/g, " ").trim();

/** `names` with every term cleaned (`cleanName`); the same object when nothing changes. */
function cleanTerms(names) {
  let out = names;
  for (const [tag, terms] of Object.entries(names ?? {})) {
    if (!terms.some((t) => cleanName(t.name) !== t.name)) continue;
    if (out === names) out = { ...names };
    out[tag] = terms.map((t) => (cleanName(t.name) === t.name ? t : { ...t, name: cleanName(t.name) }));
  }
  return out;
}

/** An item's names as the builds read them: cleaned (`cleanName`, the coverage page marks
 *  what this removes), with the checked `mul` fallback in: for every Latin-script content
 *  language with no label whose article title confirms `mul`, a `{ name, pref, mul }` term at
 *  the head of its first LANG_SRC tag, so `labelFor` and the bucketer read it as a label.
 *  The dump's own `names` when nothing changes. */
export function withMul(item) {
  const mul = mulOf(item);
  let names = cleanTerms(item?.names);
  if (!mul) return names;
  for (const tag of NAME_LANGS) {
    if (!LATIN_LANGS.has(tag) || labelFor(names, tag) || !titleConfirms(titleOf(item, tag), mul)) continue;
    if (names === item.names) names = { ...names };
    const src = LANG_SRC[tag][0];
    names[src] = [{ name: cleanName(mul), pref: true, mul: true }, ...(names[src] ?? [])];
  }
  return names;
}

/** The content tags whose label `withMul` supplied, for the builds' reports. */
export const mulFilled = (names) => NAME_LANGS.filter((tag) => names?.[LANG_SRC[tag][0]]?.[0]?.mul);

/** A build's report line for the names `withMul` supplied, from `[name, names]` pairs. */
export function logMul(pairs) {
  const hits = pairs.map(([name, names]) => [name, mulFilled(names)]).filter(([, tags]) => tags.length);
  if (hits.length) console.log(`  names from mul (${hits.length}): ${hits.map(([n, t]) => `${n} [${t.join(" ")}]`).join(", ")}`);
}

/** The name a content tag reads for an item: the first label down its LANG_SRC chain. */
export function labelFor(names, tag) {
  for (const src of LANG_SRC[tag]) {
    const label = names?.[src]?.find((t) => t.pref)?.name;
    if (label) return label;
  }
  return undefined;
}
