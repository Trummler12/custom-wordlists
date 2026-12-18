// Story-arc items for a franchise from _data/arcs/<wiki>.json (fandom-story-arcs.mjs), as for One Piece (one-piece-arcs.mjs):
//  PRE: one CREATE per arc and per saga the arcs name; en from the wiki, ja from the wiki's 編 name, other languages from the
//       interlanguage links; P179 the manga with the arc's place in it, the anime where the arc has episodes; the wiki IDs
//  --links (after the PRE is in): P361 saga or enclosing arc (with the place inside it), P155/P156 from the boxes' prev/next
// The enclosing arc: the smallest arc of the same work whose chapters (anime-only: episodes) hold this one's. Per-franchise
// settings in CFG (works, arcs of a spin-off, wikis whose episode fields mix two anime).
//   node fandom-arc-creates.mjs <wiki> [--links] [--dry]
import fs from "fs";
import { sparql } from "./wd.mjs";
const [wiki] = process.argv.slice(2).filter(a => !a.startsWith("--")), DRY = process.argv.includes("--dry"), LINKS = process.argv.includes("--links");
const today = new Date().toISOString().slice(0, 10), dash = "–";
const NARUTO_P2 = { manga: "Q26971382", anime: "Q12500134",
  epWords: { en: ["episodes", "Shippūden episodes"], de: ["Episoden", "Shippūden-Episoden"], fr: ["épisodes", "épisodes de Shippūden"], es: ["episodios", "episodios de Shippūden"],
    it: ["episodi", "episodi di Shippūden"], pt: ["episódios", "episódios de Shippūden"], pl: ["odcinki", "odcinki Shippūden"], ru: ["эпизоды", "эпизоды Shippūden"],
    ca: ["episodis", "episodis de Shippūden"], ja: ["アニメ", "疾風伝"] } }, NARUTO_B = { manga: "Q100774936", anime: "Q100774832" };
