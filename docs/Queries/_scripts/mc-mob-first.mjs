// Minecraft mobs: the Java Edition version each first appeared in, from two sources that must agree:
//   the game: the first version whose English language file names the mob (mc-lang-history.mjs; entity names are in the files
//             from Beta 1.8 on, so an earlier mob only shows "b1.8" and is left to the second source alone);
//   minecraft.wiki: the first line of the mob's Java history that says "Added <mob>" (its dev snapshot, else its version).
// Where they agree: P4584 the version (placeholder VER:<id> until the version items exist), sourced to the game and the page.
//   node mc-mob-first.mjs <dir with en_us.json> <lang-history.json> <out report.json>
import "./ua.mjs";
import fs from "node:fs"; import { sparql } from "./wd.mjs";
const [D, histFile, outFile] = process.argv.slice(2);
const en = JSON.parse(fs.readFileSync(D.replace(/\/?$/, "/") + "en_us.json", "utf8")), H = JSON.parse(fs.readFileSync(histFile, "utf8"));
const ord = Object.fromEntries(H.order.map((v, i) => [v, i])), sleep = ms => new Promise(r => setTimeout(r, ms));
const mobs = Object.keys(en).filter(k => /^item\.minecraft\.[a-z_]+_spawn_egg$/.test(k)).map(k => k.replace(/^item\.minecraft\.|_spawn_egg$/g, "")).filter(m => en["entity.minecraft." + m]);
// old key names (Beta 1.8 to 1.10) that are not just the id without underscores
const OLD = { zombified_piglin: "PigZombie", magma_cube: "LavaSlime", iron_golem: "VillagerGolem", snow_golem: "SnowMan", mooshroom: "MushroomCow", ocelot: "Ozelot", wither: "WitherBoss", ender_dragon: "EnderDragon", horse: "EntityHorse" };
const norm = s => s.toLowerCase().replace(/[_.]/g, "");
const oldKeys = Object.keys(H.first).filter(k => /^entity\.[A-Za-z_]+\.name$/.test(k));
const langFirst = m => { const c = ["entity.minecraft." + m, ...oldKeys.filter(k => norm(k.slice(7, -5)) === norm(OLD[m] || m) || k.slice(7, -5) === OLD[m])];
  return c.map(k => H.first[k]).filter(Boolean).sort((a, b) => ord[a] - ord[b])[0] || null; };
const UA = { headers: { "User-Agent": "wordlists-analysis/1.0 (research script)" } };
const wikiFirst = async name => { const j = await (await fetch(`https://minecraft.wiki/api.php?action=query&format=json&redirects=1&prop=revisions&rvprop=content&rvslots=main&titles=${encodeURIComponent(name)}`, UA)).json();
  const p = Object.values(j.query.pages)[0], w = p.revisions?.[0]?.slots?.main?.["*"] || "";
  const t = w.indexOf("{{HistoryLine|java}}"); if (t < 0) return { title: p.title, v: null };
  const end = w.indexOf("{{HistoryLine|bedrock", t), sec = w.slice(t, end > 0 ? end : undefined);
  let ver = null; const re = /\{\{HistoryLine\|\|([^|}]*)\|([^\n]*)/g; let m;
  const nm = name.toLowerCase().replace(/s$/, "");
  while ((m = re.exec(sec))) { if (m[1].trim()) ver = m[1].trim(); const dev = (m[2].match(/dev=([^|}]+)/) || [])[1]?.trim();
    if (new RegExp(`added (the )?(an? )?${nm.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`, "i").test(m[2].replace(/\[\[(?:[^|\]]*\|)?([^\]]*)\]\]/g, "$1"))) return { title: p.title, v: dev || ver }; }
  return { title: p.title, v: null }; };
const rows = await sparql(`SELECT ?i ?l WHERE { ?i wdt:P31/wdt:P279* wd:Q113904998 ; rdfs:label ?l FILTER(LANG(?l)="en") }`, { fresh: true });
const byEn = {}; for (const b of rows) (byEn[b.l.toLowerCase()] ||= new Set()).add(b.i.split("/").pop());
const out = [];
for (const m of mobs) { const name = en["entity.minecraft." + m], q = byEn[name.toLowerCase()];
  const lf = langFirst(m), wf = await wikiFirst(name); await sleep(300);
  const agree = lf && wf.v && lf !== "b1.8" && lf === wf.v;
  out.push({ mob: m, name, q: q?.size === 1 ? [...q][0] : null, lang: lf, wiki: wf.v, page: wf.title, agree }); }
fs.writeFileSync(outFile, JSON.stringify(out, null, 1));
const c = { agree: 0, older: 0, differ: 0, noWiki: 0, noItem: 0 };
for (const o of out) { if (!o.q) c.noItem++; if (o.agree) c.agree++; else if (o.lang === "b1.8") c.older++; else if (!o.wiki) c.noWiki++; else c.differ++; }
console.log(JSON.stringify(c)); for (const o of out.filter(o => !o.agree && o.lang !== "b1.8")) console.log(" ", o.name, "| game", o.lang, "| wiki", o.wiki);
