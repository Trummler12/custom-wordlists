// Fills data/topics/science/chemistry/elements.json with the names that
// scripts/science/dump-element-names.mjs writes and the element groups, and writes the
// elements' language coverage page data (data/coverage/elements.json).
//
//   node scripts/science/build-elements.mjs [--write]
//
// NAMES AND GROUPS ONLY. Tier membership and the order within a tier are editorial —
// they answer "what can a player draw of this?", which no source knows — so this
// script never touches either. It walks the entries where they are and swaps each
// one for a language map, which is what makes re-running it safe after the tiers
// have been argued over again.
//
// THE JOIN IS THE ENGLISH NAME, as everywhere else in this repo: an entry's `en`
// form is its identity. That works here without a single exception — the 118
// Wikidata labels and the 118 names in the file match one for one, IUPAC
// spellings and all (aluminium, caesium, sulfur). The English name leads to the
// atomic number, and the number to every other language.
//
// ENGLISH IS NOT REWRITTEN. Wikidata lower-cases its English labels by house
// rule, and the list has always carried them capitalized. Since `en` is the join
// key it is also the one column the source cannot improve on, so it is left
// exactly as the file has it.
//
// EVERY NAME IS CAPITALIZED. Wikidata lower-cases its labels by house rule in
// every language it holds one for, so the case it hands over says nothing about
// how a language writes the word. An entry in a word list is a name on a card
// rather than a noun in a sentence — and it is the whole card, so it is at the
// start of one either way. Capitalizing all of them is what keeps a language from
// showing `oro` beside `Argon`, which is what leaving the source's case in place
// produced. Scripts without case (Japanese, Korean, Chinese) are untouched by it.
//
// A LANGUAGE EQUAL TO ENGLISH IS DROPPED, per the schema: an absent key means
// "same as en". Compared without regard to case, for the reason above: German
// `Oganesson` matched and vanished while French `oganesson` differed by one
// letter and stayed, leaving one word stored three different ways.
//
// EACH LANGUAGE READS DOWN ITS FALLBACK CHAIN (LANG_SRC in scripts/lib/wikidata.mjs):
// Norwegian from Bokmål, Portuguese from its Brazilian label, and so on. Simplified
// Chinese ends on `zh`, which is not reliably Simplified (iron is `鐵` there, the
// Traditional form), so every name taken from it is reported rather than applied in
// silence; one where `zh` and `zh-Hant` agree is one to look at twice.
//
// THE GROUPS (the ☑️ panel) follow from the atomic number, but metal / metalloid / nonmetal,
// which no standard fixes, from data-raw/science/elements/element-categories.json (Vernon
// 2013 for the metalloids, the RSC for 104-118). They are meant to split the table as a
// periodic table's colours do, as the panel is a union: an element stays while any of its
// groups is ticked, so a group inside another (the halogens inside the nonmetals) could
// never be unticked. The borderline keeps both its classes (polonium, astatine, selenium;
// tennessine and oganesson are metals by the RSC and in their columns too).
import { readFile, writeFile } from "node:fs/promises";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { writeCoverage } from "../geography/coverage.mjs";
import { serializeTopic } from "../lib/serialize.mjs";
import { LANG_SRC, NAME_LANGS, labelFor, logMul, withMul } from "../lib/wikidata.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const DUMP = join(ROOT, "data-raw", "science", "elements", "element-names.json");
const CATEGORIES = join(ROOT, "data-raw", "science", "elements", "element-categories.json");
const TOPIC = join(ROOT, "data", "topics", "science", "chemistry", "elements.json");

/** An entry's English name — its identity, whatever shape the entry has. */
const englishOf = (entry) => (typeof entry === "string" ? entry : entry.en);

/** Whether two names are the same word. Case is not part of the answer: the app
 *  matches a guess without it, and the only case differences the source produces
 *  are its own labelling rule rather than anything a language does. */
const sameWord = (a, b) => a.toLowerCase() === b.toLowerCase();

/** A name as the list shows it. `Array.from` rather than `[0]`, so a first
 *  character outside the basic plane is taken whole instead of by half. */
function capitalize(name) {
  const [first, ...rest] = Array.from(name);
  return first === undefined ? name : first.toUpperCase() + rest.join("");
}

