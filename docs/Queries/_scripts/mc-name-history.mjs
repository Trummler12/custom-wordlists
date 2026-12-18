// Minecraft: Java Edition, the names its blocks, items and entities had over time, in English and German, from the game's own
// language files: per translation key the runs of one value ([first version, last version, name]).
//   en: the client jar (read by HTTP range as in mc-lang-history.mjs)
//   de: the jar where it carries one (before 1.6), else the version's asset index (minecraft/lang/de_de.json …)
// Keys: block.*, item.*, entity.*, tile.* (the pre-1.13 forms), not their .desc lines.
//   node mc-name-history.mjs <manifest.json> <out.json> [concurrency] [skip.json]
import fs from "node:fs"; import zlib from "node:zlib";
const [inFile, outFile, CONC = "6", skipFile] = process.argv.slice(2);
// backports (1.7.6 to 1.7.10 came out between the 1.8 snapshots): by date they would make Oak Trapdoor's name flip between
// "Trapdoor" and "Wooden Trapdoor"; the main line only (../_data/minecraft/backport-versions.json)
const SKIP = new Set(skipFile ? JSON.parse(fs.readFileSync(skipFile, "utf8")) : []);
const V = JSON.parse(fs.readFileSync(inFile, "utf8")).versions.filter(v => !SKIP.has(v.id)).sort((a, b) => a.releaseTime.localeCompare(b.releaseTime));
const sleep = ms => new Promise(r => setTimeout(r, ms));
const get = async (url, range) => { for (let a = 0; a < 5; a++) { try { const r = await fetch(url, { headers: range ? { Range: `bytes=${range}` } : {}, signal: AbortSignal.timeout(90000) });
  if (r.ok) return Buffer.from(await r.arrayBuffer()); } catch { } await sleep(3000 * (a + 1)); } throw new Error("fetch " + url); };
const EN = ["assets/minecraft/lang/en_us.json", "assets/minecraft/lang/en_us.lang", "assets/minecraft/lang/en_US.lang", "lang/en_US.lang"];
const DE = ["assets/minecraft/lang/de_de.json", "assets/minecraft/lang/de_de.lang", "assets/minecraft/lang/de_DE.lang", "lang/de_DE.lang"];
const KEEP = k => /^(block|item|entity|tile)\./.test(k) && !/\.desc$/.test(k);
const parse = (name, txt) => { const o = {};
  if (name.endsWith(".json")) { for (const [k, v] of Object.entries(JSON.parse(txt))) if (KEEP(k)) o[k] = v; }
  else for (const l of txt.split(/\r?\n/)) { const i = l.indexOf("="); if (i > 0) { const k = l.slice(0, i).trim(); if (KEEP(k)) o[k] = l.slice(i + 1).trim(); } }
  return o; };
// the jar's files by name, from its central directory: { name: reader }
async function jarFiles(jar, size, wanted) {
  const tail = await get(jar, `${Math.max(0, size - 65557)}-${size - 1}`), e = tail.lastIndexOf(Buffer.from([0x50, 0x4b, 0x05, 0x06]));
  if (e < 0) throw new Error("no end record");
  const cdSize = tail.readUInt32LE(e + 12), cdOff = tail.readUInt32LE(e + 16), cd = await get(jar, `${cdOff}-${cdOff + cdSize - 1}`), out = {};
  for (let p = 0; p < cd.length;) { const nl = cd.readUInt16LE(p + 28), xl = cd.readUInt16LE(p + 30), cl = cd.readUInt16LE(p + 32), name = cd.toString("utf8", p + 46, p + 46 + nl);
    if (wanted.includes(name)) { const method = cd.readUInt16LE(p + 10), csize = cd.readUInt32LE(p + 20), loff = cd.readUInt32LE(p + 42);
      out[name] = async () => { const lh = await get(jar, `${loff}-${loff + 29}`), start = loff + 30 + lh.readUInt16LE(26) + lh.readUInt16LE(28);
        const raw = csize ? await get(jar, `${start}-${start + csize - 1}`) : Buffer.alloc(0); return (method === 8 ? zlib.inflateRawSync(raw) : raw).toString("utf8"); }; }
    p += 46 + nl + xl + cl; }
  return out; }
const indexes = {};
async function version(v) {
  const meta = JSON.parse((await get(v.url)).toString("utf8")), c = meta.downloads?.client, res = { en: null, de: null };
  if (c) { const f = await jarFiles(c.url, c.size, [...EN, ...DE]);
    const en = EN.find(n => f[n]); if (en) res.en = parse(en, await f[en]());
    const de = DE.find(n => f[n]); if (de) res.de = parse(de, await f[de]()); }
  if (!res.de && meta.assetIndex?.url) {
    const idx = indexes[meta.assetIndex.url] ||= JSON.parse((await get(meta.assetIndex.url)).toString("utf8")).objects;
    const k = ["minecraft/lang/de_de.json", "minecraft/lang/de_de.lang", "minecraft/lang/de_DE.lang", "lang/de_DE.lang"].find(x => idx[x]);
    if (k) { const h = idx[k].hash; res.de = parse(k, (await get(`https://resources.download.minecraft.net/${h.slice(0, 2)}/${h}`)).toString("utf8")); } }
  return res; }
// runs: per language and key, [first, last, name]; folded in version order as the results come in
const runs = { en: {}, de: {} }, open = { en: {}, de: {} }, missing = { en: [], de: [] }, done = []; let next = 0, ptr = 0, n = 0;
const fold = () => { while (ptr < V.length && done[ptr] !== undefined) { const r = done[ptr], id = V[ptr].id;
  for (const lg of ["en", "de"]) { const m = r?.[lg]; if (!m) { missing[lg].push(id); continue; }
    for (const [k, val] of Object.entries(m)) { const cur = open[lg][k];
      if (cur && cur[2] === val && cur.gapless) { cur[1] = id; continue; }
      const run = [id, id, val]; run.gapless = true; (runs[lg][k] ||= []).push(run); open[lg][k] = run; }
    // a key absent from this version closes its run
    for (const k of Object.keys(open[lg])) if (!(k in m)) { open[lg][k].gapless = false; delete open[lg][k]; } }
  done[ptr] = null; ptr++; } };
const worker = async () => { while (next < V.length) { const i = next++;
  try { done[i] = await version(V[i]); } catch (e) { done[i] = null; console.error(V[i].id, e.message); }
  fold(); if (++n % 50 === 0) console.error(`versions ${n} / ${V.length}`); } };
await Promise.all(Array.from({ length: +CONC }, worker)); fold();
const strip = o => Object.fromEntries(Object.entries(o).map(([k, rs]) => [k, rs.map(r => [r[0], r[1], r[2]])]));
fs.writeFileSync(outFile, JSON.stringify({ order: V.map(v => v.id), missing, en: strip(runs.en), de: strip(runs.de) }));
console.log("versions", V.length, "| without en", missing.en.length, "| without de", missing.de.length, "| keys en", Object.keys(runs.en).length, "de", Object.keys(runs.de).length);
