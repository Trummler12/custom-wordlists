// Minecraft: Java Edition versions from Mojang's manifest, matched to their minecraft.wiki page (for P12473 and to read what a
// version leads to). Title candidates per id form, resolved by the wiki's API with redirects.
//   node mc-version-wiki.mjs <manifest.json> <out.json>
import fs from "node:fs";
const [inFile, outFile] = process.argv.slice(2);
const V = JSON.parse(fs.readFileSync(inFile, "utf8")).versions;
const UA = { headers: { "User-Agent": "wordlists-analysis/1.0 (research script)" } }, sleep = ms => new Promise(r => setTimeout(r, ms));
const cands = id => { const J = s => "Java Edition " + s, out = [];
  let m;
  if ((m = id.match(/^(.+?)-pre-?(\d+)$/i))) out.push(J(`${m[1]} Pre-Release ${m[2]}`));
  if ((m = id.match(/^(.+?)-rc-?(\d+)$/i))) out.push(J(`${m[1]} Release Candidate ${m[2]}`));
  if ((m = id.match(/^(.+?)-snapshot-(\d+)$/i))) out.push(J(`${m[1]} Snapshot ${m[2]}`));
  if ((m = id.match(/^a(\d.*)$/))) out.push(J(`Alpha v${m[1]}`), J(`Alpha ${m[1]}`));
  if ((m = id.match(/^b(\d.*)$/))) out.push(J(`Beta ${m[1]}`));
  if ((m = id.match(/^c(\d.*)$/))) out.push(J(`Classic ${m[1]}`), J(`Classic ${m[1].replace(/_/g, " ")}`));
  if ((m = id.match(/^inf-(\d+)$/))) out.push(J(`Infdev ${m[1]}`));
  if ((m = id.match(/^rd-(\d+)$/))) out.push(J(`pre-Classic rd-${m[1]}`));
  out.push(J(id)); return [...new Set(out)]; };
const want = V.map(v => ({ id: v.id, type: v.type, time: v.releaseTime, c: cands(v.id) }));
const all = [...new Set(want.flatMap(w => w.c))], res = {};
for (let k = 0; k < all.length; k += 50) { const t = all.slice(k, k + 50);
  let j; for (let a = 0; a < 4 && !j; a++) { try { j = await (await fetch(`https://minecraft.wiki/api.php?action=query&format=json&redirects=1&titles=${encodeURIComponent(t.join("|"))}`, UA)).json(); } catch { await sleep(5000); } }
  const norm = Object.fromEntries((j.query.normalized || []).map(n => [n.from, n.to])), red = Object.fromEntries((j.query.redirects || []).map(r => [r.from, r.to]));
  const ok = new Set(Object.values(j.query.pages).filter(p => !("missing" in p)).map(p => p.title));
  for (const x of t) { const n = norm[x] || x, f = red[n] || n; if (ok.has(f)) res[x] = f; }
  await sleep(300); }
const out = want.map(w => ({ id: w.id, type: w.type, time: w.time, wiki: w.c.map(c => res[c]).find(Boolean) || null }));
fs.writeFileSync(outFile, JSON.stringify(out, null, 1));
const miss = out.filter(o => !o.wiki); console.log("versions", out.length, "| wiki page found", out.length - miss.length, "| missing", miss.length, miss.slice(0, 25).map(m => m.id).join(", "));
