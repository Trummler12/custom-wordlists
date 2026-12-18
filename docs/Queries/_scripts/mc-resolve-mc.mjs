// Replaces MC:<id> placeholders with the QID of the item that carries "minecraft:<id>" as a mul alias (the blocks and items of
// mc-blocks-items-create.mjs); an ID held by no item or by several stays, and its lines go to <batch>.unresolved.txt.
// Resolves in the backlog (release after the batch's own checks).
//   node mc-resolve-mc.mjs <backlog batch>
import fs from "node:fs"; import { sparql } from "./wd.mjs";
const f = process.argv[2], L = fs.readFileSync(f, "utf8").split(/\r?\n/);
const ids = [...new Set(L.flatMap(l => [...l.matchAll(/MC:([a-z0-9_]+)/g)].map(m => m[1])))], Q = {}, n = {};
for (let k = 0; k < ids.length; k += 80) for (const b of await sparql(`SELECT ?a ?i WHERE { VALUES ?a { ${ids.slice(k, k + 80).map(i => JSON.stringify("minecraft:" + i) + "@mul").join(" ")} } ?i skos:altLabel ?a }`, { fresh: true })) {
  const id = b.a.replace("minecraft:", ""); n[id] = (n[id] || 0) + 1; Q[id] = b.i.split("/").pop(); }
const ok = [], bad = [];
for (const l of L) { const m = [...l.matchAll(/MC:([a-z0-9_]+)/g)].map(x => x[1]); if (m.some(id => n[id] !== 1)) bad.push(l); else ok.push(l.replace(/MC:([a-z0-9_]+)/g, (x, id) => Q[id])); }
fs.writeFileSync(f, ok.join("\n")); if (bad.length) fs.writeFileSync(f.replace(/\.txt$/, ".unresolved.txt"), bad.join("\n") + "\n");
console.log("ids", ids.length, "| resolved", ids.filter(i => n[i] === 1).length, "| none", ids.filter(i => !n[i]).length, "| several", ids.filter(i => n[i] > 1).join(" ") || 0, "| lines held back", bad.length);
