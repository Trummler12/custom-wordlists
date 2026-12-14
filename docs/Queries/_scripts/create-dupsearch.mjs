// A character CREATE batch against Wikidata by name: per CREATE its en and ja label through wbsearchentities, hits whose label or
// description names the franchise. create-preflight (fan wiki IDs) and the ja match within the manga miss items not tied to the
// manga (Bleach: Don Kanonji, Äs Nödt, 2026-12-11). --skip-desc="…": ignore hits with exactly that description (the batch's own, once imported)
//   node create-dupsearch.mjs <batch> <franchise word> [more words] [--skip-desc="fictional character from …"]
import "./ua.mjs"; import fs from "fs";
const args = process.argv.slice(2), skip = (args.find(a => a.startsWith("--skip-desc=")) || "").slice(12), [file, ...words] = args.filter(a => !a.startsWith("--")); const re = new RegExp(words.join("|"), "i");
const H = { headers: { "User-Agent": "wordlists-analysis/1.0 (User:Trummler12)" } }, sleep = ms => new Promise(r => setTimeout(r, ms));
let failed = 0;
// through WDQS's EntitySearch service (the same search as wbsearchentities), 15 names a query: the API itself answers an
// anonymous search run with 429 for minutes at a time (2026-12-11)
const blocks = fs.readFileSync(file, "utf8").split(/\r?\nCREATE\r?\n/).slice(1).map(b => ({ en: (b.match(/Len\|"([^"]*)"/) || [])[1], ja: (b.match(/Lja\|"([^"]*)"/) || [])[1], id: (b.match(/P6262\|"([^"]*)"/) || [])[1] }));
const terms = [...new Set(blocks.flatMap(b => [b.en && `${b.en}\ten`, b.ja && `${b.ja}\tja`]).filter(Boolean))], found = {};
for (let k = 0; k < terms.length; k += 15) {
  const vals = terms.slice(k, k + 15).map(t => { const [q, l] = t.split("\t"); return `(${JSON.stringify(q)} "${l}")`; }).join(" ");
  const q = `SELECT ?q ?l ?i ?lab ?d WHERE { VALUES (?q ?l) { ${vals} } SERVICE wikibase:mwapi { bd:serviceParam wikibase:endpoint "www.wikidata.org" ; wikibase:api "EntitySearch" ; mwapi:search ?q ; mwapi:language ?l ; mwapi:limit "7" . ?i wikibase:apiOutputItem mwapi:item . }
    OPTIONAL { ?i rdfs:label ?lab FILTER(LANG(?lab) = "en") } OPTIONAL { ?i schema:description ?d FILTER(LANG(?d) = "en") } }`;
  let ok = false;
  for (let a = 0; a < 5 && !ok; a++) { try { const r = await fetch("https://query.wikidata.org/sparql", { method: "POST", headers: { ...H.headers, "Content-Type": "application/x-www-form-urlencoded", Accept: "application/sparql-results+json" }, body: "query=" + encodeURIComponent(q) });
      if (r.status === 429) { await sleep((+r.headers.get("retry-after") || 30) * 1000); continue; }
      for (const x of (await r.json()).results.bindings) (found[`${x.q.value}\t${x.l.value}`] ||= []).push({ i: x.i.value.split("/").pop(), label: x.lab?.value || "", d: x.d?.value || "" }); ok = true; }
    catch { await sleep(5000 * (a + 1)); } }
  if (!ok) { failed += terms.slice(k, k + 15).length; console.log("NOT CHECKED (WDQS):", terms.slice(k, k + 15).map(t => t.split("\t")[0]).join(", ")); }
  await sleep(500); }
for (const b of blocks) { const hits = [];
  for (const t of [b.en && `${b.en}\ten`, b.ja && `${b.ja}\tja`].filter(Boolean)) for (const s of found[t] || [])
    if ((re.test(s.d) || re.test(s.label)) && !(skip && s.d === skip)) hits.push(`${s.i} ${s.label} (${s.d})`);
  if (hits.length) console.log(`${b.id} | ${b.en} | ${b.ja || "-"} => ${[...new Set(hits)].join("; ")}`); }
console.log(`done: ${blocks.length} CREATE, ${failed} searches failed`);