const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const LANTHANIDES = new Set(range(57, 71));
const ACTINIDES = new Set(range(89, 103));
const ALKALI = new Set([3, 11, 19, 37, 55, 87]);
const ALKALINE_EARTH = new Set([4, 12, 20, 38, 56, 88]);
// Groups 3-12 without the f-block, whose ends (lutetium, lawrencium) group 3 also claims.
const TRANSITION = new Set([...range(21, 30), ...range(39, 48), ...range(72, 80), ...range(104, 112)]);
const HALOGENS = new Set([9, 17, 35, 53, 85, 117]);
const NOBLE_GASES = new Set([2, 10, 18, 36, 54, 86, 118]);
const COLUMNS = (z) => ALKALI.has(z) || ALKALINE_EARTH.has(z) || TRANSITION.has(z) || LANTHANIDES.has(z) || ACTINIDES.has(z);

/** The groups in panel order: which atomic numbers each holds, given `cat(z)`, the element's
 *  metal / metalloid / nonmetal classes. The last takes what no other one does. */
const GROUPS = [
  { id: "alkali-metals", wd: "Q19557", reason: { en: "alkali metals", de: "Alkalimetalle" }, test: (z) => ALKALI.has(z) },
  { id: "alkaline-earth-metals", wd: "Q19563", reason: { en: "alkaline earth metals", de: "Erdalkalimetalle" }, test: (z) => ALKALINE_EARTH.has(z) },
  { id: "transition-metals", wd: "Q19588", reason: { en: "transition metals", de: "Übergangsmetalle" }, test: (z) => TRANSITION.has(z) },
  { id: "lanthanides", wd: "Q19569", reason: { en: "lanthanides", de: "Lanthanoide" }, test: (z) => LANTHANIDES.has(z) },
  { id: "actinides", wd: "Q19577", reason: { en: "actinides", de: "Actinoide" }, test: (z) => ACTINIDES.has(z) },
  {
    id: "post-transition-metals",
    wd: "Q19591",
    reason: { en: "post-transition metals", de: "Metalle des p-Blocks" },
    test: (z, cat) => cat(z).includes("metal") && !COLUMNS(z),
  },
  { id: "metalloids", wd: "Q19596", reason: { en: "metalloids", de: "Halbmetalle" }, test: (z, cat) => cat(z).includes("metalloid") },
  {
    id: "nonmetals",
    wd: "Q19600",
    reason: { en: "other nonmetals", de: "übrige Nichtmetalle" },
    test: (z, cat) => cat(z).includes("nonmetal") && !HALOGENS.has(z) && !NOBLE_GASES.has(z),
  },
  { id: "halogens", wd: "Q19605", reason: { en: "halogens", de: "Halogene" }, test: (z) => HALOGENS.has(z) },
  { id: "noble-gases", wd: "Q19609", reason: { en: "noble gases", de: "Edelgase" }, test: (z) => NOBLE_GASES.has(z) },
];
const UNCLASSIFIED = { id: "unclassified", reason: { en: "elements of unknown classification", de: "Elemente ohne Zuordnung" } };
// Only made artificially: not found in nature. Technetium, promethium, neptunium and
// plutonium occur in traces, so the line is 95. Wikidata's *synthetic element* class
// disagrees (it has astatine, misses americium): not read.
const SYNTHETIC = {
  id: "synthetic-elements",
  wd: "Q755992",
  reason: { en: "synthetic elements (only made artificially)", de: "synthetische Elemente (nur künstlich hergestellt)" },
  test: (z) => z >= 95,
};

/** The rules for `entries`, given each one's atomic number: the groups (☑️ panel) and the
 *  synthetic elements (🚫 panel). A rule matches any language form of an entry, so an entry
 *  outside it that carries a member's English name somewhere goes into its `except`. */
function rulesFor(entries, numberOf, cat) {
  const enOf = (e) => (typeof e === "string" ? e : e.en);
  const formsOf = (e) => (typeof e === "string" ? [e] : Object.entries(e).filter(([k]) => k !== "?").map(([, v]) => v));
  const ruleOf = (r, members, extra) => {
    const own = new Set(members);
    const except = entries.map(enOf).filter((en, i) => !own.has(en) && formsOf(entries[i]).some((f) => own.has(f)));
    return {
      id: r.id,
      match: members.sort(),
      ...(except.length ? { except: except.sort() } : {}),
      count: true,
      ...extra,
      reason: r.reason,
      ...(r.wd ? { wd: r.wd } : {}),
    };
  };
  const membersOf = (test) => entries.filter((e) => test(numberOf(e), cat)).map(enOf);
  const groups = GROUPS.map((g) => [g, membersOf(g.test)]);
  const claimed = new Set(groups.flatMap(([, m]) => m));
  const unclassified = entries.map(enOf).filter((en) => !claimed.has(en));
  if (unclassified.length) groups.push([UNCLASSIFIED, unclassified]);
  return {
    omitted: [ruleOf(SYNTHETIC, membersOf(SYNTHETIC.test), {})],
    omittable: groups.map(([g, m]) => ruleOf(g, m, { icon: "element-group" })),
    counts: groups.map(([g, m]) => `${g.id} ${m.length}`).join(", "),
  };
}

