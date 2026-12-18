// Research prompts per franchise (memory "exhaust-each-source"): the franchise's characters without P4584, found by their en
// description, each with the earliest dated work Wikidata links it to as the guess, and the franchise's own encyclopedia named as
// the first place to look (one source for all, where a script can't read it: Touhou Wiki refuses scripts). Writes
// _data/Prompts/optional/First_Appearances_<Key>_<n>.md, up to 25 characters each.
//   node vg-franchise-prompts.mjs <key>
import fs from "node:fs"; import { sparql } from "./wd.mjs";
const CFG = {
  touhou: { name: "Touhou Project", desc: "Touhou", wiki: "the Touhou Wiki (en.touhouwiki.net), whose character pages give \"First Appearance\" in the box" },
  hsr: { name: "Honkai: Star Rail", desc: "Star Rail", wiki: "the Honkai: Star Rail Wiki (honkai-star-rail.fandom.com) and HoYoverse's official version announcements; a character of an earlier Honkai game (Honkai Impact 3rd) came first there, say so" },
  ff: { name: "Final Fantasy", desc: "Final Fantasy", wiki: "the Final Fantasy Wiki (finalfantasy.fandom.com)" },
  kh: { name: "Kingdom Hearts", desc: "Kingdom Hearts", wiki: "the Kingdom Hearts Wiki (kingdomhearts.fandom.com) or KHWiki (khwiki.com); a Disney or Final Fantasy character came from its own work first, say so" },
  lol: { name: "League of Legends", desc: "League of Legends", wiki: "the League of Legends Wiki (leagueoflegends.fandom.com) and Riot's Universe pages (universe.leagueoflegends.com)" },
  tales: { name: "Tales", desc: "Tales of", exclude: "Miraculous|Hoffmann|Wedding Rings|of the City|Scribe", wiki: "Aselia, the Tales Wiki (aselia.fandom.com)" },
  warcraft: { name: "Warcraft", desc: "Warcraft", wiki: "Wowpedia (wowpedia.fandom.com)" },
}[process.argv[2]];
if (!CFG) throw new Error("config?");
// the works come in the second pass: in one query with the subclass path they time out (2026-12-04)
const rows = await sparql(`SELECT DISTINCT ?i ?l WHERE { ?i wdt:P31/wdt:P279* wd:Q95074 . ?i schema:description ?de FILTER(LANG(?de) = "en" && CONTAINS(?de, "${CFG.desc}")${CFG.exclude ? ` && !REGEX(?de, "${CFG.exclude}")` : ""})
  FILTER NOT EXISTS { ?i wdt:P4584 [] } ?i rdfs:label ?l FILTER(LANG(?l) = "en") } ORDER BY ?l`, { fresh: true });
// the earliest work: SAMPLE gives any; take the work of the earliest date in a second pass
const early = {};
for (let k = 0; k < rows.length; k += 100) for (const b of await sparql(`SELECT ?i ?wl ?t WHERE { VALUES ?i { ${rows.slice(k, k + 100).map(r => "wd:" + r.i.split("/").pop()).join(" ")} } ?i wdt:P1441 ?g . ?g wdt:P577 ?t FILTER(isLiteral(?t)) . ?g rdfs:label ?wl FILTER(LANG(?wl) IN ("en", "mul"))
    FILTER NOT EXISTS { ?g wdt:P31 ?c . ?c rdfs:label ?cl FILTER(LANG(?cl) = "en" && REGEX(?cl, "(series|franchise|universe)$", "i")) } }`, { fresh: true })) {
  const q = b.i; if (!early[q] || b.t < early[q].t) early[q] = { w: b.wl, t: b.t }; }
// not those a batch not yet imported already gives a P4584 (root, checking/, importing/)
const QS = new URL("../_data/QuickStatements/", import.meta.url), pending = new Set();
for (const d of ["", "checking/", "importing/"]) for (const f of fs.readdirSync(new URL(d, QS)).filter(f => f.endsWith(".txt")))
  for (const m of fs.readFileSync(new URL(d + f, QS), "utf8").matchAll(/^(Q\d+)\|P4584\|/gm)) pending.add(m[1]);
