// Minecraft: Java Edition versions as items (Trummler, 2026-11-29: versions first, the rest points to them).
//   create: one CREATE per version in Mojang's manifest: mul label = the minecraft.wiki title ("Java Edition 1.21 Pre-Release 1"),
//           the id as alias, P31 the version class (and *April Fools' Day joke* for the nine April snapshots), P348 the id, P548 the
//           version type, P577 the release day, P12473 the wiki page; Mojang's manifest as source.
//   links:  once the items exist: P361 the release a snapshot leads to and P155 / P156 its neighbours, from the wiki's infobox (the
//           manifest's order alone gets parallel branches wrong: 13w16a led to 1.6.1 while 1.5.2 came out), the wiki page as source.
//   node mc-version-batches.mjs create <infobox.json> <class QID>
//   parts:  the way back (Trummler, 2026-11-29: navigate both ways): each release P527 its development versions, P1545 their order
//           by release time, so number 1 is the first snapshot; the development version's page (whose infobox names the release) as source.
//   node mc-version-batches.mjs links <infobox.json>
//   node mc-version-batches.mjs parts <infobox.json>
import "./ua.mjs";
import fs from "node:fs"; import { sparql } from "./wd.mjs";
const [mode, inFile, CLS] = process.argv.slice(2);
const V = JSON.parse(fs.readFileSync(inFile, "utf8")).sort((a, b) => a.time.localeCompare(b.time));
const T = new Date().toLocaleDateString("sv-SE"), MAN = "https://piston-meta.mojang.com/mc/game/version_manifest_v2.json";
const REF = `|S854|"${MAN}"|S813|+${T}T00:00:00Z/11`;
const wikiUrl = t => `https://minecraft.wiki/w/${encodeURI(t.replace(/ /g, "_"))}`;
// one label form for all, built from the id (the wiki's titles mix "26.1 Snapshot 1" and "26.2-snapshot-1")
const label = v => { const id = v.id, J = s => "Java Edition " + s; let m;
  if ((m = id.match(/^(.+?)-pre-?(\d+)$/i))) return J(`${m[1]} Pre-Release ${m[2]}`);
  if ((m = id.match(/^(.+?)-rc-?(\d+)$/i))) return J(`${m[1]} Release Candidate ${m[2]}`);
  if ((m = id.match(/^(.+?)-snapshot-(\d+)$/i))) return J(`${m[1]} Snapshot ${m[2]}`);
  if ((m = id.match(/^a(\d.*)$/))) return J(`Alpha v${m[1]}`);
  if ((m = id.match(/^b(\d.*)$/))) return J(`Beta ${m[1]}`);
  if ((m = id.match(/^c(\d.*)$/))) return J(`Classic ${m[1]}`);
  if ((m = id.match(/^inf-(\d+)$/))) return J(`Infdev ${m[1]}`);
  if ((m = id.match(/^in-(\d+)$/))) return J(`Indev ${m[1]}`);
  if ((m = id.match(/^rd-(\d+)$/))) return J(`pre-Classic rd-${m[1]}`);
  return J(id); };
// version type: Mojang's type, refined by the id (pre-release, release candidate)
const kind = v => v.aprilFools ? "april" : v.type === "release" ? "release" : v.type === "old_alpha" ? "alpha" : v.type === "old_beta" ? "beta"
  : /-pre-?\d|Pre-Release/i.test(v.id) ? "pre" : /-rc-?\d/i.test(v.id) ? "rc" : "snapshot";
const P548 = { release: "Q2804309", snapshot: "Q21727724", april: "Q21727724", pre: "Q51930650", rc: "Q1072356", alpha: "Q2122918", beta: "Q3295609" };
const DESC = { release: ["release of Minecraft: Java Edition", "Vollversion von Minecraft: Java Edition"], snapshot: ["snapshot of Minecraft: Java Edition", "Snapshot von Minecraft: Java Edition"],
  april: ["April Fools' snapshot of Minecraft: Java Edition", "Aprilscherz-Snapshot von Minecraft: Java Edition"], pre: ["pre-release of Minecraft: Java Edition", "Pre-Release von Minecraft: Java Edition"],
  rc: ["release candidate of Minecraft: Java Edition", "Release Candidate von Minecraft: Java Edition"], alpha: ["early version of Minecraft: Java Edition (pre-Classic to Alpha)", "frühe Version von Minecraft: Java Edition (pre-Classic bis Alpha)"],
  beta: ["Beta version of Minecraft: Java Edition", "Beta-Version von Minecraft: Java Edition"] };
