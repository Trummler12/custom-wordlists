// Reads (never runs) the unobfuscated server classes (26.1 on): each class's superclass, and the class each registered block / item
// is built with, from the static initializers of Blocks and Items; writes classes.json next to the unpacked jar.
//   node mc-class-read.mjs <dir>/ex
import fs from "node:fs"; import path from "node:path";
const ROOT = process.argv[2];
function parse(file) {
  const b = fs.readFileSync(file); let o = 10; const n = b.readUInt16BE(8), cp = [null];
  for (let i = 1; i < n; i++) { const t = b[o]; let e = { t };
    switch (t) {
      case 1: { const l = b.readUInt16BE(o + 1); e.s = b.toString("utf8", o + 3, o + 3 + l); o += 3 + l; break; }
      case 3: case 4: o += 5; break;
      case 5: case 6: o += 9; cp.push(e); i++; cp.push(null); continue;
      case 7: case 8: case 16: case 19: case 20: e.a = b.readUInt16BE(o + 1); o += 3; break;
      case 9: case 10: case 11: case 12: case 17: case 18: e.a = b.readUInt16BE(o + 1); e.b = b.readUInt16BE(o + 3); o += 5; break;
      case 15: e.k = b[o + 1]; e.a = b.readUInt16BE(o + 2); o += 4; break;
      default: throw new Error("cp tag " + t + " in " + file); }
    cp.push(e); }
  const S = i => cp[i]?.s, C = i => S(cp[i].a);
  const acc = b.readUInt16BE(o), self = C(b.readUInt16BE(o + 2)), sup = b.readUInt16BE(o + 4) ? C(b.readUInt16BE(o + 4)) : null; o += 6;
  const ni = b.readUInt16BE(o); o += 2 + 2 * ni;
  const skipMembers = () => { const c = b.readUInt16BE(o); o += 2; const out = [];
    for (let i = 0; i < c; i++) { const m = { name: S(b.readUInt16BE(o + 2)), desc: S(b.readUInt16BE(o + 4)) }; const ac = b.readUInt16BE(o + 6); o += 8;
      for (let j = 0; j < ac; j++) { const an = S(b.readUInt16BE(o)), len = b.readUInt32BE(o + 2); if (an === "Code") { const cl = b.readUInt32BE(o + 10); m.code = b.subarray(o + 14, o + 14 + cl); } o += 6 + len; }
      out.push(m); } return out; };
  skipMembers(); const methods = skipMembers();
  // bootstrap methods
  const ac = b.readUInt16BE(o); o += 2; let bsm = [];
  for (let j = 0; j < ac; j++) { const an = S(b.readUInt16BE(o)), len = b.readUInt32BE(o + 2);
    if (an === "BootstrapMethods") { let p = o + 6; const k = b.readUInt16BE(p); p += 2;
      for (let x = 0; x < k; x++) { const ref = b.readUInt16BE(p), na = b.readUInt16BE(p + 2); const args = []; for (let y = 0; y < na; y++) args.push(b.readUInt16BE(p + 4 + 2 * y)); bsm.push({ ref, args }); p += 4 + 2 * na; } }
    o += 6 + len; }
  return { self, sup, acc, cp, S, C, methods, bsm };
}
// opcode lengths (enough for straight-line scanning; tableswitch/lookupswitch handled)
const LEN = {}; for (let i = 0; i < 256; i++) LEN[i] = 1;
for (const i of [16, 18, 21, 22, 23, 24, 25, 54, 55, 56, 57, 58, 169, 188]) LEN[i] = 2;
for (const i of [17, 19, 20, 132, 153, 154, 155, 156, 157, 158, 159, 160, 161, 162, 163, 164, 165, 166, 167, 168, 178, 179, 180, 181, 182, 183, 184, 187, 189, 192, 193, 198, 199]) LEN[i] = 3;
LEN[197] = 4; LEN[185] = 5; LEN[186] = 5; LEN[200] = 5; LEN[201] = 5;
function* ops(code) { let p = 0; while (p < code.length) { const op = code[p];
  if (op === 170 || op === 171) { let q = p + 1; while (q % 4) q++; if (op === 170) { const lo = code.readInt32BE(q + 4), hi = code.readInt32BE(q + 8); yield [op, p]; p = q + 12 + 4 * (hi - lo + 1); } else { const np = code.readInt32BE(q + 4); yield [op, p]; p = q + 8 + 8 * np; } continue; }
  if (op === 196) { yield [op, p]; p += code[p + 1] === 132 ? 6 : 4; continue; }
  yield [op, p]; p += LEN[op]; } }
