// One Piece Wiki: the islands, kingdoms and pirate crews (category trees Islands, Kingdoms, Pirate Crews) with their infobox
// (Island Box / Crew Box): Japanese name, romanisation, English names, the debut (chapter and page from its Qref, episode),
// region, affiliation, captain; whether the page is non-canon (its categories); the debut chapter is the primary source a CREATE
// needs (stated in the manga, chapter, page).
//   node onepiece-places.mjs <out.json> [organizations|locations]
import fs from "node:fs";
const UA = { headers: { "User-Agent": "wordlists-analysis/1.0 (research script)" } }, sleep = ms => new Promise(r => setTimeout(r, ms));
const api = async qs => { for (let a = 0; a < 5; a++) { try { const r = await fetch("https://onepiece.fandom.com/api.php?format=json&" + qs, { ...UA, signal: AbortSignal.timeout(60000) }); if (r.ok) return await r.json(); } catch { } await sleep(3000 * (a + 1)); } throw new Error(qs); };
const tree = async root => { const seen = new Set(), pages = new Set(), q = ["Category:" + root];
  while (q.length) { const c = q.shift(); if (seen.has(c)) continue; seen.add(c); let cont = "";
    do { const j = await api(`action=query&list=categorymembers&cmtitle=${encodeURIComponent(c)}&cmlimit=500${cont}`);
      for (const m of j.query.categorymembers) { if (m.ns === 14) q.push(m.title); else if (m.ns === 0) pages.add(m.title); }
      cont = j.continue ? "&cmcontinue=" + encodeURIComponent(j.continue.cmcontinue) : ""; await sleep(250); } while (cont); }
  return pages; };
const field = (ib, k) => { const m = ib.match(new RegExp(`\\|\\s*${k}\\s*=([^\\n]*)`)); return m ? m[1].trim() : ""; };
const clean = s => s.replace(/\{\{Qref[\s\S]*?\}\}|\{\{Refn[\s\S]*?\}\}|<ref[\s\S]*?(<\/ref>|\/>)/g, "").replace(/\[\[(?:[^|\]]*\|)?([^\]]*)\]\]/g, "$1").replace(/''+/g, "").replace(/<[^>]+>/g, " ").replace(/\{\{[^}]*\}\}/g, "").replace(/\s+/g, " ").trim();
// organizations: the pages that use the Organization Box (the Marines, CP9, the Revolutionary Army …), no category tree
const kinds = {};
if (process.argv[3] === "organizations") { let c = ""; do { const j = await api(`action=query&list=embeddedin&eititle=Template:Organization_Box&einamespace=0&eilimit=500${c}`);
  for (const m of j.query.embeddedin) (kinds[m.title] ||= new Set()).add("organization"); c = j.continue ? "&eicontinue=" + encodeURIComponent(j.continue.eicontinue) : ""; } while (c);
  // blood families (Charlotte, Vinsmoke, the Wano clans) use the same box; the wiki's Families tree tells them from gangs
  // named "family" (the Franky Family)
  for (const p of await tree("Families")) if (kinds[p]) kinds[p].add("family"); }
// locations: the towns, buildings and regions that use the Island Box but sit in none of the island, kingdom or crew trees
else if (process.argv[3] === "locations") { const done = new Set(); for (const root of ["Islands", "Kingdoms", "Pirate Crews"]) for (const p of await tree(root)) done.add(p);
  let c = ""; do { const j = await api(`action=query&list=embeddedin&eititle=Template:Island_Box&einamespace=0&eilimit=500${c}`);
    for (const m of j.query.embeddedin) if (!done.has(m.title)) (kinds[m.title] ||= new Set()).add("location"); c = j.continue ? "&eicontinue=" + encodeURIComponent(j.continue.eicontinue) : ""; } while (c); }
else for (const [k, root] of [["island", "Islands"], ["kingdom", "Kingdoms"], ["crew", "Pirate Crews"]]) for (const p of await tree(root)) (kinds[p] ||= new Set()).add(k);
const titles = Object.keys(kinds).sort(), out = [];
for (let k = 0; k < titles.length; k += 40) { const t = titles.slice(k, k + 40);
  const j = await api(`action=query&prop=revisions|categories&rvprop=content&rvslots=main&cllimit=max&redirects=1&titles=${encodeURIComponent(t.join("|"))}`);
  for (const p of Object.values(j.query.pages)) { const w = p.revisions?.[0]?.slots?.main?.["*"] || "", ib = (w.match(/\{\{(Island|Crew|Location|Ship|Organization) Box[\s\S]*?\n\}\}/) || [""])[0];
    const first = field(ib, "first"), qref = (first.match(/\{\{Qref[^}]*\}\}/) || [""])[0], qc = qref.match(/chap=(\d+)/), qp = qref.match(/page=([\d\-–]+)/);
    const q = qc ? [null, qc[1], qp ? qp[1] : null] : null;
    const chap = (first.match(/Chapter (\d+)/) || [])[1] || (q && q[1]) || null, ep = (first.match(/Episode (\d+)/) || [])[1] || null;
    const cats = (p.categories || []).map(c => c.title.replace(/^Category:/, ""));
    out.push({ title: p.title, kinds: [...(kinds[p.title] || [])], box: (ib.match(/\{\{(\w+) Box/) || [])[1] || null, ja: clean(field(ib, "jname")), romaji: clean(field(ib, "rname")),
      en: clean(field(ib, "ename")), first: first.replace(/\{\{Qref[\s\S]*?\}\}|<ref[\s\S]*?(<\/ref>|\/>)/g, "").trim(), chap, page: q && chap === q[1] ? (q[2] || null) : null, ep, region: clean(field(ib, "region")), affiliation: clean(field(ib, "affiliation")),
      captain: clean(field(ib, "captain")), nonCanon: cats.some(c => /non-canon|filler/i.test(c)), cats: cats.filter(c => /canon|filler|Islands|Kingdoms|Pirate Crews|Countries/i.test(c)) }); }
  await sleep(400); }
fs.writeFileSync(process.argv[2], JSON.stringify(out, null, 1));
const c = {}; for (const o of out) for (const k of o.kinds) c[k] = (c[k] || 0) + 1;
console.log("pages", out.length, "|", JSON.stringify(c), "| with a debut chapter", out.filter(o => o.chap).length, "| non-canon", out.filter(o => o.nonCanon).length, "| with a ja name", out.filter(o => o.ja).length);