const out = (name, L) => { const f = new URL(`../_data/QuickStatements/backlog/${T}_${name}.txt`, import.meta.url); fs.writeFileSync(f, L.join("\n") + "\n"); console.log(name, "lines", L.length - 1); };
if (mode === "create") {
  const L = ["Minecraft: Java Edition: an item for each of its versions in Mojang's version manifest (releases, snapshots, pre-releases, release candidates, early alpha and beta versions), so that the game's content can point to the version it came in"];
  for (const v of V) { const k = kind(v);
    L.push("CREATE", `LAST|Lmul|${JSON.stringify(label(v))}`, `LAST|Den|${JSON.stringify(DESC[k][0])}`, `LAST|Dde|${JSON.stringify(DESC[k][1])}`);
    if (v.id !== label(v)) L.push(`LAST|Aen|${JSON.stringify(v.id)}`);
    if (v.name && v.name !== v.id) L.push(`LAST|Aen|${JSON.stringify(v.name)}`);
    L.push(`LAST|P31|${CLS}`); if (k === "april") L.push(`LAST|P31|Q29063418${REF}`);
    L.push(`LAST|P348|${JSON.stringify(v.id)}${REF}`, `LAST|P548|${P548[k]}${REF}`, `LAST|P577|+${v.time.slice(0, 10)}T00:00:00Z/11${REF}`, `LAST|P12473|${JSON.stringify("enmcw:" + v.wiki.replace(/ /g, "_"))}`); }
  out("minecraft-java-versions-create_PRE1", L);
} else {
  // the new items by P348 + class
  const rows = await sparql(`SELECT ?i ?v WHERE { ?i wdt:P31/wdt:P279* wd:Q20826013 ; wdt:P348 ?v ; wdt:P12473 ?w FILTER(STRSTARTS(?w, "enmcw:Java_Edition")) }`, { fresh: true });
  const Q = Object.fromEntries(rows.map(b => [b.v, b.i.split("/").pop()]));
  const byWiki = {}; for (const v of V) byWiki[v.wiki.replace(/^Java Edition /, "")] ||= v.id;   // the infobox names versions by title suffix
  const ref = v => `|S854|"${wikiUrl(v.wiki)}"|S813|+${T}T00:00:00Z/11`, idOf = s => s && (Q[s] ? s : byWiki[s]);
  if (mode === "parts") { const kids = {};
    for (const v of V) { const t = idOf(v.parent); if (v.parent && t && Q[t] && Q[v.id] && Q[t] !== Q[v.id]) (kids[t] ||= []).push(v); }
    const L = ["Minecraft: Java Edition releases linked to their development versions (snapshots, pre-releases, release candidates) in order, as the way back from each snapshot's release"];
    for (const [r, ks] of Object.entries(kids)) ks.forEach((v, i) => L.push(`${Q[r]}|P527|${Q[v.id]}|P1545|"${i + 1}"${ref(v)}`));
    out("minecraft-java-releases-parts", L); console.log("releases", Object.keys(kids).length); process.exit(0); }
  const L = ["Minecraft: Java Edition versions linked: each snapshot to the release it leads to, and each version to the one before and after it, as minecraft.wiki's version pages give them"], miss = new Set();
  for (const v of V) { const q = Q[v.id]; if (!q) { miss.add(v.id); continue; }
    for (const [p, s] of [["P361", v.parent], ["P155", v.prev], ["P156", v.next]]) { const t = idOf(s); if (!s) continue; if (!t || !Q[t]) { miss.add(s); continue; } if (Q[t] !== q) L.push(`${q}|${p}|${Q[t]}${ref(v)}`); } }
  out("minecraft-java-versions-links_POST1", L); console.log("unresolved:", [...miss].slice(0, 30).join(", "));
}
