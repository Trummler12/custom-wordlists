// Writes data/topics/science/<folder>/<topic>.json, the folder's _category.json (once), and
// the topic's language coverage page data (data/coverage/<topic>.json), all from what
// dump-class-topic.mjs wrote.
//
//   node scripts/science/build-class-topic.mjs <topic> [--write]
//
// THE WHOLE FILE IS GENERATED: membership, tiers, rules and names, per the topic's entry in
// class-topics.mjs. The one hand input beside the dump is the visible exclusion list
// data-raw/science/<folder>/<topic>-excluded.json ({ Q…: why }), for what the members hold
// that is no entry of the topic. A title already in the file wins over the config's, language
// by language, so a translation fixed by hand survives a rebuild, and the config only adds
// the languages the file lacks; the icon is only seeded. The same for the folder's
// _category.json, from the config's `category` (its own title, or the labels of its `qid`).
//
// AN ITEM WITH NO ENGLISH LABEL IS LEFT OUT of the list and reported: English is an entry's
// identity. It stays on the coverage page, which treats every language alike and is where
// the missing label shows.
//
// AN EMPTY TIER TAKES NO PLACE IN A TIER ORDER: it would hold a ruler stop with nothing behind
// it, and in an option put ahead of others it would push a full tier off that stop. An option
// that is the default order once its empty tiers are out is not written. Only topics with a
// `tierOrder` or `tierOrderOptions` are touched; a list without them keeps an empty tier.
//
// A RULE MATCHES ANY LANGUAGE FORM of an entry (src/lib/omitted.ts), so a member's English
// name that another entry carries in some language would hide that entry too (Chinese *Net*
// is Reticulum in Dutch). The build lists such an entry in the rule's `except`. An English
// name twice over stops the build.
//
// AN OFFICIAL NAME IN `officialLanguage` (the constellations' Latin) is the entry's `official`
// in every language, chosen among the item's values as the country build chooses; the labels
// move under `pref`.
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { writeCoverage } from "../geography/coverage.mjs";
import { bucketLangWiki, dissolvedAt } from "../geography/bucket-names.mjs";
import { capitalize, entryOf } from "../lib/entries.mjs";
import { entryForms } from "../lib/omissions.mjs";
import { serializeCategory, serializeTopic } from "../lib/serialize.mjs";
import { NAME_LANGS, labelFor, logMul, withMul } from "../lib/wikidata.mjs";
import { CLASS_TOPICS } from "./class-topics.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");

/** A title from the file, its gaps filled from the config: per language for a flat title,
 *  per form for a `{ short, long }` one. */
function fillTitle(old, seed) {
  if (!old) return seed;
  if (!seed) return old;
  if (typeof old.short === "object" || typeof seed.short === "object") {
    return { short: fillTitle(old.short, seed.short), long: fillTitle(old.long, seed.long) };
  }
  return { ...seed, ...old };
}

const readJson = async (path) => JSON.parse(await readFile(path, "utf8"));
const link = (qs) => Object.values(qs).map((q) => `https://www.wikidata.org/wiki/${q}`).join(", ");

/** An entry's English name, whether its labels stand alone or under `pref`. */
const enOf = (e) => {
  const v = typeof e === "string" ? e : (e.pref ?? e);
  return typeof v === "string" ? v : v.en;
};

/** The labels' entry (entryOf) with an official name for every language: the labels go
 *  under `pref`, and `?` stays on the entry, where the app reads it. */
function withOfficial(entry, official) {
  if (official === undefined) return entry;
  if (typeof entry === "string") return { pref: entry, official };
  const { "?": unknown, ...labels } = entry;
  const pref = Object.keys(labels).length === 1 ? labels.en : labels;
  return { pref, official, ...(unknown ? { "?": unknown } : {}) };
}

