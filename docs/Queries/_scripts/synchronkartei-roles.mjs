// German role names from the Deutsche Synchronkartei (film pages via P3844) laid beside the cast statements of the films.
// The cast is matched by the actor's name, and the role names are the German dub's.
// It writes a report, and a batch that gives existing character items (P453 on the cast statement) their de label
// where they lack one, together with a de description when that is missing too.
//   node synchronkartei-roles.mjs <slug> <film QID> … [--dry]   => _data/imdb/cast/<slug>-de.md, backlog/<today>_de-roles-<slug>.txt
import "./ua.mjs";
import fs from "node:fs";
import { sparql } from "./wd.mjs";
const DRY = process.argv.includes("--dry"), [slug, ...films] = process.argv.slice(2).filter(a => !a.startsWith("--"));
const today = new Date().toISOString().slice(0, 10), sleep = ms => new Promise(r => setTimeout(r, ms));
const norm = s => (s || "").normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
const ent = s => s.replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/\s+/g, " ").trim();

const rows = await sparql(`SELECT ?f ?sk ?fen ?fmul ?fde WHERE { VALUES ?f { ${films.map(q => "wd:" + q).join(" ")} } ?f wdt:P3844 ?sk . OPTIONAL { ?f rdfs:label ?fen FILTER(LANG(?fen)="en") } OPTIONAL { ?f rdfs:label ?fmul FILTER(LANG(?fmul)="mul") } OPTIONAL { ?f rdfs:label ?fde FILTER(LANG(?fde)="de") } }`);
const F = {}; for (const r of rows) (F[r.f] ||= { title: r.fen || r.fmul, de: r.fde || r.fen || r.fmul, sk: [] }).sk.push(r.sk);
const out = [], md = [`# German role names: ${slug}`, "", `\`_scripts/synchronkartei-roles.mjs\`, ${today}: the Deutsche Synchronkartei's role names (German dub) beside the cast statements. "new de" = the batch gives the character item this de label.`, ""];
for (const [q, f] of Object.entries(F)) {
  const cast = await sparql(`SELECT ?p ?pen ?pmul ?role ?ren ?rmul ?rde ?rdd ?name WHERE { wd:${q} p:P161 ?st . ?st ps:P161 ?p . OPTIONAL { ?p rdfs:label ?pen FILTER(LANG(?pen)="en") } OPTIONAL { ?p rdfs:label ?pmul FILTER(LANG(?pmul)="mul") } OPTIONAL { ?st pq:P453 ?role . OPTIONAL { ?role rdfs:label ?ren FILTER(LANG(?ren)="en") } OPTIONAL { ?role rdfs:label ?rmul FILTER(LANG(?rmul)="mul") } OPTIONAL { ?role rdfs:label ?rde FILTER(LANG(?rde)="de") } OPTIONAL { ?role schema:description ?rdd FILTER(LANG(?rdd)="de") } } OPTIONAL { ?st pq:P4633 ?name } }`);
  const byName = {}; for (const c of cast) for (const n of [c.pen, c.pmul]) if (n) (byName[norm(n)] ||= []).push(c);
  for (const sk of f.sk) {
    const html = await (await fetch(`https://www.synchronkartei.de/film/${sk}`)).text(); await sleep(1500);
    const dub = ent((html.match(/<title>[^|]*\|[^|]*\|\s*([^<]*)/) || [])[1] || "");
    const tb = html.slice(html.indexOf("<tbody>"), html.indexOf("</tbody>"));
    const sk_rows = [...tb.matchAll(/<tr>([\s\S]*?)<\/tr>/g)].map(m => [...m[1].matchAll(/<td>([\s\S]*?)<\/td>/g)].map(c => ent(c[1].replace(/<[^>]+>/g, ""))));
    md.push(`## ${f.title} (${q}), Synchronkartei ${sk} "${dub}"`, "", `Roles ${sk_rows.length}.`, "", "| Actor | Voice (de) | Role (de) | Cast statement | Role on it | Character item | de label |", "| --- | --- | --- | --- | --- | --- | --- |");
    for (const [actor, voice, role] of sk_rows) {
      const cs = byName[norm(actor)] || [], items = [...new Set(cs.map(c => c.role).filter(Boolean))];
      const roleDe = (role || "").split(" / ")[0].trim(), it = cs.find(c => c.role);
      let deCell = it ? (it.rde || "") : "";
      // only one character item on the statement, no de label yet, and only from the first dub listed (a redub may rename)
      // the dub's credit forms ("Virgil Sollozzo, der Türke", "Captain Mark McCluskey") aren't labels: only a role named like the en label goes in
      const sameAsEn = it && norm(roleDe) === norm(it.ren || it.rmul);
      // a mul label of the same name covers de already (as in the label sweeps)
      if (items.length === 1 && !it.rde && sameAsEn && sk === f.sk[0] && norm(it.rmul) !== norm(roleDe)) {
        out.push(`${it.role}|Lde|"${roleDe.replace(/"/g, "")}"`);
        if (!it.rdd) out.push(`${it.role}|Dde|"Figur aus ${f.de.replace(/"/g, "")}"`);
        deCell = `**new de:** ${roleDe}`;
      } else if (items.length === 1 && !it.rde && roleDe) deCell = `differs: ${roleDe}`;
      md.push(`| ${actor} | ${voice} | ${role} | ${cs.length ? "yes" : "–"} | ${[...new Set(cs.map(c => c.ren || c.rmul || c.name).filter(Boolean))].join("; ")} | ${items.join("; ") || "–"} | ${deCell} |`);
    }
    md.push("");
  }
}
fs.mkdirSync("../_data/imdb/cast", { recursive: true }); fs.writeFileSync(`../_data/imdb/cast/${slug}-de.md`, md.join("\n"));
// one label and one description per item and language (a character of several films keeps the first film's description); no quote marks in labels
const seen = new Set(), uniq = out.filter(l => { const [q, t, v] = l.split("|"); if (/^"'|'"$/.test(v) || seen.has(q + t)) return false; seen.add(q + t); return true; });
if (!DRY && uniq.length) { const f = `../_data/QuickStatements/backlog/${today}_de-roles-${slug}.txt`; fs.writeFileSync(f, ["German names of film characters from the Deutsche Synchronkartei", ...uniq].join("\n") + "\n"); console.log(`written ${uniq.length} to ${f}`); }
console.log(`${slug}: films ${Object.keys(F).length} | lines ${uniq.length}`);
