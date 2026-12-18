// Cast gaps of films (or series) against IMDb's principals dataset (the top-billed people per title, actors with the
// characters they play). Per principal actor: is the person on Wikidata (P345 nm…), is there a cast statement (P161), does it
// name the role (P453 character item / P4633 name), is there a character item (P674 on the work, or P1441 pointing to it).
// Writes a report and a gap batch: P161 where missing, the role as qualifier (P453 where one character item carries the name,
// else P4633), referenced to IMDb (S248 Q37312 + S345).
//   node imdb-film-cast.mjs <slug> <work QID> … [--dry]   => _data/imdb/cast/<slug>.md, QuickStatements/backlog/<today>_imdb-cast-<slug>.txt
import "./ua.mjs";
import fs from "node:fs"; import zlib from "node:zlib"; import readline from "node:readline";
import { sparql } from "./wd.mjs";
const DRY = process.argv.includes("--dry"), [slug, ...works] = process.argv.slice(2).filter(a => !a.startsWith("--"));
const C = "../_data/cache/imdb/", today = new Date().toISOString().slice(0, 10);
const lines = async function* (f) { yield* readline.createInterface({ input: fs.createReadStream(C + f).pipe(zlib.createGunzip()), crlfDelay: Infinity }); };
const lab = v => `OPTIONAL { ${v} rdfs:label ${v}E FILTER(LANG(${v}E)="en") } OPTIONAL { ${v} rdfs:label ${v}M FILTER(LANG(${v}M)="mul") } BIND(COALESCE(${v}E, ${v}M) AS ${v}L)`;
const words = s => new Set(norm(s).split(" ").filter(Boolean));
const norm = s => (s || "").normalize("NFKC").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
// a named role: a name, not a function ("Alfred Pennyworth", not "Taxi Driver", "Thug #2")
const GENERIC = /\b(man|woman|men|women|boy|girl|guy|lady|officer|cop|policeman|guard|driver|reporter|newscaster|newsreader|anchor|doctor|nurse|soldier|agent|waiter|waitress|clerk|bartender|announcer|pilot|sergeant|kid|child|teen|student|teacher|thug|henchman|goon|security|receptionist|secretary|customer|patient|prisoner|inmate|neighbou?r|passenger|tourist|cashier|manager|host|voice|voices|narrator|singer|dancer|vendor|crowd|villager|citizen|worker|member|fan|mother|father|mom|dad|old|young|additional|various|himself|herself|themselves|uncredited|private|captain|general|colonel|lieutenant|major|detective|judge|lawyer|priest|king|queen|prince|princess|president|minister|ambassador|mayor|sheriff|deputy|marshal|boss|chief|leader|assistant|friend|partner|wife|husband|son|daughter|brother|sister|uncle|aunt|cousin|grandma|grandpa|baby|stranger|survivor|victim|witness|bystander|guest|party|dealer|thief|robber|gunman|assassin|hitman|sniper|stunt|double|engineer|director|technician|chauffeur|maid|nanny|butler|salesman|saleswoman|intern)\b|[#\d]|\s-\s|^(adult|young|old|little|teen|teenage|child|baby|older|younger) /i;
const named = n => !!n && /^\p{Lu}/u.test(n) && !GENERIC.test(n);
const NEWC = {};

const W = {};
for (const r of await sparql(`SELECT ?w ?t ?wL WHERE { VALUES ?w { ${works.map(q => "wd:" + q).join(" ")} } ?w wdt:P345 ?t . ${lab("?w")} }`)) W[r.t] = { q: r.w, label: r.wL, pr: [], cast: [], chars: [] };
const P = []; for await (const l of lines("title.principals.tsv.gz")) { const [t, ord, n, cat, , ch] = l.split("\t"); if (W[t] && /^(actor|actress|self)$/.test(cat)) W[t].pr.push({ ord: +ord, n, chars: ch === "\\N" ? [] : JSON.parse(ch) }); }
const ns = [...new Set(Object.values(W).flatMap(w => w.pr.map(p => p.n)))], person = {};
for (let k = 0; k < ns.length; k += 300) for (const r of await sparql(`SELECT ?n ?p ?pL WHERE { VALUES ?n { ${ns.slice(k, k + 300).map(n => `"${n}"`).join(" ")} } ?p wdt:P345 ?n . ${lab("?p")} }`)) person[r.n] = { q: r.p, l: r.pL };

const out = [], md = [`# Cast gaps: ${slug}`, "", `\`_scripts/imdb-film-cast.mjs\`, ${today}: IMDb's principals (top-billed cast) against the cast statements on Wikidata.`, ""];
// animated works list their voices as P725 (voice actor), live action as P161: read and write the one the work uses
const ANIM = new Set((await sparql(`SELECT ?w WHERE { VALUES ?w { ${Object.values(W).map(w => "wd:" + w.q).join(" ")} } ?w wdt:P31/wdt:P279* wd:Q202866 }`)).map(r => r.w));
for (const [t, w] of Object.entries(W)) {
  const CP = ANIM.has(w.q) ? "P725" : "P161";
  for (const r of await sparql(`SELECT ?p ?role ?roleL ?name WHERE { wd:${w.q} p:${CP} ?st . ?st ps:${CP} ?p . OPTIONAL { ?st pq:P453 ?role . ${lab("?role")} } OPTIONAL { ?st pq:P4633 ?name } }`)) w.cast.push(r);
  // an episode's characters point (P1441) at its series or season, so the pool climbs P179; a spin-off's cast plays characters
  // of the parent series (Better Call Saul's Mike), so it also takes the characters of the franchise (the performer check guards it)
  for (const r of await sparql(`SELECT DISTINCT ?c ?cL ?a WHERE { { wd:${w.q} wdt:P674 ?c } UNION { ?c wdt:P1441 wd:${w.q} } UNION { wd:${w.q} wdt:P179+ ?s . { ?s wdt:P674 ?c } UNION { ?c wdt:P1441 ?s } } UNION { wd:${w.q} wdt:P179*/wdt:P8345 ?fr . ?w2 wdt:P8345 ?fr . ?c wdt:P1441 ?w2 } ${lab("?c")} OPTIONAL { ?c skos:altLabel ?a FILTER(LANG(?a) IN ("en","mul")) } }`)) { w.chars.push({ c: r.c, l: r.cL }); if (r.a) w.chars.push({ c: r.c, l: r.a }); }
  const charBy = {}; for (const c of w.chars) (charBy[norm(c.l)] ||= new Set()).add(c.c);
  // who is known to play each character (P175, or a cast statement naming it on the work or its series): a first name like "Mike"
  // matches the series' Mike Hannigan, but only Paul Rudd may take him
  // a franchise pool (MCU) holds thousands of characters: asked in slices, one query times out
  const perf = {}, pool = [...new Set(w.chars.map(c => "wd:" + c.c))]; for (let k = 0; k < Math.max(pool.length, 1); k += 150) for (const r of await sparql(`SELECT DISTINCT ?c ?p WHERE { { ?c wdt:P175 ?p } UNION { ?x p:P161|p:P725 ?st . ?st ps:P161|ps:P725 ?p ; pq:P453 ?c . FILTER(?x = wd:${w.q} || EXISTS { wd:${w.q} wdt:P179+ ?x }) } VALUES ?c { ${pool.slice(k, k + 150).join(" ") || "wd:Q0"} } }`)) (perf[r.c] ||= new Set()).add(r.p);
  md.push(`## ${w.label} (${w.q}, ${t})`, "", `Cast statements ${new Set(w.cast.map(c => c.p)).size}, character items ${new Set(w.chars.map(c => c.c)).size}.`, "", "| # | Actor | On Wikidata | P161 | Role on it | IMDb character | Character item |", "| --- | --- | --- | --- | --- | --- | --- |");
  for (const p of w.pr.sort((a, b) => a.ord - b.ord)) {
    const who = person[p.n], st = who ? w.cast.filter(c => c.p === who.q) : [];
    const roles = st.map(c => c.roleL || c.name).filter(Boolean);
    const onSt = [...new Set(st.map(c => c.role).filter(Boolean))];
    // titles and ranks ("Dr. Ross Geller", "DI Lestrade") are not part of the character's name
    const byWords = ch => { const x = words(ch.replace(/\(.*?\)/g, "").replace(/(["'\u2018\u201C])[^"'\u2019\u201D]+["'\u2019\u201D]/g, " ")); for (const t of ["dr", "di", "ds", "dci", "sgt", "mr", "mrs", "ms", "miss", "prof", "professor", "inspector", "detective", "captain", "sir", "lady"]) if (x.size > 1) x.delete(t); const m = [...new Set(w.chars.filter(c => x.size && [...x].every(y => words(c.l).has(y))).map(c => c.c))]; return m.length === 1 ? m : []; };
    const chars = p.chars.map(ch => ({ ch, items: onSt.length === 1 ? onSt : [...(charBy[norm(ch)] || [])].length ? [...charBy[norm(ch)]] : byWords(ch) }));
    md.push(`| ${p.ord} | ${who?.l || p.n} | ${who ? who.q : "no item"} | ${st.length ? "yes" : "**no**"} | ${roles.join("; ") || (st.length ? "**none**" : "")} | ${p.chars.join("; ")} | ${chars.map(c => c.items.length === 1 ? c.items[0] : c.items.length ? "several" : "–").join("; ")} |`);
    if (!who || p.chars.length !== 1 || /^(self|himself|herself|narrator)$/i.test(p.chars[0])) continue;
    const ch = chars[0], hasRole = roles.some(r => norm(r) === norm(ch.ch));
    // a role already named, in whatever form ("Dominick Cobb" for IMDb's "Cobb"), stays: differences go to the report only
    if (st.length && (hasRole || roles.length)) continue;
    const fits = ch.items.length === 1 && (!perf[ch.items[0]] || perf[ch.items[0]].has(who.q));
    const ref = `|S248|Q37312|S345|"${t}"|S813|+${today}T00:00:00Z/11`, nm = ch.ch.replace(/"/g, "").trim();
    // a named role without a character item: the character is created first (PRE0), the role points to it (POST0)
    if (!fits && !ch.items.length && named(nm)) { const e = (NEWC[norm(nm) + "|" + w.q] ||= { en: nm, w: w.q, lines: [] }); e.lines.push(`${w.q}|${CP}|${who.q}|P453|LD:${nm}~@DESC@${ref}`); continue; }
    const q = fits ? `|P453|${ch.items[0]}` : `|P4633|"${nm}"`;
    out.push(`${w.q}|${CP}|${who.q}${q}${ref}`);
  }
  md.push("");
}
fs.mkdirSync("../_data/imdb/cast", { recursive: true }); fs.writeFileSync(`../_data/imdb/cast/${slug}.md`, md.join("\n"));
if (!DRY && Object.keys(NEWC).length) {
  const ws = [...new Set(Object.values(NEWC).map(e => e.w))], lab = {};
  for (let k = 0; k < ws.length; k += 150) for (const b of await sparql(`SELECT ?f ?l ?ld (YEAR(MIN(?d)) AS ?y) WHERE { VALUES ?f { ${ws.slice(k, k + 150).map(x => "wd:" + x).join(" ")} } ?f rdfs:label ?l FILTER(LANG(?l) IN ("en","mul")) OPTIONAL { ?f rdfs:label ?ld FILTER(LANG(?ld) = "de") } OPTIONAL { ?f wdt:P577 ?d } } GROUP BY ?f ?l ?ld`)) lab[b.f.split("/").pop()] ||= { l: b.l, de: b.ld || b.l, y: b.y };
  const C = ["Film characters named in the original cast credits, as items of their own"], P = ["Film cast: the roles point to their character items"];
  for (const e of Object.values(NEWC)) { const f = lab[e.w] || {}, den = `character in the ${f.y ? f.y + " " : ""}film ${f.l}`;
    C.push("CREATE", `LAST|Len|"${e.en}"`, `LAST|Den|"${den}"`, `LAST|P31|Q95074`, `LAST|P1441|${e.w}|S248|${e.w}`);
    P.push(...e.lines.map(l => l.replace("@DESC@", den))); }
  fs.writeFileSync(`../_data/QuickStatements/backlog/${today}_film-characters-imdb-${slug}-create_PRE0.txt`, C.join("\n") + "\n");
  fs.writeFileSync(`../_data/QuickStatements/backlog/POST0_${today}_imdb-cast-${slug}-roles.txt`, P.join("\n") + "\n");
  console.log(`named roles without an item: ${Object.keys(NEWC).length} => film-characters-imdb-${slug}-create_PRE0 (guard it with character-create-guard.mjs)`); }
if (!DRY && out.length) { const f = `../_data/QuickStatements/backlog/${today}_imdb-cast-${slug}.txt`; fs.writeFileSync(f, ["Cast members with their roles from IMDb", ...out].join("\n") + "\n"); console.log(`written ${out.length} to ${f}`); }
console.log(`${slug}: works ${Object.keys(W).length} | principals ${Object.values(W).reduce((s, w) => s + w.pr.length, 0)} | gap lines ${out.length}`);
