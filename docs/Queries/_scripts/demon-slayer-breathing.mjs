// Demon Slayer: the Breathing Styles, modelled as Wikidata has Nen and Haki: the system *power system* (Q130554121), each
// style *fictional ability or attack* (Q104698487) and P361 the system, P144 the style it derives from (the wiki's first
// sentence: "derived from [[Water Breathing]]"), P1441 the manga (and the anime where the infobox gives an episode). Every
// statement is sourced to the manga chapter of its debut (primary-source rule); the Fandom page as identifier. Labels: the wiki's
// English name (Sun Breathing for the page "Hinokami Kagura", which stays an alias), the Japanese from the infobox.
//   create: node demon-slayer-breathing.mjs <breathing-styles.json> create   => PRE3
//   users:  node demon-slayer-breathing.mjs <breathing-styles.json> users    (once PRE3 and the characters are in): each user
//           P2283 its style, sourced to the style's wiki page (the official profiles do not name the styles)
import "./ua.mjs"; import fs from "node:fs"; import { sparql } from "./wd.mjs";
const [file, mode] = process.argv.slice(2), B = JSON.parse(fs.readFileSync(file, "utf8")), T = new Date().toLocaleDateString("sv-SE");
const MANGA = "Q24862683", ANIME = "Q63350570", UNIV = "Q105037707", FR = "Q105037706";
const name = o => o.title === "Hinokami Kagura" ? "Sun Breathing" : o.title === "Breathing Style" ? "Breathing Styles" : o.title;
const chap = o => (o.manga.match(/Chapter (\d+)/) || [])[1], src = o => `|S248|${MANGA}|S792|"${chap(o)}"`;
const wiki = o => `https://kimetsu-no-yaiba.fandom.com/wiki/${encodeURI(o.title.replace(/ /g, "_"))}`;
if (mode === "create") {
  const L = ["Demon Slayer: Kimetsu no Yaiba: the Breathing Styles, each sourced to the manga chapter it first appears in"];
  // P361 / P144 between the new items need their QIDs (LAST only as subject): they go in the users batch
  for (const o of B) { const sys = o.title === "Breathing Style";
    L.push("CREATE", `LAST|Len|${JSON.stringify(name(o))}`, `LAST|Lja|${JSON.stringify(o.ja)}`,
      `LAST|Den|${JSON.stringify(sys ? "power system in Demon Slayer: Kimetsu no Yaiba" : "Breathing Style in Demon Slayer: Kimetsu no Yaiba")}`,
      `LAST|Dde|${JSON.stringify(sys ? "Kraftsystem in Demon Slayer: Kimetsu no Yaiba" : "Atemtechnik in Demon Slayer: Kimetsu no Yaiba")}`);
    if (o.romaji) L.push(`LAST|Aen|${JSON.stringify(o.romaji.replace(/''/g, ""))}`);
    if (o.title === "Hinokami Kagura") L.push(`LAST|Aen|"Hinokami Kagura"`, `LAST|Aja|"ヒノカミ神楽"`);
    for (const s of [`P31|${sys ? "Q130554121" : "Q104698487"}`, `P1441|${MANGA}`, ...(o.anime ? [`P1441|${ANIME}`] : []), `P1080|${UNIV}`, `P8345|${FR}`]) L.push(`LAST|${s}${src(o)}`);
    L.push(`LAST|P6262|"kimetsu-no-yaiba:${o.title.replace(/ /g, "_")}"`); }
  fs.writeFileSync(new URL(`../_data/QuickStatements/backlog/${T}_demon-slayer-breathing-styles-create_PRE3.txt`, import.meta.url), L.join("\n") + "\n");
  console.log("styles", B.length, "| lines", L.length - 1); }
if (mode === "users") {
  const rows = await sparql(`SELECT ?i ?l ?lang WHERE { { ?i wdt:P1441 wd:${MANGA} } UNION { ?i wdt:P8345 wd:${FR} } ?i rdfs:label|skos:altLabel ?l . BIND(LANG(?l) AS ?lang) FILTER(?lang IN ("en", "ja", "mul")) }`, { fresh: true });
  const by = {}; for (const b of rows) (by[b.l.normalize("NFKC")] ||= new Set()).add(b.i.split("/").pop());
  const one = n => { const s = by[n]; return s && s.size === 1 ? [...s][0] : null; };
  // characters that came in with a Japanese name only (demon-slayer-characters-2.mjs)
  // (kimetsu.com names Zenitsu's master only by his role, 善逸の師匠; the wiki's Jigoro Kuwajima is that teacher)
  const JA = { "Shinjuro Rengoku": "煉獄槇寿郎", "Tanjuro Kamado": "竈門炭十郎", "Jigoro Kuwajima": "善逸の師匠" };
  // the styles by their Fandom ID through the search API: the query service lags behind fresh items, and "Water Breathing" is
  // also a Minecraft potion effect
  const Q = {}; for (const o of B) { const j = await (await fetch(`https://www.wikidata.org/w/api.php?action=query&list=search&format=json&srsearch=${encodeURIComponent(`haswbstatement:"P6262=kimetsu-no-yaiba:${o.title.replace(/ /g, "_")}"`)}`)).json();
    const h = j.query.search.map(s => s.title); Q[o.title] = h.length === 1 ? h[0] : null; await new Promise(r => setTimeout(r, 700)); }
  // a style without its item means PRE3 isn't in (or not found yet): write nothing rather than a half batch
  const noStyle = B.filter(o => !Q[o.title]).map(name); if (noStyle.length) { console.log("styles without an item, nothing written:", noStyle.join(", ")); process.exit(1); }
  const L = ["Demon Slayer: Kimetsu no Yaiba: which Breathing Style each Demon Slayer uses, how the styles derive from one another"], miss = [];
  for (const o of B) { const s = Q[o.title]; if (!s) { miss.push(name(o)); continue; } const w = `|S854|"${wiki(o)}"|S813|+${T}T00:00:00Z/11`;
    if (o.title !== "Breathing Style") { L.push(`${s}|P361|${Q["Breathing Style"]}${src(o)}`);
      const from = (o.intro.match(/derived (?:directly )?from \[\[([^\]|]+)/) || [])[1]; if (from && Q[from]) L.push(`${s}|P144|${Q[from]}${w}`); else if (from) miss.push(`${name(o)} <= ${from}`); }
    for (const u of o.users) { if (u === "Demon Slayer") continue; const n = u.replace(/ \(former\)$/, ""), c = one(n) || one(JA[n] || "");
      if (!c) { miss.push(n); continue; } L.push(`${c}|P2283|${s}${u.endsWith("(former)") ? `|P582|somevalue` : ""}${w}`); } }
  fs.writeFileSync(new URL(`../_data/QuickStatements/backlog/${T}_demon-slayer-breathing-users.txt`, import.meta.url), L.join("\n") + "\n");
  console.log("lines", L.length - 1, "| without an item:", miss.join(", ") || "none"); }
