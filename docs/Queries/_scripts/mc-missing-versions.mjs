// Minecraft: Java Edition versions that minecraft.wiki documents but Mojang's version manifest lacks (old snapshots such as 12w36a,
// Classic and Indev builds, Beta pre-releases, experimental snapshots, Combat Tests): every page in the wiki's version categories
// (server-only builds and unreleased previews left out) minus the 927 pages the manifest's versions resolved to, with the infobox
// (type, parent, prev, next, date) and the id the archived jar or json carries (12w36a, b1.8-pre1-081459), else the title's.
//   node mc-missing-versions.mjs <wiki.json> <out.json>
import fs from "node:fs";
const [wikiFile, outFile] = process.argv.slice(2);
const UA = { headers: { "User-Agent": "wordlists-analysis/1.0 (research script)" } }, sleep = ms => new Promise(r => setTimeout(r, ms));
const api = async q => { for (let a = 0; a < 5; a++) { try { const r = await fetch(`https://minecraft.wiki/api.php?format=json&${q}`, { ...UA, signal: AbortSignal.timeout(60000) }); if (r.ok) return r.json(); } catch { } await sleep(5000 * (a + 1)); } throw new Error(q); };
const members = async (c, type) => { const out = []; let cont = "";
  do { const j = await api(`action=query&list=categorymembers&cmtitle=${encodeURIComponent(c)}&cmlimit=500&cmtype=${type}${cont}`); out.push(...j.query.categorymembers);
    cont = j.continue ? "&cmcontinue=" + encodeURIComponent(j.continue.cmcontinue) : ""; await sleep(300); } while (cont);
  return out; };
const SKIP = /server|Unreleased|missing pre-reupload|without unedited|Minecraft Indev/i;
const cats = new Set(), queue = ["Category:Java Edition versions"];
while (queue.length) { const c = queue.shift(); if (cats.has(c) || SKIP.test(c)) continue; cats.add(c); for (const s of await members(c, "subcat")) queue.push(s.title); }
const pages = new Set();
for (const c of cats) for (const p of await members(c, "page")) if (p.ns === 0) pages.add(p.title);
const known = new Set(JSON.parse(fs.readFileSync(wikiFile, "utf8")).map(v => v.wiki));
const miss = [...pages].filter(t => !known.has(t) && /^Java Edition /.test(t)).sort();
const field = (w, k) => { const m = w.match(new RegExp(`\\|\\s*${k}\\s*=([^|}\\n]*)`)); return m ? m[1].replace(/\[\[|\]\]|'''/g, "").replace(/^\*+/, "").replace(/<[^>]+>/g, "").trim() || null : null; };
const out = [];
for (let k = 0; k < miss.length; k += 40) { const t = miss.slice(k, k + 40);
  const j = await api(`action=query&prop=revisions&rvprop=content&rvslots=main&titles=${encodeURIComponent(t.join("|"))}`);
  for (const p of Object.values(j.query.pages)) { const w = p.revisions?.[0]?.slots?.main?.["*"] || "";
    const ib = (w.replace(/<!--[\s\S]*?-->/g, "").replace(/<ref[^>]*\/>/g, "").replace(/<ref[\s\S]*?<\/ref>/g, "").match(/\{\{Infobox version[\s\S]*?\n\}\}/) || [""])[0];
    if (!ib) continue;   // a page without a version infobox (a list or overview) is no version
    const id = (ib.match(/versions\/v1\/([^\s/]+?)\.json/) || ib.match(/\/([^/|\s]+?)\.jar\|Client/) || [])[1] || p.title.replace(/^Java Edition /, "");
    out.push({ wiki: p.title, id, wikiType: field(ib, "type"), parent: field(ib, "parent"), prev: field(ib, "prev"), next: field(ib, "next"), date: field(ib, "date"),
      aprilFools: /\{\{April Fools/i.test(w), cats: undefined }); }
  await sleep(400); }
fs.writeFileSync(outFile, JSON.stringify(out, null, 1));
const c = {}; for (const o of out) c[o.wikiType] = (c[o.wikiType] || 0) + 1;
console.log("categories", cats.size, "| version pages", pages.size, "| not in the manifest", miss.length, "| with an infobox", out.length, "|", JSON.stringify(c));
