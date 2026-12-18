// Pokémon anime episodes that characters first appear in (the Pokémon Wiki's "debut" field, via fandom-game-debuts.mjs pokemon =>
// _data/sweeps/pokemon-missing-works.json) but that have no item: their CREATE on the model of the existing episode items
// (EP001 Q7208759, EP002 Q17636918): P31 anime television series episode, P179 the Pokémon anime with P1545 the episode's
// overall number, P577 the first Japanese airing, P495 Japan, P364 Japanese, P8345 the franchise, P4845 the Bulbapedia ID, P6262
// the Pokémon Wiki page; labels en (the page title without its code), ja and de from the page's box. Sourced to the episode's
// page. The debuts follow in a POST batch with ID:P6262:… placeholders (resolve-id.mjs after the import).
// Bulbapedia's codes: the original series as EP + the overall number (the wiki's TB and GS), AG for the wiki's RS, JN for PJ.
//   node pokemon-episodes.mjs <n (the PRE/POST index)> [more]   (more: a later run, without what an earlier batch already holds)
import "./ua.mjs"; import fs from "node:fs"; import { sparql } from "./wd.mjs";
const N = process.argv[2]; if (!/^\d$/.test(N || "")) throw new Error("PRE/POST index?");
const EP = "Q102364578", ANIME = "Q846649", JAPAN = "Q17", JA = "Q5287", FR = "Q864";   // from Q7208759 / Q17636918, 2026-12-03
const sleep = ms => new Promise(r => setTimeout(r, ms)), H = { "User-Agent": "wordlists-analysis/1.0 (research script)" };
const miss = JSON.parse(fs.readFileSync(new URL("../_data/sweeps/pokemon-missing-works.json", import.meta.url), "utf8")).filter(m => /^(?!MS)[A-Z]{2}\d{3}: /.test(m.work));
const titles = [...new Set(miss.map(m => m.work))], P = {};
for (let k = 0; k < titles.length; k += 50) { const j = await (await fetch(`https://pokemon.fandom.com/api.php?action=query&redirects=1&prop=revisions&rvprop=content&rvslots=main&format=json&titles=${encodeURIComponent(titles.slice(k, k + 50).join("|"))}`, { headers: H })).json();
  const red = Object.fromEntries([...(j.query.normalized || []), ...(j.query.redirects || [])].map(r => [r.from, r.to]));
  const pages = Object.fromEntries(Object.values(j.query.pages).map(p => [p.title, p.revisions?.[0]?.slots?.main?.["*"] || ""]));
  for (const t of titles.slice(k, k + 50)) { let x = t; for (let i = 0; red[x] && i < 4; i++) x = red[x]; P[t] = { page: x, w: pages[x] || "" }; } await sleep(400); }
