// Minecraft blocks and items, first appearance, second source: minecraft.wiki's Java history (the rule of mc-mob-first2.mjs: the
// first versioned "Added <name>" line after the first Java edition header; its dev version where given), and a cross-check that
// the version's own wiki page names the block or item. Joined with the game's files (mc-first-version.mjs):
//   game  = the language files give it (first key, or the pre-17w47a key of the same English name), b1.0 excluded
//   final = game where the wiki agrees or has no line; the wiki where the game can't decide (b1.0 or earlier, renamed in 17w47a)
//           and the version page names it; anything else open, with the reason.
//   node mc-block-first-wiki.mjs
import "./ua.mjs"; import fs from "node:fs"; import { sparql } from "./wd.mjs";
const J = f => JSON.parse(fs.readFileSync(new URL(f, import.meta.url), "utf8")), sleep = ms => new Promise(r => setTimeout(r, ms));
const F = J("../_data/minecraft/blocks-items-first.json"), CL = J("../_data/minecraft/classification.json"), H = J("../_data/minecraft/lang-history.json");
const IB = J("../_data/minecraft/infobox.json"), MISS = J("../_data/minecraft/missing-versions.json");
const ord = Object.fromEntries(H.order.map((v, i) => [v, i]));
const Q = Object.fromEntries((await sparql(`SELECT ?i ?w WHERE { ?i wdt:P31 wd:Q142327211 ; wdt:P12473 ?w }`, { fresh: true })).map(b => [b.w.replace(/^enmcw:/, "").replace(/_/g, " "), b.i.split("/").pop()]));
const byName = {}; for (const v of [...IB, ...MISS]) { byName[v.wiki.replace(/^Java Edition /, "")] ||= v.wiki; byName[v.id] ||= v.wiki; }
const idOf = Object.fromEntries([...IB, ...MISS].map(v => [v.wiki, v.id]));
const dated = Object.fromEntries([...IB, ...MISS].map(v => [v.id, Date.parse(v.time || v.date)])), when = id => dated[id] ?? NaN;
const HEAD = { "java classic": "Classic ", "java alpha": "Alpha ", "java beta": "Beta ", "java indev": "Indev ", "java infdev": "Infdev ", "pre-classic": "pre-Classic ", java: "" };
const resolve = (name, pre) => { const n = name.replace(/_(\d+)$/, " $1"), u = name.replace(/_/g, " ");
  for (const x of [pre + name, pre + n, pre + u, name, n, u]) { const t = Q[x] ? x : Q["Java Edition " + x] ? "Java Edition " + x : Q[byName[x]] ? byName[x] : null; if (t) return [Q[t], t.startsWith("Java Edition") ? t : "Java Edition " + t]; } return [null, null]; };
const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const forms = name => { const b = name.toLowerCase(); return [...new Set([b, b + "s", b + "es", b.replace(/y$/, "ies"), b.replace(/f$/, "ves")])]; };
const firstLine = (w, name) => { const t = w.search(/\{\{HistoryLine\|(java[^|}]*|pre-classic)\}\}/i); if (t < 0) return null;
  const nm = forms(name).map(f => esc(f).replace(/ /g, "[ -]")).join("|"), added = new RegExp(`\\badded (the |an? |two |\\d+ )?(new )?(${nm})(?=$|[.,;:!)]| and | \\(|<| as | with | which | that | to )`, "i");
  let pre = "", cur = ""; const re = /\{\{HistoryLine\|([^\n]*(?:\n(?!\s*\|?\{\{HistoryLine|\s*\}\}|==)[^\n]*)*)/g; re.lastIndex = t; let m;
  while ((m = re.exec(w))) { const parts = m[1].split("\n")[0].split("|"), head = parts[0].replace(/\}\}.*/, "").trim();
    if (head) { const h = head.toLowerCase(); if (/bedrock|pocket|console|education|legends|dungeons|earth|upcoming/.test(h)) return null; pre = HEAD[h] ?? pre; cur = ""; continue; }
    const ver = (parts[1] || "").trim(), dev = (parts.find(x => /^\s*dev\s*=/.test(x)) || "").replace(/^\s*dev\s*=/, "").replace(/\}\}.*/, "").trim();
    if (ver && !/=/.test(ver)) cur = ver;
    const v = dev || cur, text = m[1].replace(/\[\[(?:[^|\]]*\|)?([^\]]*)\]\]/g, "$1").replace(/\[\[File:[^\]]*\]\]/g, "");
    if (!v || v === "?" || /^\w+ \d{1,2}, \d{4}$/.test(v)) continue;
    if (added.test(text)) return { v, cur, dev, pre, line: m[0].slice(0, 160).replace(/\s+/g, " ") }; } return null; };
