// Sources prompts (Trummler, 2026-12-03: sources first, then per character only the rest) for franchises whose characters lack
// P4584 and whose fan wiki has no box field a sweep could read (fandom-game-debuts.mjs probed 2026-12-07). The characters: P8345
// the franchise, no P4584, 3 sitelinks or more, as in the count that picked the franchises. One file per franchise in Prompts/.
//   node franchise-sources-prompts.mjs
import fs from "node:fs"; import { sparql } from "./wd.mjs";
const F = [
  // key, name, franchise, where to start, kinds of work
  ["STARTREK", "Star Trek", "Q1092", "Memory Alpha (memory-alpha.fandom.com)", "episode, film, novel, comic, game"],
  ["WALKINGDEAD", "The Walking Dead", "Q3177580", "the Walking Dead Wiki (walkingdead.fandom.com), whose pages are split by medium (comic, TV series, game)", "comic issue, episode, game, novel"],
  ["TRANSFORMERS", "Transformers", "Q1323565", "the Transformers Wiki (tfwiki.net)", "toy, comic issue, episode, film"],
  ["BABYLON5", "Babylon 5", "Q2901808", "the Babylon 5 Wiki and The Lurker's Guide to Babylon 5", "episode, TV film, novel"],
  ["PIRATES", "Pirates of the Caribbean", "Q384426", "the Pirates of the Caribbean Wiki (pirates.fandom.com)", "film, novel, game, theme park attraction"],
  ["XFILES", "The X-Files", "Q7776405", "the X-Files Wiki (x-files.fandom.com)", "episode, film, comic"],
  ["FUTURAMA", "Futurama", "Q60321246", "The Infosphere (theinfosphere.org)", "episode, film, comic"],
  ["SESAME", "Sesame Street", "Q106804572", "the Muppet Wiki (muppet.fandom.com)", "episode (season and number), special, film"],
];
const KINDS = "wd:Q15632617 wd:Q1114461 wd:Q15711870 wd:Q15773317 wd:Q80447738 wd:Q1569167 wd:Q3658341 wd:Q21070568";
const T = new Date().toLocaleDateString("sv-SE");
for (const [key, name, q, start, works] of F) {
  const rows = await sparql(`SELECT DISTINCT ?c ?l WHERE { VALUES ?k { ${KINDS} } ?c wdt:P31 ?k ; wdt:P8345 wd:${q} . FILTER NOT EXISTS { ?c wdt:P4584 [] }
    ?c wikibase:sitelinks ?sl FILTER(?sl >= 3) ?c rdfs:label ?l FILTER(LANG(?l) = "en") } ORDER BY ?l`, { fresh: true });
  const names = [...new Set(rows.map(r => r.l))];
  const s = `# ${name}: sources for its characters' first appearances

**Topic:** the characters of ${name} on Wikidata: the base is *first appearance* (P4584).
**Why:** ${names.length} ${name} characters on Wikidata have no P4584 (WDQS, ${T}), and the franchise's fan wiki has no box field a script could read for it (probed ${T}).
**Tests:** sources first, then per character only the rest (Trummler, 2026-12-03); three examples per source and its place (field, column), the reach checked by script; a gap table only for what no source covers.
**Judge by:** each source states the first appearance for many characters in one place: a column, a box field, a list or a section heading shared by all character pages; my scripts can then read it.
**Outcome:** a sweep of the best source; per-character prompts only for what it leaves.

## Prompt 1 (Deep Research)

I am filling gaps in a public database of fictional characters: for each character, the work it first appeared in. Every statement must cite a web page that states it. The characters below all belong to ${name}. I am **not** asking you to research each character one by one; I am looking for the **sources** that cover as many of them as possible at once, so that I can read those sources myself.

Please find such sources, for example:
- a list or database of the franchise's characters with a column for the first appearance or debut (on an official site, in an official guide, on a fan encyclopedia);
- a fan encyclopedia whose character pages all state it in the same place: a box field ("first appearance", "debut", "first seen"), or a fixed line or section ("Appearances", whose first entry is marked as the first);
- an episode guide or work list whose pages name the characters each episode or work introduces ("first appearance of …", "introduces").
Start with ${start}.

Not a source: Wikipedia (any language), sites that copy Wikipedia, TV Tropes, forums, videos.

The first appearance is the first published work the character appears in, of any kind (${works}, trailer). If a source names one work but another page names an earlier one, say so.

Give two tables, plain Markdown, one row per line, no line breaks inside cells:

1. **Sources**, one row per source: Source | URL of the page you opened (for a fan encyclopedia: one character page and the list or category of all of them) | Where it states it (column header, box field name, section heading, the wording of the line) | Three examples from it: character = first appearance, with the words the page uses | Roughly how many of the characters below it covers | Could you see the whole page? (yes / cut off / partly loaded by script) | Kind (official / fan encyclopedia / press).
   I check the coverage of each source myself with a script, so do **not** go through the characters one by one to fill this table; the examples are enough.

2. **Gaps**, only for the characters below that **none** of your sources covers, or that you could not check: Character | Why not covered (no page / page without it / sources disagree / not checked) | Maybe in (a source from table 1 whose part you could not see, if any) | Another page that states it, if you found one in passing (URL and the words).
   Leave a character out of table 2 when a source in table 1 covers it. Write "not checked" rather than guessing; an empty or short table 2 is fine.

Characters (for reference, to judge which sources reach far):

${names.map((n, i) => `${i + 1}. ${n}`).join("\n")}

## Answer 1



`;
  fs.writeFileSync(new URL(`../_data/Prompts/First_Appearance_Sources_${key}.md`, import.meta.url), s);
  console.log(key, names.length);
}
