// Folds a small debut batch into the franchise's character CREATE batch (Trummler, 2026-12-07: a handful of debut lines is
// no import of its own): the debut statements go first, the header names both, the debut file goes. The debut batch is looked
// for in the root and backlog/, the CREATE batch in backlog/.
//   node fold-debuts.mjs <debut file name> <create file name>
import fs from "node:fs";
const Q = new URL("../_data/QuickStatements/", import.meta.url), [, , df, cf] = process.argv;
const where = f => ["", "backlog/"].map(d => new URL(d + f, Q)).find(u => fs.existsSync(u));
const D = where(df), C = new URL("backlog/" + cf, Q);
if (!D || !fs.existsSync(C)) throw new Error("files?");
const d = fs.readFileSync(D, "utf8").trim().split(/\r?\n/), c = fs.readFileSync(C, "utf8").trim().split(/\r?\n/);
const name = c[0].split(":")[0];
const head = `${name}: the first appearance of characters already on Wikidata, and the characters the franchise's fan wiki has and Wikidata lacked, each sourced to the work it first appears in`;
fs.writeFileSync(C, [head, ...d.slice(1), ...c.slice(1)].join("\n") + "\n");
fs.rmSync(D);
console.log(`${cf}: + ${d.length - 1} debut lines (${df} removed)`);