const resolveF = f => { const r = resolve(f.v, f.pre); if (r[0] || !f.dev || !f.cur) return r;
  const sn = (f.dev.match(/^snap(\d+)$/i) || [])[1];
  for (const x of [`${f.cur} ${f.dev}`, `${f.cur} (${f.dev.toLowerCase()})`, ...(sn ? [`${f.cur}-snapshot-${sn}`, `${f.cur} Snapshot ${sn}`] : [])]) { const q = resolve(x, f.pre); if (q[0]) return q; } return [null, null]; };
const api = async q => { for (let a = 0; ; a++) { try { return await (await fetch(`https://minecraft.wiki/api.php?format=json&${q}`, { headers: { "User-Agent": "wordlists-analysis/1.0 (research script)" }, signal: AbortSignal.timeout(60000) })).json(); } catch (e) { if (a >= 4) throw e; await sleep(4000 * (a + 1)); } } };
const text = async titles => { const out = {}; for (let k = 0; k < titles.length; k += 50) {
  const j = await api(`action=query&redirects=1&prop=revisions&rvprop=content&rvslots=main&titles=${encodeURIComponent(titles.slice(k, k + 50).join("|"))}`);
  const red = Object.fromEntries([...(j.query.normalized || []), ...(j.query.redirects || [])].map(r => [r.from, r.to]));
  const pages = Object.fromEntries(Object.values(j.query.pages).map(p => [p.title, p.revisions?.[0]?.slots?.main?.["*"] || ""]));
  for (const t of titles.slice(k, k + 50)) { let x = t; for (let i = 0; red[x] && i < 5; i++) x = red[x]; out[t] = { page: x, w: pages[x] || "" }; } await sleep(400); } return out; };
const names = Object.fromEntries(Object.keys(F).map(id => [id, (CL.blocks[id]?.name || CL.items[id]?.name).en]));
const W = await text([...new Set(Object.values(names))]);
// the first versioned Java line of the page at all, whatever it says: where the page's story starts
const pageStart = w => { const f = firstLine(w, "\u0000"), t = w.search(/\{\{HistoryLine\|(java[^|}]*|pre-classic)\}\}/i); if (t < 0) return null;
  let pre = "", cur = ""; const re = /\{\{HistoryLine\|([^\n]*)/g; re.lastIndex = t; let m;
  while ((m = re.exec(w))) { const parts = m[1].split("|"), head = parts[0].replace(/\}\}.*/, "").trim();
    if (head) { const h = head.toLowerCase(); if (/bedrock|pocket|console|education|legends|dungeons|earth|upcoming/.test(h)) return null; pre = HEAD[h] ?? pre; cur = ""; continue; }
    const ver = (parts[1] || "").trim(), dev = (parts.find(x => /^\s*dev\s*=/.test(x)) || "").replace(/^\s*dev\s*=/, "").replace(/\}\}.*/, "").trim();
    if (ver && !/=/.test(ver)) cur = ver; const v = dev || cur; if (!v || v === "?" || /^\w+ \d{1,2}, \d{4}$/.test(v)) continue;
    const [, wt] = resolveF({ v, cur, dev, pre }); if (wt) return idOf[wt] || null; } return null; };