const CFG = {
  "jujutsu-kaisen": { manga: "Q55522899", anime: "Q98836216", skip: ["Cursed Child Arc"] },   // the whole of Jujutsu Kaisen 0, which has its items
  "kimetsu-no-yaiba": { manga: "Q24862683", anime: "Q63350570" },
  "hunterxhunter": { manga: "Q696071", anime: null },   // episode fields mix the 1999 and 2011 numbering
  "dr-stone": { manga: "Q38275959", anime: "Q61041618" },
  "myheroacademia": { manga: "Q18047903", anime: "Q63686324", prefix: "myheroacademia",
    // arcs of the spin-off: no saga, and their ranges count Vigilantes' own chapters and episodes
    spinoff: { manga: "Q106091435", anime: "Q131534559", arcs: ["Vigilantes Beginnings Arc", "Stendhal Arc", "Senpai Arc", "Vs. Queen Bee Arc", "Osaka Incident Arc",
      "Team Ups Arc", "Sky Egg Arc", "School Days Arc", "Final Performance Arc", "Underground Masquerade Arc", "Naruhata Lockdown Arc"] } },
  "blackclover": { manga: "Q20638503", anime: "Q70331950", skip: ["Arc 11"],
    dropLang: { "Arc 9": ["es"] } },   // Arc 11: no name yet; es links its Reincarnation arc (Arc 8) to Arc 9 both ways
  "reborn": { manga: "Q862850", anime: "Q120411944" },
  // the wiki numbers the episodes of all Gintama series straight through, as the anime item Q709716 does
  // jname without 篇 is a description, not the arc's name ("記憶喪失" for the Memory Loss arc)
  "gintama": { manga: "Q764135", anime: "Q709716", jaSuffix: /[篇編]$/ },
  // the manga arcs' anime field mixes the 1996 and the 2023 count in one line: the 1996 part as the box gives it; the anime-only
  // arcs count 1996 alone; Hokkaido is a manga of its own (Q60761538), without ranges
  "kenshin": { manga: "Q216439", anime: "Q11281548", episodes: { "Tokyo Arc": [1, 24], "Kyōto Arc": [28, 62], "Jinchū Arc": null } },
  // one category for three manga: the sequel 100 Years Quest (own chapter and episode count) and the prequel Zero (own chapters,
  // adapted inside the main anime's count); Re:Fantasia is a nine-chapter side story without an item
  "fairytail": { manga: "Q18796", anime: "Q16510277", skip: ["Re:Fantasia arc"],
    other: { ...Object.fromEntries(["Water Dragon God arc", "Wood Dragon God arc", "Moon Dragon God arc", "Great Labyrinth arc", "Alchemist Guild arc",
      "True Dragon King Festival arc"].map(t => [t, { manga: "Q55919001", anime: "Q124817637" }])), "Zerø arc": { manga: "Q21780560", anime: "Q16510277" } } },
  // two divisions: the manga's arcs, and the anime's own (other cuts, official names for season 1: シガンシナ陥落編 …), items for
  // both. Held: names the wiki flags {{Unofficial name}} (made up there, one source; translations of a Japanese name go). Left
  // out: the spin-offs' arcs (Before the Fall, Lost Girls).
  // official: the season-1 episode titles carry the anime's arcs as subtitles (初陣 ―トロスト区攻防戦①―, "First Battle: The Struggle
  // for Trost, Part 1"): that name the ja label, the wiki's form with 編 an alias, the English subtitle an en alias
  "attackontitan": { manga: "Q586025", anime: null, jaSuffix: /[編篇]$/,
    official: { "シガンシナ陥落編": ["シガンシナ陥落", "The Fall of Shiganshina"], "人類の再起編": ["人類の再起", "Humanity's Comeback"],
      "トロスト区攻防戦編": ["トロスト区攻防戦", "The Struggle for Trost"], "反撃前夜編": ["反撃前夜", "Eve of the Counterattack"],
      "第57回壁外調査編": ["第57回壁外調査", "The 57th Exterior Scouting Mission"], "ストヘス区急襲編": ["ストヘス区急襲", "Assault on Stohess"] },
    skip: ["Wall Sheena, Goodbye arc", "Lost in the Cruel World arc", "The Titan's Son arc", "Shiganshina arc", "Visit to the Industrial City arc",
      "Dissidence Movement arc", "Underground City arc", "Restoration of the Survey Corps arc", "Survival Expedition arc"],
    other: Object.fromEntries(["The Fall of Shiganshina arc", "Humanity's Comeback arc", "The Struggle for Trost arc", "Eve of the Counterattack arc",
      "The 57th Exterior Scouting Mission arc", "Assault on Stohess arc", "Clash of the Titans arc (Anime)", "Royal Government arc (Anime)",
      "Return to Shiganshina arc (Anime)", "Marley arc (Anime)", "War for Paradis arc (Anime)"].map(t => [t, { manga: null, anime: "Q22126305", scheme: true }])) },
  // Naruto: the boxes hold no ranges; naruto-arc-summaries.mjs reads them from the pages' summaries. One manga for Parts I and II,
  // two anime (Part I = Naruto, Part II = Shippūden, each counting from 1), Boruto with its own manga and anime. Episode lists the
  // summaries word too loosely for a regex, and Kaguya's ("451, 455, 458 to 468"), go by Crunchyroll's arc guide (official), which
  // agrees with the wiki elsewhere. Kakashi Gaiden: the chapters between Sasuke Recovery (–238) and Kazekage Rescue (245–), its
  // page citing 239 onward. Held: Two Blue Vortex (chapters count from 1 again, no item of its own), the Sasuke Retsuden manga.
  // ja only for 編/篇 names: the wiki's 任務 forms of Parts I and II have no source beside it (official: the DVDs' 〜の章, another cut)
  // the wiki's disambiguators ("Chūnin Exams (Arc)") are no part of the name
  "naruto": { manga: "Q26971382", anime: "Q25929253", anyBox: true, nameFix: n => n.replace(/ \((Arc|manga)\)$/, ""), jaSuffix: /[篇編]/,
    skip: ["Plot of Naruto", "Sasuke Retsuden: The Uchiha Descendants and the Heavenly Stardust (manga)", "Boruto's Return Arc", "Matsuri and Ryū Arc", "Mamushi Arc", "Post Mamushi Arc"],
    chapters: { "Kakashi Gaiden": [239, 244] },
    episodes: { "Fourth Shinobi World War: Confrontation": [[261, 270], [272, 289], [296, 310], [312, 321]], "Fourth Shinobi World War: Climax": [[322, 348], [362, 375]], "Kaguya Ōtsutsuki Strikes": [[459, 468], [470, 479]],
      "Itachi Shinden Book: Light and Darkness": [[451, 458]], "Academy Entrance Arc": [[1, 15]], "Kawaki Arc": [[188, 220]], "Kakashi Gaiden": [[119, 120]] },
    // adaptations of novels and of the Naruto Gaiden manga: not the anime's own story, so no "anime-only"
    adapted: ["Itachi Shinden Book: Light and Darkness", "Sasuke Shinden: Book of Sunrise (Arc)", "Shikamaru Hiden: A Cloud Drifting in Silent Darkness (Arc)",
      "Konoha Hiden: The Perfect Day for a Wedding (Arc)", "Sasuke Retsuden Arc", "Naruto Gaiden: The Seventh Hokage and the Scarlet Spring"],
    other: { ...Object.fromEntries(["Kakashi Gaiden", "Kazekage Rescue Mission", "Tenchi Bridge Reconnaissance Mission", "Akatsuki Suppression Mission", "Itachi Pursuit Mission",
      "Tale of Jiraiya the Gallant", "Fated Battle Between Brothers", "Pain's Assault (Arc)", "Five Kage Summit (Arc)", "Fourth Shinobi World War: Countdown",
      "Fourth Shinobi World War: Confrontation", "Fourth Shinobi World War: Climax", "Birth of the Ten-Tails' Jinchūriki", "Kaguya Ōtsutsuki Strikes",
      "Twelve Guardian Ninja (Arc)", "Three-Tails' Appearance", "Six-Tails Unleashed", "Past Arc: The Locus of Konoha", "Paradise Life on a Boat", "Power (Arc)",
      "Kakashi's Anbu Arc: The Shinobi That Lives in the Darkness", "In Naruto's Footsteps: The Friends' Paths", "Jiraiya Shinobi Handbook: The Tale of Naruto the Hero",
      "Itachi Shinden Book: Light and Darkness", "Childhood", "Sasuke Shinden: Book of Sunrise (Arc)", "Shikamaru Hiden: A Cloud Drifting in Silent Darkness (Arc)",
      "Konoha Hiden: The Perfect Day for a Wedding (Arc)"].map(t => [t, NARUTO_P2])),
      ...Object.fromEntries(["Academy Entrance Arc", "Versus Momoshiki Arc", "Mujina Bandits Arc", "Ao Arc", "Kawaki Arc", "Code's Assault Arc", "Omnipotence Arc",
      "Graduation Exams Arc", "Byakuya Gang Arc", "Genin Mission Arc", "Chōchō Arc", "Jūgo Arc", "Kara Actuation Arc", "Chūnin Re-Examination Arc",
      "Great Sea Battle of Kirigakure Arc", "Kawaki & Himawari Academy Arc", "School Trip Arc", "Mitsuki's Disappearance Arc", "Parent and Child Day Arc",
      "Steam Ninja Scrolls Arc", "Konohamaru's Love Arc", "One-Tail Escort Arc", "Time Slip Arc", "Labyrinth Game Arc", "Sasuke Retsuden Arc",
      "Naruto Gaiden: The Seventh Hokage and the Scarlet Spring"].map(t => [t, NARUTO_B])) } },
};
const C = CFG[wiki]; if (!C) throw new Error(`no settings for ${wiki}`);
const prefix = C.prefix || wiki, J = JSON.parse(fs.readFileSync(`../_data/arcs/${wiki}.json`, "utf8"));
// an override is a range, or a list of ranges for an arc the anime splits (filler between)
const epOver = v => !v ? { episodes: null, episodeParts: null } : Array.isArray(v[0]) ? { episodes: [v[0][0], v.at(-1)[1]], episodeParts: v.length > 1 ? v : null } : { episodes: v, episodeParts: null };
const clean = s => s?.replace(/[‎‏]/g, "").trim();
const arcs = J.arcs.filter(a => a.title !== "Story Arcs" && (a.box || C.anyBox) && !C.skip?.includes(a.title)).map(a => ({ ...a, saga: clean(a.saga), name: C.nameFix ? C.nameFix(clean(a.name || a.title)) : clean(a.name),
    ...(C.episodes && a.title in C.episodes ? epOver(C.episodes[a.title]) : {}), ...(C.chapters?.[a.title] ? { chapters: C.chapters[a.title], chapterParts: null } : {}) }));
