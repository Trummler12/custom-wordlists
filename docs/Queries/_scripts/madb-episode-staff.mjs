// Episode staff from Japan's Media Arts Database (mediaarts-db.artmuseums.go.jp, SPARQL, no key): each TV episode record
// carries schema:contributor "[脚本]十川 誠志 ／ [絵コンテ]阿部 記之 ／ …" and schema:episodeNumber. Episodes match by number
// = series ordinal, checked against the ja label where there is one; the episode's own MADB ID (P7886) is added where missing.
// Persons by a ja label (with or without the space) that exactly one occupation-fitting human holds.
//   node madb-episode-staff.mjs "<MADB series C…>><series QID>" … [--dry]
import fs from "fs";
import "./ua.mjs";
import { sparql } from "./wd.mjs";
const DRY = process.argv.includes("--dry"), jobs = process.argv.slice(2).filter(a => !a.startsWith("--")).map(a => a.split(">"));
const madb = async q => { for (let i = 0; i < 5; i++) { try { const r = await fetch("https://mediaarts-db.artmuseums.go.jp/sparql", { method: "POST",
  headers: { "User-Agent": "wordlists-analysis/1.0 (User:Trummler12)", Accept: "application/sparql-results+json", "Content-Type": "application/x-www-form-urlencoded" }, body: "query=" + encodeURIComponent(q) });
  return (await r.json()).results.bindings.map(b => Object.fromEntries(Object.entries(b).map(([k, v]) => [k, v.value]))); } catch { await new Promise(r => setTimeout(r, 15000 * (i + 1))); } } throw new Error("MADB unreachable"); };