async function main() {
  const id = process.argv[2];
  const write = process.argv.includes("--write");
  const cfg = CLASS_TOPICS[id];
  if (!cfg) throw new Error(`unknown topic "${id}"; known: ${Object.keys(CLASS_TOPICS).join(", ")}`);
  const rules = cfg.rules ?? [];

  const raw = join(ROOT, "data-raw", "science", cfg.folder);
  const dump = await readJson(join(raw, `${id}.json`));
  const excluded = await readJson(join(raw, `${id}-excluded.json`)).catch(() => ({}));
  const dir = join(ROOT, "data", "topics", "science", cfg.folder);
  const path = join(dir, `${id}.json`);
  const old = await readJson(path).catch(() => null);
  const today = new Date().toISOString().slice(0, 10);

  const sources = Object.entries(dump)
    .filter(([q]) => /^Q\d+$/.test(q) && !(q in excluded))
    // `names` with the checked `mul` fallback in, `hard` the labels as Wikidata has them: the
    // coverage page counts only the latter.
    .map(([q, it]) => ({ qid: q, ...it, names: withMul(it), hard: it.names }))
    .sort((a, b) => b.wikipedias - a.wikipedias || Number(a.qid.slice(1)) - Number(b.qid.slice(1)));
  const items = sources.filter((it) => labelFor(it.names, "en"));
  const unnamed = sources.filter((it) => !labelFor(it.names, "en")).map((it) => it.qid);

  const officialOf = (it) => {
    const b = bucketLangWiki(it.official?.[cfg.officialLanguage], undefined, { official: dissolvedAt(it.official) });
    return typeof b === "object" ? b.official : undefined;
  };
  const tiers = cfg.tiers.map(() => []);
  const members = Object.fromEntries(rules.map((r) => [r.id, []]));
  for (const it of items) {
    const entry = withOfficial(entryOf(it.names), officialOf(it));
    const en = enOf(entry);
    tiers[cfg.tiers.findIndex((t) => t.test(it))].push(entry);
    for (const r of rules) if (r.test(it)) members[r.id].push(en);
  }
  // Named by the first language that has a label; none at all leaves the QID to the page.
  const coverage = Object.fromEntries(
    sources.map((it) => {
      const tag = NAME_LANGS.find((t) => labelFor(it.names, t));
      return [it.qid, { name: tag && labelFor(it.names, tag), wikipedias: it.wikipedias, names: it.hard, ...(it.official ? { official: it.official } : {}) }];
    }),
  );

  const filled = (order) => order.filter((i) => tiers[i].length);
  const tierOrder = cfg.tierOrder && filled(cfg.tierOrder);
  const baseOrder = (tierOrder ?? tiers.map((_, i) => i)).join();
  const tierOrderOptions = (cfg.tierOrderOptions ?? [])
    .map((o) => ({ ...o, order: filled(o.order) }))
    .filter((o) => {
      if (o.order.join() !== baseOrder) return true;
      console.log(`  tier order "${o.id}" left out: the default order once its empty tiers are out`);
      return false;
    });

  logMul(items.map((it) => [labelFor(it.names, "en"), it.names]));
  const entries = tiers.flat();
  const except = Object.fromEntries(rules.map((r) => [r.id, []]));
  for (const r of rules) {
    const own = new Set(members[r.id]);
    for (const e of entries) {
      const en = enOf(e);
      if (!own.has(en) && entryForms(e).some((f) => own.has(f))) except[r.id].push(en);
    }
  }
  const clashes = [];
  const seen = new Set();
  for (const e of entries) {
    const en = enOf(e);
    if (seen.has(en)) clashes.push(`"${en}" twice`);
    seen.add(en);
  }

  const ruleOf = (r) => ({
    id: r.id,
    match: members[r.id].sort(),
    ...(except[r.id].length ? { except: except[r.id].sort() } : {}),
    count: true,
    ...(r.icon ? { icon: r.icon } : {}),
    reason: r.reason,
    ...(r.wd ? { wd: r.wd } : {}),
  });
  const kept = rules.filter((r) => members[r.id].length);
  const ofKind = (kind) => kept.filter((r) => r.kind === kind).map(ruleOf);
  const floor = cfg.minSitelinks ? ` with at least ${cfg.minSitelinks} sitelinks` : "";
  const memberText = cfg.classes
    ? `the instances of ${link(cfg.classes)}${floor}`
    : `the parts (P527) of ${link(cfg.partsOf)}${floor}`;
  const topic = {
    id,
    title: fillTitle(old?.title, cfg.title),
    icon: old?.icon ?? cfg.icon,
    ...(cfg.order ? { order: cfg.order } : {}),
    description: cfg.description,
    generated: "fully",
    dataOrigin: "Wikidata",
    filePaths: {
      "scripts/science/": ["class-topics.mjs", "dump-class-topic.mjs", "build-class-topic.mjs"],
      "data-raw/science/": `${cfg.folder}/`,
    },
    languages: NAME_LANGS,
    sources: `Entries & names: Wikidata, ${memberText} (see scripts/science/class-topics.mjs)${cfg.sources ? `; ${cfg.sources}` : ""}`,
    lastUpdated: old?.lastUpdated ?? today,
    lastChecked: old?.lastChecked ?? today,
    // The official name stands for every language (Latin), so the lists open on each
    // language's own label; "long" would show "Gemini" in German.
    ...(cfg.officialLanguage ? { defaultNames: "pref" } : {}),
    ...(ofKind("omitted").length ? { omitted: ofKind("omitted") } : {}),
    ...(ofKind("omittable").length ? { omittable: ofKind("omittable") } : {}),
    tiers,
    tierConditions: cfg.tiers.map((t) => t.condition),
    ...(cfg.rulerTooltip ? { rulerTooltip: cfg.rulerTooltip } : {}),
    ...(tierOrder ? { tierOrder } : {}),
    ...(tierOrderOptions.length ? { tierOrderOptions } : {}),
  };
  // A rebuild that changes nothing keeps its dates.
  if (old && serializeTopic({ ...old, lastUpdated: topic.lastUpdated, lastChecked: topic.lastChecked }) !== serializeTopic(topic)) {
    topic.lastUpdated = topic.lastChecked = today;
  }

  const counts = rules.map((r) => `${r.id} ${members[r.id].length}`).join(", ");
  console.log(`build-class-topic: ${id} ${entries.length} entries, tiers ${tiers.map((t) => t.length).join("/")}${counts ? `; ${counts}` : ""}`);
  for (const r of rules) if (except[r.id].length) console.log(`  ${r.id} except (a member's name in another language): ${except[r.id].join(", ")}`);
  if (Object.keys(excluded).length) console.log(`  excluded (${Object.keys(excluded).length}): ${Object.entries(excluded).map(([q, why]) => `${q} ${why}`).join("; ")}`);
  // A fix on Wikidata can take an excluded item out of the members; its line is then dead.
  const stale = Object.keys(excluded).filter((q) => !(q in dump));
  if (stale.length) console.log(`  excluded but no longer dumped, drop from ${id}-excluded.json: ${stale.join(", ")}`);
  for (const w of cfg.check?.(items) ?? []) console.log(`  CHECK: ${w}`);
  if (unnamed.length) console.log(`  no English label, left out (${unnamed.length}): ${unnamed.join(", ")}`);
  const gaps = entries.filter((e) => typeof e !== "string" && e["?"]);
  if (gaps.length) console.log(`  missing names (${gaps.length}): ${gaps.map((e) => `${enOf(e)} [${e["?"].join(" ")}]`).join(", ")}`);
  if (clashes.length) {
    console.error(`  ENGLISH NAMES TWICE (${clashes.length}), nothing written:\n    ${clashes.join("\n    ")}`);
    process.exitCode = 1;
    return;
  }

  if (write) {
    await mkdir(dir, { recursive: true });
    await writeFile(path, serializeTopic(topic), "utf8");
    const catPath = join(dir, "_category.json");
    const cat = await readJson(catPath).catch(() => null);
    if (cfg.category) {
      const seed =
        cfg.category.title ??
        Object.fromEntries(
          NAME_LANGS.map((tag) => [tag, labelFor(dump.category?.names, tag)]).filter(([, v]) => v).map(([t, v]) => [t, capitalize(v, t)]),
        );
      const next = { ...cat, title: fillTitle(cat?.title, seed) };
      if (!cat && cfg.category.icon) next.icon = cfg.category.icon;
      if (serializeCategory(next) !== (cat && serializeCategory(cat))) await writeFile(catPath, serializeCategory(next), "utf8");
    }
  }
  await writeCoverage(ROOT, id, coverage, NAME_LANGS, "wikipedias", write, cfg.officialLanguage ? { shared: cfg.officialLanguage } : undefined);
  console.log(write ? `  written => ${path}` : "  dry run - pass --write to save");
}

main().catch((err) => {
  console.error("build-class-topic failed:", err.message);
  process.exit(1);
});
