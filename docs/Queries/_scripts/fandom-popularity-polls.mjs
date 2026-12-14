// Official character popularity polls from a franchise's fan wiki page(s) (sources: done/Character_Popularity_Polls_Sources.md),
// read from the rendered HTML so templates are expanded (JJK keeps each poll in a template). Three layouts: table rows
// (rank cell "1st" / "1." / "1", the character's link, "2,314 votes"), numbered lists (NARUTOP99: the position is the rank),
// text lines ("1. [[Ichigo Kurosaki]] = 9742", later ones unlinked: matched by the names linked before).
// The poll is the nearest heading, or a one-cell caption row naming a poll. Sections about candidates, special votes or
// references are skipped. Items by the wiki's page ID (P6262 "<prefix>:<title>", renamed pages resolved on both sides).
//   node fandom-popularity-polls.mjs <wiki subdomain> <page> [<page> …] [--prefix=<P6262 prefix>[,<prefix>…]]
// => _data/polls/<wiki>.json (One Piece has its own reader: onepiece-popularity-polls.mjs)
import fs from "fs";
import { sparql } from "./wd.mjs";
const H = { headers: { "User-Agent": "wordlists-analysis/1.0 (User:Trummler12)" } };
const args = process.argv.slice(2).filter(a => !a.startsWith("--")), [wiki, ...pages] = args;
// several prefixes where items use more than one ("myheroacademia,mha")
const prefixes = ((process.argv.find(a => a.startsWith("--prefix=")) || "").slice(9) || wiki).split(",");
// polls that rank no characters (Bleach's 5th: Zanpakutō, 6th: fights), by heading: --skip-poll="5th Poll,6th Poll"
const skipPoll = ((process.argv.find(a => a.startsWith("--skip-poll=")) || "").slice(12)).split(",").filter(Boolean);
// a language edition's page (Naruto's polls 1–7 only on the French wiki): --lang=fr; its links are matched through their
// language link to the English page
const lang = (process.argv.find(a => a.startsWith("--lang=")) || "").slice(7), lp = lang ? `/${lang}` : "";
let api = `https://${wiki}.fandom.com${lp}/api.php`;
const dec = s => s.replace(/&amp;/g, "&").replace(/&#0?39;|&apos;/g, "'").replace(/&quot;/g, '"').replace(/&nbsp;|&#160;/g, " ");
const text = s => dec(s.replace(/<sup[\s\S]*?<\/sup>/g, "").replace(/<[^>]*>/g, " ")).replace(/\s+/g, " ").trim();
// a link to a section names something of the character, not the character (Bleach's Zanpakutō poll: "…#Zanpakutō"): none
const link = s => { for (const m of s.matchAll(/<a [^>]*href="(?:\/[a-z-]+)?\/wiki\/([^"#?]+)(#?)[^"]*"[^>]*>([\s\S]*?)<\/a>/g)) { const t = decodeURIComponent(m[1]).replace(/_/g, " ");
  if (!/^(File|Image|Category|Template|Special|User|Blog|Fichier|Catégorie|Modèle|Spécial|Utilisateur)/i.test(t)) return m[2] ? null : { page: t, name: text(m[3]) || t }; } return null; };
const SKIP = /candidate|special vote|external|reference|see also|trivia|navigation|gallery|candidat|références|voir aussi|anecdotes|galerie/i, POLLISH = /poll|vote|ranking|result/i;
const rows = [], known = {};
for (const page of pages) {
  const j = await (await fetch(`${api}?action=parse&page=${encodeURIComponent(page)}&prop=text|revid&redirects=1&format=json`, H)).json();
  if (!j.parse) { console.log(page, "=>", j.error?.info); continue; }
  const html = j.parse.text["*"], src = `https://${wiki}.fandom.com${lp}/wiki/${encodeURIComponent(j.parse.title.replace(/ /g, "_"))}?oldid=${j.parse.revid}`;
  // a skipped section skips its subsections too (Naruto's "Special Votes" holds four h3 polls about jutsu and fights)
  let poll = j.parse.title, skip = false, skipLevel = 9;
  // tokens in document order: headings, tables, lists, paragraphs
  for (const m of html.matchAll(/<h([2-4])[^>]*>([\s\S]*?)<\/h\1>|<table[\s\S]*?<\/table>|<ol[^>]*>[\s\S]*?<\/ol>|<p>[\s\S]*?<\/p>/g)) {
    const tok = m[0];
    if (m[1]) { const h = text(m[2]).replace(/\[edit\]|edit$/i, "").replace(/\s*\[\s*\]\s*$/, "").trim(), lv = +m[1];
      if (skip && lv > skipLevel) continue; skip = SKIP.test(h) || skipPoll.includes(h); skipLevel = skip ? lv : 9; if (!skip) poll = h; continue; }
    if (skip) continue;
    if (tok.startsWith("<table")) {
      // a one-cell caption row: a poll of its own ("1st Popularity Poll") or a part of the section's poll (MHA's global poll
      // in tabs per region: "Overall", "Japan", …), kept apart as "<poll> / <part>"
      let tpoll = poll;
      for (const tr of tok.matchAll(/<tr[\s\S]*?<\/tr>/g)) {
        const cells = [...tr[0].matchAll(/<t([hd])[^>]*>([\s\S]*?)<\/t\1>/g)].map(c => c[2]);
        if (cells.length === 1 && text(cells[0])) { const c = text(cells[0]); tpoll = POLLISH.test(c) ? (poll = c) : `${poll} / ${c}`; continue; }
        const ri = cells.findIndex(c => /^(\d+)(st|nd|rd|th|\.)?$/i.test(text(c))); if (ri < 0) continue;
        const who = cells.map(link).find((l, i) => l && i !== ri); if (!who) continue;
        const vc = cells.find((c, i) => i !== ri && /^[\d,.]+( votes?| points?)?$/i.test(text(c)));
        rows.push({ poll: tpoll, rank: parseInt(text(cells[ri])), ...who, votes: vc ? +text(vc).replace(/[^\d]/g, "") : null, src }); known[who.name] = who.page;
      }
    } else if (tok.startsWith("<ol")) {
      const start = +(tok.match(/<ol[^>]*start="(\d+)"/)?.[1] || 1); let k = start;
      // unlinked items ("Goku: 6,235 points", "Frieza: 19.8%", Dragon Ball): the name as text, matched to an item by label later
      for (const li of tok.matchAll(/<li[^>]*>([\s\S]*?)<\/li>/g)) { const t = text(li[1]), v = t.match(/([\d,]+)\s*(votes?|points?)/i);
        const who = link(li[1]) || (/<a /.test(li[1]) || !t ? null : { page: known[t.replace(/\s*:.*$/, "")] || null, name: t.replace(/\s*:.*$/, "") });
        if (who) { rows.push({ poll, rank: k, ...who, votes: v ? +v[1].replace(/,/g, "") : null, src }); known[who.name] = who.page; } k++; }
    } else {
      // "1. <a>Ichigo Kurosaki</a> = 9742<br>": one entry per line; later polls give the linked name alone ("1. <a>Rukia Kuchiki</a><br>")
      for (const line of tok.split(/<br\s*\/?>/)) { const t = text(line), r = t.match(/^(\d+)\.\s*(.+?)\s*(?:=|-|–|:)\s*([\d,]+)\s*(?:votes?)?$/i);
        if (!r) { const r2 = t.match(/^(\d+)\.\s*(.+)$/), who = r2 && link(line); if (who && !/ vs\.? /i.test(r2[2])) { rows.push({ poll, rank: +r2[1], ...who, votes: null, src }); known[who.name] = who.page; } continue; }
        const who = link(line) || (known[r[2]] ? { page: known[r[2]], name: r[2] } : { page: null, name: r[2] });
        rows.push({ poll, rank: +r[1], ...who, votes: +r[3].replace(/,/g, ""), src }); if (who.page) known[who.name] = who.page; }
    }
  }
}
// items: the page ID on that wiki, renamed pages resolved on both sides (as for One Piece)
const key = t => t.replace(/_/g, " ").trim(), canon = {};
const resolve = async list => { list = [...new Set(list.map(key))].filter(t => !(t in canon));
  for (let i = 0; i < list.length; i += 50) {
    const q = await (await fetch(`${api}?action=query&redirects=1&titles=${encodeURIComponent(list.slice(i, i + 50).join("|"))}&format=json`, H)).json();
    const norm = {}, red = {}; for (const n of q.query?.normalized || []) norm[n.from] = n.to; for (const r of q.query?.redirects || []) red[r.from] = r.to.split("#")[0];
    for (const t of list.slice(i, i + 50)) { const a = norm[t] || t; canon[t] = red[a] || a; } } };
const ids = (await sparql(`SELECT ?c ?id WHERE { VALUES ?p { ${prefixes.map(p => `"${p}"`).join(" ")} } ?c wdt:P6262 ?id FILTER(STRBEFORE(?id, ":") = ?p) }`)).map(b => ({ q: b.c.split("/").pop(), id: b.id.slice(b.id.indexOf(":") + 1) }));
// --lang: a linked page counts by its English page (rows keep the edition's page as fromPage); none => unlinked
if (lang) { const fr = [...new Set(rows.map(r => r.page).filter(Boolean))], en = {};
  for (let i = 0; i < fr.length; i += 50) {
    const q = await (await fetch(`${api}?action=query&redirects=1&prop=langlinks&lllang=en&lllimit=500&titles=${encodeURIComponent(fr.slice(i, i + 50).join("|"))}&format=json`, H)).json();
    const back = {}; for (const n of [...(q.query?.normalized || []), ...(q.query?.redirects || [])]) back[n.to] = [...(back[n.to] || []), n.from, ...(back[n.from] || [])];
    for (const p of Object.values(q.query?.pages || {})) { const e = p.langlinks?.[0]?.["*"]; if (e) for (const t of [p.title, ...(back[p.title] || [])]) en[t] = e; } }
  for (const r of rows) if (r.page) { r.fromPage = r.page; r.page = en[r.page] || null; }
  // the English wiki's own API from here on, for the checks below
  api = `https://${wiki}.fandom.com/api.php`; }
// an unlinked name that is a page (or redirect) of the wiki counts as linked to it ("Goku" => Goku)
const bare = [...new Set(rows.filter(r => !r.page).map(r => r.name))], exists = new Set();
for (let i = 0; i < bare.length; i += 50) {
  const q = await (await fetch(`${api}?action=query&redirects=1&titles=${encodeURIComponent(bare.slice(i, i + 50).join("|"))}&format=json`, H)).json();
  const back = {}; for (const n of [...(q.query?.normalized || []), ...(q.query?.redirects || [])]) back[n.to] = [...(back[n.to] || []), n.from, ...(back[n.from] || [])];
  for (const p of Object.values(q.query?.pages || {})) if (!("missing" in p) && !("invalid" in p)) for (const t of [p.title, ...(back[p.title] || [])]) exists.add(t); }
for (const r of rows) if (!r.page && exists.has(r.name)) r.page = r.name;
await resolve([...rows.map(r => r.page).filter(Boolean), ...ids.map(x => x.id)]);
const byId = {}; for (const x of ids) (byId[canon[key(x.id)]] ||= new Set()).add(x.q);
for (const r of rows) { const s = r.page && byId[canon[key(r.page)]]; r.item = s?.size === 1 ? [...s][0] : null; }
// --work=Q…: characters of that work (P1441/P1080/P8345, subclasses of character) without this wiki's ID, by en label or alias
// against the page title; a unique hit gets the ID (gap batch), so the next run matches by ID
const work = (process.argv.find(a => a.startsWith("--work=")) || "").slice(7), gap = [];
if (work) {
  const n = s => s.normalize("NFKD").toLowerCase().replace(/[^\p{L}\p{N}]/gu, ""), byL = {};
  for (const b of await sparql(`SELECT DISTINCT ?c ?l WHERE { ?c wdt:P1441|wdt:P1080|wdt:P8345 wd:${work} ; wdt:P31/wdt:P279* wd:Q95074 ; rdfs:label|skos:altLabel ?l FILTER(LANG(?l) IN ("en", "mul"))
      FILTER NOT EXISTS { VALUES ?p { ${prefixes.map(p => `"${p}"`).join(" ")} } ?c wdt:P6262 ?id FILTER(STRBEFORE(?id, ":") = ?p) } }`))
    (byL[n(b.l)] ||= new Set()).add(b.c.split("/").pop());
  const taken = new Set(Object.values(byId).flatMap(s => [...s])), done = new Set();
  for (const r of rows.filter(r => !r.item && r.page)) { const t = canon[key(r.page)] || r.page, s = byL[n(t)];
    if (s?.size !== 1 || taken.has([...s][0])) continue; r.item = [...s][0];
    if (!done.has(t)) { done.add(t); gap.push(`${r.item}|P6262|"${prefixes[0]}:${t.replace(/ /g, "_")}"`); } }
  if (gap.length) { const f = `../_data/QuickStatements/backlog/${new Date().toISOString().slice(0, 10)}_${wiki}-wiki-ids.txt`;
    fs.writeFileSync(f, [`Fan wiki article IDs (${wiki}.fandom.com) for characters found by their name`, ...gap].join("\n") + "\n"); console.log(`wiki IDs by label ${gap.length} => ${f}`); }
}
// a poll split over two headings (Kuroko: "3rd poll" holds 1–10, "From 11 to 100" the rest): --merge-poll="From 11 to 100=3rd poll"
for (const m of ((process.argv.find(a => a.startsWith("--merge-poll=")) || "").slice(13)).split(";").filter(Boolean)) {
  const [from, to] = m.split("="); for (const r of rows) if (r.poll === from) r.poll = to; }
const polls = [...new Set(rows.map(r => r.poll))];
fs.mkdirSync("../_data/polls", { recursive: true });
fs.writeFileSync(`../_data/polls/${wiki}.json`, JSON.stringify({ wiki, pages, polls, rows }, null, 0).replace(/\},\{"poll"/g, '},\n{"poll"'));
const chars = new Set(rows.map(r => r.page || r.name)), withItem = new Set(rows.filter(r => r.item).map(r => r.item));
console.log(`${wiki}: polls ${polls.length} | rows ${rows.length} | characters ${chars.size} | with item ${withItem.size} | unlinked rows ${rows.filter(r => !r.page).length}`);
for (const p of polls) { const rs = rows.filter(r => r.poll === p); console.log(`  ${p.slice(0, 50)}: ${rs.length} rows, ranks ${Math.min(...rs.map(r => r.rank))}–${Math.max(...rs.map(r => r.rank))}, votes ${rs.filter(r => r.votes).length}`); }