const recs = Object.entries(F).map(([id, g]) => { const n = names[id], p = W[n], f = firstLine(p.w, n), [wq, wt] = f ? resolveF(f) : [null, null];
  return { id, name: n, page: p.page, pageStart: pageStart(p.w), game: g.status === "game" ? g.first : null, gameNote: g.status === "game" ? null : g.status + (g.first ? " " + g.first : ""), wiki: wt ? idOf[wt] || wt : null, wikiTitle: wt, wikiQ: wq, line: f?.line || null }; });
// the version page must name it (the snapshot article lists what it adds)
const VP = await text([...new Set(recs.filter(r => r.wikiTitle).map(r => r.wikiTitle))]);
for (const r of recs) r.versionNames = r.wikiTitle ? new RegExp(esc(r.name).replace(/ /g, "[ _-]"), "i").test(VP[r.wikiTitle]?.w || "") : null;
const out = {}; const c = {};
for (const r of recs) { let final = null, why;
  // the game alone only where Mojang's manifest has the snapshots (from 13w16a) and the page's history starts no earlier: a key
  // can be younger than its block (Rose => Poppy 13w36a, the wool colours' keys in b1.2, the saplings' split in 1.3)
  // on a shared page (Black Bed => Bed, Bamboo Door => Wooden Door) the page's story is the oldest member's; a member the game
  // shows later than the group's earliest is a later variant, so its own key holds; the earliest members are left open, one of
  // them is the original under an older key (Red Bed is the bed of b1.3)
  const group = r.page !== r.name ? recs.filter(o => o.page === r.page && o.game) : [], gmin = Math.min(...group.map(o => when(o.game)));
  // tried 2026-12-01 and switched off: Oak Door's key is from 14w33a, after the other woods' 14w32d, though the door is from
  // Infdev; a later key on a shared page is no proof of a later block
  const laterVariant = false && group.length > 1 && when(r.game) > gmin;
  if (r.game) { if (!r.wiki && (when(r.game) < when("13w16a") || (when(r.pageStart) < when(r.game) && !laterVariant))) why = `game ${r.game} only, not trusted (${when(r.game) < when("13w16a") ? "before 13w16a, snapshots missing from the manifest" : "the page's history starts " + r.pageStart})`;
    else if (!r.wiki) { final = r.game; why = "game; the wiki has no Java 'Added' line"; }
    else if (r.wiki === r.game) { final = r.game; why = "game and wiki agree"; }
    // the wiki earlier: Mojang's manifest lacks most snapshots before 1.6, and a key can follow a rename (Web => Cobweb), so the
    // game's version is then a later release; taken where the version's page names the block or item
    else if (when(r.wiki) < when(r.game) && r.versionNames) { final = r.wiki; why = "wiki, earlier than the game's file (a snapshot missing from the manifest, or a renamed key), the version page names it"; }
    else { why = `disagree: game ${r.game}, wiki ${r.wiki}`; } }
  else if (r.wiki && r.versionNames) { if (r.gameNote?.startsWith("wiki (b1.0") && ord[r.wiki] > ord["b1.0"]) why = `wiki ${r.wiki} later than the game's b1.0`; else { final = r.wiki; why = "wiki, the version page names it"; } }
  else why = r.wiki ? `wiki ${r.wiki}, but its page doesn't name it` : `no Java 'Added' line (${r.gameNote})`;
  out[r.id] = { ...r, final, why }; const k = final ? why : why.replace(/[: ].*/, ""); c[k] = (c[k] || 0) + 1; }
fs.writeFileSync(new URL("../_data/minecraft/blocks-items-first-final.json", import.meta.url), JSON.stringify(out, null, 1));
console.log(JSON.stringify(c, null, 1));
console.log("disagree sample:", Object.values(out).filter(o => o.why.startsWith("disagree")).slice(0, 20).map(o => `${o.id}: ${o.why}`).join("; "));
