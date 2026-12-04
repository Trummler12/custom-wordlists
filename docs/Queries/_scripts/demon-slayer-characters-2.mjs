// Demon Slayer: the rest of the characters kimetsu.com's character pages name (Trummler, 2026-11-29: all of them, as for the
// others): the Kamado family, the Butterfly Mansion girls, the people and demons of the first arc and of the Mugen Train. The page
// text decides human or demon (鬼) and, where it says it (母, 娘, 少年 …), the sex; the Japanese name as on the page, an English
// one only where Aniplex's pages give it (Kasugai Crow, Chuntaro). Rui's arc's Lower Moons (下弦の弐 to 陸, unnamed there) get
// P463 the Lower Ranks with their number. Names that already have an item (by Japanese label or alias) are left out, and so are
// the three unnamed Ubuyashiki children (the guides of the Final Selection, the one at the Hashira meeting): Kanata and her
// siblings have items, and the pages do not say which child is which.
//   node demon-slayer-characters-2.mjs
import "./ua.mjs"; import fs from "node:fs"; import { sparql } from "./wd.mjs";
const T = new Date().toLocaleDateString("sv-SE"), RIS = "https://kimetsu.com/anime/character/risshihen/", MUG = "https://kimetsu.com/anime/character/mugenresshahen_tv/";
const IC = "https://demonslayer-anime.com/infinitycastle/character/", HTA = "https://demonslayer-anime.com/hta/character/";
const H = "Q15632617", D = "Q34315358", F = "Q6581072", M = "Q6581097", LOWER = "Q142330684", CORPS = "Q142330678";
// [ja, en, kind (h/d/x), sex, source, extra, en source]
const C = [
  ["竈門葵枝", null, "h", F, RIS], ["竈門茂", null, "h", M, RIS], ["竈門竹雄", null, "h", M, RIS], ["竈門花子", null, "h", F, RIS], ["竈門六太", null, "h", M, RIS], ["竈門炭十郎", null, "h", M, RIS],
  ["三郎", null, "h", M, RIS], ["手鬼の兄", null, "h", M, RIS], ["和己", null, "h", M, RIS], ["トキエ", null, "h", F, RIS], ["鬼舞辻の妻", null, "h", F, RIS], ["鬼舞辻の娘", null, "h", F, RIS],
  ["うどん屋の店主", null, "h", null, RIS], ["正一", null, "h", M, RIS], ["てる子", null, "h", F, RIS], ["清", null, "h", M, RIS], ["お婆さん", null, "h", F, RIS], ["謎の女性", null, "h", F, RIS],
  ["累の母", null, "h", F, RIS], ["累の父", null, "h", M, RIS],
  ["寺内きよ", null, "h", F, RIS], ["中原すみ", null, "h", F, RIS], ["高田なほ", null, "h", F, RIS], ["鉄穴森", null, "h", null, RIS], ["善逸の師匠", null, "h", null, RIS],
  ["お堂の鬼", null, "d", null, RIS], ["手鬼", null, "d", null, RIS], ["沼の鬼", null, "d", null, RIS], ["母蜘蛛", null, "d", F, RIS], ["兄蜘蛛", null, "d", M, RIS], ["姉蜘蛛", null, "d", F, RIS], ["父蜘蛛", null, "d", M, RIS],
  ["下弦の弐", null, "d", null, RIS, [`P463|${LOWER}|P1545|"2"`]], ["下弦の参", null, "d", null, RIS, [`P463|${LOWER}|P1545|"3"`]], ["下弦の肆", null, "d", null, RIS, [`P463|${LOWER}|P1545|"4"`]], ["下弦の陸", null, "d", null, RIS, [`P463|${LOWER}|P1545|"6"`]],
  ["鎹鴉", "Kasugai Crow", "x", null, RIS, [], IC], ["チュン太郎", "Chuntaro", "x", null, RIS, [], HTA],
  ["トミ", null, "h", F, MUG], ["ふく", null, "h", F, MUG], ["青い羽織の鬼殺隊士", null, "h", null, MUG, [`P463|${CORPS}`]], ["車掌", null, "h", M, MUG],
  ["煉獄槇寿郎", null, "h", M, MUG], ["煉獄千寿郎", null, "h", M, MUG], ["煉獄瑠火", null, "h", F, MUG] ];
const norm = s => s.normalize("NFKC").replace(/[︀-️]|\uDB40[\uDD00-\uDDEF]/g, "").replace(/\s+/g, "");
const have = new Set((await sparql(`SELECT ?l WHERE { { ?i wdt:P8345 wd:Q105037706 } UNION { ?i wdt:P1441 wd:Q24862683 } { ?i rdfs:label ?l } UNION { ?i skos:altLabel ?l } FILTER(LANG(?l)="ja") }`, { fresh: true })).map(b => norm(b.l)));
const R = u => `|S854|"${u}"|S813|+${T}T00:00:00Z/11`;
const L = ["Demon Slayer: Kimetsu no Yaiba: the characters the official character pages name that had no item (the Kamado family, the Butterfly Mansion girls, the people and demons of the first arc and the Mugen Train), with their Japanese names"];
const skipped = [];
for (const [ja, en, k, sex, src, extra = [], enSrc] of C) {
  if (have.has(norm(ja))) { skipped.push(ja); continue; }
  L.push("CREATE", `LAST|Lja|${JSON.stringify(ja)}`, ...(en ? [`LAST|Len|${JSON.stringify(en)}`] : []), `LAST|Den|"fictional character from Demon Slayer: Kimetsu no Yaiba"`, `LAST|Dde|"Figur aus Demon Slayer: Kimetsu no Yaiba"`);
  for (const c of [...(k === "h" ? [H] : k === "d" ? [D] : []), "Q80447738", "Q87576284"]) L.push(`LAST|P31|${c}${R(src)}`);
  for (const s of ["P1441|Q24862683", "P1441|Q63350570", "P8345|Q105037706", "P1080|Q105037707", ...(sex ? [`P21|${sex}`] : []), ...extra]) L.push(`LAST|${s}${R(src)}`);
  if (en && enSrc) L.push(`LAST|P1441|Q63350570${R(enSrc)}`); }
fs.writeFileSync(new URL(`../_data/QuickStatements/backlog/${T}_demon-slayer-characters-2.txt`, import.meta.url), L.join("\n") + "\n");
console.log("characters", C.length, "| created", C.length - skipped.length, "| had an item:", skipped.join(", ") || "none");
