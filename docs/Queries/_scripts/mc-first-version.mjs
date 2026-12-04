// Minecraft blocks and items: the first Java version from the game's own language files (_data/minecraft/lang-history.json).
// 17w47a (The Flattening) renamed every block and item key (tile.stone.name => block.minecraft.stone), so for a key first seen there the old key
// is found by its English name in 17w46a and that key's first version taken. A first version of b1.0 means "b1.0 or earlier"
// (no version before it ships a language file); those, and names that changed in 17w47a, go to the wiki pass.
//   node mc-first-version.mjs
import fs from "node:fs"; import zlib from "node:zlib";
const H = JSON.parse(fs.readFileSync(new URL("../_data/minecraft/lang-history.json", import.meta.url), "utf8"));
const M = JSON.parse(fs.readFileSync(new URL("../_data/minecraft/manifest.json", import.meta.url), "utf8")).versions;
const CL = JSON.parse(fs.readFileSync(new URL("../_data/minecraft/classification.json", import.meta.url), "utf8"));
const get = async (url, range) => Buffer.from(await (await fetch(url, { headers: range ? { Range: `bytes=${range}` } : {} })).arrayBuffer());
const NAMES = ["assets/minecraft/lang/en_us.json", "assets/minecraft/lang/en_us.lang", "assets/minecraft/lang/en_US.lang"];
async function lang(id) {
  const meta = JSON.parse((await get(M.find(v => v.id === id).url)).toString("utf8")), { url, size } = meta.downloads.client;
  const tail = await get(url, `${size - 65557}-${size - 1}`), e = tail.lastIndexOf(Buffer.from([0x50, 0x4b, 0x05, 0x06]));
  const cdSize = tail.readUInt32LE(e + 12), cdOff = tail.readUInt32LE(e + 16), cd = await get(url, `${cdOff}-${cdOff + cdSize - 1}`);
  for (let p = 0; p < cd.length;) { const nl = cd.readUInt16LE(p + 28), xl = cd.readUInt16LE(p + 30), cl = cd.readUInt16LE(p + 32), name = cd.toString("utf8", p + 46, p + 46 + nl);
    if (NAMES.includes(name)) { const method = cd.readUInt16LE(p + 10), csize = cd.readUInt32LE(p + 20), loff = cd.readUInt32LE(p + 42);
      const lh = await get(url, `${loff}-${loff + 29}`), start = loff + 30 + lh.readUInt16LE(26) + lh.readUInt16LE(28);
      const txt = (method === 8 ? zlib.inflateRawSync(await get(url, `${start}-${start + csize - 1}`)) : await get(url, `${start}-${start + csize - 1}`)).toString("utf8");
      return name.endsWith(".json") ? JSON.parse(txt) : Object.fromEntries(txt.split(/\r?\n/).filter(l => l.includes("=")).map(l => [l.slice(0, l.indexOf("=")).trim(), l.slice(l.indexOf("=") + 1).trim()])); }
    p += 46 + nl + xl + cl; } }
const SWITCH = "17w47a", before = await lang("17w46a"), after = await lang(SWITCH);
const byName = {}; for (const [k, v] of Object.entries(before)) if (/^(tile|item)\./.test(k) && k.endsWith(".name")) (byName[v] ||= []).push(k);
const order = H.order, idx = v => order.indexOf(v), out = {};
for (const [id, isBlock] of [...Object.keys(CL.blocks).filter(b => CL.blocks[b].item).map(b => [b, true]), ...Object.keys(CL.items).map(i => [i, false])]) {
  const key = (isBlock ? "block" : "item") + ".minecraft." + id; let first = H.first[key], via = "key";
  if (first === SWITCH) { const olds = byName[after[key]] || []; const f = olds.map(k => H.first[k]).filter(Boolean).sort((a, b) => idx(a) - idx(b))[0];
    if (f) { first = f; via = "old key " + olds.join(", "); } else via = "renamed in 17w47a: " + (after[key] || "?"); }
  out[id] = { first, via, status: !first ? "none" : via.startsWith("renamed") ? "wiki" : first === "b1.0" ? "wiki (b1.0 or earlier)" : "game" }; }
fs.writeFileSync(new URL("../_data/minecraft/blocks-items-first.json", import.meta.url), JSON.stringify(out, null, 1));
const c = {}; for (const o of Object.values(out)) c[o.status] = (c[o.status] || 0) + 1; console.log(JSON.stringify(c));
console.log("renamed sample:", Object.entries(out).filter(([, o]) => o.via.startsWith("renamed")).slice(0, 25).map(([k, o]) => k + " (" + o.via.slice(18) + ")").join("; "));
