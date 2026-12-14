// Cross-check of the en fan wiki's arc ranges against the language editions it links (usage: node fandom-arc-xcheck.mjs <wiki>…)
// => _data/arcs/xcheck.md: per arc the en range and each edition's range; a boundary off by more than `tol` is flagged
import fs from "fs";
const H = { headers: { "User-Agent": "wordlists-analysis/1.0 (User:Trummler12)" } };
const tol = 1, out = ["# Arc ranges: en fan wiki vs its language editions", "", `Generated ${new Date().toISOString().slice(0, 10)} by _scripts/fandom-arc-xcheck.mjs; ≠ = a boundary differs by more than ${tol}.`, ""];
// infobox fields by meaning, across languages
const CH = /^(chapters?|manga|capítulos?|capitoli|chapitres?|главы|rozdziały|kapitel|章|話|chương|bölümler)$/i, EP = /^(episodes?|anime|episodios?|episodi|épisodes?|серии|эпизоды|odcinki|folgen|話数|集|tập)$/i;
const nums = v => { const s = v.replace(/\{\{[^{}]*\}\}/g, m => m.replace(/[{}|]/g, " ")).replace(/\(\s*\d{4}[^)]*\)|\bvol(?:ume)?s?\.?\s*\d+(\s*[-–]\s*\d+)?|\(\s*\d+[^)]*\)/gi, " ");
  const l = [...s.matchAll(/\[\[([^\]|]*)(?:\|([^\]]*))?\]\]/g)].map(m => /^\s*\d+\s*$/.test(m[2] || "") ? +m[2] : +((m[1].match(/\d+/) || [])[0] ?? NaN)).filter(x => !isNaN(x));
  const n = l.length ? l : [...s.replace(/\[\[[^\]]*\]\]/g, " ").matchAll(/\d+/g)].map(m => +m[0]);
  return n.length ? [Math.min(...n), /present|\?\?|en cours|в процессе|trwa|laufend/i.test(v) ? null : Math.max(...n)] : null; };
const fmt = r => r ? `${r[0]}–${r[1] ?? ""}` : "";
const diff = (a, b) => a && b && (Math.abs(a[0] - b[0]) > tol || (a[1] != null && b[1] != null && Math.abs(a[1] - b[1]) > tol));
for (const wiki of process.argv.slice(2)) {
  const J = JSON.parse(fs.readFileSync(`../_data/arcs/${wiki}.json`, "utf8"));
  out.push(`## ${wiki}`, "", "| Arc | en chapters | en episodes | Edition | chapters | episodes | |", "|---|---|---|---|---|---|---|");
  let n = 0, bad = 0;
  for (const a of J.arcs) for (const [lang, t] of Object.entries(a.langs || {})) {
    const u = `https://${wiki}.fandom.com/${lang}/api.php?action=query&prop=revisions&rvprop=content&rvslots=main&redirects=1&format=json&titles=${encodeURIComponent(t)}`;
    let txt; try { txt = Object.values((await (await fetch(u, H)).json()).query.pages)[0].revisions?.[0].slots.main["*"]; } catch { txt = null; }
    if (!txt) { out.push(`| ${a.title} | ${fmt(a.chapters)} | ${fmt(a.episodes)} | ${lang}: ${t} | (no page) | | |`); continue; }
    let ch = null, ep = null;
    for (const m of txt.matchAll(/^\s*\|\s*([^=|\n]+?)\s*=\s*(.+)$/gm)) { const f = m[1].trim();
      if (!ch && CH.test(f)) ch = nums(m[2]); else if (!ep && EP.test(f)) ep = nums(m[2]); }
    const flag = diff(a.chapters, ch) || diff(a.episodes, ep); n++; if (flag) bad++;
    out.push(`| ${a.title} | ${fmt(a.chapters)} | ${fmt(a.episodes)} | ${lang}: ${t} | ${fmt(ch)} | ${fmt(ep)} | ${flag ? "≠" : ch || ep ? "=" : "?"} |`);
    await new Promise(r => setTimeout(r, 300));
  }
  out.push("", `${n} comparisons, ${bad} differing.`, "");
  console.log(wiki, n, "compared,", bad, "differing");
}
fs.writeFileSync("../_data/arcs/xcheck.md", out.join("\n"));
