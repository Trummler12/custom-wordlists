// One Piece: P4584 for every character item that lacks it, from the debut the One Piece Wiki's Char Box gives
// (onepiece-char-first.mjs). Sourced to the work itself, as the places are: the manga chapter and its page, the anime episode, the
// film or game; the item already carries the wiki page (P6262). An episode up to 8 has an item and is the debut itself; later ones
// are the anime, cited with the episode number. Debuts in a work without an item (the Premier Show, live attractions) are listed.
//   node onepiece-char-debut-batch.mjs <characters.json>
import "./ua.mjs"; import fs from "node:fs"; import { debut, debutTitle } from "./onepiece-works.mjs";
const T = new Date().toLocaleDateString("sv-SE"), D = JSON.parse(fs.readFileSync(process.argv[2], "utf8"));
const L = ["One Piece: the first appearance of its characters, each sourced to the manga chapter, episode or film that introduces them"], noWork = {};
let chap = 0, other = 0;
// the four of the video game characters part 11 (2026-11-30_first-appearances-11.txt) already have theirs
const DONE = new Set(["Q4991940", "Q25399069", "Q5148704", "Q22933371"]);
for (const o of D) { if (!o.first || DONE.has(o.q)) continue;
  const d = debut(o.first, o.page); if (!d) { (noWork[debutTitle(o.first)] ||= []).push(o.title); continue; }
  L.push(`${o.q}|P4584|${d.ep || d.works[0]}${d.ref}`); o.chap ? chap++ : other++; }
fs.writeFileSync(new URL(`../_data/QuickStatements/backlog/${T}_onepiece-character-debuts.txt`, import.meta.url), L.join("\n") + "\n");
console.log("lines", L.length - 1, "| chapter", chap, "| other work", other, "| no item for the work:", Object.entries(noWork).sort((a, b) => b[1].length - a[1].length).map(([w, t]) => `${w} (${t.length})`).join("; "));
