// CreativeModeTabs: which items each creative tab lists, read from `javap -c -p -v -constants` of the class (its bootstrap
// method registers the tabs, each with a display-items lambda; the lambdas name Items.* fields and colour collections).
//   node mc-class-tabs.mjs tabsv.txt tabs.json
import fs from "node:fs";
const t = fs.readFileSync(process.argv[2], "utf8").split(/\r?\n/);
// constant pool: #n = MethodHandle ... #m  // REF_invokeStatic net/.../CreativeModeTabs.lambda$static$3:(...)
const bsm = []; let inB = false;
for (const l of t) { if (/^BootstrapMethods:/.test(l)) inB = true; else if (inB) { const m = l.match(/^\s+(\d+): #\d+ REF_invokeStatic/); if (m) bsm[+m[1]] = []; const a = l.match(/REF_invoke\w+ [\w\/$]+\.(lambda\$[\w$]+)/); if (a && bsm.length) bsm[bsm.length - 1].push(a[1]); } }
// method bodies
const body = {}; let cur = null;
for (const l of t) { const m = l.match(/^  (?:private |public )?static .*? (lambda\$[\w$]+|[\w$]+)\(/); if (m) { cur = m[1]; body[cur] = []; continue; } if (/^  static \{\};/.test(l)) { cur = "<clinit>"; body[cur] = []; continue; } if (cur) body[cur].push(l); }
const tabs = {}; let tab = null;
for (const l of body.bootstrap || body["<clinit>"]) { const s = l.match(/String (itemGroup\.\w+)/); if (s) tab = s[1]; const d = l.match(/InvokeDynamic #(\d+):accept/); if (d && tab) tabs[tab] = bsm[+d[1]]; }
const items = m => { const out = new Set(); const seen = new Set(); const walk = n => { if (seen.has(n) || !body[n]) return; seen.add(n);
  for (const l of body[n]) { const g = l.match(/Field net\/minecraft\/world\/item\/Items\.(\w+):/); if (g) out.add(g[1].toLowerCase());
    const c = l.match(/Field net\/minecraft\/world\/level\/block\/Blocks\.(\w+):Lnet\/minecraft\/world\/level\/block\/ColorCollection/); if (c) out.add("@" + c[1].toLowerCase());
    const i = l.match(/InvokeDynamic #(\d+):/); if (i) for (const x of bsm[+i[1]] || []) walk(x);
    const k = l.match(/Method (lambda\$[\w$]+|generate\w+):/); if (k) walk(k[1]); } }; for (const x of m || []) walk(x); return [...out]; };
const res = Object.fromEntries(Object.entries(tabs).map(([k, v]) => [k, items(v)]));
fs.writeFileSync(process.argv[3], JSON.stringify(res, null, 1));
for (const [k, v] of Object.entries(res)) console.log(k, v.length, v.slice(0, 8).join(" "));
