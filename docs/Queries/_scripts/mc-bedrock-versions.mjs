// Minecraft: Bedrock Edition versions (with the Pocket Edition ones before the rename), from minecraft.wiki's version categories:
// every page with a version infobox, its type (release, beta, preview), parent, prev / next, date, and the official page its date
// cites where it has one ({{Mcnet|<slug>}} => a minecraft.net article, or a cited feedback.minecraft.net / help.minecraft.net /
// minecraft.net URL), which then serves as the source instead of the wiki (Trummler 2026-11-29: official sources first).
//   node mc-bedrock-versions.mjs <out.json>
import fs from "node:fs";
const outFile = process.argv[2], UA = { headers: { "User-Agent": "wordlists-analysis/1.0 (research script)" } }, sleep = ms => new Promise(r => setTimeout(r, ms));
const api = async q => { for (let a = 0; a < 5; a++) { try { const r = await fetch(`https://minecraft.wiki/api.php?format=json&${q}`, { ...UA, signal: AbortSignal.timeout(60000) }); if (r.ok) return r.json(); } catch { } await sleep(5000 * (a + 1)); } throw new Error(q); };
const members = async (c, type) => { const out = []; let cont = "";
  do { const j = await api(`action=query&list=categorymembers&cmtitle=${encodeURIComponent(c)}&cmlimit=500&cmtype=${type}${cont}`); out.push(...j.query.categorymembers);
    cont = j.continue ? "&cmcontinue=" + encodeURIComponent(j.continue.cmcontinue) : ""; await sleep(300); } while (cont);
  return out; };
const SKIP = /server|Unreleased|missing|without|Education|Legacy Console|China/i;
const cats = new Set(), queue = ["Category:Bedrock Edition versions"];
while (queue.length) { const c = queue.shift(); if (cats.has(c) || SKIP.test(c)) continue; cats.add(c); for (const s of await members(c, "subcat")) queue.push(s.title); }
const pages = new Set(); for (const c of cats) for (const p of await members(c, "page")) if (p.ns === 0) pages.add(p.title);
const titles = [...pages].filter(t => /^(Bedrock Edition|Pocket Edition) /.test(t) && !t.includes("/")).sort();
const strip = s => s.replace(/<ref[\s\S]*?(<\/ref>|\/>)/g, "").replace(/\[\[(?:[^|\]]*\|)?([^\]]*)\]\]/g, "$1").replace(/'''?/g, "").replace(/<[^>]+>/g, "").trim();
const field = (ib, k) => { const m = ib.match(new RegExp(`\\|\\s*${k}\\s*=([\\s\\S]*?)(?=\\n\\s*\\||\\n\\}\\})`)); return m ? m[1] : null; };
// the official changelog anywhere on the page: a {{mcnet|<slug>|<title>}} or a cited minecraft.net / feedback / help URL whose title
// or address carries the version number (1.21.130.24 as 1.21.130.24 or 1-21-130-24), the feedback article first
const official = (w, id) => { if (!id) return null; const re = new RegExp(id.replace(/\./g, "[.-]") + "(?![\\d])", "i"), c = [];
  for (const m of w.matchAll(/\{\{cite\|url=\s*(https?:\/\/(?:www\.)?(?:feedback\.minecraft\.net|help\.minecraft\.net|minecraft\.net)[^\s|}]*)[^}]*?title=([^|}]*)/gi)) if (re.test(m[1]) || re.test(m[2])) c.push(m[1]);
  for (const m of w.matchAll(/\{\{mcnet\|([^|}]+)\|?([^|}]*)/gi)) if (re.test(m[1]) || re.test(m[2])) c.push(`https://www.minecraft.net/en-us/article/${m[1].trim()}`);
  return c.find(u => /feedback/.test(u)) || c[0] || null; };
const out = [];
for (let k = 0; k < titles.length; k += 40) { const t = titles.slice(k, k + 40);
  const j = await api(`action=query&prop=revisions&rvprop=content&rvslots=main&titles=${encodeURIComponent(t.join("|"))}`);
  for (const p of Object.values(j.query.pages)) { const w = (p.revisions?.[0]?.slots?.main?.["*"] || "").replace(/<!--[\s\S]*?-->/g, "");
    const ib = (w.match(/\{\{Infobox version[\s\S]*?\n\}\}/) || [""])[0]; if (!ib) continue;
    const date = field(ib, "date");
    out.push({ wiki: p.title, id: strip(field(ib, "title") || "").replace(/^v/, "") || null, type: strip(field(ib, "type") || "") || null, parent: strip(field(ib, "parent") || "") || null,
      prev: strip(field(ib, "prev") || "") || null, next: strip(field(ib, "next") || "") || null, date: date ? strip(date) : null, src: official(w, strip(field(ib, "title") || "").replace(/^v/, "")), aprilFools: /\{\{April Fools/i.test(w) }); }
  await sleep(400); }
fs.writeFileSync(outFile, JSON.stringify(out, null, 1));
const c = {}; for (const o of out) c[o.type || "release"] = (c[o.type || "release"] || 0) + 1;
console.log("categories", cats.size, "| pages", titles.length, "| with an infobox", out.length, "|", JSON.stringify(c), "| with an official source", out.filter(o => o.src).length);
