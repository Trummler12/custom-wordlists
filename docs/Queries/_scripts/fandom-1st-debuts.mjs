// First appearance (P4584) from wikis that mark it in a page's appearance lists with {{1st}} (Harry Potter Wiki, Wookieepedia):
// every line carrying {{1st}} or {{1st|…}} (not {{1stm}} "first mentioned", {{1stID}} "first identified"), its work templates
// expanded by the wiki's own API ({{PS}} => Harry Potter and the Philosopher's Stone), the first link taken as the work and matched
// to its Wikidata item by en label; several marked lines (canon and Legends) => the earliest by publication date. Sourced to the
// work itself. Characters only (an en P31 label with "character", "fictional", …), and only those tied to the franchise or
// described as from it: a guest's {{1st}} on a franchise wiki is its first appearance there, not its debut.
//   node fandom-1st-debuts.mjs <hp|sw>
import "./ua.mjs"; import fs from "node:fs"; import { sparql } from "./wd.mjs";
const CFG = {
  hp: { host: "harrypotter.fandom.com", prefix: "harrypotter", desc: "Harry Potter|Fantastic Beasts|Wizarding World", works: "Rowling|Harry Potter|Fantastic Beasts|Wizarding|Hogwarts", name: "Harry Potter" },
  sw: { host: "starwars.fandom.com", prefix: "starwars", desc: "Star Wars", works: "Star Wars|Lucasfilm|Mandalorian|Ahsoka|Obi-Wan|Andor|Clone Wars|Rebels|Skeleton Crew|Acolyte|Book of Boba|Bad Batch|Resistance", name: "Star Wars", legends: true },
  // Memory Beta marks it with {{1st}} or a plain "(first appearance)"; its episode pages are "The Child (episode)"
  mb: { host: "memory-beta.fandom.com", prefix: "memory-beta", desc: "Star Trek", works: "Star Trek", name: "Star Trek", firstText: true, strip: true,
    // the two-part pilot is two items on Wikidata: part 1; Vulcan is a planet, mentioned before Amok Time showed it
    map: { "Encounter at Farpoint": ["Q47789963", "1987-09-28T00:00:00Z"] }, drop: ["Vulcan (planet)"] } }[process.argv[2]];
const sleep = ms => new Promise(r => setTimeout(r, ms)), UA = { "User-Agent": "wordlists-analysis/1.0 (research script)" };
const api = async q => { for (let a = 0; ; a++) { try { return await (await fetch(`https://${CFG.host}/api.php?format=json&${q}`, { headers: UA, signal: AbortSignal.timeout(60000) })).json(); } catch (e) { if (a >= 4) throw e; await sleep(4000 * (a + 1)); } } };
const items = await sparql(`SELECT DISTINCT ?i ?fw WHERE { ?i wdt:P6262 ?fw FILTER(STRSTARTS(?fw, "${CFG.prefix}:")) FILTER NOT EXISTS { ?i wdt:P4584 [] }
  ?i schema:description ?d FILTER(LANG(?d) = "en" && REGEX(?d, "${CFG.desc}", "i"))
  ?i wdt:P31 ?c . ?c rdfs:label ?cl FILTER(LANG(?cl) = "en" && REGEX(?cl, "fictional|character|wizard|witch|creature|species|droid", "i")) }`, { fresh: true });
const byPage = {}; for (const b of items) (byPage[decodeURIComponent(b.fw.slice(CFG.prefix.length + 1)).replace(/_/g, " ")] ||= new Set()).add(b.i.split("/").pop());
const pages = Object.keys(byPage), text = {};
for (let k = 0; k < pages.length; k += 50) {
  const j = await api(`action=query&redirects=1&prop=revisions&rvprop=content&rvslots=main&titles=${encodeURIComponent(pages.slice(k, k + 50).join("|"))}`);
  const red = Object.fromEntries([...(j.query.normalized || []), ...(j.query.redirects || [])].map(r => [r.from, r.to]));
  const got = Object.fromEntries(Object.values(j.query.pages).map(p => [p.title, p.revisions?.[0]?.slots?.main?.["*"] || ""]));
  for (const t of pages.slice(k, k + 50)) { let x = t; for (let i = 0; red[x] && i < 4; i++) x = red[x]; text[t] = got[x] || ""; } await sleep(400); }
