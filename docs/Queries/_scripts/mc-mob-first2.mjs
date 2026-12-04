// Minecraft mobs, second pass of the first appearance (the first, mc-mob-first.mjs, needed the game's files and the wiki to agree,
// so the mobs older than the files' entity names, or with a renamed key, stayed open). Now every Java Edition version has an item,
// minecraft.wiki's history alone decides: the first versioned line after the first edition header ({{HistoryLine|java classic}},
// java alpha, java beta, java, …), its dev version where given; the dated lines before it are announcements, not releases. The
// rule is checked on the mobs where game and wiki agreed; where the game's files show a mob before that version, it is left out.
//   node mc-mob-first2.mjs <mob-first.json> <lang-history.json> <infobox.json> <missing-versions.json> [out]
// (the third pass: the same run with the plural / former-name / continuation-line rules, minus the second pass's subjects)
import "./ua.mjs"; import fs from "node:fs"; import { sparql } from "./wd.mjs";
const [mobFile, histFile, ibFile, missFile] = process.argv.slice(2), sleep = ms => new Promise(r => setTimeout(r, ms));
const M = JSON.parse(fs.readFileSync(mobFile, "utf8")), H = JSON.parse(fs.readFileSync(histFile, "utf8"));
const ord = Object.fromEntries(H.order.map((v, i) => [v, i]));
const Q = Object.fromEntries((await sparql(`SELECT ?i ?w WHERE { ?i wdt:P31 wd:Q142327211 ; wdt:P12473 ?w }`, { fresh: true })).map(b => [b.w.replace(/^enmcw:/, "").replace(/_/g, " "), b.i.split("/").pop()]));
const byName = {}; for (const v of [...JSON.parse(fs.readFileSync(ibFile, "utf8")), ...JSON.parse(fs.readFileSync(missFile, "utf8"))]) { byName[v.wiki.replace(/^Java Edition /, "")] ||= v.wiki; byName[v.id] ||= v.wiki; }
const idOf = Object.fromEntries(JSON.parse(fs.readFileSync(ibFile, "utf8")).map(v => [v.wiki, v.id]));
const HEAD = { "java classic": "Classic ", "java alpha": "Alpha ", "java beta": "Beta ", "java indev": "Indev ", "java infdev": "Infdev ", "pre-classic": "pre-Classic ", java: "" };
const resolve = (name, pre) => { const n = name.replace(/_(\d+)$/, " $1"), u = name.replace(/_/g, " "); for (const x of [pre + name, pre + n, pre + u, name, n, u]) { const r = Q[x] || Q["Java Edition " + x] || Q[byName[x]]; if (r) return [r, Q[x] ? x : Q["Java Edition " + x] ? "Java Edition " + x : byName[x]]; } return [null, null]; };
// the line that adds the mob: "Added <mob>" followed by the end, a full stop, a comma, "and" or a bracket ("Added chicken jockeys"
// and a texture or placeholder line before the mob itself don't count); its own version, or the one the line above gave
const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
// the mob's names as the history writes them: its plural (wolves, endermen, phantoms) and former names (zombie pigmen)
const FORMER = { "Zombified Piglin": ["zombie pigman"] };
const forms = name => [name, ...(FORMER[name] || [])].flatMap(n => { const b = n.toLowerCase(); return [b, b + "s", b + "es", b.replace(/f$/, "ves"), b.replace(/man$/, "men"), b.replace(/y$/, "ies")]; });
const first = (w, name) => { const t = w.search(/\{\{HistoryLine\|(java[^|}]*|pre-classic)\}\}/i); if (t < 0) return null;
  // "Added cod as a mob", "Added phantoms with a placeholder drop" count; "Added chicken jockeys" does not
  const nm = [...new Set(forms(name))].map(f => esc(f).replace(/ /g, "[ -]")).join("|"), added = new RegExp(`\\badded (the |an? |two |\\d+ )?(new )?(${nm})(?=$|[.,;:!)]| and | \\(|<| as | with | which | that )`, "i");
  // a HistoryLine runs over its continuation lines ("|[[File:…]] Added the ender dragon.") up to the next one
  let pre = "", cur = ""; const re = /\{\{HistoryLine\|([^\n]*(?:\n(?!\s*\|?\{\{HistoryLine|\s*\}\}|==)[^\n]*)*)/g; re.lastIndex = t; let m;
  while ((m = re.exec(w))) { const parts = m[1].split("\n")[0].split("|"), head = parts[0].replace(/\}\}.*/, "").trim();
    if (head) { const h = head.toLowerCase(); if (/bedrock|pocket|console|education|legends|dungeons|earth|upcoming/.test(h)) return null; pre = HEAD[h] ?? pre; cur = ""; continue; }
    const ver = (parts[1] || "").trim(), dev = (parts.find(x => /^\s*dev\s*=/.test(x)) || "").replace(/^\s*dev\s*=/, "").replace(/\}\}.*/, "").trim();
    if (ver && !/=/.test(ver)) cur = ver;
    const v = dev || cur, text = m[1].replace(/\[\[(?:[^|\]]*\|)?([^\]]*)\]\]/g, "$1").replace(/\[\[File:[^\]]*\]\]/g, "");
    if (!v || v === "?" || /^\w+ \d{1,2}, \d{4}$/.test(v)) continue;
    if (added.test(text)) return { v, cur, dev, pre, line: m[0].slice(0, 140) }; } return null; };
