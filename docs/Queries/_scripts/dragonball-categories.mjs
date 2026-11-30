// Dragon Ball Wiki: the pages under a category tree (sub-categories walked), for sizing the topics Affiliations, Islands, Locations
// against what Wikidata holds. Pages only, namespace 0.
//   node onepiece-categories.mjs <Category name> [<Category name> …]
const UA = { headers: { "User-Agent": "wordlists-analysis/1.0 (research script)" } }, sleep = ms => new Promise(r => setTimeout(r, ms));
const api = async qs => { for (let a = 0; a < 5; a++) { try { const r = await fetch("https://dragonball.fandom.com/api.php?format=json&" + qs, UA); if (r.ok) return await r.json(); } catch { } await sleep(3000 * (a + 1)); } throw new Error(qs); };
for (const root of process.argv.slice(2)) {
  const seen = new Set(), pages = new Set(), queue = ["Category:" + root];
  while (queue.length) { const c = queue.shift(); if (seen.has(c)) continue; seen.add(c); let cont = "";
    do { const j = await api(`action=query&list=categorymembers&cmtitle=${encodeURIComponent(c)}&cmlimit=500${cont}`);
      for (const m of j.query.categorymembers) { if (m.ns === 14) queue.push(m.title); else if (m.ns === 0) pages.add(m.title); }
      cont = j.continue ? `&cmcontinue=${encodeURIComponent(j.continue.cmcontinue)}` : ""; await sleep(300); } while (cont); }
  console.log(`${root}: ${pages.size} pages in ${seen.size} categories; e.g. ${[...pages].slice(0, 12).join(", ")}`); }