const field = (w, f) => (w.match(new RegExp(`^\\s*\\|\\s*${f}[ \\t]*=[ \\t]*(.+)$`, "m")) || [])[1]?.trim() || "";
const plain = s => s.replace(/\{\{Ruby\|([^|}]+)\|[^}]*\}\}/gi, "$1").replace(/\[\[(?:[^|\]]*\|)?([^\]]*)\]\]/g, "$1").replace(/'''?/g, "").replace(/<[^>]+>/g, "").trim();
// {{MDY|4|1|1997}} or "February 11, 1999": the first date in the field (the original airing)
const MON = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"];
const mdy = s => { const m = s.match(/\{\{MDY\|(\d+)\|(\d+)\|(\d{4})\}\}/); if (m) return `${m[3]}-${m[1].padStart(2, "0")}-${m[2].padStart(2, "0")}`;
  const t = s.match(/\b([A-Z][a-z]+) (\d{1,2}), (\d{4})\b/); const mo = t && MON.indexOf(t[1].toLowerCase()) + 1; return mo ? `${t[3]}-${String(mo).padStart(2, "0")}-${t[2].padStart(2, "0")}` : null; };
// episodes a batch not yet imported creates already (root, checking/, importing/): not again
const QS = new URL("../_data/QuickStatements/", import.meta.url), queued = new Set();
for (const d of ["", "checking/", "importing/"]) for (const f of fs.readdirSync(new URL(d, QS)).filter(f => f.endsWith(".txt")))
  for (const m of fs.readFileSync(new URL(d + f, QS), "utf8").matchAll(/^LAST\|P6262\|"pokemon:(.+)"$/gm)) queued.add(m[1].replace(/_/g, " "));
const bulba = (code, num) => { const [, s, n] = code.match(/^([A-Z]{2})(\d{3})$/); return s === "TB" || s === "GS" ? "EP" + String(+num).padStart(3, "0") : ({ RS: "AG", PJ: "JN" }[s] || s) + n; };
const eps = {}, skip = [];
for (const t of titles) { const p = P[t]; if (!p.w) { skip.push(`${t}: no page`); continue; }
  const code = t.slice(0, 5), num = field(p.w, "num").replace(/^0+/, ""), date = mdy(field(p.w, "ja_air"));
  if (!num || !date) { skip.push(`${t}: no number or date`); continue; }
  eps[t] = { page: p.page, en: t.slice(7), ja: plain(field(p.w, "ja_title")), de: plain(field(p.w, "de_title")), num, date, bp: bulba(code, num) }; }
// the Bulbapedia code, checked: the two wikis count apart (the Pokémon Wiki's TB085 "Poké Ball Peril" is Bulbapedia's EP083), so
// the code is taken only where Bulbapedia's page under it aired on the same Japanese date: its title's redirect first, else the
// derived code and its neighbours (±4); none => no P4845
const BMON = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
// (Bulbapedia sometimes answers a script with an HTML challenge page: retry, and with no JSON at all the code stays out)
const bget = async ts => { let j = {}; for (let a = 0; a < 4; a++) { const t = await (await fetch(`https://bulbapedia.bulbagarden.net/w/api.php?action=query&redirects=1&prop=revisions&rvprop=content&rvslots=main&format=json&titles=${encodeURIComponent(ts.join("|"))}`, { headers: H })).text();
    if (t.startsWith("{")) { j = JSON.parse(t); break; } await sleep(8000 * (a + 1)); } await sleep(1500);
  const red = Object.fromEntries((j.query?.redirects || []).map(r => [r.from, r.to])), pg = Object.fromEntries(Object.values(j.query?.pages || {}).map(p => [p.title, p.revisions?.[0]?.slots?.main?.["*"] || ""]));
  return Object.fromEntries(ts.map(t => { const x = red[t] || t, w = pg[x] || "", b = (w.match(/broadcast_jp=([^|\n]*)/) || [])[1] || "", d = b.match(/(\w+) (\d+), (\d{4})/);
    return [t, { code: /^[A-Z]{2}\d{3}$/.test(x) ? x : null, date: d && `${d[3]}-${String(BMON.indexOf(d[1]) + 1).padStart(2, "0")}-${d[2].padStart(2, "0")}` }]; })); };
for (const e of Object.values(eps)) { const byTitle = (await bget([e.en]))[e.en];
  if (byTitle.code && byTitle.date === e.date) { e.bp = byTitle.code; continue; }
  const [, s, n] = e.bp.match(/^([A-Z]{2})(\d{3})$/), near = [0, -1, 1, -2, 2, -3, 3, -4, 4].map(d => s + String(+n + d).padStart(3, "0")).filter(c => !/-/.test(c) && +c.slice(2) > 0);
  const got = await bget(near), hit = near.find(c => got[c].date === e.date); e.bp = hit || null; }
// those that exist after all, by their Bulbapedia ID
const have = {}; const bps = Object.values(eps).map(e => e.bp).filter(Boolean);
for (const b of await sparql(`SELECT ?v ?i WHERE { VALUES ?v { ${bps.map(v => JSON.stringify(v)).join(" ")} } ?i wdt:P4845 ?v }`, { fresh: true })) have[b.v] = b.i.split("/").pop();
const T = new Date().toLocaleDateString("sv-SE"), C = ["Pokémon: the anime episodes its characters first appear in"], D = ["Pokémon: the anime episode each character first appeared in, as the Pokémon Wiki states it"];
const url = p => `"https://pokemon.fandom.com/wiki/${encodeURI(p.replace(/ /g, "_"))}"`;
for (const e of Object.values(eps)) { if (have[e.bp] || queued.has(e.page)) continue; const ref = `|S854|${url(e.page)}|S813|+${T}T00:00:00Z/11`;
  C.push("CREATE", `LAST|Len|"${e.en}"`, `LAST|Den|"episode of the Pokémon anime series"`);
  if (e.de) C.push(`LAST|Lde|"${e.de}"`, `LAST|Dde|"Folge von Pokémon"`);
  if (e.ja) C.push(`LAST|Lja|"${e.ja}"`);
  C.push(`LAST|P31|${EP}${ref}`, `LAST|P179|${ANIME}|P1545|"${e.num}"${ref}`, `LAST|P577|+${e.date}T00:00:00Z/11|P291|${JAPAN}${ref}`, `LAST|P495|${JAPAN}`, `LAST|P364|${JA}`, `LAST|P8345|${FR}`,
    ...(e.bp ? [`LAST|P4845|"${e.bp}"`] : []), `LAST|P6262|"pokemon:${e.page.replace(/ /g, "_")}"`); }
for (const m of miss) { const e = eps[m.work]; if (!e || (process.argv[3] === "more" && (have[e.bp] || queued.has(e.page)))) continue;   // "more": only the debuts of this run's new episodes
  const w = have[e.bp] || `ID:P6262:pokemon:${e.page.replace(/ /g, "_")}`;
  D.push(`${m.q}|P4584|${w}|S854|${url(m.page)}|S813|+${T}T00:00:00Z/11`); }
fs.writeFileSync(new URL(`../_data/QuickStatements/backlog/${T}_pokemon-episodes-create_PRE${N}.txt`, import.meta.url), C.join("\n") + "\n");
fs.writeFileSync(new URL(`../_data/QuickStatements/backlog/${T}_POST${N}_pokemon-episode-debuts.txt`, import.meta.url), D.join("\n") + "\n");
console.log("episodes", Object.keys(eps).length, "| existing", Object.keys(have).length, "| CREATE", C.filter(l => l === "CREATE").length, "| debuts", D.length - 1, "| skipped", skip.length, skip.join("; "));
for (const e of Object.values(eps)) console.log(" ", e.bp, e.num, e.date, "|", e.en, "|", e.de || "-", "|", e.ja || "-");
