// Picks the items to link from a franchise-ledger-check report: per row the candidates whose description fits the row's
// kind and that are tied to the franchise: P179 / P144 / P155 / P156 / P1434 / P921 to the franchise or a work already
// carrying P8345 (or such a work pointing at the candidate by P4969 / P144 / P155 / P156), else the franchise name in the
// label or description. Games inside a game series are left to the series (memory: series games keep only P179).
//   node ledger-pick.mjs <report.md> <answer.md> [--name "Heading=word"]… => batch in QuickStatements/backlog/<today>_<report>-franchise-links.txt,
//   the picks and the fitting candidates without a tie on stdout
import "./ua.mjs";
import fs from "node:fs";
import path from "node:path";
const [rep, ans] = process.argv.slice(2).filter(a => !a.startsWith("--") && !/=/.test(a)), T = new Date().toLocaleDateString("sv-SE");
const NAME = Object.fromEntries(process.argv.slice(2).filter(a => /=/.test(a)).map(a => a.split("=")));
const sleep = ms => new Promise(r => setTimeout(r, ms));
const api = async p => { for (let i = 0; i < 5; i++) { const r = await fetch("https://www.wikidata.org/w/api.php?format=json&" + p); if (r.ok) { const j = await r.json(); if (!j.error) return j; } await sleep(4000 * (i + 1)); } return {}; };
const get = async ids => { const E = {}; for (let i = 0; i < ids.length; i += 50) Object.assign(E, (await api("action=wbgetentities&props=labels|descriptions|claims&languages=en|mul&ids=" + ids.slice(i, i + 50).join("|"))).entities || {}); return E; };
const v = (x, ...ps) => ps.flatMap(p => (x?.claims?.[p] || []).map(c => c.mainsnak.datavalue?.value?.id)).filter(Boolean);
// the answer's URLs per section and row number
const urls = {}; let sec = null;
// Gemini glues footnote numbers to URLs ("…/scream-vi85"): the works-cited list holds each URL clean, so a URL that is not
// there loses trailing digits until it is; one that never matches keeps no digits it cannot account for only when cited
const cited = new Set((fs.readFileSync(ans, "utf8").match(/\]\((https?:\/\/[^)\s]+)\)/g) || []).map(m => m.slice(2, -1).replace(/\\/g, "")));
const clean = u => { if (!u || cited.has(u)) return u; for (let k = 1; k <= 3 && /\d$/.test(u.slice(0, u.length - k + 1)); k++) { const v = u.slice(0, -k); if (cited.has(v)) return v; } return u; };
for (const l of fs.readFileSync(ans, "utf8").slice(fs.readFileSync(ans, "utf8").indexOf("## Answer 1")).split("\n")) {
  const h = l.match(/^##\s+\**([^*]+?)\**\s*$/); if (h) { sec = h[1].replace(/\\/g, "").replace(/^\d+[a-z]?\.\s*/, "").trim(); continue; }
  const c = l.split(" | "); if (/^\| \d+ /.test(l)) (urls[sec] ||= {})[+c[0].slice(2)] = (c.slice(5).join(" ").replace(/\\/g, "").match(/https?:\/\/[^\s;,)\]]+/) || [""])[0].replace(/[.,]+$/, "");
  if (/^\| \d+ /.test(l)) urls[sec][+c[0].slice(2)] = clean(urls[sec][+c[0].slice(2)]);
}
const KIND = k => /comic|manga/i.test(k) ? /comic|manga/i : /game/i.test(k) ? /video game/i : /novel|short story|collection|book|diaries|biography|novella/i.test(k) ? /novel|short stor|book|literary|collection|novella/i
  : /film|movie|documentary|short/i.test(k) ? /film|documentary/i : /TV|television|series|special|episode/i.test(k) ? /series|television|TV|special/i : /musical|play|stage/i.test(k) ? /musical|play|stage/i : /ride|attraction/i.test(k) ? /ride|attraction/i : /^$/;
