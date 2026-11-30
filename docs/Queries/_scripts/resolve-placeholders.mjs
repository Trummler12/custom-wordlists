// Replaces placeholders in a backlog POST batch with the QIDs its PRE batch created, found by exact en label + en description
// through the Wikidata API (no query-service lag), and moves the batch to the QuickStatements root with "POSTn_" dropped.
// Refuses when a placeholder has no item or more than one.
//   node resolve-placeholders.mjs <batch> <PLACEHOLDER>=[<lang>:]<label>=<en description> […]   (lang: an item with no en label)
import "./ua.mjs"; import fs from "node:fs"; import path from "node:path"; import { sparql } from "./wd.mjs";
const [file, ...specs0] = process.argv.slice(2), sleep = ms => new Promise(r => setTimeout(r, ms));
// longest first, so EFF_FIRE never eats into EFF_FIRE_RESISTANCE
const specs = specs0.sort((a, b) => b.split("=")[0].length - a.split("=")[0].length);
let s = fs.readFileSync(file, "utf8"); const bad = [];
for (const spec of specs) { const [ph, l0, desc] = spec.split("="), m = l0.match(/^([a-z-]+):(.+)$/), lg = m ? m[1] : "en", label = m ? m[2] : l0;
  const j = await (await fetch(`https://www.wikidata.org/w/api.php?action=wbsearchentities&search=${encodeURIComponent(label)}&language=${lg}&uselang=en&strictlanguage=1&type=item&limit=50&format=json`)).json();
  let hit = (j.search || []).filter(h => h.label === label && h.description === desc);
  // a common word ("Speed") has more than 50 search hits; the query service then finds it, once it has caught up
  if (!hit.length) hit = (await sparql(`SELECT ?i WHERE { ?i rdfs:label ${JSON.stringify(label)}@${lg} ; schema:description ${JSON.stringify(desc)}@en }`, { fresh: true })).map(b => ({ id: b.i.split("/").pop() }));
  if (hit.length !== 1) { bad.push(`${ph}: ${hit.length} items`); continue; }
  s = s.split(ph).join(hit[0].id); console.log(ph, "=>", hit[0].id); await sleep(400); }
if (bad.length) { console.log("not resolved:", bad.join("; ")); process.exit(1); }
const left = s.match(/\b(CLS_[A-Z_]+|VOTE:\d+|FRANCHISE_[A-Z]+|UNIV_[A-Z]+|G_[A-Z]+|WORK_[A-Z]+|EFF_[A-Z_]+|VER:[^|\s]+)/g); if (left) { console.log("placeholders left:", [...new Set(left)].join(", ")); process.exit(1); }
const dest = path.join(path.dirname(file), "..", path.basename(file).replace(/_POST\d+_(?=\.txt$)/, "").replace(/_POST\d+_/, "_")); fs.writeFileSync(dest, s); fs.unlinkSync(file);
console.log("resolved, written to", dest);
