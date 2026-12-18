// Dub roles (P725 + P453 + P407 en/de) that sit on a work or season move to one dubbing item per series and language, the
// model Xezbeth uses (Q132174412; per season is too granular, 2026-12-17): label = the series' label, "English dubbing of the …",
// P31 dubbing class, P629 series, P407 language, P1476 title, the cast without the P407 qualifier; the series points to it with
// P747. An existing dubbing item for the series and language is reused. The statements are found
// by their reference URL prefix and removed by statement ID, so a role someone else added stays.
//   node dub-move.mjs <url prefix> [<url prefix> …] --out <basename in backlog/>   => <base>-create_PRE1.txt, POST1_<base>.txt
//   node dub-move.mjs --from-batch <file> --out <base>: the roles are not on Wikidata yet but in a batch of season / work lines
//   (crunchyroll-dub-refs.mjs: work|P725|actor|P453|character|P407|lang|S854|url|S813|date); nothing to remove then
import "./ua.mjs"; import fs from "node:fs"; import { sparql } from "./wd.mjs";
const args = process.argv.slice(2), base = args[args.indexOf("--out") + 1], fromF = args.includes("--from-batch") ? args[args.indexOf("--from-batch") + 1] : null;
const pre = args.filter((a, i) => !a.startsWith("--") && !["--out", "--from-batch"].includes(args[i - 1]));
const q = x => x.split("/").pop(), T = new Date().toLocaleDateString("sv-SE");
const LANG = { Q1860: ["en", "English", "englische"], Q188: ["de", "German", "deutsche"] };
const W = "http://www.wikidata.org/entity/";
const rows = fromF ? fs.readFileSync(fromF, "utf8").split("\n").filter(l => /^Q\d+\|P725\|/.test(l)).map(l => { const f = l.split("|"), g = k => f[f.indexOf(k) + 1];
    return { w: W + f[0], st: null, a: W + f[2], c: W + g("P453"), lang: W + g("P407"), u: JSON.parse(g("S854")), t: g("S813")?.slice(1, 11) }; })
  : await sparql(`SELECT ?w ?st ?a ?c ?lang ?u ?t ?cls WHERE { ?w p:P725 ?st . ?st ps:P725 ?a ; pq:P407 ?lang ; pq:P453 ?c ; prov:wasDerivedFrom ?r . ?r pr:P854 ?u .
  OPTIONAL { ?r pr:P813 ?t } FILTER(${pre.map(p => `STRSTARTS(STR(?u), ${JSON.stringify(p)})`).join(" || ")}) VALUES ?lang { wd:Q1860 wd:Q188 }
  BIND(IF(EXISTS { ?w wdt:P31/wdt:P279* wd:Q11424 }, "film", "tv") AS ?cls) }`, { fresh: true });
if (fromF) { const film = new Set((await sparql(`SELECT ?w WHERE { VALUES ?w { ${[...new Set(rows.map(b => "wd:" + q(b.w)))].join(" ")} } ?w wdt:P31/wdt:P279* wd:Q11424 }`)).map(b => q(b.w)));
  for (const b of rows) b.cls = film.has(q(b.w)) ? "film" : "tv"; }
// a season's dub goes to its series' dubbing item
const seasons = [...new Set(rows.map(b => q(b.w)))], ser = {};
for (const b of await sparql(`SELECT ?w ?s WHERE { VALUES ?w { ${seasons.map(w => "wd:" + w).join(" ")} } ?w wdt:P179 ?s . ?s wdt:P31/wdt:P279* wd:Q5398426 }`)) ser[q(b.w)] = q(b.s);
for (const b of rows) b.series = ser[q(b.w)] || q(b.w);
const works = [...new Set(rows.map(b => b.series))], lab = {}, have = {};
for (const b of await sparql(`SELECT ?w ?lang ?d WHERE { VALUES ?w { ${works.map(w => "wd:" + w).join(" ")} } ?d wdt:P629 ?w ; wdt:P407 ?lang ; wdt:P31 ?cls . ?cls wdt:P31 wd:Q139070642 }`, { fresh: true })) (have[q(b.w) + "|" + q(b.lang)] ||= []).push(q(b.d));
// a dubbing item without P407 still says its language in the description (Kaguya-sama's Q135422290 made a CREATE fail, 2026-12-18)
for (const b of await sparql(`SELECT ?w ?d ?t WHERE { VALUES ?w { ${works.map(w => "wd:" + w).join(" ")} } ?d wdt:P629 ?w ; wdt:P31 ?cls ; schema:description ?t . ?cls wdt:P31 wd:Q139070642 FILTER(LANG(?t) = "en") FILTER NOT EXISTS { ?d wdt:P407 ?x } }`, { fresh: true }))
  for (const [lq, [, en]] of Object.entries(LANG)) if (b.t.startsWith(en + " ")) { (have[q(b.w) + "|" + lq] ||= []).push(q(b.d)); console.log(`${q(b.d)}: no P407, taken as ${en} by its description`); }