const NOREF = /wikipedia\.org|fandom\.com|wikia\.|medium\.com|fictiondb|ign\.com|imdb\.com|goodreads|amazon\.|reddit|tvtropes|isfdb|boardgamegeek|mobygames|wikidata|wikizilla|getrefract|watch-order|audible\.[a-z.]+\/blog/i;
const BAD = /edition|soundtrack|album|song|single|theme|instrumental|\bdub\b|fictional|character|villain|family name|given name|disambiguation|episode of|\bscore\b|downloadable content/i;
const out = [`Works linked to their franchise, from the official pages of a franchise ledger`], log = [];
let cur = null; const rows = [];
for (const l of fs.readFileSync(rep, "utf8").split("\n")) {
  const h = l.match(/^## (.*) \(P8345 (Q\d+)\)/); if (h) { cur = { name: h[1], fr: h[2] }; continue; }
  const m = cur && l.match(/^- (\d+) (.*?) \(([^,]*), [^)]*\): (.*)$/); if (!m) continue;
  rows.push({ ...cur, n: +m[1], t: m[2], kind: m[3], c: [...m[4].matchAll(/(Q\d+) "([^"]*)" \[([^\]]*)\]( P8345=Q\d+)?( ✓)?/g)].map(x => ({ q: x[1], d: x[2], done: !!x[5] })) });
}
for (const fr of [...new Set(rows.map(r => r.fr))]) {
  const name = rows.find(r => r.fr === fr).name, word = (NAME[name] || name).replace(/\s*\(.*$/, "").replace(/^The /, "");
  // the franchise's network: itself, its members, the series they sit in
  let members = []; for (let off = 0; ; ) { const r = await api(`action=query&list=search&srlimit=500&sroffset=${off}&srsearch=haswbstatement:P8345=${fr}`); members.push(...(r.query?.search || []).map(x => x.title)); if (!r.continue) break; off = r.continue.sroffset; }
  const ME = await get(members), net = new Set([fr, ...members, ...Object.values(ME).flatMap(x => v(x, "P179"))]);
  const back = new Set(Object.values(ME).flatMap(x => v(x, "P4969", "P155", "P156", "P144")));
  const rs = rows.filter(r => r.fr === fr), ids = [...new Set(rs.flatMap(r => r.c.filter(c => !c.done && KIND(r.kind).test(c.d) && !BAD.test(c.d)).map(c => c.q)))], E = await get(ids);
  const gameSeries = new Set(); let n = 0;
  for (const r of rs) for (const c of r.c) {
    const x = E[c.q]; if (!x || c.q === fr || c.done || !KIND(r.kind).test(c.d) || BAD.test(c.d)) continue; if (out.some(o => o.startsWith(c.q + "|"))) continue;
    const lab = (x.labels.en || x.labels.mul || {}).value || "";
    const tie = v(x, "P179", "P144", "P155", "P156", "P1434", "P921", "P8345").find(q => net.has(q)) || (back.has(c.q) ? "pointed at" : null) || (new RegExp(`\\b${word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i").test(lab + " " + c.d) ? "name" : null);
    if (!tie) { log.push(`  no tie: ${r.n} ${r.t} (${r.kind}) => ${c.q} ${lab} | ${c.d}`); continue; }
    // a game in a series keeps only P179, also when the series already carries P8345 (memory: franchise-build-order)
    const gs = /game/i.test(r.kind + " " + c.d) && v(x, "P179").find(q => q !== fr); if (gs) { if (!members.includes(gs)) gameSeries.add(gs); log.push(`  game in series ${gs}: ${c.q} ${lab}`); continue; }
    // the answer names a fallback page where no official one was found; such a page is no reference for the claim
    const u0 = urls[name]?.[r.n] || "", u = NOREF.test(u0) ? "" : u0; out.push(`${c.q}|P8345|${fr}` + (u ? `|S854|"${u}"|S813|+${T}T00:00:00Z/11` : "")); n++;
    log.push(`  ${r.n} ${r.t} (${r.kind}) => ${c.q} ${lab} | ${c.d} | ${tie}`);
  }
  for (const gs of gameSeries) if (!net.has(gs) || !members.includes(gs)) { out.push(`${gs}|P8345|${fr}`); n++; log.push(`  game series ${gs} => P8345`); }
  console.log(`## ${name} (${fr}): ${n} links, ${members.length} members before`); console.log(log.splice(0).join("\n"));
}
const f = `../_data/QuickStatements/backlog/${T}_${path.basename(rep, ".md").toLowerCase().replace(/_/g, "-")}-franchise-links.txt`;
fs.writeFileSync(f, out.join("\n") + "\n"); console.log(`=> ${f} (${out.length - 1} lines)`);