const list = rows.filter(r => !pending.has(r.i.split("/").pop())).map(r => ({ l: r.l, g: early[r.i] }));
// --sources: one prompt for the whole franchise, in the root (Trummler, 2026-12-03: first find the general sources that cover
// many characters at once, then ask per character only for what is left). It asks for sources, not answers per character, and a
// gap table only for what no source covers (the reach of a source is checked by script). A source a script can read is swept
// (fandom-game-debuts.mjs); the optional per-character prompts are cut down to the rest.
if (process.argv.includes("--sources")) {
  const names = list.map((c, i) => `${i + 1}. ${c.l}`).join("\n"), file = `First_Appearance_Sources_${process.argv[2].toUpperCase()}.md`;
  fs.writeFileSync(new URL(`../_data/Prompts/${file}`, import.meta.url), `# ${CFG.name}: sources for its characters' first appearances

**Topic:** Gaming => Video Games => Characters (\`gaming/Video_Games.md\`): the base is *first appearance is a video game* (P4584).
**Why:** ${list.length} ${CFG.name} characters on Wikidata have no P4584 (WDQS, ${new Date().toLocaleDateString("sv-SE")}). Before asking character by character (\`optional/First_Appearances_${process.argv[2].toUpperCase()}_*.md\`), find the sources that state it for many at once.
**Tests:** sources first, then per character only the rest (Trummler, 2026-12-03). No ledger per character any more (Trummler, 2026-12-03 evening: 169 rows invite guesses and early stops): three examples per source and its place (field, column), the reach checked by script; a gap table only for what no source covers, with "maybe in" where a page was cut off.
**Judge by:** each source states the first appearance (or the release that introduced the character) for many characters in one place: a column, a box field, a list per release; my scripts can then read it. A page per character with such a field counts as one source when all pages share it.
**Outcome:** a sweep of the best source; the optional per-character prompts cut down to what it leaves.

## Prompt 1 (Deep Research)

I am filling gaps in a public database of fictional characters: for each character, the work it first appeared in. Every statement must cite a web page that states it. The characters below all belong to ${CFG.name}. I am **not** asking you to research each character one by one; I am looking for the **sources** that cover as many of them as possible at once, so that I can read those sources myself.

Please find such sources, for example:
- a list or database of the franchise's characters with a column for the first appearance or debut (on an official site, in an official guidebook or databook, on a fan encyclopedia);
- a fan encyclopedia whose character pages all carry a box field labelled "first appearance" / "debut" (one source for all its pages);
- for a game that adds characters over time (versions, patches, seasons, expansions): the official announcements or patch notes that list the characters each release introduced.
Start with ${CFG.wiki}.

Not a source: Wikipedia (any language), sites that copy Wikipedia, TV Tropes, forums, videos.

The first appearance is the first published work the character appears in, of any kind (game, version or patch of a game, comic, manga, anime, novel, trailer). If a source names one work but another page names an earlier one, say so.

Give two tables, plain Markdown, one row per line, no line breaks inside cells:

1. **Sources**, one row per source: Source | URL of the page you opened (for a fan encyclopedia: one character page and the list or category of all of them) | Where it states it (column header, box field name, section heading) | Three examples from it: character = first appearance, with the words the page uses | Roughly how many of the characters below it covers | Could you see the whole page? (yes / cut off / partly loaded by script) | Kind (official / fan encyclopedia / press).
   I check the coverage of each source myself with a script, so do **not** go through the characters one by one to fill this table; the examples are enough.

2. **Gaps**, only for the characters below that **none** of your sources covers, or that you could not check: Character | Why not covered (no page / page without the field / sources disagree / not checked) | Maybe in (a source from table 1 whose part you could not see, if any) | Another page that states it, if you found one in passing (URL and the words).
   Leave a character out of table 2 when a source in table 1 covers it. Write "not checked" rather than guessing; an empty or short table 2 is fine.

Characters (for reference, to judge which sources reach far):

${names}

## Answer 1



`);
  console.log(CFG.name, "| characters", list.length, "| sources prompt", file); process.exit(0); }
const parts = Math.ceil(list.length / 25), size = Math.ceil(list.length / parts), key = process.argv[2].toUpperCase();
for (let p = 0; p < parts; p++) { const part = list.slice(p * size, (p + 1) * size), n = p + 1;
  const items = part.map((c, i) => `${i + 1}. ${c.l}: ${c.g ? `*${c.g.w}*, ${c.g.t.slice(0, 4)} (the earliest dated work my database links it to; please check)` : "no guess; please find it"}`).join("\n");
  const md = `# ${CFG.name} characters: first appearances, part ${n} of ${parts} (optional)

**Topic:** Gaming => Video Games => Characters (\`gaming/Video_Games.md\`): the base is *first appearance is a video game* (P4584).
**Why:** a franchise at once, not character by character (memory "exhaust-each-source"). ${list.length} ${CFG.name} characters on Wikidata have no P4584 (WDQS, ${new Date().toLocaleDateString("sv-SE")}); this part holds ${part.length}.
**Tests:** one franchise source named in the prompt, as the first place to look for every row.
**Judge by:** a page per row that states the first appearance in words or in a box field labelled so; the title exact, with year.
**Outcome:** P4584 with the page as reference, as in parts 1 to 20.

## Prompt 1 (Deep Research)

I am filling gaps in a public database of fictional characters. Every statement I add there must cite a web page that states it, so I can only use a row whose page I can open and find the fact on. All characters below belong to ${CFG.name}. For each I give the earliest work my database links it to; it may not be the first. Please do the task below, in one table.

Rules:
- **The task is a check:** find a page that states the character's first appearance in words ("first appearance", "debut", "first appeared in", "introduced in") or in a box field labelled that way, and say whether it confirms my guess or names another work. A page that only lists the character among a work's cast is not enough.
- **Look first at ${CFG.wiki}.** Other good sources: an official page of the developer or publisher, a news article from the time of release, an interview with the creators.
- **Not a source:** Wikipedia (any language), sites that copy Wikipedia, TV Tropes, user blogs, forum threads, a search page, a shop page, a video.
- Only URLs you have opened and found the statement on. Do not give Wikidata IDs.
- The first appearance is the first published work the character appears in, of any kind (video game, comic, manga, film, trailer, novel, music CD, manual). If a page names an earlier appearance than my guess, give that work and say so in the last column.
- One row for every character below, in the order given; do not stop early.
- The table plain Markdown, one row per line, no line breaks inside cells.

Columns: Character | My guess | Confirmed / other work | First appearance (title as released) | Kind of work | Year | URL | The words on the page that state it | Notes.

Characters:

${items}

## Answer 1



`;
  fs.writeFileSync(new URL(`../_data/Prompts/optional/First_Appearances_${key}_${n}.md`, import.meta.url), md); }
console.log(CFG.name, "| characters", list.length, "| prompts", parts, "| with a guess", list.filter(c => c.g).length);
