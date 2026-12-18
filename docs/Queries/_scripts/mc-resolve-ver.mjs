// Replaces VER:<version id> placeholders in a batch with the QID of that Java Edition version item (P31 Q142327211, P348 the id);
// writes the resolved batch to the QuickStatements root and lists what is still missing.
//   node mc-resolve-ver.mjs <backlog batch>
import fs from "node:fs"; import path from "node:path"; import { sparql } from "./wd.mjs";
const f = process.argv[2], s = fs.readFileSync(f, "utf8");
const rows = await sparql(`SELECT ?i ?v WHERE { ?i wdt:P31 wd:Q142327211 ; wdt:P348 ?v }`, { fresh: true });
const Q = Object.fromEntries(rows.map(b => [b.v, b.i.split("/").pop()])), miss = new Set();
const out = s.replace(/VER:([^|\r\n]+)/g, (m, id) => Q[id] || (miss.add(id), m));
if (miss.size) { console.log("version items", rows.length, "| still missing:", [...miss].join(", ")); process.exit(1); }
const dest = path.join(path.dirname(f), "..", path.basename(f)); fs.writeFileSync(dest, out); fs.unlinkSync(f);
console.log("version items", rows.length, "| resolved, written to", dest);
