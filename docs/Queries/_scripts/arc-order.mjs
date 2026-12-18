// P155/P156 qualifiers on P179 <work>, chaining the given items by their P1545 on that work.
//   node arc-order.mjs <out.txt> "<batch name>" <Qwork,Qwork…> <Qitem…>
// Items without a P1545 on a work stay out of that work's chain; qualifiers already there are skipped.
import "./ua.mjs"; import fs from "node:fs"; import { sparql } from "./wd.mjs";
const [out, name, works, ...items] = process.argv.slice(2);
const rows = await sparql(`SELECT ?i ?w ?o ?p ?n WHERE { VALUES ?i { ${items.map(q => "wd:" + q).join(" ")} } VALUES ?w { ${works.split(",").map(q => "wd:" + q).join(" ")} }
  ?i p:P179 ?st . ?st ps:P179 ?w ; pq:P1545 ?o . OPTIONAL { ?st pq:P155 ?p } OPTIONAL { ?st pq:P156 ?n } }`, { fresh: true });
const id = u => u && u.split("/").pop(), lines = [name];
for (const w of works.split(",")) {
  const r = rows.filter(b => id(b.w) === w).sort((a, b) => parseFloat(a.o) - parseFloat(b.o));
  const has = (q, p, v) => r.some(b => id(b.i) === q && id(b[p]) === v);
  for (let k = 0; k + 1 < r.length; k++) { const a = id(r[k].i), b = id(r[k + 1].i);
    if (!has(a, "n", b)) lines.push(`${a}|P179|${w}|P156|${b}`);
    if (!has(b, "p", a)) lines.push(`${b}|P179|${w}|P155|${a}`); }
  console.log(w, r.map(b => `${b.o}:${id(b.i)}`).join(" "));
}
fs.writeFileSync(out, lines.join("\n") + "\n"); console.log("lines", lines.length - 1);
