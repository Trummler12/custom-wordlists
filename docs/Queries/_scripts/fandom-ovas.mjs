// An anime's OVAs from its fan wiki's {{Infobox OVA}} boxes, on the model of Ilse's Notebook (Q106712766): P31 original video
// animation, P577 the Japanese release (P291 Japan), P495, P364, P8345 the franchise, P6262; labels en (page title) / ja (kanji).
// Not P179: the series' P179 + P1545 is the TV episode count. PRE: the CREATE; POST: P155 / P156 by the box's previous / next OVA.
//   node fandom-ovas.mjs <key> <n (the PRE/POST index)>
import fs from "node:fs"; import { sparql } from "./wd.mjs"; import { seriesJa, jaOva } from "./episode-desc.mjs";
const CFG = {
  aot: { name: "Attack on Titan", host: "attackontitan.fandom.com", prefix: "attackontitan", cat: "Category:Episodes", franchise: "Q106712785" },
}[process.argv[2]];
const N = process.argv[3]; if (!CFG || !/^\d$/.test(N || "")) throw new Error("key and PRE/POST index?");
const OVA = "Q220898", JAPAN = "Q17", JA = "Q5287";
const H = { "User-Agent": "wordlists-analysis/1.0 (research script)" };
const api = async q => (await fetch(`https://${CFG.host}/api.php?format=json&${q}`, { headers: H, signal: AbortSignal.timeout(60000) })).json();
const titles = (await api(`action=query&list=categorymembers&cmtitle=${encodeURIComponent(CFG.cat)}&cmlimit=500&cmnamespace=0`)).query.categorymembers.map(m => m.title);
const P = {}; for (let k = 0; k < titles.length; k += 50) for (const p of Object.values((await api(`action=query&prop=revisions&rvprop=content&rvslots=main&titles=${encodeURIComponent(titles.slice(k, k + 50).join("|"))}`)).query.pages)) P[p.title] = p.revisions?.[0]?.slots?.main?.["*"] || "";
const field = (w, k) => { const m = w.match(new RegExp(`^\\s*\\|\\s*${k.replace(/[()]/g, "\\$&")}\\s*=(.*)$`, "m")); return m ? m[1].trim() : ""; };
const link = s => (s.match(/\[\[([^\]|#]+)/) || [])[1]?.trim() || null;
const MON = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const date = s => { const m = (s || "").match(/([A-Z][a-z]+) (\d{1,2}), (\d{4})/); const mo = m && MON.indexOf(m[1]) + 1; return mo ? `${m[3]}-${String(mo).padStart(2, "0")}-${m[2].padStart(2, "0")}` : null; };
const ovas = Object.entries(P).filter(([, w]) => /\{\{Infobox OVA/i.test(w)).map(([t, w]) => ({ page: t, en: t.replace(/\s*\(OVA\)$/, ""),
  ja: field(w, "Kanji").replace(/\{\{Ruby\|([^|}]*)\|[^}]*\}\}/gi, "$1").replace(/<[^>]+>/g, "").trim(), n: +field(w, "Number (OVA)") || null,
  jp: date(field(w, "Release date (JA)")), prev: link(field(w, "Previous OVA")), next: link(field(w, "Next OVA")) })).sort((a, b) => a.n - b.n);
const SJ = (await seriesJa([CFG.franchise]))[CFG.franchise];
const id = p => `${CFG.prefix}:${p.replace(/ /g, "_")}`;
const have = Object.fromEntries((await sparql(`SELECT ?i ?v WHERE { ?i wdt:P6262 ?v FILTER(STRSTARTS(?v, "${CFG.prefix}:")) }`, { fresh: true })).map(b => [b.v, b.i.split("/").pop()]));
const T = new Date().toLocaleDateString("sv-SE"), ref = p => `|S854|"https://${CFG.host}/wiki/${encodeURI(p.replace(/ /g, "_"))}"|S813|+${T}T00:00:00Z/11`;
const C = [`${CFG.name}: the anime's OVAs, from the OVA boxes of the franchise's fan wiki`], L = [`${CFG.name}: the anime's OVAs in order`];
const me = p => have[id(p)] || `ID:P6262:${id(p)}`;
for (const o of ovas) { const r = ref(o.page);
  if (!have[id(o.page)]) { C.push("CREATE", `LAST|Len|"${o.en}"`, `LAST|Den|"${o.jp ? o.jp.slice(0, 4) + " " : ""}original video animation of ${CFG.name}"`, `LAST|Dde|"OVA von ${CFG.name}"`);
    if (o.ja) C.push(`LAST|Lja|"${o.ja}"`, `LAST|Dja|"${jaOva(SJ, o.n)}"`);
    C.push(`LAST|P31|${OVA}${r}`); if (o.jp) C.push(`LAST|P577|+${o.jp}T00:00:00Z/11|P291|${JAPAN}${r}`);
    C.push(`LAST|P495|${JAPAN}`, `LAST|P364|${JA}`, `LAST|P8345|${CFG.franchise}`, `LAST|P6262|"${id(o.page)}"`); }
  if (o.prev && P[o.prev] !== undefined) L.push(`${me(o.page)}|P155|${me(o.prev)}${r}`);
  if (o.next && P[o.next] !== undefined) L.push(`${me(o.page)}|P156|${me(o.next)}${r}`); }
fs.writeFileSync(new URL(`../_data/QuickStatements/backlog/${T}_${process.argv[2]}-ovas-create_PRE${N}.txt`, import.meta.url), C.join("\n") + "\n");
fs.writeFileSync(new URL(`../_data/QuickStatements/backlog/${T}_POST${N}_${process.argv[2]}-ovas-order.txt`, import.meta.url), L.join("\n") + "\n");
console.log("OVAs", ovas.length, "| existing", ovas.filter(o => have[id(o.page)]).map(o => o.en).join(", "), "|", ovas.map(o => `${o.n} ${o.en} ${o.jp}`).join(" ; "));
