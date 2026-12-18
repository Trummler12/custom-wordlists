// Asterix: the characters of asterix.com (WordPress API, personnages?lang=fr) against Wikidata. An entry without an item gets one
// with its French name (the language versions of the site don't link to each other, so other names wait; Trummler 2026-11-29: an
// item with only the French label is fine), modelled as the existing ones (Panoramix Q1756333): P31 *comics character*, P1441
// the series and each album the entry lists (its bandes-dessinees terms; deluxe editions folded into their album), P1080 the
// Asterix universe, P8345 the franchise; the entry's page as source. Existing items get the albums they lack, with the same source.
//   node asterix-characters.mjs <all.json> <term-q.json>
import "./ua.mjs"; import fs from "node:fs"; import { sparql } from "./wd.mjs";
const all = JSON.parse(fs.readFileSync(process.argv[2], "utf8")), TQ = JSON.parse(fs.readFileSync(process.argv[3], "utf8"));
const dec = s => s.replace(/&#(\d+);/g, (_, n) => String.fromCharCode(n)).replace(/&amp;/g, "&").replace(/&#8217;/g, "’");
const T = new Date().toLocaleDateString("sv-SE"), R = u => `|S854|"${u}"|S813|+${T}T00:00:00Z/11`;
const SERIES = "Q42490", UNIV = "Q101197807", FR = "Q105030970", CC = "Q1114461";
// one entry per name (the site repeats some with a -2 slug); the albums of all its copies together
const by = new Map();
for (const r of all.fr) { const n = dec(r.title.rendered).trim(), e = by.get(n) || { name: n, link: r.link, albums: new Set() };
  for (const t of r["bandes-dessinees"] || []) if (TQ[t]) e.albums.add(TQ[t]); if (!/-\d+\/$/.test(r.link)) e.link = r.link; by.set(n, e); }
const E = [...by.values()];
// existing character items by name in any of the usual languages (label or alias), and the albums they already have
const hit = new Map();
for (let k = 0; k < E.length; k += 40) {
  const V = E.slice(k, k + 40).flatMap(e => ["fr", "en", "mul", "de"].map(l => JSON.stringify(e.name) + "@" + l)).join(" ");
  for (const b of await sparql(`SELECT ?l ?i (GROUP_CONCAT(DISTINCT ?a; separator=" ") AS ?al) (SAMPLE(?t) AS ?tied) WHERE { VALUES ?l { ${V} } { ?i rdfs:label ?l } UNION { ?i skos:altLabel ?l }
      ?i wdt:P31/wdt:P279* wd:Q95074 . OPTIONAL { ?i wdt:P1441 ?a } OPTIONAL { ?i wdt:P8345|wdt:P1080|wdt:P1441 ?t FILTER(?t IN (wd:${FR}, wd:${UNIV}, wd:${SERIES})) } } GROUP BY ?l ?i`, { fresh: true })) {
    const n = b.l, s = hit.get(n) || [], q = b.i.split("/").pop();
    const albums = new Set((b.al || "").split(" ").filter(Boolean).map(u => u.split("/").pop()));
    const tied = !!b.tied || [...albums].some(a => Object.values(TQ).includes(a));
    const o = s.find(x => x.q === q); if (o) { albums.forEach(a => o.albums.add(a)); o.tied ||= tied; } else s.push({ q, albums, tied }); hit.set(n, s); } }
// any item tied to Asterix (franchise, universe, series or an album; of whatever class) by its name without accents, so that
// Rahàzade, Iélosubmarine or a Goudurix without a character class are found too
const norm = s => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]/g, "");
const A = [...new Set([SERIES, ...Object.values(TQ).filter(Boolean)])].map(q => "wd:" + q).join(" "), loose = {};
for (const b of await sparql(`SELECT ?i ?l (GROUP_CONCAT(DISTINCT ?al; separator=" ") AS ?als) WHERE { { VALUES ?x { wd:${FR} wd:${UNIV} } ?i wdt:P8345|wdt:P1080 ?x } UNION { VALUES ?a { ${A} } ?i wdt:P1441|wdt:P4584 ?a }
    { ?i rdfs:label ?l } UNION { ?i skos:altLabel ?l } FILTER(LANG(?l) IN ("fr","en","mul","de","nl","it","es")) OPTIONAL { ?i wdt:P1441 ?al } } GROUP BY ?i ?l`, { fresh: true })) {
  const q = b.i.split("/").pop(); (loose[norm(b.l)] ||= new Map()).set(q, new Set((b.als || "").split(" ").filter(Boolean).map(u => u.split("/").pop()))); }
const L = ["Asterix: the characters on asterix.com as items, with the albums they appear in (an item for each one that had none, French name; the albums added to the existing ones)"];
let created = 0, added = 0; const amb = [];
const untied = [];
for (const e of E) { const all_ = hit.get(e.name) || [], lz = loose[norm(e.name)];
  if (!all_.some(x => x.tied) && lz) for (const [q, albums] of lz) all_.push({ q, albums, tied: true });
  const t = all_.filter(x => x.tied), h = t.length ? t : null;
  if (t.length > 1) { amb.push(e.name + " " + t.map(x => x.q).join("/")); continue; }
  if (!h && all_.length) untied.push(e.name + " " + all_.map(x => x.q).join("/"));   // checked 2026-11-29: namesakes from other works, so a new item
  if (h) { for (const a of [SERIES, ...e.albums]) if (!h[0].albums.has(a)) { L.push(`${h[0].q}|P1441|${a}${R(e.link)}`); added++; } continue; }
  L.push("CREATE", `LAST|Lfr|${JSON.stringify(e.name)}`, `LAST|Dfr|"personnage d'Astérix"`, `LAST|Den|"character in the Asterix comics"`, `LAST|Dde|"Figur aus den Asterix-Comics"`,
    `LAST|P31|${CC}${R(e.link)}`, ...[SERIES, ...e.albums].map(a => `LAST|P1441|${a}${R(e.link)}`), `LAST|P1080|${UNIV}${R(e.link)}`, `LAST|P8345|${FR}${R(e.link)}`);
  created++; }
fs.writeFileSync(new URL(`../_data/QuickStatements/backlog/${T}_asterix-characters.txt`, import.meta.url), L.join("\n") + "\n");
console.log("entries", all.fr.length, "| names", E.length, "| with an item", E.length - created - amb.length, "| created", created, "| albums added to existing", added, "| two Asterix items (left out):", amb.join(", "));
console.log("same name on an item not tied to Asterix (namesakes from other works; created):", untied.join(", "));
