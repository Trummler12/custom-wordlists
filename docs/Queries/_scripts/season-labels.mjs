// Backup task (Trummler, 2026-12-07): season items' labels in one form per language, the most used written one (seasons have
// no official names). de: "<the series' de label> Staffel <n>" ("Attack on Titan Staffel 4" in news headlines and Filmstarts; the
// slash "Desperate Housewives/Staffel 5" is dewiki's article-title habit that most de season labels copied). Reads the seasons
// (television series season, anime television series season) with their series (P179 + P1545), counts the forms, and writes
// the de labels that differ (and a de description where none is set) to labels/. en is only counted: its written form is not
// checked yet.
//   node season-labels.mjs [--dry]
import "./ua.mjs"; import fs from "node:fs"; import { sparql } from "./wd.mjs";
const dry = process.argv.includes("--dry"), T = new Date().toLocaleDateString("sv-SE");
// in two steps (all in one query times out): the seasons with series and number, then the labels in slices
const base = [];
for (const cls of ["Q3464665", "Q100269041"]) base.push(...await sparql(`SELECT ?s ?n ?ser WHERE { ?s wdt:P31 wd:${cls} ; p:P179 [ ps:P179 ?ser ; pq:P1545 ?n ] }`, { fresh: true }));
const lab = {}, ids = [...new Set(base.flatMap(b => [b.s, b.ser]))];
for (let k = 0; k < ids.length; k += 150) for (const b of await sparql(`SELECT ?i ?de ?en ?dde WHERE { VALUES ?i { ${ids.slice(k, k + 150).map(u => "wd:" + u.split("/").pop()).join(" ")} }
    OPTIONAL { ?i rdfs:label ?de FILTER(LANG(?de) = "de") } OPTIONAL { ?i rdfs:label ?en FILTER(LANG(?en) = "en") } OPTIONAL { ?i schema:description ?dde FILTER(LANG(?dde) = "de") } }`, { fresh: true }))
  lab[b.i] = b;
const rows = base.map(b => ({ ...b, sde: lab[b.ser]?.de, sen: lab[b.ser]?.en, lde: lab[b.s]?.de, len: lab[b.s]?.en, dde: lab[b.s]?.dde }));
// one row per season (a season in two series, or with two numbers, is left)
const by = {}; for (const b of rows) (by[b.s.split("/").pop()] ||= []).push(b);
const form = (l, ser, n, word) => { if (!l) return "none"; if (!ser) return "series without label";
  const L = l.replace(String(n), "N"), S = ser;
  for (const [k, v] of Object.entries({ plain: `${S} ${word} N`, slash: `${S}/${word} N`, comma: `${S}, ${word} N`, dash: `${S} – ${word} N`, hyphen: `${S} - ${word} N`, bracket: `${S} (${word} N)`, colon: `${S}: ${word} N` }))
    if (L.toLowerCase() === v.toLowerCase()) return k;
  return "other"; };
const count = { de: {}, en: {} }, L = ["Seasons: German labels in the form most used in writing, \"<series> Staffel <n>\""], ex = {}, R = ["Seasons: German labels in the form most used in writing, \"<series> Staffel <n>\", instead of dewiki's article-title form \"<series>/Staffel <n>\""];
let skipped = 0;
for (const [q, bs] of Object.entries(by)) { const b = bs[0];
  if (new Set(bs.map(x => x.ser + "|" + x.n)).size > 1) { skipped++; continue; }
  const n = b.n, fd = form(b.lde, b.sde, n, "Staffel"), fe = form(b.len, b.sen, n, "season");
  count.de[fd] = (count.de[fd] || 0) + 1; count.en[fe] = (count.en[fe] || 0) + 1; (ex[fd] ||= []).push(b.lde);
  if (!/^\d+$/.test(n) || !b.sde) continue;
  // a "series" that is itself a season ("Die fantastische Welt von Gumball/Staffel 7", "Tower of God/Staffel 1"): a modelling
  // error on that item, no label to build on (Trummler, 2026-12-08)
  if (/Staffel \d|[Ss]eason \d/.test(b.sde)) continue;
  // only the forms that are this one with other punctuation, and no label at all; "other" (own titles, "Tatort 2019") stays
  if (!["slash", "comma", "dash", "hyphen", "bracket", "colon", "none"].includes(fd)) continue;
  // no label yet: an addition (L); another punctuation: a relabel of a form about 19,400 seasons share, held for a decision (R)
  // (a relabel keeps the old form as alias, so search still finds "Smallville/Staffel 6")
  const X = fd === "none" ? L : R; X.push(`${q}|Lde|"${b.sde} Staffel ${n}"`); if (fd !== "none") X.push(`${q}|Ade|"${b.lde}"`);
  if (!b.dde) X.push(`${q}|Dde|"Staffel ${n} der Fernsehserie ${b.sde}"`); }
console.log("seasons", Object.keys(by).length, "| several series or numbers", skipped);
for (const lang of ["de", "en"]) console.log(lang, Object.entries(count[lang]).sort((a, b) => b[1] - a[1]).map(x => x.join(" ")).join(" | "));
console.log("de other, e.g.:", (ex.other || []).slice(0, 12).join(" ; "));
console.log("additions", L.length - 1, "| relabels", R.length - 1);
if (!dry) { fs.writeFileSync(new URL(`../_data/QuickStatements/labels/${T}_season-labels-de-new.txt`, import.meta.url), L.join("\n") + "\n");
  fs.writeFileSync(new URL(`../_data/QuickStatements/backlog/${T}_season-labels-de-relabel.txt`, import.meta.url), R.join("\n") + "\n"); console.log("written"); }