// a bare dev name ("Pre-release", "preview") belongs to the line's version: Beta 1.8 + Pre-release => "Beta 1.8 Pre-release"
const resolveF = f => { const [a, b] = resolve(f.v, f.pre); if (a || !f.dev || !f.cur) return [a, b];
  // since 26.1 snapshots are "snap1" in the history and "26.2-snapshot-1" (or "26.1 Snapshot 1") as pages
  const sn = (f.dev.match(/^snap(\d+)$/i) || [])[1];
  for (const x of [`${f.cur} ${f.dev}`, `${f.cur} (${f.dev.toLowerCase()})`, ...(sn ? [`${f.cur}-snapshot-${sn}`, `${f.cur} Snapshot ${sn}`] : [])]) { const r = resolve(x, f.pre); if (r[0]) return r; } return [null, null]; };
const out = [];
for (const o of M) { if (!o.q) continue;
  const j = await (await fetch(`https://minecraft.wiki/api.php?action=query&format=json&redirects=1&prop=revisions&rvprop=content&rvslots=main&titles=${encodeURIComponent(o.page || o.name)}`, { headers: { "User-Agent": "wordlists-analysis/1.0 (research script)" } })).json();
  const p = Object.values(j.query.pages)[0], w = p.revisions?.[0]?.slots?.main?.["*"] || "", f = first(w, o.name);
  const [vq, title] = f ? resolveF(f) : [null, null];
  out.push({ ...o, page: p.title, rule: f?.v, line: f?.line, ruleTitle: title, ruleQ: vq }); await sleep(300); }
// check the rule where game and wiki agreed, then apply it to the rest
const agreeOK = out.filter(o => o.agree), bad = agreeOK.filter(o => idOf[o.ruleTitle] !== o.lang);
console.log("rule on the agreed mobs:", agreeOK.length - bad.length, "of", agreeOK.length, "the same;", bad.map(o => `${o.name}: rule ${o.rule} / agreed ${o.lang}`).join(", "));
const T = new Date().toLocaleDateString("sv-SE"), L = ["Minecraft mobs: the Java Edition version each first appeared in, from its minecraft.wiki history (second pass, now that the older versions have items)"];
const skip = [];
for (const o of out.filter(o => !o.agree)) {
  if (!o.ruleQ) { skip.push(`${o.name} (${o.rule || "no Java history"})`); continue; }
  const id = idOf[o.ruleTitle]; if (o.lang && o.lang !== "b1.8" && id && ord[o.lang] < ord[id]) { skip.push(`${o.name} (game files earlier: ${o.lang} < ${id})`); continue; }
  L.push(`${o.q}|P4584|${o.ruleQ}|S854|"https://minecraft.wiki/w/${encodeURI(o.page.replace(/ /g, "_"))}"|S813|+${T}T00:00:00Z/11`); }
fs.writeFileSync(process.argv[6] || new URL(`../_data/QuickStatements/backlog/${T}_minecraft-mobs-first-appearance-2.txt`, import.meta.url), L.join("\n") + "\n");
console.log("set", L.length - 1, "| left out", skip.length, ":", skip.join(", "));
for (const o of out.filter(o => !o.agree && o.ruleQ)) console.log("  ", o.name, "=>", o.ruleTitle);
