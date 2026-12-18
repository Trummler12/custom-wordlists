// Reads the version infobox of each Java Edition version page on minecraft.wiki (from mc-version-wiki.mjs): type, parent (the
// release a snapshot leads to), prev / next, the update name, and whether the page carries the April Fools template.
//   node mc-version-infobox.mjs <wiki.json> <out.json>
import fs from "node:fs";
const [inFile, outFile] = process.argv.slice(2);
const V = JSON.parse(fs.readFileSync(inFile, "utf8"));
const UA = { headers: { "User-Agent": "wordlists-analysis/1.0 (research script)" } }, sleep = ms => new Promise(r => setTimeout(r, ms));
const titles = [...new Set(V.map(v => v.wiki))], box = {};
const field = (w, k) => { const m = w.match(new RegExp(`\\|\\s*${k}\\s*=([^|}\\n]*)`)); return m ? m[1].replace(/\[\[|\]\]|'''/g, "").replace(/^\*+/, "").replace(/<[^>]+>/g, "").trim() || null : null; };
for (let k = 0; k < titles.length; k += 40) { const t = titles.slice(k, k + 40);
  let j; for (let a = 0; a < 4 && !j?.query; a++) { try { j = await (await fetch(`https://minecraft.wiki/api.php?action=query&format=json&prop=revisions&rvprop=content&rvslots=main&titles=${encodeURIComponent(t.join("|"))}`, UA)).json(); } catch { await sleep(5000); } }
  for (const p of Object.values(j.query.pages)) { const w = p.revisions?.[0]?.slots?.main?.["*"] || "", ib = (w.replace(/<!--[\s\S]*?-->/g, "").replace(/<ref[^>]*\/>/g, "").replace(/<ref[\s\S]*?<\/ref>/g, "").match(/\{\{Infobox version[\s\S]*?\n\}\}/) || [""])[0];
    box[p.title] = { wikiType: field(ib, "type"), parent: field(ib, "parent"), prev: field(ib, "prev"), next: field(ib, "next"), name: field(ib, "name"), date: field(ib, "date"), aprilFools: /\{\{April Fools/i.test(w) }; }
  await sleep(400); }
const out = V.map(v => ({ ...v, ...(box[v.wiki] || {}) }));
fs.writeFileSync(outFile, JSON.stringify(out, null, 1));
const c = {}; for (const o of out) c[o.wikiType] = (c[o.wikiType] || 0) + 1;
console.log("versions", out.length, "| infobox types", JSON.stringify(c), "| April Fools", out.filter(o => o.aprilFools).map(o => o.id).join(", "), "| with parent", out.filter(o => o.parent).length);
