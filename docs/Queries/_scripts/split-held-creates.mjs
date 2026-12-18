// Moves CREATE blocks out of a batch into a held batch, by en label (usage: node split-held-creates.mjs <batch> <held> <regex>)
// => the batch keeps the rest; the held file gets the batch's first line plus the moved blocks (appended if it exists)
import fs from "fs";
const [, , file, held, re] = process.argv, R = new RegExp(re);
const lines = fs.readFileSync(file, "utf8").split(/\r?\n/), head = lines[0], keep = [head], move = [];
let block = null, target = keep;
for (const l of lines.slice(1)) {
  if (l === "CREATE") { block = [l]; target = null; continue; }
  if (block) { block.push(l);
    const m = l.match(/^LAST\|Len\|"(.*)"$/); if (m) { target = R.test(m[1]) ? move : keep; target.push(...block); block = null; } continue; }
  if (target === null) target = keep;
  if (l.startsWith("LAST|")) target.push(l); else keep.push(l);
}
fs.writeFileSync(file, keep.filter((l, i) => l || i < keep.length - 1).join("\n") + "\n");
const prev = fs.existsSync(held) ? fs.readFileSync(held, "utf8").replace(/\s+$/, "").split("\n").slice(1) : [];
fs.writeFileSync(held, [`${head} (held: the level above the arcs, until a second source)`, ...prev, ...move].join("\n") + "\n");
console.log(file, "kept", keep.filter(l => l === "CREATE").length, "| held", move.filter(l => l === "CREATE").length);
