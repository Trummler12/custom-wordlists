// Official episode pages => gap lines for existing episode items: P179 ordinal (P1545), P1476 ja, P577 sourced to the page.
// Items are matched by their ja label (or P1476 ja) against the page's title; a missing item or a date that differs goes
// to the report, never into the batch. Usage: node official-episode-gaps.mjs <site> (sites below)
import fs from "fs";
import { execFileSync } from "child_process";
import "./ua.mjs";
const UA = "wordlists-analysis/1.0";
const sleep = ms => new Promise(r => setTimeout(r, ms));
const D = "+2026-12-15T00:00:00Z/11";
// curl, not fetch: some sites (heroaca.com) answer Node's fetch with 403
const get = async u => { for (let i = 0; i < 3; i++) { try { const t = execFileSync("curl", ["-s", "-f", "-A", UA, u], { encoding: "utf8", maxBuffer: 1 << 26 }); if (t) return t; } catch {} await sleep(3000); } return null; };
const norm = s => (s || "").normalize("NFKC").replace(/[\s「」『』""“”×xX・!！?？、。,.…~～\-ー—]/g, "").toLowerCase();
const strip = h => h.replace(/<script[\s\S]*?<\/script>/g, "").replace(/<[^>]*>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&");
const SITES = {
  // NTV keeps all 148 pages; "第N話「title」　M/D放送" without a year: the year follows from the order (first 2011-10-02)
  "hxh2011": { series: "Q70209136", name: "Hunter × Hunter (2011)", n: 148, url: i => `https://www.ntv.co.jp/hunterhunter/story/${String(i).padStart(3, "0")}.html`,
    parse: (h, i) => { const m = strip(h).normalize("NFKC").match(/第\s*(\d+)\s*話\s*「([^」]+)」\s*(\d+)\/(\d+)\s*放送/); return m && +m[1] === i ? { t: m[2], md: [+m[3], +m[4]] } : null; },
    year0: 2011 },
  // heroaca.com: season lists link /episodes/<season>/epNN; each page "第N話 / title / YYYY年M月D日"
  "mha": { series: "Q63686324", name: "My Hero Academia",
    list: async () => { const u = []; for (const se of ["1st", "2nd", "3rd", "4th", "5th", "6th", "7th", "final"]) { const h = await get(`https://heroaca.com/episodes/${se}/`); await sleep(800);
      for (const m of new Set((h || "").match(new RegExp(`/episodes/${se}/ep\\d+`, "g")))) u.push("https://heroaca.com" + m + "/"); } return u; },
    parse: h => { const t = strip(h).normalize("NFKC").replace(/\s+/g, " "); const m = t.match(/第(\d+)話 (.+?) (\d{4})年(\d+)月(\d+)日/); return m ? { num: +m[1], t: m[2].trim(), date: `${m[3]}-${m[4].padStart(2, "0")}-${m[5].padStart(2, "0")}` } : null; } },
};
const site = SITES[process.argv[2]]; if (!site) { console.log("sites:", Object.keys(SITES).join(", ")); process.exit(1); }
const sparql = async q => { const r = await fetch("https://query.wikidata.org/sparql?format=json&query=" + encodeURIComponent(q)); return (await r.json()).results.bindings; };
const items = await sparql(`SELECT ?e ?ja ?t ?o ?d WHERE { { ?e wdt:P179 wd:${site.series} } UNION { ?e wdt:P4908/wdt:P179 wd:${site.series} } FILTER NOT EXISTS { ?e wdt:P31 wd:Q3464665 } OPTIONAL { ?e rdfs:label ?ja FILTER(LANG(?ja)="ja") } OPTIONAL { ?e wdt:P1476 ?t FILTER(LANG(?t)="ja") } OPTIONAL { ?e p:P179 [ ps:P179 wd:${site.series} ; pq:P1545 ?o ] } OPTIONAL { ?e wdt:P577 ?d } }`);
const by = {}; for (const b of items) { const q = b.e.value.split("/").pop(); for (const k of [b.ja?.value, b.t?.value]) if (k) (by[norm(k)] ||= new Set()).add(q); }
const info = {}; for (const b of items) { const q = b.e.value.split("/").pop(); const x = info[q] ||= { o: new Set(), d: new Set() }; if (b.o) x.o.add(b.o.value); if (b.d) x.d.add(b.d.value.slice(0, 10)); }
const out = [`${site.name}: episode numbers, Japanese titles and air dates from the official episode pages`], rep = [`# ${site.name} (${site.series}) vs. the official pages`, ""];
let y = site.year0, lastM = 0, ok = 0;
const pages = site.list ? await site.list() : Array.from({ length: site.n }, (_, k) => site.url(k + 1));
for (let k = 0; k < pages.length; k++) {
  const u = pages[k], h = await get(u); await sleep(800);
  const p = h && site.parse(h, k + 1); if (!p) { rep.push(`- ${k + 1}: page unreadable (${u})`); continue; }
  const i = p.num || k + 1;
  if (p.md) { if (p.md[0] < lastM) y++; lastM = p.md[0]; p.date = `${y}-${String(p.md[0]).padStart(2, "0")}-${String(p.md[1]).padStart(2, "0")}`; }
  const hit = by[norm(p.t)]; if (!hit || hit.size !== 1) { rep.push(`- ${i} 「${p.t}」: ${hit ? "several items " + [...hit].join(", ") : "no item with this ja title"}`); continue; }
  const q = [...hit][0], x = info[q], ref = `|S854|"${u}"|S813|${D}`;
  if (x.o.size && !x.o.has(String(i))) { rep.push(`- ${i} 「${p.t}」 ${q}: item has ordinal ${[...x.o].join(", ")}`); continue; }
  out.push(`${q}|P179|${site.series}|P1545|"${i}"${ref}`, `${q}|P1476|ja:"${p.t}"${ref}`);
  if (p.date) { if (!x.d.size || x.d.has(p.date)) out.push(`${q}|P577|+${p.date}T00:00:00Z/11${ref}`); else rep.push(`- ${i} 「${p.t}」 ${q}: page ${p.date}, item ${[...x.d].join(", ")} (date left alone)`); }
  ok++;
}
const day = new Date().toISOString().slice(0, 10);
fs.writeFileSync(`../_data/QuickStatements/backlog/${day}_${process.argv[2]}-episode-numbers.txt`, out.join("\n") + "\n");
fs.mkdirSync("../_data/episodes", { recursive: true }); fs.writeFileSync(`../_data/episodes/${process.argv[2]}-official.md`, rep.join("\n") + "\n");
console.log(`${site.name}: pages ${pages.length} | matched ${ok} | report lines ${rep.length - 2}`);
