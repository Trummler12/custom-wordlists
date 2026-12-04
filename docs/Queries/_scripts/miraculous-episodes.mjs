// Miraculous: Tales of Ladybug & Cat Noir's episodes from the fan wiki's {{Infobox episode}} (Trummler, 2026-12-03: complete the
// episode families), on the model of the one item already there (Stormy Weather, Q139762044): P31 television series episode, P179
// the series with P1545 the overall number, P4908 the season with P1545 the number in it (both the wiki's production order, the
// one its boxes and Wikidata's item use; specials have their slot, "26 (Special)"), P577 the first airing worldwide and the French one, each with P291, P1476 the en and fr
// title. Labels en (page title, "(episode)" off), fr (the French wiki's page via the interlanguage link, "(Épisode)" off), de
// (the German wiki's box |Name). P57 / P58 only for the three crew items that are certainly them (Astruc; Lenoir and Thibaudeau
// carry the wiki's P6262); the other names have bare same-name items or none. Only aired episodes (an airdate in the box).
// Existing items (by P6262 or en label within the series) get what they lack. PRE: CREATE; POST: P155 / P156 by overall number.
//   node miraculous-episodes.mjs <n (the PRE/POST index)>
import "./ua.mjs"; import fs from "node:fs"; import { sparql } from "./wd.mjs";
const N = process.argv[2]; if (!/^\d$/.test(N || "")) throw new Error("PRE/POST index?");
const SERIES = "Q6470744", FRANCHISE = "Q116850872", EP = "Q21191270";
const SEASON = { 1: "Q41669439", 2: "Q41669294", 3: "Q59159483", 4: "Q101061569", 5: "Q112279273", 6: "Q136350915", 7: "Q141271836" };
const PEOPLE = { "Thomas Astruc": "Q67684042", "Fred Lenoir": "Q72750059", "Sébastien Thibaudeau": "Q72749719" };
const COUNTRY = { France: "Q142", TFOU: "Q142", "South Korea": "Q884", Korea: "Q884", Canada: "Q16", Switzerland: "Q39", Switzerlandl: "Q39", Spain: "Q29",
  Portugal: "Q45", Brazil: "Q155", USA: "Q30", Ukraine: "Q212", Germany: "Q183" };
const H = { "User-Agent": "wordlists-analysis/1.0 (research script)" }, sleep = ms => new Promise(r => setTimeout(r, ms));
const api = async (lang, q) => { for (let a = 0; ; a++) { try { return await (await fetch(`https://miraculousladybug.fandom.com${lang ? "/" + lang : ""}/api.php?format=json&${q}`, { headers: H, signal: AbortSignal.timeout(60000) })).json(); } catch (e) { if (a >= 4) throw e; await sleep(4000 * (a + 1)); } } };
const pages = async (lang, titles, extra = "") => { const P = {};
  for (let k = 0; k < titles.length; k += 20) { let cc = "";
    do { const j = await api(lang, `action=query&redirects=1&prop=revisions${extra}&rvprop=content&rvslots=main&titles=${encodeURIComponent(titles.slice(k, k + 20).join("|"))}${cc}`);
      const back = Object.fromEntries((j.query.redirects || []).map(r => [r.to, r.from]));
      for (const p of Object.values(j.query.pages)) { const e = P[back[p.title] || p.title] ||= { title: p.title }; if (p.revisions) e.w = p.revisions[0].slots.main["*"]; for (const l of p.langlinks || []) e[l.lang] = l["*"]; }
      cc = j.continue ? "&" + new URLSearchParams(j.continue) : ""; } while (cc); await sleep(300); }
  return P; };