const isSaga = a => /\bSaga$/.test(a.title);
const workOf = a => C.other?.[a.title] || (C.spinoff?.arcs.includes(a.title) ? C.spinoff : C);
// sagas: the saga pages in the category, plus sagas only named in the arcs' boxes (ranges: their arcs together)
const sagas = new Map(arcs.filter(isSaga).map(a => [a.title, a]));
for (const a of arcs) if (a.saga && !sagas.has(a.saga)) { const m = arcs.filter(x => x.saga === a.saga), ch = m.flatMap(x => x.chapters || []), ep = m.flatMap(x => x.episodes || []);
  sagas.set(a.saga, { title: a.saga, name: a.saga, ja: null, chapters: ch.length ? [Math.min(...ch), Math.max(...ch)] : null, episodes: ep.length ? [Math.min(...ep), Math.max(...ep)] : null, langs: {}, derived: true }); }
const plain = arcs.filter(a => !isSaga(a)), all = [...plain, ...sagas.values()];
const url = a => `https://${wiki}.fandom.com/wiki/${encodeURIComponent(a.title.replace(/ /g, "_"))}${a.revid ? `?oldid=${a.revid}` : ""}`;
const id = t => `${prefix}:${t.replace(/ /g, "_")}`;
const have = {}; for (const b of await sparql(`SELECT ?i ?id WHERE { ?i wdt:P6262 ?id FILTER(STRSTARTS(?id, "${prefix}:")) }`, { fresh: true })) have[b.id] = b.i.split("/").pop();
// right after an import WDQS lags behind; the search index usually has the new items already
if (LINKS) for (const a of J.arcs) { const k = id(a.title); if (have[k] || a.title === "Story Arcs") continue;
  const j = await (await fetch(`https://www.wikidata.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(`haswbstatement:"P6262=${k}"`)}&format=json`,
    { headers: { "User-Agent": "wordlists-analysis/1.0 (User:Trummler12)" } })).json();
  if (j.query?.search?.length === 1) have[k] = j.query.search[0].title; }