for (const L of ["en", "de"]) for (const b of await sparql(`SELECT ?w ?l WHERE { VALUES ?w { ${works.map(w => "wd:" + w).join(" ")} } ?w rdfs:label ?l FILTER(LANG(?l) = "${L}") }`)) (lab[q(b.w)] ||= {})[L] = b.l;
// removal by value is what QuickStatements surely supports; it is exact where the work has one P725 statement for the actor
const onDub = new Set(); const dubs = Object.values(have).flat();
if (dubs.length) for (const b of await sparql(`SELECT ?d ?a ?c WHERE { VALUES ?d { ${dubs.map(d => "wd:" + d).join(" ")} } ?d p:P725 ?x . ?x ps:P725 ?a ; pq:P453 ?c }`, { fresh: true })) onDub.add(q(b.d) + q(b.a) + q(b.c));
const cnt = {}; for (const b of await sparql(`SELECT ?w ?a (COUNT(?x) AS ?n) WHERE { VALUES ?w { ${seasons.map(w => "wd:" + w).join(" ")} } ?w p:P725 ?x . ?x ps:P725 ?a } GROUP BY ?w ?a`)) cnt[q(b.w) + "|" + q(b.a)] = +b.n;
const groups = {}; for (const b of rows) (groups[`${b.series}|${q(b.lang)}`] ||= []).push(b);
const P = [fromF ? "Anime dubs: dubbing items for English and German casts from the licensors' cast announcements" : "Anime dubs: dubbing items for English and German casts, moved from the seasons and films"],
  O = [fromF ? "Anime dubs: English and German dub casts on the dubbing items, from the licensors' cast announcements" : "Anime dubs: seasons and films point to their dubbing items; the dub roles leave the original work"];
for (const [k, g] of Object.entries(groups)) {
  const [w, lq] = k.split("|"), [lc, en, de] = LANG[lq], l = lab[w] || {}, film = g[0].cls === "film";
  if (!l.en) { console.log(`${w}: no en label, skipped`); continue; }
  const dEn = `${en} dubbing of ${/^The /.test(l.en) ? "" : "the "}${l.en} anime ${film ? "film" : "television series"}`, dDe = `${de} Synchronfassung ${film ? "des Anime-Films" : "der Anime-Fernsehserie"} ${l.de || l.en}`;
  const old = have[k]; if (old?.length > 1) { console.log(`${w} ${lc}: several dubbing items ${old.join(" ")}, skipped`); continue; }
  const S = old ? old[0] : "LAST", R = old ? O : P;
  if (!old) P.push("CREATE", `LAST|Len|"${l.en}"`, `LAST|Den|"${dEn}"`, ...(l.de ? [`LAST|Lde|"${l.de}"`] : []), `LAST|Dde|"${dDe}"`,
    `LAST|P31|${film ? "Q113240837" : "Q104226530"}`, `LAST|P629|${w}`, `LAST|P407|${lq}`, `LAST|P1476|${lc}:"${(lc === "de" && l.de) || l.en}"`);
  const seen = new Set();
  // one line per source: a role named in two seasons' stories keeps both references
  for (const b of g) { const key = q(b.a) + q(b.c) + b.u; if (seen.has(key) || (old && onDub.has(old[0] + q(b.a) + q(b.c)))) continue; seen.add(key);
    // the season the source is about, as the part of the series the role is attested for (P518, as on other series dubs)
    R.push(`${S}|P725|${q(b.a)}|P453|${q(b.c)}${q(b.w) !== b.series ? "|P518|" + q(b.w) : ""}|S854|"${b.u}"|S813|+${(b.t || T).slice(0, 10)}T00:00:00Z/11`); }
  // no P449: a story names the platform of one season, while P449 on a series dub means where the whole dub first aired
  // (Funimation for several of these); the language on P747 as about a quarter of dub links carry it
  O.push(`${w}|P747|${old ? old[0] : "DESC:" + dEn}|P407|${lq}`);
  if (!fromF) for (const [st, b] of new Map(g.map(b => [q(b.st), b]))) { const k2 = q(b.w) + "|" + q(b.a); if (cnt[k2] === 1) O.push(`-${q(b.w)}|P725|${q(b.a)}`); else console.log(`${k2}: ${cnt[k2]} P725 statements, removal by hand (${st})`); }
  console.log(`${w} ${lc}${old ? " (existing " + old[0] + ")" : ""}: ${seen.size} role lines, ${new Set(g.map(b => b.st)).size} statements`);
}
fs.writeFileSync(`../_data/QuickStatements/backlog/${T}_${base}-create_PRE1.txt`, P.join("\n") + "\n");
fs.writeFileSync(`../_data/QuickStatements/backlog/POST1_${T}_${base}.txt`, O.join("\n") + "\n");
console.log(`=> ${P.filter(x => x === "CREATE").length} dubbing items, ${O.length - 1} POST lines`);