// the box: from "{{Infobox episode" to the "}}" that closes it; a field runs on over the lines of a bulleted list
const box = (w, name) => { const i = w.search(new RegExp(`\\{\\{${name}`, "i")); if (i < 0) return null; let d = 0, j = i;
  for (; j < w.length; j++) { if (w.startsWith("{{", j)) { d++; j++; } else if (w.startsWith("}}", j)) { d--; j++; if (!d) break; } }
  const f = {}; let k = null; for (const l of w.slice(i, j - 1).split("\n").slice(1)) { const m = l.match(/^\|\s*([^=]+?)\s*=(.*)$/); if (m) f[k = m[1].toLowerCase()] = m[2].trim(); else if (k) f[k] += "\n" + l; }
  return f; };
const noRef = s => (s || "").replace(/<ref[^>]*\/>|<ref[\s\S]*?<\/ref>/g, "");
const names = s => noRef(s).split(/\n|<br\s*\/?>|,/).map(x => x.replace(/^\*+/, "").replace(/\[\[(?:[^|\]]*\|)?([^\]]*)\]\]/g, "$1").trim()).filter(Boolean);
const MON = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const air = s => { const m = noRef(s).match(/([A-Z][a-z]+) (\d{1,2}), (\d{4})\s*\(([^:)]+)/); const mo = m && MON.indexOf(m[1]) + 1;
  return mo ? { date: `${m[3]}-${String(mo).padStart(2, "0")}-${m[2].padStart(2, "0")}`, country: COUNTRY[m[4].trim()] } : null; };
const strip = t => t.replace(/\s*\((episode|épisode|folge)\)\s*$/i, "").trim();

const TODAY = new Date().toLocaleDateString("sv-SE");
const titles = []; let cont = "";
do { const j = await api("", `action=query&list=embeddedin&eititle=Template:Infobox_episode&eilimit=500&einamespace=0${cont}`);
  titles.push(...j.query.embeddedin.map(m => m.title)); cont = j.continue ? "&" + new URLSearchParams(j.continue) : ""; } while (cont);
const EN = await pages("", titles, "|langlinks&lllimit=max");
const eps = [], skipped = [];
for (const [t, p] of Object.entries(EN)) { const f = box(p.w || "", "Infobox episode");
  const s = +f?.season, n = parseInt(f?.episode), o = parseInt(f?.overall);   // "26 (Special)": the special has its slot
  if (!f || !SEASON[s] || !n || !o) { skipped.push(`${t}: no season / number`); continue; }
  const g = air(f["global airdate"]), fr = air(f["french airdate"]), en = air(f["english airdate"]);
  eps.push({ t, s, n, o, en: strip(t), fr: p.fr && strip(p.fr), frPage: p.fr, dePage: p.de, first: g || en || fr, fra: fr,
    dir: names(f.director).map(x => PEOPLE[x]).filter(Boolean), wr: names(f.writer).map(x => PEOPLE[x]).filter(Boolean) }); }