const ROLE = { "脚本": "P58", "シナリオ": "P58", "絵コンテ": "P3275", "演出": "P57", "作画監督": "P6942/Q779815", "総作画監督": "P6942/Q136445335" };
// names only, no links: mangaka and illustrators out (高橋陽一 of Captain Tsubasa, 村上勉), and anyone born before 1940 (鈴木伸一, 1933)
const OCC = "anim|director|screenwriter|storyboard|character design";
const normT = s => (s || "").normalize("NFKC").replace(/\[[^\]]*\]/g, "").replace(/[\s「」『』【】“”"'’!！?？・、。,.:：〜~\-ー―\/()（）]/g, "").toLowerCase();
const bi = s => { const a = [...s], r = []; for (let i = 0; i < a.length - 1; i++) r.push(a[i] + a[i + 1]); return r; };
const dice = (a, b) => { const x = bi(a), y = bi(b); if (!x.length || !y.length) return 0; const m = {}; for (const g of y) m[g] = (m[g] || 0) + 1;
  let n = 0; for (const g of x) if (m[g] > 0) { n++; m[g]--; } return 2 * n / (x.length + y.length); };
const esc = s =>s.replace(/\\/g, "\\\\").replace(/"/g, '\\"');
const today = new Date().toISOString().slice(0, 10);
const out = [], ids = [], missing = {}, jaL = [];
for (const [C, S] of jobs) {
  const recs = await madb(`PREFIX schema: <https://schema.org/> SELECT ?e ?id ?no ?name ?who ?d WHERE { ?e schema:isPartOf <https://mediaarts-db.artmuseums.go.jp/id/${C}> ;
    schema:identifier ?id . OPTIONAL { ?e schema:episodeNumber ?no } OPTIONAL { ?e schema:name ?name } OPTIONAL { ?e schema:contributor ?who } OPTIONAL { ?e schema:datePublished ?d } }`);
  // the title: "BLEACH 1 [死神になっちゃった日]" => the bracket; One Piece and Pokémon give it as a name of its own beside the
  // series name and its reading, which every episode shares ("ブルーの かれいなせいかつ!? ▼")
  const freq = {}; for (const b of recs) if (b.name) freq[b.name] = (freq[b.name] || 0) + 1;
  const nEp = new Set(recs.map(b => b.id)).size;
  const eps = {}; for (const b of recs) { const x = eps[b.id] ||= { id: b.id, no: (b.no || "").normalize("NFKC").replace(/^第\s*(\d+)\s*話$/, "$1"), // Sailor Moon: "第1話"
 d: b.d, who: b.who, title: null };
    if (!b.name) continue;
    // the outermost bracket at the end, after a number in any spelling ("BLEACH337 [", "357 BLEACH [", "Bleach #364 [")
    const s = b.name.trim(); let open = -1; if (s.endsWith("]")) for (let i = s.length - 1, d = 0; i >= 0; i--) { if (s[i] === "]") d++; else if (s[i] === "[" && --d === 0) { open = i; break; } }
    const m = open > 0 && /[\d一二ニ三四五六七八九十〇壱弐参]/.test(s.slice(0, open)) ? [null, s.slice(open + 1, -1)] : null;
    if (m) x.title = m[1]; else if (!x.title && freq[b.name] < Math.max(3, nEp / 20)) x.title = b.name.replace(/\s*▼\s*$/, ""); }
  // a season item as target (My Hero Academia numbers its episodes per season: P4908 + P1545)
  const wd = await sparql(`SELECT DISTINCT ?e ?o ?ja ?m ?pd ?dja WHERE { { ?e p:P179 [ ps:P179 wd:${S} ; pq:P1545 ?o ] } UNION { ?e p:P4908 [ ps:P4908 wd:${S} ; pq:P1545 ?o ] }
    UNION { ?e wdt:P179|wdt:P4908|wdt:P361 wd:${S} ; wdt:P577 [] FILTER NOT EXISTS { ?e p:P179|p:P4908 [ pq:P1545 [] ] } } OPTIONAL { ?e rdfs:label|skos:altLabel ?ja FILTER(LANG(?ja) = "ja") } OPTIONAL { ?e wdt:P7886 ?m }
    OPTIONAL { ?e wdt:P577 ?pd } OPTIONAL { ?e schema:description ?dja FILTER(LANG(?dja) = "ja") } }`, { fresh: true });
  const byNo = {}, jas = {}, hasM = {}, pub = {}, hasDja = new Set();
  for (const b of wd) { const q = b.e.split("/").pop(); if (b.o) (byNo[b.o] ||= new Set()).add(q); if (b.ja) (jas[q] ||= new Set()).add(normT(b.ja)); if (b.m) hasM[q] = b.m;
    if (b.pd) (pub[q] ||= new Set()).add(b.pd.slice(0, 10)); if (b.dja) hasDja.add(q); }
  // numbering check: the title where both sides have one, else the first broadcast date (Sailor Moon's episodes have no ja label)
  let both = 0, agree = 0; const pick = {}, ok = new Set();
  for (const x of Object.values(eps)) { const s = byNo[x.no]; if (!x.no || s?.size !== 1) continue; const q = [...s][0]; pick[x.id] = q;
    const t = x.title && jas[q] ? normT(x.title) : null, dOk = x.d && pub[q] ? pub[q].has(x.d.slice(0, 10)) : null; if (t === null && dOk === null) continue; both++;
    // typos on either side are common (MADB 槍佐木 for 檜佐木, Wikidata 場運と集結 for バウント集結): character bigram overlap
    if ((t !== null && [...jas[q]].some(j => j.includes(t) || t.includes(j) || dice(j, t) >= 0.5)) || dOk) { agree++; ok.add(x.id); }
    else { pick[x.id] = null; if (process.env.DBG) console.log("  differs", x.no, x.title, x.d, "<>", [...(jas[q] || [])].join(" ; "), [...(pub[q] || [])].join(" ")); } }
  const numOk = both >= 10 && agree / both >= 0.9;
  // numbers that don't fit (Pokémon counts per series in MADB, overall on Wikidata): the title alone, when one item holds it
  const byTitle = {}; for (const [q, s] of Object.entries(jas)) for (const t of s) (byTitle[t] ||= new Set()).add(q);
  for (const x of Object.values(eps)) if (!pick[x.id] && x.title) { const s = byTitle[normT(x.title)]; if (s?.size === 1) pick[x.id] = [...s][0]; }
  // still open (MADB counts on from the first season, Wikidata per season): the one item first broadcast that day, if its
  // title, where both have one, is no other
  const byDate = {}; for (const [q, s] of Object.entries(pub)) for (const d of s) (byDate[d] ||= new Set()).add(q);
  for (const x of Object.values(eps)) if (!pick[x.id] && x.d) { const s = byDate[x.d.slice(0, 10)]; if (s?.size !== 1) continue; const q = [...s][0];
    if (x.title && jas[q] && ![...jas[q]].some(j => dice(j, normT(x.title)) >= 0.5)) continue; pick[x.id] = q; ok.add(x.id); }
  const have = new Set(), qs = [...new Set(Object.values(pick).filter(Boolean))];
  for (let k = 0; k < qs.length; k += 200) for (const b of await sparql(`SELECT ?e ?p ?v ?r WHERE { VALUES ?e { ${qs.slice(k, k + 200).map(q => "wd:" + q).join(" ")} }
      VALUES (?p ?ps) { (p:P58 ps:P58) (p:P3275 ps:P3275) (p:P57 ps:P57) (p:P6942 ps:P6942) } ?e ?p ?st . ?st ?ps ?v OPTIONAL { ?st pq:P3831 ?r } }`))
    have.add(`${b.e.split("/").pop()}|${b.p.split("/").pop()}${b.r ? "/" + b.r.split("/").pop() : ""}|${b.v.split("/").pop()}`);
  // "[脚本]十川 誠志 ／ [絵コンテ]阿部 記之" => role, name (the bracket applies until the next one)
  const credits = x => { const r = []; let role = null; for (const part of (x.who || "").split(/\s*／\s*/)) { const m = part.match(/^\[([^\]]+)\](.*)$/); if (m) { role = m[1]; part !== m[0] || 0; }
    const name = (m ? m[2] : part).trim(); if (role && ROLE[role] && name) r.push({ p: ROLE[role], name }); } return r; };
  const names = [...new Set(Object.values(eps).flatMap(x => credits(x).map(c => c.name)))], byName = {};
  for (let k = 0; k < names.length; k += 30) { const vals = names.slice(k, k + 30).flatMap(n => [n, n.replace(/\s+/g, "")]).map(n => `"${esc(n)}"@ja`).join(" ");
    for (const b of await sparql(`SELECT DISTINCT ?h ?n WHERE { VALUES ?n { ${vals} } ?h rdfs:label|skos:altLabel ?n ; wdt:P31 wd:Q5 ; wdt:P106 ?o .
        ?o rdfs:label ?ol FILTER(LANG(?ol) = "en" && REGEX(?ol, "${OCC}"))
        OPTIONAL { ?h p:P569/psv:P569 [ wikibase:timeValue ?born ; wikibase:timePrecision ?pr ] FILTER(?pr >= 9) } FILTER(!BOUND(?born) || YEAR(?born) >= 1940) }`))
      (byName[b.n.replace(/\s+/g, "")] ||= new Set()).add(b.h.split("/").pop()); }
  let matched = 0, lines = 0, idl = 0; const unknown = {};
  // one record per item: reruns ("S1" remaster, "第Ｒ８４話") and MADB's own doubles (M49109/M49110) point at the same episode;
  // the one numbered as the item, with staff, lowest ID
  const ordOf = {}; for (const b of wd) ordOf[b.e.split("/").pop()] = b.o;
  const best = {}; const rank = x => [ordOf[pick[x.id]] === x.no ? 0 : 1, x.who ? 0 : 1, +x.id.slice(1)];
  for (const x of Object.values(eps)) { const E = pick[x.id]; if (!E || (!numOk && !ok.has(x.id) && !(x.title && jas[E]))) continue;
    const a = rank(x), b = best[E] && rank(best[E]); if (!b || (a[0] - b[0] || a[1] - b[1] || a[2] - b[2]) < 0) best[E] = x; }
  const sja = (await sparql(`SELECT ?l WHERE { wd:${S} rdfs:label ?l FILTER(LANG(?l) = "ja") }`))[0]?.l;
  for (const [E, x] of Object.entries(best)) {
    matched++;
    // no ja label on the item: MADB's title, where the match was confirmed (title or date) or the numbering holds
    // MADB spaces out some titles ("解 散 × パーティ"); Wikidata writes them closed up. Spaces between kana words stay.
    // Its readings sit in brackets ("雑魚[ザコ]"), and some whole titles are bracketed: both off
    const jt = x.title.replace(/^\[([^\]]*)\]$/, "$1").replace(/\[[^\]]*\]/g, "").replace(/\s+/g, " ").trim().replace(/\s*×\s*/g, "×").replace(/(?<=\p{Script=Han}) (?=\p{Script=Han})/gu, "")
      .split("×").map(p => /^(\S )+\S$/.test(p) ? p.replace(/ /g, "") : p).join("×");   // letter-spaced throughout: "ゴ ン", "ク モ"
    if (!jas[E] && x.title && !/"/.test(x.title)) { jaL.push(`${E}|Lja|"${jt}"`);
      if (!hasDja.has(E) && sja) jaL.push(`${E}|Dja|"アニメ『${sja}』の第${ordOf[E] || x.no}話"`); }
    if (!hasM[E]) { ids.push(`${E}|P7886|"${x.id}"|S248|Q54760023|S813|+${today}T00:00:00Z/11`); idl++; }
    for (const c of credits(x)) { const s = byName[c.name.replace(/\s+/g, "")]; if (s?.size !== 1) { unknown[c.name] = (unknown[c.name] || 0) + 1; (missing[c.name.replace(/\s+/g, "")] ||= []).push({ series: S, ep: E, madb: x.id, p: c.p }); continue; }
      const h = [...s][0]; if (have.has(`${E}|${c.p}|${h}`)) continue; have.add(`${E}|${c.p}|${h}`);
      const [pp, role] = c.p.split("/");
      out.push(`${E}|${pp}|${h}${role ? `|P3831|${role}` : ""}|S248|Q54760023|S7886|"${x.id}"|S813|+${today}T00:00:00Z/11`); lines++; }
  }
  const top = Object.entries(unknown).sort((a, b) => b[1] - a[1]).slice(0, 12).map(([n, c]) => `${n} ${c}`).join(", ");
  console.log(`${C} > ${S}: MADB episodes ${Object.keys(eps).length} | titles checked ${both}, agree ${agree}${numOk ? "" : " (number alone not trusted)"} | matched ${matched} | staff ${lines} | IDs ${idl}\n  without item: ${top}`);
}
const write = (name, head, arr) => { if (!arr.length) return; if (DRY) { console.log(arr.slice(0, 12).join("\n")); return; }
  const f = `../_data/QuickStatements/backlog/${today}_${name}.txt`; fs.writeFileSync(f, [head, ...arr].join("\n") + "\n"); console.log(`written ${arr.length} to ${f}`); };
write("madb-episode-staff", "Anime episodes: screenwriter, storyboard artist, episode director and animation directors from the Media Arts Database", out);
write("madb-episode-ids", "Anime episodes: Media Arts Database ID", ids);
// credited names without an item, for person CREATEs (anilist-staff-creates.mjs)
fs.writeFileSync("../_data/cache/madb-missing-staff.json", JSON.stringify(missing));
write("madb-episode-titles-ja", "Anime episodes: Japanese titles from the Media Arts Database", jaL);
