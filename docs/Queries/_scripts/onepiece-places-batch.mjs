// One Piece: islands, kingdoms and pirate crews (Trummler, 2026-11-29: an item each, the conventional classes) from the One Piece
// Wiki's infoboxes (onepiece-places.mjs). Classes as Wikidata has them: *fictional island* (Q6619693), *fictional country*
// (Q1145276) for a kingdom, *group of fictional characters* (Q14514600) for a crew, with P1080 the One Piece universe, P8345 the
// franchise, P1441 the work it appears in; every statement sourced to that work itself (primary-source rule), the wiki as
// identifier (P6262).
//   canon: the canon ones with a debut chapter, sourced to the manga chapter and page.
//   works: the rest (non-canon, or canon without a manga chapter), sourced to their debut work: a film, game or special by its
//          item, an anime episode (the anime, P958 the episode: episodes have no items past 8), an SBS (its volume), a spin-off
//          manga chapter. Debuts in a work without an item (some games, the Vivre Card, the novels, live shows) are left out and
//          listed, for a work PRE batch.
// Labels: the page title without a bracket (en), jname (ja); the romanisation and the English variants as aliases. A crew's
// captain as P488 where one character item has that English name. Items that exist (by title, English or Japanese name, among
// items tied to One Piece) get only what they lack.
//   node onepiece-places-batch.mjs <places.json> [canon|works] [organizations]   (the last names the output: onepiece-organizations…)
import "./ua.mjs"; import fs from "node:fs"; import { sparql } from "./wd.mjs";
import { MANGA, ANIME, UNIV, FR, debut as debutOf } from "./onepiece-works.mjs";
const MODE = process.argv[3] || "canon", T = new Date().toLocaleDateString("sv-SE");
const inCanon = o => o.chap && !o.nonCanon;
// one entry per page (two category members can redirect to the same page)
const P = [...new Map(JSON.parse(fs.readFileSync(process.argv[2], "utf8")).filter(o => o.box !== "Ship" && (MODE === "canon" ? inCanon(o) : !inCanon(o))).map(o => [o.title, o])).values()];
// the debut work: [P1441 values, reference]; null when the work has no item
const debut = o => { if (MODE === "canon") return [[MANGA, ...(o.ep ? [ANIME] : [])], `|S248|${MANGA}|S792|"${o.chap}"` + (o.page ? `|S304|"${o.page}"` : "")];
  const d = debutOf(o.first); return d && [d.works, d.ref]; };
const norm = s => (s || "").normalize("NFKC").toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
const rows = await sparql(`SELECT ?i ?l (GROUP_CONCAT(DISTINCT ?c; separator=" ") AS ?cs) (GROUP_CONCAT(DISTINCT ?p; separator=" ") AS ?ps) WHERE { { ?i wdt:P1080 wd:${UNIV} } UNION { ?i wdt:P8345 wd:${FR} } UNION { ?i wdt:P1441 wd:${MANGA} }
  { ?i rdfs:label ?l } UNION { ?i skos:altLabel ?l } FILTER(LANG(?l) IN ("en", "ja", "mul")) OPTIONAL { ?i wdt:P31 ?c } OPTIONAL { ?i ?pd [] . ?pp wikibase:directClaim ?pd . BIND(STRAFTER(STR(?pp), "entity/") AS ?p) FILTER(?p IN ("P1080", "P8345", "P1441", "P6262", "P488")) } } GROUP BY ?i ?l`, { fresh: true });
const idx = {}, info = {};
for (const b of rows) { const q = b.i.split("/").pop(); (idx[norm(b.l)] ||= new Set()).add(q); info[q] = { cls: new Set((b.cs || "").split(" ").map(u => u.split("/").pop())), props: new Set((b.ps || "").split(" ")) }; }
const isChar = q => [...info[q].cls].some(c => ["Q15632617", "Q95074", "Q15773317", "Q80447738", "Q87576284"].includes(c));
const L = [process.argv[4] === "locations" ? `One Piece: the towns, buildings and other places on its islands, each sourced to the ${MODE === "canon" ? "manga chapter" : "work"} that introduces it` : process.argv[4] === "organizations" ? `One Piece: its organizations (the Marines, the World Government, Cipher Pol …), each sourced to the ${MODE === "canon" ? "manga chapter" : "work"} that introduces it` : MODE === "canon" ? "One Piece: its islands, kingdoms and pirate crews (canon, with their debut), each sourced to the manga chapter that introduces it"
  : "One Piece: the islands, kingdoms and pirate crews of its films, games, anime-only episodes and spin-offs, each sourced to the work that introduces it"];