// work names for the descriptions
const works = [...new Set([C, C.spinoff, ...Object.values(C.other || {})].filter(Boolean).flatMap(w => [w.manga, w.anime]).filter(Boolean))];
const WLab = {}; for (const b of await sparql(`SELECT ?w ?l (LANG(?l) AS ?g) WHERE { VALUES ?w { ${works.map(q => "wd:" + q).join(" ")} } ?w rdfs:label ?l }`)) (WLab[b.w.split("/").pop()] ||= {})[b.g] = b.l;
const wname = (q, l) => WLab[q]?.[l] || WLab[q]?.en;
const rng = r => r ? (r[1] == null ? `${r[0]}${dash}` : r[0] === r[1] ? `${r[0]}` : `${r[0]}${dash}${r[1]}`) : null;
// a field that skips keeps its spans ("episodes 22–24, 30"): the whole min–max would claim the arcs between
const span = (r, parts) => parts ? parts.map(rng).join(", ") : rng(r);
const NOT_ONLY = { en: [/anime-only story arc/, "story arc"], de: [/Anime-exklusiver Handlungsbogen/, "Handlungsbogen"], fr: [/ propre à l'anime/, ""],
  es: [/ exclusivo del anime/, ""], it: [/ esclusivo dell'anime/, ""], pl: [/ obecny tylko w anime/, ""], pt: [/ exclusivo do anime/, ""], ru: [/, только в аниме/, ""], ca: [/ exclusiu de l'anime/, ""] };
const fixD = (a, W, l, d) => { if (C.adapted?.includes(a.title) && NOT_ONLY[l]) d = d.replace(...NOT_ONLY[l]); const w = W.epWords?.[l]; return w ? d.replace(w[0], w[1]) : d; };
const D = {
  en: (w, c, e, saga) => `${saga ? "saga" : e && !c ? "anime-only story arc" : "story arc"} of ${w}${saga ? " as the fan wiki divides the story" : ""} (${[c && `chapters ${c}`, e && `episodes ${e}`].filter(Boolean).join(", ")})`,
  de: (w, c, e, saga) => `${saga ? "Saga" : e && !c ? "Anime-exklusiver Handlungsbogen" : "Handlungsbogen"} von ${w} (${[c && `Kapitel ${c}`, e && `Episoden ${e}`].filter(Boolean).join(", ")})`,
  fr: (w, c, e, saga) => `${saga ? "saga" : "arc narratif"} de ${w}${!saga && e && !c ? " propre à l'anime" : ""} (${[c && `chapitres ${c}`, e && `épisodes ${e}`].filter(Boolean).join(", ")})`,
  es: (w, c, e, saga) => `${saga ? "saga" : "arco argumental"} de ${w}${!saga && e && !c ? " exclusivo del anime" : ""} (${[c && `capítulos ${c}`, e && `episodios ${e}`].filter(Boolean).join(", ")})`,
  it: (w, c, e, saga) => `${saga ? "saga" : "arco narrativo"} di ${w}${!saga && e && !c ? " esclusivo dell'anime" : ""} (${[c && `capitoli ${c}`, e && `episodi ${e}`].filter(Boolean).join(", ")})`,
  pl: (w, c, e, saga) => `${saga ? "saga" : "łuk fabularny"} ${w}${!saga && e && !c ? " obecny tylko w anime" : ""} (${[c && `rozdziały ${c}`, e && `odcinki ${e}`].filter(Boolean).join(", ")})`,
  pt: (w, c, e, saga) => `${saga ? "saga" : "arco de história"} de ${w}${!saga && e && !c ? " exclusivo do anime" : ""} (${[c && `capítulos ${c}`, e && `episódios ${e}`].filter(Boolean).join(", ")})`,
  ru: (w, c, e, saga) => `${saga ? "сага" : "сюжетная арка"} «${w}»${!saga && e && !c ? ", только в аниме" : ""} (${[c && `главы ${c}`, e && `эпизоды ${e}`].filter(Boolean).join(", ")})`,
  ca: (w, c, e, saga) => `${saga ? "saga" : "arc argumental"} de ${w}${!saga && e && !c ? " exclusiu de l'anime" : ""} (${[c && `capítols ${c}`, e && `episodis ${e}`].filter(Boolean).join(", ")})` };
if (!LINKS) {
  const out = [], order = {};
  // place in the manga: main-story arcs (no saga page, no arc enclosing it) by first chapter
  const top = plain.filter(a => a.chapters && !enclosing(a)).sort((x, y) => x.chapters[0] - y.chapters[0]);
  for (const w of new Set(top.map(a => workOf(a).manga))) top.filter(a => workOf(a).manga === w).forEach((a, i) => order[a.title] = i + 1);
  // an anime's own division: its arcs in order of their first episode
  plain.filter(a => workOf(a).scheme && a.episodes).sort((x, y) => x.episodes[0] - y.episodes[0]).forEach((a, i) => order[a.title] = i + 1);
  const held = [];
  for (const a of all) {
    if (have[id(a.title)]) continue;
    if (C.hold?.(a)) { held.push(a.title); continue; }
    const W = workOf(a), saga = sagas.has(a.title), ch = span(a.chapters, a.chapterParts), ep = W.anime ? span(a.episodes, a.episodeParts) : null; if (!ch && !ep) continue;
    const ref = `S854|"${url(a)}"|S813|+${today}T00:00:00Z/11`, wq = W.manga || W.anime;
    out.push("CREATE", `LAST|Len|"${W.scheme ? a.name.replace(/ \(Anime\)$/, "") : a.name}"`, `LAST|Den|"${W.scheme ? `story arc of the ${wname(wq, "en")} anime as it divides the story (episodes ${ep})` : fixD(a, W, "en", D.en(wname(wq, "en"), ch, ep, saga))}"`);
    if (a.name !== (C.nameFix?.(a.title) ?? a.title)) out.push(`LAST|Aen|"${a.title}"`);
    const jr = r => r ? (r[1] == null ? `${r[0]}話～` : r[0] === r[1] ? `${r[0]}話` : `${r[0]}話～${r[1]}話`) : null;
    const off = C.official?.[a.ja];
    if (a.ja && (!C.jaSuffix || C.jaSuffix.test(a.ja))) { const wj = wname(wq, "ja");
      out.push(...(off ? [`LAST|Lja|"${off[0]}"`, `LAST|Aja|"${a.ja}"`, `LAST|Aen|"${off[1]}"`] : [`LAST|Lja|"${a.ja}"`]), `LAST|Dja|"${fixD(a, W, "ja", `『${wj}』の${saga ? "サーガ" : "ストーリー"}（${[ch && `原作${(a.chapterParts || [a.chapters]).map(jr).join("、")}`, ep && `アニメ${(a.episodeParts || [a.episodes]).map(jr).join("、")}`].filter(Boolean).join("、")}）`)}"`); }
    for (const [l, t] of Object.entries(a.langs || {})) { if (!D[l] || C.dropLang?.[a.title]?.includes(l)) continue; const n = langLabel(t); if (n) out.push(`LAST|L${l}|"${n}"`, `LAST|D${l}|"${fixD(a, W, l, D[l](wname(wq, l), ch, ep, saga))}"`); }
    out.push(`LAST|P31|Q2620972|${ref}`);
    if (W.manga && ch) out.push(order[a.title] ? `LAST|P179|${W.manga}|P1545|"${order[a.title]}"|${ref}` : `LAST|P179|${W.manga}|${ref}`);
    if (W.anime && ep) out.push(W.scheme && order[a.title] ? `LAST|P179|${W.anime}|P1545|"${order[a.title]}"|${ref}` : `LAST|P179|${W.anime}|${ref}`);
    if (!a.derived) out.push(`LAST|P6262|"${id(a.title)}"`);
    for (const [l, t] of Object.entries(a.langs || {})) out.push(`LAST|P6262|"${l}.${prefix}:${t.replace(/ /g, "_")}"`);
  }
  const f = `../_data/QuickStatements/backlog/${today}_${wiki}-arcs-create.txt`;
  const head = `${wname(C.manga, "en")}: story arcs${sagas.size ? " and sagas" : ""} as the fan wiki divides the story`;
  if (DRY) console.log(out.join("\n")); else fs.writeFileSync(f, [head, ...out].join("\n") + "\n");
  if (held.length) console.log("held (name made up by the wiki):", held.join(", "));
  console.log(`${wiki}: ${out.filter(l => l === "CREATE").length} CREATE (${sagas.size} sagas) => ${DRY ? "dry" : f}`);
} else {
  const Q = t => have[id(t)], out = [], place = {};
  const missing = all.filter(a => !a.derived && !Q(a.title)).map(a => a.title); if (missing.length) console.log("not on Wikidata:", missing.join(", "));
  for (const a of plain) { const up = a.saga || enclosing(a)?.title; if (up && Q(up) && Q(a.title)) (place[up] ||= []).push(a); }
  // the place counts the manga's arcs; an anime-only arc inside (Reborn's Arcobaleno Trials in Future) has none: one order over
  // chapters and episodes together would be neither the manga's nor the anime's
  for (const [up, m] of Object.entries(place)) { let k = 0;
    m.sort((x, y) => (x.chapters?.[0] ?? 1e9) - (y.chapters?.[0] ?? 1e9) || (x.episodes?.[0] ?? 1e9) - (y.episodes?.[0] ?? 1e9))
      .forEach(a => out.push(`${Q(a.title)}|P361|${Q(up)}${a.chapters ? `|P1545|"${++k}"` : ""}|S854|"${url(a)}"|S813|+${today}T00:00:00Z/11`)); }
  // previous/next per medium, as qualifiers of the arc's P179 for that work (Trummler 2026-12-10): the manga's order by chapters,
  // the anime's by episodes, so a filler arc sits in the anime's chain only and the manga goes straight from one canon arc to the
  // next. Not the boxes' prev/next fields: they mix both orders and the in-story one (Kenshin's Tokyo "after" Remembrances).
  // Arcs inside another arc form a chain of their own among their siblings (Reborn's Future: Choice, Future Final Battle in the
  // manga; Arcobaleno Trials, Choice, Primo Family, Future Final Battle in the anime); held arcs count, so no pair skips over one.
  const upOf = new Map(plain.map(a => [a, enclosing(a)?.title || ""]));
  for (const [k, of] of [["chapters", w => w.manga], ["episodes", w => w.anime]])
    for (const w of new Set(plain.map(a => of(workOf(a))).filter(Boolean)))
      for (const up of new Set(upOf.values())) {
        const c = plain.filter(a => of(workOf(a)) === w && a[k] && upOf.get(a) === up).sort((x, y) => x[k][0] - y[k][0] || (x[k][1] ?? 1e9) - (y[k][1] ?? 1e9));
        for (let i = 1; i < c.length; i++) { const a = Q(c[i - 1].title), b = Q(c[i].title); if (!a || !b) continue;
          out.push(`${a}|P179|${w}|P156|${b}`, `${b}|P179|${w}|P155|${a}`); } }
  const f = `../_data/QuickStatements/backlog/${today}_${wiki}-arcs-links.txt`;
  if (DRY) console.log(out.join("\n")); else fs.writeFileSync(f, [`${wname(C.manga, "en")}: story arcs in their saga, in order`, ...out].join("\n") + "\n");
  console.log(`${wiki}: ${out.length} link lines => ${DRY ? "dry" : f}`);
}
// a language edition's page title as a label: subpage, disambiguator and page-kind prefix off ("Egzamin wstępny (wątek)",
// "Handlungsabschnitt: U.A. Sportfest"); numbered titles ("Арка 7", "Akt 7") name no arc
function langLabel(t) {
  const n = t.split("/").pop().replace(/\s*\([^)]*\)\s*$/, "").replace(/^Handlungsabschnitt:\s*/, "").trim();
  return /^(arc|arka|арка|akt|arco|arco)\s*\d+$/i.test(n) ? null : n;
}
function enclosing(a) {
  const k = a.chapters ? "chapters" : "episodes", r = a[k]; if (!r) return null;
  return plain.filter(x => x !== a && workOf(x) === workOf(a) && x[k] && (k === "episodes" && x.episodeParts || [x[k]]).some(p => p[0] <= r[0] && (p[1] ?? 1e9) >= (r[1] ?? 1e9)) && ((x[k][1] ?? 1e9) - x[k][0]) > ((r[1] ?? 1e9) - r[0]))
    .sort((x, y) => ((x[k][1] ?? 1e9) - x[k][0]) - ((y[k][1] ?? 1e9) - y[k][0]))[0] || null;
}
