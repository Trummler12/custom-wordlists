// After a CREATE import with errors: which minecraft:<id> aliases of the batch parts are held by no item (not created)
// and which by several (created twice), per part. Reads the parts wherever they lie (root, importing, imported, backlog).
//   node mc-create-check.mjs <glob part of the file name>
import fs from "node:fs"; import path from "node:path"; import { sparql } from "./wd.mjs";
const base = "../_data/QuickStatements", dirs = ["", "importing", "imported", "backlog"], pat = process.argv[2] || "minecraft-blocks-items-create-";
const parts = dirs.flatMap(d => fs.readdirSync(path.join(base, d)).filter(f => f.includes(pat) && f.endsWith(".txt")).map(f => path.join(base, d, f)));
const byPart = {}, all = [];
for (const f of parts) { const ids = [...fs.readFileSync(f, "utf8").matchAll(/^LAST\|Amul\|"minecraft:([a-z0-9_]+)"/gm)].map(m => m[1]); byPart[f] = ids; all.push(...ids); }
const n = {}, Q = {}; all.splice(0, all.length, ...new Set(all));
for (let k = 0; k < all.length; k += 80) for (const b of await sparql(`SELECT ?a ?i WHERE { VALUES ?a { ${all.slice(k, k + 80).map(i => JSON.stringify("minecraft:" + i) + "@mul").join(" ")} } ?i skos:altLabel ?a }`, { fresh: true })) {
  const id = b.a.replace("minecraft:", ""); n[id] = (n[id] || 0) + 1; (Q[id] ||= []).push(b.i.split("/").pop()); }
const res = {};
for (const [f, ids] of Object.entries(byPart)) { const none = ids.filter(i => !n[i]), dup = ids.filter(i => n[i] > 1);
  res[path.basename(f)] = { dir: path.dirname(f), total: ids.length, none, dup: dup.map(i => [i, Q[i]]) };
  console.log(path.relative(base, f), "| ids", ids.length, "| missing", none.length, "| twice", dup.length, dup.length ? dup.map(i => i + ":" + Q[i].join("/")).join(" ") : ""); }
fs.writeFileSync(process.env.OUT || "mc-create-check.json", JSON.stringify(res, null, 1));