const LP = ["One Piece: the islands and crews that first appear in its Vivre Card databook and its novels, each sourced to that work"];
const st = { created: 0, completed: 0, captains: 0 }, amb = [], noWork = {};
for (const o of P) { const E = [];
  const d = debut(o); if (!d) { const t = (o.first.match(/\[\[([^\]|#]+)/) || [])[1] || "(no debut given)"; (noWork[t.trim()] ||= []).push(o.title); continue; }
  const [works, src] = d;
  const label = o.title.replace(/\s*\([^)]*\)$/, ""), ens = o.en.replace(/\([^)]*\)/g, ";").split(/;|\s{2,}/).map(s => s.trim()).filter(s => s && s !== "N/A");
  const cls = [...(o.kinds.includes("location") ? ["Q3895768"] : []), ...(o.kinds.includes("family") ? ["Q15331236"] : o.kinds.includes("organization") ? ["Q14623646"] : []), ...(o.kinds.includes("island") || (o.box === "Island" && !o.kinds.includes("location")) ? ["Q6619693"] : []), ...(o.kinds.includes("kingdom") ? ["Q1145276"] : []), ...(o.kinds.includes("crew") || o.box === "Crew" ? ["Q14514600"] : [])];
  const cand = new Set(); for (const n of [label, o.title, ...ens, o.ja]) if (norm(n)) for (const q of idx[norm(n)] || []) if (!isChar(q)) cand.add(q);
  const desc0 = o.kinds.includes("location") ? ["location in One Piece", "Ort in One Piece"] : o.kinds.includes("family") ? ["family in One Piece", "Familie in One Piece"] : o.kinds.includes("organization") ? ["organization in One Piece", "Organisation in One Piece"] : o.kinds.includes("crew") ? ["pirate crew in One Piece", "Piratenbande in One Piece"] : o.kinds.includes("kingdom") && !o.kinds.includes("island") ? ["kingdom in One Piece", "Königreich in One Piece"] : ["island in One Piece", "Insel in One Piece"];
  // the title's "(Non-Canon)" tells it from a canon namesake (Goat Island): without it in the description, label + description
  // would be the namesake's and Wikidata refuses the CREATE
  const desc = /\(Non-Canon\)$/i.test(o.title) ? [`non-canon ${desc0[0]}`, `nicht ${desc0[1].startsWith("Königreich") ? "kanonisches" : "kanonische"} ${desc0[1]}`] : desc0;
  let S, stm = [];
  // several candidates: keep those of the same kind (Fish-Man Island is also an alias of *geography of One Piece*)
  if (cand.size > 1) { const same = [...cand].filter(q => cls.some(c => info[q].cls.has(c))); if (same.length === 1) { cand.clear(); cand.add(same[0]); } }
  if (cand.size > 1) { amb.push(`${o.title} (${[...cand].join("/")})`); continue; }
  if (cand.size === 1) { S = [...cand][0]; st.completed++; } else { S = "LAST"; st.created++;
    E.push("CREATE", `LAST|Len|${JSON.stringify(label)}`, `LAST|Den|"${desc[0]}"`, `LAST|Dde|"${desc[1]}"`);
    if (o.ja) E.push(`LAST|Lja|${JSON.stringify(o.ja)}`);
    for (const a of new Set([...o.romaji.split(/\s{2,}/), ...ens].filter(a => a && norm(a) && a !== label))) E.push(`LAST|Aen|${JSON.stringify(a)}`); }
  const has = p => S !== "LAST" && info[S].props.has(p);
  for (const c of cls) if (S === "LAST" || !info[S].cls.has(c)) stm.push(`P31|${c}${src}`);
  if (!has("P1441")) for (const w of works) stm.push(`P1441|${w}${src}`);
  if (!has("P1080")) stm.push(`P1080|${UNIV}${src}`);
  if (!has("P8345")) stm.push(`P8345|${FR}${src}`);
  if (!has("P6262")) stm.push(`P6262|"onepiece:${o.title.replace(/ /g, "_")}"`);
  if (o.captain && !has("P488")) { const cap = o.captain.split(/[,;(]/)[0].trim(), cq = [...(idx[norm(cap)] || [])].filter(isChar); if (cq.length === 1) { stm.push(`P488|${cq[0]}${src}`); st.captains++; } }
  E.push(...stm.map(s => `${S}|${s}`)); (E.some(l => /\bWORK_[A-Z]+/.test(l)) ? LP : L).push(...E); }
fs.writeFileSync(new URL(`../_data/QuickStatements/backlog/${T}_onepiece-${process.argv[4] || "places"}${MODE === "canon" ? "" : "-2"}.txt`, import.meta.url), L.join("\n") + "\n");
if (MODE !== "canon") fs.writeFileSync(new URL(`../_data/QuickStatements/backlog/${T}_onepiece-${process.argv[4] || "places"}-3_POST2_.txt`, import.meta.url), LP.join("\n") + "\n");
console.log(MODE, P.length, "|", JSON.stringify(st), "| two items (left out):", amb.join(", ") || "none");
console.log("debut work without an item:", Object.entries(noWork).sort((a, b) => b[1].length - a[1].length).map(([w, t]) => `${w} (${t.length})`).join("; "));
