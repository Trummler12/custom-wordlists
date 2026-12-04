// Asterix: asterix.com's album terms (wp-json/wp/v2/bandes-dessinees) to the album items of the series (P179 Q42490), by title
// without accents and dashes; deluxe and special editions stay unmapped (their album is mapped already).
//   node asterix-albums.mjs <terms.json> <out term-q.json>
import "./ua.mjs"; import fs from "node:fs"; import { sparql } from "./wd.mjs";
const T = JSON.parse(fs.readFileSync(process.argv[2], "utf8"));
const dec = s => s.replace(/&#(\d+);/g, (_, n) => String.fromCharCode(n)).replace(/&amp;/g, "&");
const norm = s => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[’'`]/g, "'").replace(/\s*[–-]\s*/g, " ").replace(/\s+/g, " ").trim();
const r = await sparql(`SELECT ?i ?l ?o ?d WHERE { ?i wdt:P179 wd:Q42490 ; rdfs:label ?l FILTER(LANG(?l)="fr") OPTIONAL { ?i p:P179/pq:P1545 ?o } OPTIONAL { ?i wdt:P577 ?d } }`, { fresh: true });
const A = {}; for (const b of r) A[norm(b.l)] = { q: b.i.split("/").pop(), l: b.l, o: b.o, d: (b.d || "").slice(0, 10) };
const out = {};
for (const t of T) { const n = norm(dec(t.name)); const a = A[n] || A[n.replace(/^asterix /, "")];
  out[t.id] = a ? a.q : null; if (!a) console.log("no album item:", t.id, t.count, dec(t.name)); }
fs.writeFileSync(process.argv[3], JSON.stringify(out, null, 1));
console.log("album items", r.length, "| terms mapped", Object.values(out).filter(Boolean).length, "of", T.length);
