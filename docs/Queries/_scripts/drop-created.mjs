// After a partly run CREATE batch without its log: drops each block whose item exists, by Wikidata's term store (wbsearchentities,
// current within seconds, where WDQS and the search index lag by hours): an item with the block's ja label and its ja description
// (unique by the episode number), or else its en label and en description. The original goes to <file>.bak beside it.
//   node drop-created.mjs <file> [...]
import fs from "node:fs";
const H = { "User-Agent": "custom-wordlists-analysis/1.0 (User:Trummler12)" }, sleep = ms => new Promise(r => setTimeout(r, ms));
const get = async u => { for (let a = 0; ; a++) { await sleep(700); const t = await (await fetch(u, { headers: H })).text(); try { return JSON.parse(t); } catch { if (a > 5) throw new Error(t.slice(0, 80)); await sleep(20000 * (a + 1)); } } };
const find = async (lg, label, desc) => (await get(`https://www.wikidata.org/w/api.php?action=wbsearchentities&search=${encodeURIComponent(label)}&language=${lg}&strictlanguage=1&uselang=${lg}&limit=50&format=json`))
  .search.filter(x => x.label === label && x.description === desc).map(x => x.id);
for (const file of process.argv.slice(2)) {
  const L = fs.readFileSync(file, "utf8").split(/\r?\n/).filter(Boolean), blocks = [], loose = [];
  for (const l of L.slice(1)) if (l === "CREATE") blocks.push([]); else if (blocks.length && l.startsWith("LAST|")) blocks.at(-1).push(l); else loose.push(l);
  const term = (b, t) => b.find(l => l.startsWith(`LAST|${t}|`))?.match(/"(.*)"$/)[1];
  const keep = [], gone = [];
  for (const b of blocks) {
    const hit = term(b, "Lja") && term(b, "Dja") ? await find("ja", term(b, "Lja"), term(b, "Dja")) : await find("en", term(b, "Len"), term(b, "Den"));
    if (hit.length) gone.push({ en: term(b, "Len"), hit }); else keep.push(b); }
  if (!fs.existsSync(file + ".bak")) fs.copyFileSync(file, file + ".bak");
  fs.writeFileSync(file, [L[0], ...loose, ...keep.flatMap(b => ["CREATE", ...b])].join("\n") + "\n");
  console.log(file.split(/[\\/]/).pop(), "| blocks", blocks.length, "| exist (dropped)", gone.length, "| CREATE kept", keep.length, "| twice:", gone.filter(g => g.hit.length > 1).map(g => `${g.en} => ${g.hit.join(" + ")}`).join("; ") || "none");
}
