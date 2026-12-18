// German dub casts of films from the Deutsche Synchronkartei, as one dubbing item per film (the model of the existing German
// film dubbings, e.g. Zoomania Q28035758, and of Xezbeth's anime dubs): P31 film dubbing, P629 the film, P407 German,
// P1476, P3844 (the dub's page), Dialogregie as P57, Dialogbuch as P655, the roles as P725 + P453 (P4633 with the German
// role name where the film's cast statement for that actor carries no single character item). People only by their
// Synchronkartei person ID (P11646), never by name. A film with more than one P3844 (re-dubs) is left out: which dub is which
// needs a look. An existing German dubbing item of the film is reused, roles it already has are skipped.
//   node synchronkartei-dubs.mjs <slug> <film QID> … => backlog/<today>_de-dubs-<slug>-create_PRE1.txt (new dubbing items with
//   their roles) and backlog/POST1_<today>_de-dubs-<slug>.txt (P747 on the films, roles on reused dubbing items)
import "./ua.mjs";
import fs from "node:fs";
import { sparql } from "./wd.mjs";
const [slug, ...films] = process.argv.slice(2).filter(a => !a.startsWith("--"));
const T = new Date().toISOString().slice(0, 10), D = `|S813|+${T}T00:00:00Z/11`, sleep = ms => new Promise(r => setTimeout(r, ms));
const q = x => x.split("/").pop(), vals = a => a.map(x => "wd:" + x).join(" ");
const ent = s => s.replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/\s+/g, " ").trim();
const norm = s => (s || "").normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
const str = s => JSON.stringify(s.replace(/"/g, "'"));

const F = {};
for (const b of await sparql(`SELECT ?f ?sk ?en ?mul ?de (YEAR(MIN(?d)) AS ?y) (SAMPLE(?anime) AS ?a) (SAMPLE(?ser) AS ?series) WHERE { VALUES ?f { ${vals(films)} } ?f wdt:P3844 ?sk .
  OPTIONAL { ?f rdfs:label ?en FILTER(LANG(?en)="en") } OPTIONAL { ?f rdfs:label ?mul FILTER(LANG(?mul)="mul") } OPTIONAL { ?f rdfs:label ?de FILTER(LANG(?de)="de") }
  OPTIONAL { ?f wdt:P577 ?d } OPTIONAL { ?f wdt:P31/wdt:P279* wd:Q20650540 . BIND(1 AS ?anime) } OPTIONAL { ?f wdt:P179 ?ser } } GROUP BY ?f ?sk ?en ?mul ?de`, { fresh: true })) {
  const f = (F[q(b.f)] ||= { en: b.en || b.mul, de: b.de || b.mul || b.en, y: b.y, anime: !!b.a, series: b.series ? q(b.series) : null, sk: new Set() }); f.sk.add(b.sk);
}
const ids = Object.keys(F), have = {}, onDub = new Set();
for (const b of await sparql(`SELECT ?f ?d WHERE { VALUES ?f { ${vals(ids)} } ?d wdt:P629 ?f ; wdt:P407 wd:Q188 ; wdt:P31 ?c . ?c wdt:P31 wd:Q139070642 }`, { fresh: true })) (have[q(b.f)] ||= []).push(q(b.d));
const dubs = Object.values(have).flat();
if (dubs.length) for (const b of await sparql(`SELECT ?d ?a WHERE { VALUES ?d { ${vals(dubs)} } ?d wdt:P725 ?a }`, { fresh: true })) onDub.add(q(b.d) + q(b.a));

const PRE = ["German film dubbings from the Deutsche Synchronkartei: dubbing items with their German voice cast"], POST = ["German film dubbings from the Deutsche Synchronkartei: films linked to their German dubbing, voice casts"];
const report = [`# German dubs: ${slug}`, "", `\`_scripts/synchronkartei-dubs.mjs\`, ${T}.`, "", "| Film | Synchronkartei | Rows | Roles out | Voice not on Wikidata | Character as item / as name | Partial voice (skipped) | Note |", "| --- | --- | --- | --- | --- | --- | --- | --- |"];
let nNew = 0, nRoles = 0; const NEWC = {};
// a named role: the original credits it with a name, not a function ("Alfred Pennyworth", not "Taxi Driver", "Thug #2")
const GENERIC = /\b(man|woman|men|women|boy|girl|guy|lady|officer|cop|policeman|guard|driver|reporter|newscaster|newsreader|anchor|doctor|nurse|soldier|agent|waiter|waitress|clerk|bartender|announcer|pilot|sergeant|kid|child|teen|student|teacher|thug|henchman|goon|security|receptionist|secretary|customer|patient|prisoner|inmate|neighbou?r|passenger|tourist|cashier|manager|host|voice|voices|narrator|singer|dancer|vendor|crowd|villager|citizen|worker|member|fan|mother|father|mom|dad|old|young|additional|various|himself|herself|themselves|uncredited|private|captain|general|colonel|lieutenant|major|detective|judge|lawyer|priest|king|queen|prince|princess|president|minister|ambassador|mayor|sheriff|deputy|marshal|boss|chief|leader|assistant|friend|partner|wife|husband|son|daughter|brother|sister|uncle|aunt|cousin|grandma|grandpa|baby|stranger|survivor|victim|witness|bystander|guest|party|dealer|thief|robber|gunman|assassin|hitman|sniper|stunt|double|engineer|director|technician|chauffeur|maid|nanny|butler|salesman|saleswoman|intern)\b|[#\d]|\s-\s|^(adult|young|old|little|teen|teenage|child|baby|older|younger) /i;
const named = n => n && /\p{Lu}/u.test(n) && !GENERIC.test(n);
for (const [w, f] of Object.entries(F)) {
  if (f.sk.size > 1) { report.push(`| ${f.en} (${w}) | ${[...f.sk].join(", ")} | | | | | several dubs, by hand |`); continue; }
  if ((have[w] || []).length > 1) { report.push(`| ${f.en} (${w}) | | | | | | several German dubbing items: ${have[w].join(" ")} |`); continue; }
  const sk = [...f.sk][0], url = `https://www.synchronkartei.de/film/${sk}`;
  let r; try { r = await fetch(url); } catch (e) { report.push(`| ${f.en} (${w}) | ${sk} | | | | | | fetch failed |`); continue; } await sleep(1500);
  if (!r.ok) { report.push(`| ${f.en} (${w}) | ${sk} | | | | | HTTP ${r.status} |`); continue; }
  const html = await r.text(), head = html.slice(0, html.indexOf("<tbody>")), tb = html.slice(html.indexOf("<tbody>"), html.indexOf("</tbody>"));
  const crew = k => { const m = head.match(new RegExp(`<strong>${k}: </strong>([\\s\\S]*?)</ul>`)); return m ? [...m[1].matchAll(/href="\/person\/([^/"]+)\//g)].map(x => x[1]) : []; };
  const rows = [...tb.matchAll(/<tr>([\s\S]*?)<\/tr>/g)].map(m => { const c = [...m[1].matchAll(/<td>([\s\S]*?)<\/td>/g)].map(x => x[1]);
    const code = (s, k) => (s?.match(new RegExp(`/person/([^/"]+)/${k}`)) || [])[1];
    return { actor: code(c[0], "darsteller"), aname: ent((c[0] || "").replace(/<[^>]+>/g, "")), voice: code(c[1], "sprecher"), role: ent((c[2] || "").replace(/<[^>]+>/g, "")) }; })
    .filter(x => x.voice);
  // people by their Synchronkartei code; the cast of the film for the character items
  const codes = [...new Set([...rows.flatMap(x => [x.actor, x.voice]), ...crew("Dialogregie"), ...crew("Dialogbuch")].filter(Boolean))], P = {};
  for (let i = 0; i < codes.length; i += 150) for (const b of await sparql(`SELECT ?p ?id WHERE { VALUES ?id { ${codes.slice(i, i + 150).map(c => JSON.stringify(c)).join(" ")} } ?p wdt:P11646 ?id }`)) (P[b.id] ||= []).push(q(b.p));
  const one = c => P[c]?.length === 1 ? P[c][0] : null;
  const cast = {}; for (const b of await sparql(`SELECT ?a ?al ?c ?rn ?pr WHERE { wd:${w} ?pr ?s . VALUES ?pr { p:P161 p:P725 } ?s ?ps ?a . VALUES ?ps { ps:P161 ps:P725 } OPTIONAL { ?s pq:P453 ?c } OPTIONAL { ?s pq:P4633 ?rn } OPTIONAL { ?a rdfs:label ?al FILTER(LANG(?al) IN ("en","mul","de")) } }`))
    { const k = q(b.a); (cast[k] ||= { a: k, names: new Set(), chars: new Set(), en: new Set(), prop: b.pr.endsWith("P725") ? "P725" : "P161" }); if (b.al) cast[k].names.add(norm(b.al)); if (b.c) cast[k].chars.add(q(b.c)); if (b.rn) cast[k].en.add(b.rn); }
  // the film's characters by name, for roles whose actor's cast statement names none (a name held by one item only)
  const byRole = {}; let chars = []; try { chars = await sparql(`SELECT DISTINCT ?c ?l WHERE { { wd:${w} wdt:P674 ?c } UNION { ?c wdt:P1441 wd:${w} } UNION { wd:${w} wdt:P179|wdt:P8345|wdt:P144 ?g . ?c wdt:P1441 ?g } UNION { wd:${w} wdt:P179 ?g . ?o wdt:P179 ?g . ?c wdt:P1441 ?o }
    ?c wdt:P31/wdt:P279* wd:Q95074 . { ?c rdfs:label ?l } UNION { ?c skos:altLabel ?l } FILTER(LANG(?l) IN ("de","en","mul")) }`); } catch { report.push(`| ${f.en} (${w}) | | | | | | | character query failed |`); }
  for (const b of chars)
    (byRole[norm(b.l)] ||= new Set()).add(q(b.c));
  const castOf = x => { const a = one(x.actor); if (a && cast[a]) return cast[a]; const hits = Object.values(cast).filter(c => c.names.has(norm(x.aname))); return hits.length === 1 ? hits[0] : null; };
  const yr = f.y ? ` (${f.y})` : "", den = `German dubbing of the ${f.anime ? "anime " : ""}film ${f.en}${yr}`;
  const old = have[w]?.[0], S = old || "LAST", out = old ? POST : PRE, lines = [], seen = new Set();
  let miss = 0, asItem = 0, asName = 0, noted = 0;
  for (const x of rows) {
    const v = one(x.voice); if (!v) { miss++; continue; }
    // "Judy Hopps (1 Satz)", "(Gesang)": a second voice for part of a role; without a qualifier it would read as the main voice
    if (/\(/.test(x.role)) { noted++; continue; }
    const c = castOf(x), role = x.role.split(" / ")[0].trim(), rn = byRole[norm(role)];
    const ch = c && c.chars.size === 1 ? [...c.chars][0] : rn?.size === 1 ? [...rn][0] : null;
    if (!ch && !role) continue;
    if (!ch && c && c.en.size === 1 && named([...c.en][0])) { const en = [...c.en][0], g = f.series || w, k = norm(en) + "|" + g;
      const e = (NEWC[k] ||= { en, de: role, group: g, films: new Set(), cast: [] }); e.films.add(w); e.cast.push([w, c.prop, c.a]); }
    const key = v + (ch || role); if (seen.has(key) || (old && onDub.has(old + v))) continue; seen.add(key);
    lines.push(`${S}|P725|${v}|${ch ? "P453|" + ch : "P4633|de:" + str(role)}|S854|"${url}"${D}`); ch ? asItem++ : asName++;
  }
  if (!lines.length && !old) { report.push(`| ${f.en} (${w}) | ${sk} | ${rows.length} | 0 | ${miss} | | nothing to build |`); continue; }
  if (!old) {
    PRE.push("CREATE", `LAST|Lde|${str(f.de)}`, `LAST|Dde|${str(`deutsche Synchronfassung ${f.anime ? "des Anime-Films" : "des Films"} ${f.de}${yr}`)}`,
      `LAST|Len|${str(f.de)}`, `LAST|Den|${str(den)}`,
      `LAST|P31|${f.anime ? "Q113240837" : "Q26204053"}`, `LAST|P629|${w}`, `LAST|P407|Q188`, `LAST|P1476|de:${str(f.de)}`, `LAST|P3844|"${sk}"`);
    for (const [k, p] of [["Dialogregie", "P57"], ["Dialogbuch", "P655"]]) for (const c of crew(k)) { const pq = one(c); if (pq) PRE.push(`LAST|${p}|${pq}|S854|"${url}"${D}`); }
    nNew++;
  }
  out.push(...lines); nRoles += lines.length;
  POST.push(`${w}|P747|${old || "DESC:" + den}|P407|Q188`);
  report.push(`| ${f.en} (${w}) | ${sk} | ${rows.length} | ${lines.length} | ${miss} | ${asItem} / ${asName} | ${noted} | ${old ? "reuses " + old : "new"} |`);
}
// named roles without a character item: CREATE them first (their P1441 lets the next run find them), then rerun this script
if (Object.keys(NEWC).length) {
  const films2 = [...new Set(Object.values(NEWC).flatMap(e => [...e.films, e.group]))], lab = {};
  for (const b of await sparql(`SELECT ?f ?l ?ld (YEAR(MIN(?d)) AS ?y) WHERE { VALUES ?f { ${vals(films2)} } ?f rdfs:label ?l FILTER(LANG(?l) IN ("en","mul")) OPTIONAL { ?f rdfs:label ?ld FILTER(LANG(?ld) = "de") } OPTIONAL { ?f wdt:P577 ?d } } GROUP BY ?f ?l ?ld`)) lab[q(b.f)] ||= { l: b.l, de: b.ld || b.l, y: b.y };
  const C = ["Film characters named in the original cast credits, as items of their own (from the films and their German dubs)"], CP = ["Film characters: the original cast statements name their character item"];
  for (const e of Object.values(NEWC)) {
    const multi = e.films.size > 1, g = lab[e.group] || {}, one = lab[[...e.films][0]] || {};
    const den = multi ? `character in the ${g.l} films` : `character in the ${one.y ? one.y + " " : ""}film ${one.l}`;
    const dde = multi ? `Figur aus der Filmreihe ${g.de}` : `Figur aus dem Film ${F[[...e.films][0]]?.de || one.l}${one.y ? " (" + one.y + ")" : ""}`;
    C.push("CREATE", `LAST|Len|${str(e.en)}`, `LAST|Den|${str(den)}`, ...(e.de ? [`LAST|Lde|${str(e.de)}`, `LAST|Dde|${str(dde)}`] : []), `LAST|P31|Q95074`,
      ...[...e.films].map(w => `LAST|P1441|${w}|S248|${w}`));
    for (const [w, pr, a] of e.cast) CP.push(`${w}|${pr}|${a}|P453|LD:${e.en}~${den}`);
  }
  fs.writeFileSync(`../_data/QuickStatements/backlog/${T}_film-characters-${slug}-create_PRE0.txt`, C.join("\n") + "\n");
  fs.writeFileSync(`../_data/QuickStatements/backlog/POST0_${T}_film-characters-${slug}.txt`, CP.join("\n") + "\n");
  console.log(`named roles without an item: ${Object.keys(NEWC).length} => film-characters-${slug}-create_PRE0 (rerun this script after its import)`);
}
fs.writeFileSync(`../_data/QuickStatements/backlog/${T}_de-dubs-${slug}-create_PRE1.txt`, PRE.join("\n") + "\n");
fs.writeFileSync(`../_data/QuickStatements/backlog/POST1_${T}_de-dubs-${slug}.txt`, POST.join("\n") + "\n");
fs.mkdirSync("../_data/imdb/cast", { recursive: true }); fs.writeFileSync(`../_data/imdb/cast/${slug}-de-dubs.md`, report.join("\n") + "\n");
console.log(`films ${ids.length} | new dubbing items ${nNew} | role lines ${nRoles} => backlog/${T}_de-dubs-${slug}-create_PRE1.txt, POST1_${T}_de-dubs-${slug}.txt`);
