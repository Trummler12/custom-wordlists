// Minecraft: Java Edition, from the game itself: for every translation key (entity.minecraft.*, block.*, item.*, biome.*,
// enchantment.*) the first and the last version whose English language file has it. Reads each version's client jar from Mojang
// by HTTP range: the zip's end record, its central directory, then only the language file, so a version costs ~2 MB, not 25.
// Lang files: assets/minecraft/lang/en_us.json (18w02a on), assets/minecraft/lang/en_us.lang (16w32a to 18w01a, lower case),
// assets/minecraft/lang/en_US.lang (1.6 to 1.10), lang/en_US.lang (older).
// With "fill", reads only the versions <out.json> lists without a language file and merges them in (the first run of 2026-11-29
// missed the lower-case name, so 16w32a to 18w01a were empty).
//   node mc-lang-history.mjs <manifest.json> <out.json> [concurrency] [fill]
import fs from "node:fs"; import zlib from "node:zlib";
const [inFile, outFile, CONC = "4", MODE] = process.argv.slice(2);
const ALL = JSON.parse(fs.readFileSync(inFile, "utf8")).versions.sort((a, b) => a.releaseTime.localeCompare(b.releaseTime));
const OLD = MODE === "fill" ? JSON.parse(fs.readFileSync(outFile, "utf8")) : null;
const V = OLD ? ALL.filter(v => OLD.noLang.includes(v.id)) : ALL;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const get = async (url, range) => { for (let a = 0; a < 5; a++) { try { const r = await fetch(url, { headers: range ? { Range: `bytes=${range}` } : {}, signal: AbortSignal.timeout(60000) });
  if (r.ok) return Buffer.from(await r.arrayBuffer()); } catch { } await sleep(3000 * (a + 1)); } throw new Error("fetch " + url); };
const NAMES = ["assets/minecraft/lang/en_us.json", "assets/minecraft/lang/en_us.lang", "assets/minecraft/lang/en_US.lang", "lang/en_US.lang"];
async function langOf(jar, size) {
  const tail = await get(jar, `${Math.max(0, size - 65557)}-${size - 1}`), e = tail.lastIndexOf(Buffer.from([0x50, 0x4b, 0x05, 0x06]));
  if (e < 0) throw new Error("no end record");
  const cdSize = tail.readUInt32LE(e + 12), cdOff = tail.readUInt32LE(e + 16), cd = await get(jar, `${cdOff}-${cdOff + cdSize - 1}`);
  for (let p = 0; p < cd.length;) { const nl = cd.readUInt16LE(p + 28), xl = cd.readUInt16LE(p + 30), cl = cd.readUInt16LE(p + 32), name = cd.toString("utf8", p + 46, p + 46 + nl);
    if (NAMES.includes(name)) { const method = cd.readUInt16LE(p + 10), csize = cd.readUInt32LE(p + 20), loff = cd.readUInt32LE(p + 42);
      const lh = await get(jar, `${loff}-${loff + 29}`), start = loff + 30 + lh.readUInt16LE(26) + lh.readUInt16LE(28);
      const raw = csize ? await get(jar, `${start}-${start + csize - 1}`) : Buffer.alloc(0), txt = (method === 8 ? zlib.inflateRawSync(raw) : raw).toString("utf8");
      return name.endsWith(".json") ? Object.keys(JSON.parse(txt)) : txt.split(/\r?\n/).map(l => l.split("=")[0].trim()).filter(Boolean); }
    p += 46 + nl + xl + cl; }
  return null; }
const first = {}, last = {}, done = {}; let next = 0, n = 0;
const worker = async () => { while (next < V.length) { const i = next++, v = V[i];
  try { const meta = JSON.parse((await get(v.url)).toString("utf8")), c = meta.downloads?.client; done[i] = c ? await langOf(c.url, c.size) : null; }
  catch (e) { done[i] = null; console.error(v.id, e.message); }
  if (++n % 50 === 0) console.error(`versions ${n} / ${V.length}`); } };
await Promise.all(Array.from({ length: +CONC }, worker));
const noLang = [];
if (OLD) { // merge: a filled version moves a key's first earlier or its last later
  const pos = Object.fromEntries(ALL.map((v, i) => [v.id, i])); Object.assign(first, OLD.first); Object.assign(last, OLD.last);
  V.forEach((v, i) => { const keys = done[i]; if (!keys) { noLang.push(v.id); return; }
    for (const k of keys) { if (!first[k] || pos[v.id] < pos[first[k]]) first[k] = v.id; if (!last[k] || pos[v.id] > pos[last[k]]) last[k] = v.id; } });
  noLang.push(...OLD.noLang.filter(id => !V.some(v => v.id === id)));
  fs.writeFileSync(outFile, JSON.stringify({ order: ALL.map(v => v.id), noLang: ALL.map(v => v.id).filter(id => noLang.includes(id)), first, last }));
} else {
V.forEach((v, i) => { const keys = done[i]; if (!keys) { noLang.push(v.id); return; } for (const k of keys) { first[k] ??= v.id; last[k] = v.id; } });
fs.writeFileSync(outFile, JSON.stringify({ order: V.map(v => v.id), noLang, first, last })); }
console.log("versions", V.length, "| without a language file", noLang.length, "| keys", Object.keys(first).length, "| first with one:", V.find((v, i) => done[i])?.id);