// Wookieepedia keeps a character's Legends appearances on "<page>/Legends": both count, the earliest wins
if (CFG.legends) for (let k = 0; k < pages.length; k += 50) {
  const j = await api(`action=query&prop=revisions&rvprop=content&rvslots=main&titles=${encodeURIComponent(pages.slice(k, k + 50).map(p => p + "/Legends").join("|"))}`);
  for (const p of Object.values(j.query.pages)) { const w = p.revisions?.[0]?.slots?.main?.["*"]; if (w) text[p.title.replace(/\/Legends$/, "")] += "\n" + w; } await sleep(400); }
// the marked lines, expanded
const marked = {}, works = new Set();
for (const p of pages) { const lines = text[p].split("\n").filter(l => /\{\{1st(\|[^}]*)?\}\}/.test(l) || (CFG.firstText && /\(\s*first appearance\s*\)/i.test(l))); if (!lines.length) continue;
  const j = await api(`action=expandtemplates&prop=wikitext&title=${encodeURIComponent(p)}&text=${encodeURIComponent(lines.join("\n"))}`); await sleep(300);
  const ex = (j.expandtemplates?.wikitext || "").split("\n");
  // the line's last link: an episode line reads ''[[Series]]'' – "[[Episode]]", a film or a novel has one link only
  marked[p] = ex.map(l => [...l.replace(/\[\[(Category|File|Image):[^\]]*\]\]/gi, "").replace(/<small>[\s\S]*?<\/small>/gi, "").matchAll(/\[\[([^\]|#]+)(?:\|[^\]]*)?\]\]/g)].map(m => m[1].trim()).at(-1)).filter(Boolean);
  marked[p].forEach(w => works.add(w)); }
// works by en label (with date), any kind of creative work
const strip = t => CFG.strip ? t.replace(/ \((episode|novel|novella|short story|comic|film|game|audiobook|eBook)\)$/i, "") : t;
const W = {}, list = [...new Set([...works].flatMap(t => [t, strip(t)]))];
for (let k = 0; k < list.length; k += 80) for (const b of await sparql(`SELECT ?l ?w (MIN(?t) AS ?date) (GROUP_CONCAT(DISTINCT ?cl; separator = "|") AS ?cls) WHERE { VALUES ?l { ${list.slice(k, k + 80).map(t => JSON.stringify(t) + "@en").join(" ")} } ?w rdfs:label ?l .
    ?w wdt:P31 ?c . ?c rdfs:label ?cl FILTER(LANG(?cl) = "en" && REGEX(?cl, "novel|book|film|video game|episode|series|comic|story|play|literary|game|season|short|special|magazine|issue|pilot", "i"))
    FILTER NOT EXISTS { ?w wdt:P629 [] } FILTER NOT EXISTS { ?w wdt:P31 wd:Q3331189 } OPTIONAL { ?w wdt:P577 ?t }
    # a title alone is no proof (Before the Storm: Fontane's 1878 novel too): the work must name the franchise
    ?w rdfs:label|schema:description ?tie FILTER(LANG(?tie) IN ("en", "mul") && REGEX(?tie, "${CFG.works}", "i")) } GROUP BY ?l ?w`, { fresh: true }))
  (W[b.l] ||= []).push({ q: b.w.split("/").pop(), date: b.date, book: /novel|literary|book|screenplay/i.test(b.cls) && !/film|game/i.test(b.cls), ep: /episode|pilot/i.test(b.cls) });
// a work's own wiki ID decides over its label (Wookieepedia writes "Episode II Attack of the Clones", Wikidata "Episode II – …"),
// unless the ID sits on a series or franchise item (the KOTOR series carries the first game's page)
for (let k = 0; k < list.length; k += 80) for (const b of await sparql(`SELECT ?v ?w (MIN(?t) AS ?date) WHERE { VALUES ?v { ${list.slice(k, k + 80).map(t => JSON.stringify(CFG.prefix + ":" + t.replace(/ /g, "_"))).join(" ")} } ?w wdt:P6262 ?v .
    FILTER NOT EXISTS { ?w wdt:P31 ?s . ?s rdfs:label ?sl FILTER(LANG(?sl) = "en" && REGEX(?sl, "series|franchise", "i")) } OPTIONAL { ?w wdt:P577 ?t } } GROUP BY ?v ?w`, { fresh: true }))
  { const t = b.v.slice(CFG.prefix.length + 1).replace(/_/g, " ");
    // (not on Memory Beta when an episode has the title: its novelization item carries the episode page's ID, "Emissary")
    if (!(CFG.strip && W[t]?.some(w => w.ep))) W[t] = [{ q: b.w.split("/").pop(), date: b.date }]; }
// a title the strip shortened takes the short title's works, an "(episode)" only the non-books (not the novelization "Emissary")
for (const t of works) if (!W[t] && W[strip(t)]) { W[t] = W[strip(t)]; if (/\(episode\)$/i.test(t)) W[t] = W[t].filter(w => !w.book); }
for (const [t, [q, date]] of Object.entries(CFG.map || {})) if (works.has(t)) W[t] = [{ q, date, ep: true }];
// Memory Beta's episode template links the bare title ({{en|DS9|Emissary}}): where an episode has the title, the episode
if (CFG.strip) for (const t of works) if (W[t]?.some(w => w.ep)) W[t] = W[t].filter(w => w.ep);
const T = new Date().toLocaleDateString("sv-SE"), L = [`${CFG.name}: the work each character first appeared in, as its wiki marks it, sourced to the work`];
const skip = {}, note = (k, s) => (skip[k] ||= []).push(s), out = [];
for (const [p, qs] of Object.entries(byPage)) { if (CFG.drop?.includes(p)) { note("dropped by hand", p); continue; }
  if (qs.size > 1) { note("several items on one page", p); continue; }
  const m = marked[p]; if (!m?.length) { note("no {{1st}}", p); continue; }
  const pick = (ws, t) => { if (!ws?.length) return null; if (!/((film|video game|game))$/i.test(t) && ws.some(w => w.book)) ws = ws.filter(w => w.book); const d = ws.filter(w => w.date).sort((a, b) => a.date.localeCompare(b.date)); if (ws.length === 1) return ws; if (d.length && (d.length < 2 || d[0].date.slice(0, 10) !== d[1].date.slice(0, 10))) return [d[0]]; return null; };
  const cands = m.map(t => ({ t, w: pick(W[t], t), n: W[t]?.length || 0 })); const unknown = cands.filter(c => !c.w);
  if (unknown.length) { note("work without one item", `${p}: ${unknown.map(c => c.t + (c.n ? " (" + c.n + ")" : "")).join(", ")}`); continue; }
  const dated = cands.map(c => ({ t: c.t, ...c.w[0] })); if (dated.length > 1 && dated.some(d => !d.date)) { note("undated among several", `${p}: ${dated.map(d => d.t).join(", ")}`); continue; }
  const best = dated.sort((a, b) => (a.date || "").localeCompare(b.date || ""))[0], q = [...qs][0];
  L.push(`${q}|P4584|${best.q}|S248|${best.q}`); out.push({ q, page: p, work: best.t, wq: best.q, of: dated.map(d => d.t) }); }
fs.writeFileSync(new URL(`../_data/QuickStatements/backlog/${T}_${process.argv[2]}-character-debuts.txt`, import.meta.url), L.join("\n") + "\n");
fs.writeFileSync(new URL(`../_data/${process.argv[2]}-debuts.json`, import.meta.url), JSON.stringify({ out, skip }, null, 1));
console.log("characters", pages.length, "| P4584", out.length, "|", Object.entries(skip).map(([k, v]) => `${k} ${v.length}`).join(", "));
for (const [k, v] of Object.entries(skip)) console.log(" ", k, ":", v.slice(0, 10).join("; "));
const c = {}; for (const o of out) c[o.work] = (c[o.work] || 0) + 1; console.log("works:", Object.entries(c).sort((a, b) => b[1] - a[1]).slice(0, 15).map(x => x.join(" ")).join(" | "));