async function main() {
  const dump = JSON.parse(await readFile(DUMP, "utf8"));
  // The English label is the bridge from a name in the file to an element in the dump.
  const byName = new Map(
    Object.values(dump).map((el) => [(labelFor(withMul(el), "en") ?? "").toLowerCase(), el]),
  );

  const topic = JSON.parse(await readFile(TOPIC, "utf8"));
  // A flat topic is its own group; a grouped one still has exactly the one.
  const group = topic.groups?.[0] ?? topic;

  const missing = [];
  const gaps = [];
  const fallbacks = [];
  const fromMul = [];

  const enrich = (entry) => {
    const name = englishOf(entry);
    const el = byName.get(name.toLowerCase());
    if (el === undefined) {
      missing.push(name);
      return entry;
    }
    const names = withMul(el);
    fromMul.push([name, names]);
    const out = { en: name };
    const unknown = [];
    for (const tag of NAME_LANGS.slice(1)) {
      // Labels can carry invisible format characters (a stray left-to-right mark before
      // helium in Simplified Chinese), which no one types and the game would not match.
      const value = labelFor(names, tag)?.replace(/\p{Cf}/gu, "").trim() || undefined;
      if (tag === "zh-Hans" && value && !LANG_SRC[tag].slice(0, -1).some((s) => names[s])) {
        fallbacks.push(`${name}: zh-Hans <= zh "${value}" (zh-Hant "${labelFor(names, "zh-Hant")}")`);
      }
      if (!value) unknown.push(tag);
      // An absent key already says "same as en" — see the schema's langMapEntry.
      else if (!sameWord(value, name)) out[tag] = capitalize(value);
    }
    if (unknown.length) {
      out["?"] = unknown;
      gaps.push(`${name}: ${unknown.join(", ")}`);
    }
    // Nothing to say beyond the English name: keep it a plain string rather than
    // a one-key map, which is the same claim written longer.
    return Object.keys(out).length === 1 ? name : out;
  };

  group.tiers = group.tiers.map((tier) => tier.map(enrich));
  logMul(fromMul);
  topic.languages = NAME_LANGS;

  const categories = JSON.parse(await readFile(CATEGORIES, "utf8")).byAtomicNumber;
  const numberOf = (e) => byName.get(englishOf(e).toLowerCase())?.atomicNumber;
  const rules = rulesFor(group.tiers.flat(), numberOf, (z) => categories[z] ?? []);
  group.omitted = rules.omitted;
  group.omittable = rules.omittable;

  console.log(`build-elements: ${group.tiers.flat().length} entries, ${NAME_LANGS.length} languages`);
  console.log(`  groups: ${rules.counts}; synthetic ${rules.omitted[0].match.length}`);
  if (fallbacks.length) console.log(`  zh fallback (${fallbacks.length}):\n    ${fallbacks.join("\n    ")}`);
  if (gaps.length) console.log(`  no name at all (${gaps.length}):\n    ${gaps.join("\n    ")}`);
  if (missing.length) {
    console.error(`  NOT IN THE DUMPS (${missing.length}): ${missing.join(", ")}`);
    process.exitCode = 1;
    return;
  }

  // The names and groups are this script's; the tiers stay editorial.
  Object.assign(topic, {
    generated: ["names", "omissions"],
    dataOrigin: "Wikidata",
    filePaths: {
      "scripts/science/": ["dump-element-names.mjs", "build-elements.mjs"],
      "data-raw/science/": "elements/",
    },
  });

  // The coverage page lists every element the dump holds, by atomic number.
  // Its first column capitalized like the list, not in the source's lower case.
  const listed = Object.fromEntries(Object.entries(dump).map(([q, el]) => [q, { ...el, name: capitalize(el.name) }]));
  await writeCoverage(ROOT, "elements", listed, NAME_LANGS, LANG_SRC, "atomicNumber", process.argv.includes("--write"));

  if (process.argv.includes("--write")) {
    await writeFile(TOPIC, serializeTopic(topic), "utf8");
    console.log(`  written → ${TOPIC}`);
  } else {
    console.log("  dry run — pass --write to save");
  }
}

main().catch((err) => {
  console.error("build-elements failed:", err.message);
  process.exit(1);
});
