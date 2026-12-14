// Director (P57) and writer (P58) per episode from English Wikipedia's {{Episode list}} rows (DirectedBy, WrittenBy).
// Episodes by production code (ProdCode = P2364), else the title's link (sitelink), else the en label; persons by their
// link (sitelink, a human whose occupation fits or who has none), else by an en label that exactly one fitting human holds.
//   node enwiki-episode-credits.mjs "<enwiki page>><series QID>" … [--dry]
import fs from "fs";
import "./ua.mjs";
import { sparql } from "./wd.mjs";
const H = { headers: { "User-Agent": "wordlists-analysis/1.0 (User:Trummler12)" } };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const api = async q => { for (let i = 0; i < 6; i++) { const t = await (await fetch(`https://en.wikipedia.org/w/api.php?${q}&format=json`, H)).text(); try { return JSON.parse(t); } catch { await sleep(30000 * (i + 1)); } } throw new Error("no JSON"); };
const DRY = process.argv.includes("--dry"), jobs = process.argv.slice(2).filter(a => !a.startsWith("--")).map(a => a.split(">"));
const OCC = "director|screenwriter|writer|animator|producer|storyboard|showrunner|comedian";
const esc = s => s.replace(/\\/g, "\\\\").replace(/"/g, '\\"');
const norm = s => (s || "").normalize("NFKC").toLowerCase().replace(/[\s"“”'’.,!?:;()\-–—]/g, "");
const strip = s => s.replace(/<ref[^>]*\/>|<ref[^>]*>[\s\S]*?<\/ref>/g, "").replace(/\{\{\s*(?:efn|refn|r|sfn)[^{}]*\}\}/gi, "");
// "[[Ken Keeler]]", "Story by : A<br />Teleplay by : B", "A & B", "A and B" => [{ text, link }]
function persons(v) {
  v = strip(v).replace(/\{\{\s*(?:nowrap|plainlist|ubl|unbulleted list)\s*\|/gi, "").replace(/\}\}/g, "");
  return v.split(/<br\s*\/?>|\n\*|\||\s&\s|\sand\s|,/).map(p => p.replace(/^.*?\bby\s*:?\s*/i, "").replace(/^\*\s*/, "").trim()).filter(Boolean).map(p => {
    const m = p.match(/^\[\[([^\]|]+)(?:\|([^\]]+))?\]\]$/); if (m) return { text: (m[2] || m[1]).trim(), link: m[1].trim() };
    return /[\[\]{}=<>]/.test(p) || !/\p{L}/u.test(p) ? null : { text: p, link: null }; }).filter(Boolean);
}
const out = [];
for (const [page, S] of jobs) {
  const j = await api(`action=parse&page=${encodeURIComponent(page)}&prop=wikitext|revid&redirects=1`);
  const w = j.parse?.wikitext?.["*"]; if (!w) { console.log(`${page}: no page`); continue; }
  const url = `https://en.wikipedia.org/w/index.php?title=${encodeURIComponent(j.parse.title.replace(/ /g, "_"))}&oldid=${j.parse.revid}`;
  // a list page includes its season pages ("{{:Futurama season 1}}"): they hold the rows, so they join the queue
  for (const m of w.matchAll(/\{\{:([^}|]+)/g)) if (!jobs.some(([p]) => p === m[1].trim())) jobs.push([m[1].trim(), S]);
  const rows = [];
  for (const m of w.matchAll(/\{\{\s*Episode list(?:\/sublist\s*\|[^|\n]*)?\s*\n?((?:[^{}]|\{\{(?:[^{}]|\{\{[^{}]*\}\})*\}\})*)\}\}/gi)) {
    const P = {}; for (const part of m[1].replace(/\{\{(?:[^{}]|\{\{[^{}]*\}\})*\}\}|\[\[[^\]]*\]\]/g, x => x.replace(/\|/g, "\u0001")).split("|")) {
      const k = part.indexOf("="); if (k > 0) P[part.slice(0, k).trim()] = part.slice(k + 1).replace(/\u0001/g, "|").trim(); }
    const t = strip(P.Title || ""), tl = t.match(/^"?\[\[([^\]|]+)(?:\|([^\]]+))?\]\]"?$/);
    rows.push({ title: tl ? (tl[2] || tl[1]) : t.replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g, "$1"), tlink: tl?.[1], prod: (P.ProdCode || "").replace(/<[^>]*>|\{\{[^{}]*\}\}/g, "").trim(),
      num: (P.EpisodeNumber || "").replace(/\{\{[^{}]*\}\}|<[^>]*>/g, "").trim(),
      staff: { P57: persons(P.DirectedBy || ""), P58: persons(P.WrittenBy || "") } });
  }
  const eps = await sparql(`SELECT DISTINCT ?e ?en ?pc ?t ?aired ?o WHERE { { ?e wdt:P179 wd:${S} } UNION { ?e wdt:P4908/wdt:P179 wd:${S} }
    OPTIONAL { ?e rdfs:label|skos:altLabel ?en FILTER(LANG(?en) = "en") } OPTIONAL { ?e wdt:P2364 ?pc } OPTIONAL { ?e wdt:P577 ?aired }
    OPTIONAL { ?e p:P179 [ ps:P179 wd:${S} ; pq:P1545 ?o ] }
    OPTIONAL { ?a schema:about ?e ; schema:isPartOf <https://en.wikipedia.org/> ; schema:name ?t } }`, { fresh: true });
  const byPc = {}, byT = {}, byLink = {}, byNum = {}, numOf = {};
  for (const b of eps) { const q = b.e.split("/").pop(); if (b.pc) (byPc[b.pc] ||= new Set()).add(q); if (b.en) (byT[norm(b.en)] ||= new Set()).add(q); if (b.t) byLink[b.t] = q;
    if (b.o) { (byNum[b.o] ||= new Set()).add(q); numOf[q] = b.o; } }
  const one = s => s?.size === 1 ? [...s][0] : null;
  // the overall number as a fallback (Bleach's English titles differ from the labels: "Shinigami" / "Soul Reaper"), only
  // where the rows matched otherwise agree with Wikidata's numbering
  const firm = rows.map(r => one(byPc[r.prod]) || (r.tlink && byLink[r.tlink]) || one(byT[norm(r.title)]));
  const both = rows.filter((r, i) => firm[i] && r.num && numOf[firm[i]]), agree = both.filter(r => numOf[firm[rows.indexOf(r)]] === r.num).length;
  const numOk = both.length >= 5 && agree / both.length >= 0.9;
  const have = new Set(), ids = [...new Set(eps.map(b => b.e.split("/").pop()))];
  for (let k = 0; k < ids.length; k += 200) for (const b of await sparql(`SELECT ?e ?p ?v WHERE { VALUES ?e { ${ids.slice(k, k + 200).map(q => "wd:" + q).join(" ")} } VALUES ?p { wdt:P57 wdt:P58 } ?e ?p ?v }`))
    have.add(`${b.e.split("/").pop()}|${b.p.split("/").pop()}|${b.v.split("/").pop()}`);
  // persons
  const all = rows.flatMap(r => [...r.staff.P57, ...r.staff.P58]), links = [...new Set(all.filter(p => p.link).map(p => p.link))], pLink = {};
  for (let k = 0; k < links.length; k += 50) { const r = await api(`action=query&prop=pageprops&ppprop=wikibase_item&redirects=1&titles=${encodeURIComponent(links.slice(k, k + 50).join("|"))}`);
    const to = {}; for (const x of [...(r.query.normalized || []), ...(r.query.redirects || [])]) to[x.from] = x.to;
    const q = {}; for (const pg of Object.values(r.query.pages || {})) if (pg.pageprops?.wikibase_item) q[pg.title] = pg.pageprops.wikibase_item;
    for (const l of links.slice(k, k + 50)) { let t = l; for (let n = 0; n < 3 && to[t]; n++) t = to[t]; if (q[t]) pLink[l] = q[t]; } }
  const okLinked = new Set(), lq = [...new Set(Object.values(pLink))];
  for (let k = 0; k < lq.length; k += 150) for (const b of await sparql(`SELECT ?h WHERE { VALUES ?h { ${lq.slice(k, k + 150).map(q => "wd:" + q).join(" ")} } ?h wdt:P31 wd:Q5 .
      FILTER(NOT EXISTS { ?h wdt:P106 [] } || EXISTS { ?h wdt:P106 ?o . ?o rdfs:label ?ol FILTER(LANG(?ol) = "en" && REGEX(?ol, "${OCC}")) }) }`)) okLinked.add(b.h.split("/").pop());
  const names = [...new Set(all.filter(p => !p.link).map(p => p.text))], byName = {};
  for (let k = 0; k < names.length; k += 40) for (const b of await sparql(`SELECT DISTINCT ?h ?n WHERE { VALUES ?n { ${names.slice(k, k + 40).map(n => `"${esc(n)}"@en`).join(" ")} }
      ?h rdfs:label|skos:altLabel ?n ; wdt:P31 wd:Q5 ; wdt:P106 ?o . ?o rdfs:label ?ol FILTER(LANG(?ol) = "en" && REGEX(?ol, "${OCC}")) }`)) (byName[b.n] ||= new Set()).add(b.h.split("/").pop());
  const who = p => p.link ? (okLinked.has(pLink[p.link]) ? pLink[p.link] : null) : one(byName[p.text]);
  // a namesake who died long before the episode aired (James Kim, the tech journalist who died 2006, for the 2023 director)
  const aired = {}; for (const b of eps) if (b.aired) aired[b.e.split("/").pop()] = b.aired.slice(0, 10);
  const died = {}, hs = [...new Set([...Object.values(pLink), ...Object.values(byName).flatMap(s => [...s])])];
  for (let k = 0; k < hs.length; k += 150) for (const b of await sparql(`SELECT ?h ?d WHERE { VALUES ?h { ${hs.slice(k, k + 150).map(q => "wd:" + q).join(" ")} } ?h wdt:P570 ?d }`)) died[b.h.split("/").pop()] = b.d.slice(0, 10);
  const tooLate = (E, h) => died[h] && aired[E] && +aired[E].slice(0, 4) - +died[h].slice(0, 4) > 2;
  let matched = 0, lines = 0, unknown = new Set(); const unmatched = [];
  for (const [i, r] of rows.entries()) {
    const E = firm[i] || (numOk && one(byNum[r.num]));
    if (!E) { unmatched.push(`${r.prod} ${r.title}`); continue; } matched++;
    for (const [p, ps] of Object.entries(r.staff)) for (const x of ps) { const h = who(x); if (!h) { unknown.add(x.text); continue; }
      if (tooLate(E, h)) { unknown.add(x.text); continue; }
      if (have.has(`${E}|${p}|${h}`)) continue; have.add(`${E}|${p}|${h}`); out.push(`${E}|${p}|${h}|S143|Q328|S4656|"${url}"`); lines++; }
  }
  console.log(`${j.parse.title} (${S}): rows ${rows.length} | matched ${matched} | statements ${lines} | names without item ${unknown.size}${unmatched.length ? ` | unmatched e.g. ${unmatched.slice(0, 5).join("; ")}` : ""}`);
}
if (DRY) console.log(out.slice(0, 20).join("\n"));
else if (out.length) { const f = `../_data/QuickStatements/backlog/${new Date().toISOString().slice(0, 10)}_enwiki-episode-credits.txt`;
  fs.writeFileSync(f, ["TV episodes: director and writer from the English Wikipedia episode lists", ...out].join("\n") + "\n"); console.log(`written ${out.length} to ${f}`); }
