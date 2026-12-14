// A CREATE block whose character someone else created meanwhile: the block leaves the CREATE and its lines go onto the
// existing item (labels, descriptions and aliases only where the item has none in that language; statements as they are,
// QuickStatements adds the references to an identical statement).
//   node create-to-gaps.mjs <create file> <out file> <block number>=<QID> […]
import "./ua.mjs"; import fs from "node:fs";
const [file, outFile, ...pairs] = process.argv.slice(2), map = Object.fromEntries(pairs.map(p => p.split("=")));
const H = { "User-Agent": "wordlists-analysis/1.0 (User:Trummler12)" };
const ent = (await (await fetch(`https://www.wikidata.org/w/api.php?action=wbgetentities&ids=${Object.values(map).join("|")}&props=labels|descriptions&format=json`, { headers: H })).json()).entities;
const L = fs.readFileSync(file, "utf8").split("\n"), keep = [], out = []; let n = 0, q = null;
for (const l of L) { if (l === "CREATE") { n++; q = map[n] || null; if (q) continue; } if (!q) { keep.push(l); continue; }
  const m = l.match(/^LAST\|([LDA])([a-z-]+)\|/);
  if (m && m[1] !== "A" && ent[q][m[1] === "L" ? "labels" : "descriptions"]?.[m[2]]) continue;
  out.push(l.replace(/^LAST\|/, `${q}|`)); }
fs.writeFileSync(file, keep.join("\n")); fs.appendFileSync(outFile, out.join("\n") + "\n");
console.log(`moved ${Object.keys(map).length} blocks, ${out.length} lines`);
