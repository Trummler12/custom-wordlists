// Episode items for the three Hunter × Hunter OVA series from Marvelous's product pages (sale DVD where it exists, else
// the rental tape, which alone names the Greed Island Final episodes).
//   node hxh-ova-episodes.mjs <dir with the saved pages <id>.html>   => QuickStatements/backlog/<today>_hxh-ova-episodes-create.txt
import fs from "node:fs";
const dir = process.argv[2], T = new Date().toLocaleDateString("sv-SE");
// series item, year, the pages per volume (sale first), episodes per volume
const SERIES = [
  { q: "Q142595815", en: "Hunter × Hunter", ja: "HUNTER×HUNTER", year: 2002, pages: [[1953, 1714], [1958, 1715], [1963, 1716], [1968, 1717]] },
  { q: "Q142595819", en: "Hunter × Hunter: Greed Island", ja: "HUNTER×HUNTER OVA G・I", year: 2003, pages: [[2014, 1710], [1711], [1712], [2025, 1713]] },
  { q: "Q142595821", en: "Hunter × Hunter: Greed Island Final", ja: "HUNTER×HUNTER OVA G・I Final", year: 2004, pages: [[1722], [1723], [1724], [1725], [1726], [1727], [1728]] },
];
const read = id => { const f = `${dir}/${id}.html`; if (!fs.existsSync(f)) return null; const d = fs.readFileSync(f, "utf8");
  const t = d.replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/g, "").replace(/<br\s*\/?>/g, "\n").replace(/<[^>]+>/g, "\n");
  return { url: `https://www.marv.jp/titles/av/${id}/`, date: (t.match(/発売日：(\d{4})\/(\d\d)\/(\d\d)/) || []).slice(1).join("-"),
    eps: Object.fromEntries([...t.matchAll(/第([0-9]+)話[　\s]*([^\n]+)/g)].map(m => [+m[1], m[2].trim()])) }; };
// ruby readings in half-width katakana stand in brackets after the word they read: 呪文(ｽﾍﾟﾙ) is 呪文
const clean = s => s.replace(/[（(][ｦ-ﾟ]+[）)]/g, "").replace(/\s+/g, " ").trim();
const out = ["Hunter × Hunter OVA episodes from Marvelous's DVD and video pages"], rep = [];
for (const s of SERIES) {
  let n = 0;
  for (const vol of s.pages) {
    const pg = vol.map(read).filter(Boolean), withEps = pg.find(p => Object.keys(p.eps).length), dated = pg.find(p => p.date);
    if (!withEps) { rep.push(`${s.en} pages ${vol.join("/")}: no titles`); continue; }
    for (const k of Object.keys(withEps.eps).map(Number).sort((a, b) => a - b)) {
      n++; if (k !== n) rep.push(`${s.en}: page numbers ${k}, count ${n}`);
      const title = clean(withEps.eps[k]), ref = `|S854|"${withEps.url}"|S813|+${T}T00:00:00Z/11`;
      out.push("CREATE", `LAST|Lja|"${title}"`, `LAST|Den|"episode ${k} of the ${s.year} OVA series ${s.en}"`, `LAST|Dde|"Folge ${k} der OVA-Reihe ${s.en} (${s.year})"`,
        `LAST|Dja|"OVA『${s.ja}』の第${k}話"`, `LAST|P31|Q1983062`, `LAST|P179|${s.q}|P1545|"${k}"${ref}`, `LAST|P1476|ja:"${title}"${ref}`,
        ...(dated ? [`LAST|P577|+${dated.date}T00:00:00Z/11|S854|"${dated.url}"|S813|+${T}T00:00:00Z/11`] : []), `LAST|P495|Q17`, `LAST|P364|Q5287`);
    }
  }
  console.log(`${s.en}: ${n} episodes`);
}
fs.writeFileSync(`../_data/QuickStatements/backlog/${T}_hxh-ova-episodes-create.txt`, out.join("\n") + "\n");
console.log(rep.join("\n") || "no problems");