const files = []; (function walk(d) { for (const f of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, f.name); if (f.isDirectory()) walk(p); else if (f.name.endsWith(".class")) files.push(p); } })(path.join(ROOT, "net/minecraft/world"));
const sup = {}; for (const f of files) { try { const c = parse(f); sup[c.self] = c.sup; } catch (e) { } }
// a registry class: map each registered name to the class constructed for it
function registry(file, owner, base) {
  const isA = k => { for (let x = k, i = 0; x && i < 30; x = sup[x], i++) if (x === base) return true; return false; };
  const c = parse(file), { cp, S, C } = c, lambdas = Object.fromEntries(c.methods.map(m => [m.name + m.desc, m]));
  const firstNew = (m, depth = 0) => { if (!m?.code) return null; for (const [op, p] of ops(m.code)) {
      if (op === 187 && isA(C(m.code.readUInt16BE(p + 1)))) return C(m.code.readUInt16BE(p + 1));
      if (op === 186 && depth < 2) { const r = indy(m.code.readUInt16BE(p + 1), depth + 1); if (r) return r; } } return null; };
  const handle = (h, depth) => { const mh = cp[h]; if (mh?.t !== 15) return null; const ref = cp[mh.a], cls = C(ref.a), nt = cp[ref.b], name = S(nt.a), desc = S(nt.b);
    if (name === "<init>") return isA(cls) ? cls : null; if (cls === owner) return firstNew(lambdas[name + desc], depth); return null; };
  const indy = (idx, depth = 0) => { const e = cp[idx], bm = c.bsm[e.a]; for (const a of bm.args) { const r = handle(a, depth); if (r) return r; } return null; };
  const out = {}; const clinit = c.methods.find(m => m.name === "<clinit>");
  let cls = null, blockItem = false;
  for (const [op, p] of ops(clinit.code)) {
    if (op === 186) { const r = indy(clinit.code.readUInt16BE(p + 1)); if (r && !cls) cls = r; }
    else if (op === 187) { const k = C(clinit.code.readUInt16BE(p + 1)); if (!cls && isA(k)) cls = k; }
    else if (op === 184) { const ref = cp[clinit.code.readUInt16BE(p + 1)], nm = S(cp[ref.b].a); if (/^registerBlock/.test(nm)) blockItem = true; const H = { registerStair: "StairBlock", registerLegacyStair: "StairBlock", registerSlab: "SlabBlock", registerWall: "WallBlock" }; if (H[nm] && !cls) cls = "net/minecraft/world/level/block/" + H[nm]; }
    else if (op === 179) { const f = cp[cp[clinit.code.readUInt16BE(p + 1)].b], d = S(f.b);
      if (d === "L" + base + ";") out[S(f.a).toLowerCase()] = { cls: cls || base, blockItem }; else if (/Collection;$/.test(d)) out["@" + S(f.a).toLowerCase()] = { cls: cls || base, coll: d.split("/").pop().slice(0, -1) }; cls = null; blockItem = false; } }
  return out;
}
const blocks = registry(path.join(ROOT, "net/minecraft/world/level/block/Blocks.class"), "net/minecraft/world/level/block/Blocks", "net/minecraft/world/level/block/Block");
const items = registry(path.join(ROOT, "net/minecraft/world/item/Items.class"), "net/minecraft/world/item/Items", "net/minecraft/world/item/Item");
fs.writeFileSync(path.join(ROOT, "..", "classes.json"), JSON.stringify({ sup, blocks, items }, null, 1));
console.log("classes", Object.keys(sup).length, "blocks", Object.keys(blocks).length, "items", Object.keys(items).length);
console.log(Object.entries(blocks).slice(0, 12).map(([k, v]) => k + "=" + (v.cls || "?").split("/").pop()).join(" "));
console.log(Object.entries(items).slice(0, 12).map(([k, v]) => k + "=" + (v.cls || "?").split("/").pop()).join(" "));