// seasons 6 and 7: the English boxes have no airdates yet, the French ones do ("France : 16 avril 2025 (TF1+)", others in
// |interdiffusion); a date still to come does not count. Episodes with no airing in the past at all are left out
const FR = await pages("fr", eps.map(e => e.frPage).filter(Boolean));
const MOIS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
const PAYS = { France: "Q142", "Brésil": "Q155", "États-Unis": "Q30", Suisse: "Q39", Canada: "Q16", "Corée du Sud": "Q884", Espagne: "Q29", Allemagne: "Q183", Portugal: "Q45", Ukraine: "Q212", Belgique: "Q31", Italie: "Q38" };
const frAir = w => { const f = box(w || "", "Infobox épisode"); if (!f) return [];
  const out = []; for (const k of ["diffusion", "interdiffusion"]) { let country = null;
    for (const part of noRef(f[k]).replace(/(\d)(?:<sup>)?er(?:<\/sup>)?/g, "$1").split(/<br\s*\/?>|\n/)) {
      const c = part.match(/^\s*([^:\d(]+?)\s*:/); if (c) country = PAYS[c[1].trim()] || null;
      const m = part.match(/(\d{1,2}) (\S+) (\d{4})/); const mo = m && MOIS.indexOf(m[2].toLowerCase()) + 1;
      // "24 janvier 2025 (Brésil, Gloob)": the country inside the bracket
      const inBr = Object.keys(PAYS).find(p => part.includes("(" + p));
      if (mo) out.push({ date: `${m[3]}-${String(mo).padStart(2, "0")}-${m[1].padStart(2, "0")}`, country: (inBr && PAYS[inBr]) || (k === "diffusion" ? country || "Q142" : country), fr: true }); } }
  return out; };
for (const e of eps) { if (e.first) continue; const a = frAir(FR[e.frPage]?.w).filter(x => x.date <= TODAY).sort((x, y) => x.date.localeCompare(y.date));
  e.first = a[0]; e.fra = a.find(x => x.country === "Q142"); e.frSrc = true; }
for (const e of eps.filter(e => !e.first)) skipped.push(`${e.t}: not aired yet`);
eps.splice(0, eps.length, ...eps.filter(e => e.first));
// German names from the German wiki's boxes (the page title there is often the villain, not the episode)
const DE = await pages("de", eps.map(e => e.dePage).filter(Boolean));
for (const e of eps) { const f = e.dePage && box(DE[e.dePage]?.w || "", "Infobox Episode"); const nm = f && noRef(f.name).replace(/'''?/g, "").trim(); if (nm && !/[[{<]/.test(nm)) e.de = nm; }
eps.sort((a, b) => a.o - b.o);
const dupO = eps.filter((e, i) => eps.findIndex(x => x.o === e.o) !== i); if (dupO.length) throw new Error("overall twice: " + dupO.map(e => e.t));
// what is on Wikidata already
const have = await sparql(`SELECT ?i ?l ?id ?n ?fr ?de WHERE { ?i wdt:P179 wd:${SERIES} ; wdt:P31 wd:${EP} . OPTIONAL { ?i rdfs:label ?l FILTER(LANG(?l) = "en") }
  OPTIONAL { ?i wdt:P6262 ?id } OPTIONAL { ?i p:P179 [ ps:P179 wd:${SERIES} ; pq:P1545 ?n ] } OPTIONAL { ?i rdfs:label ?fr FILTER(LANG(?fr) = "fr") } OPTIONAL { ?i rdfs:label ?de FILTER(LANG(?de) = "de") } }`, { fresh: true });
const id = t => "miraculousladybug:" + t.replace(/ /g, "_");
const T = new Date().toLocaleDateString("sv-SE"), STAMP = `|S813|+${T}T00:00:00Z/11`, url = (l, t) => `"https://miraculousladybug.fandom.com${l ? "/" + l : ""}/wiki/${encodeURIComponent(t.replace(/ /g, "_"))}"`;
const twin = (k) => { const c = {}; for (const e of eps) if (e[k]) c[e[k]] = (c[e[k]] || 0) + 1; return v => c[v] > 1; };
const twEn = twin("en"), twFr = twin("fr"), twDe = twin("de");
const D = { en: n => `episode ${n ? n + " " : ""}of Miraculous: Tales of Ladybug and Cat Noir`, fr: n => `épisode ${n ? n + " " : ""}de Miraculous : Les Aventures de Ladybug et Chat Noir`,
  de: n => `Folge ${n ? n + " " : ""}von Miraculous – Geschichten von Ladybug und Cat Noir` };
const C = [`Miraculous: Tales of Ladybug & Cat Noir: its ${eps.length} aired episodes, with season, numbers, first airings and titles in English, French and German`];
const U = [];   // existing items: what they lack
const stmts = (S, e) => { const R = `|S854|${url("", e.t)}${STAMP}`;
  const out = [`${S}|P31|${EP}${R}`, `${S}|P179|${SERIES}|P1545|"${e.o}"${R}`, `${S}|P4908|${SEASON[e.s]}|P1545|"${e.n}"${R}`, `${S}|P495|Q142${R}`, `${S}|P364|Q150${R}`, `${S}|P8345|${FRANCHISE}`];
  const RA = e.frSrc ? `|S854|${url("fr", e.frPage)}${STAMP}` : R;
  for (const a of [e.first, e.fra].filter((a, i, A) => a && (i === 0 || a.date !== A[0].date))) out.push(`${S}|P577|+${a.date}T00:00:00Z/11${a.country ? `|P291|${a.country}` : ""}${RA}`);
  out.push(`${S}|P1476|en:"${e.en}"${R}`); if (e.fr) out.push(`${S}|P1476|fr:"${e.fr}"|S854|${url("fr", e.frPage)}${STAMP}`);
  for (const q of new Set(e.dir)) out.push(`${S}|P57|${q}${R}`); for (const q of new Set(e.wr)) out.push(`${S}|P58|${q}${R}`);
  out.push(`${S}|P6262|"${id(e.t)}"`); return out; };
let created = 0, updated = 0;
for (const e of eps) {
  const old = have.find(h => h.id === id(e.t)) || have.find(h => h.l === e.en);
  if (old) { updated++; const q = old.i;
    if (!have.some(h => h.i === q && h.n)) U.push(`${q}|P179|${SERIES}|P1545|"${e.o}"|S854|${url("", e.t)}${STAMP}`);
    if (!have.some(h => h.i === q && h.id)) U.push(`${q}|P6262|"${id(e.t)}"`);
    if (e.fr && !old.fr) U.push(`${q}|Lfr|"${e.fr}"`, `${q}|Dfr|"${D.fr(twFr(e.fr) ? e.o : 0)}"`);
    if (e.de && !old.de) U.push(`${q}|Lde|"${e.de}"`);
    continue; }
  created++; C.push("CREATE", `LAST|Len|"${e.en}"`, `LAST|Den|"${D.en(twEn(e.en) ? e.o : 0)}"`);
  if (e.fr) C.push(`LAST|Lfr|"${e.fr}"`, `LAST|Dfr|"${D.fr(twFr(e.fr) ? e.o : 0)}"`);
  if (e.de) C.push(`LAST|Lde|"${e.de}"`, `LAST|Dde|"${D.de(twDe(e.de) ? e.o : 0)}"`);
  C.push(...stmts("LAST", e)); }
// order by overall number: previous / next as wiki-ID placeholders
const P2 = ["Miraculous: Tales of Ladybug & Cat Noir: each episode's previous and next one"];
const ref = q => have.find(h => h.id === id(q.t) || h.l === q.en)?.i || `ID:P6262:${id(q.t)}`;
for (let k = 0; k < eps.length; k++) { const e = eps[k], R = `|S854|${url("", e.t)}${STAMP}`;
  if (eps[k - 1]?.o === e.o - 1) P2.push(`${ref(e)}|P155|${ref(eps[k - 1])}${R}`);
  if (eps[k + 1]?.o === e.o + 1) P2.push(`${ref(e)}|P156|${ref(eps[k + 1])}${R}`); }
const DIR = new URL("../_data/QuickStatements/backlog/", import.meta.url);
fs.writeFileSync(new URL(`${T}_miraculous-episodes-create_PRE${N}.txt`, DIR), C.join("\n") + "\n");
if (U.length) fs.writeFileSync(new URL(`${T}_miraculous-episodes-existing.txt`, DIR), ["Miraculous: Tales of Ladybug & Cat Noir: overall number, wiki page and French / German names for its episodes already here", ...U].join("\n") + "\n");
fs.writeFileSync(new URL(`${T}_POST${N}_miraculous-episodes-order.txt`, DIR), P2.join("\n") + "\n");
console.log("aired", eps.length, "| create", created, "| existing", updated, "| fr", eps.filter(e => e.fr).length, "| de", eps.filter(e => e.de).length,
  "| twins en/fr/de", eps.filter(e => twEn(e.en)).length, eps.filter(e => e.fr && twFr(e.fr)).length, eps.filter(e => e.de && twDe(e.de)).length,
  "\nno country:", eps.filter(e => e.first && !e.first.country).map(e => e.t).join("; "), "\nskipped:\n" + skipped.join("\n"));
