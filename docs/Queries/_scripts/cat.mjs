const UA = { headers: { "User-Agent": "wordlists-analysis/1.0 (research script)" } }, sleep = ms => new Promise(r => setTimeout(r, ms));
const sub = async c => { let out = [], cont = ""; do { const j = await (await fetch(`https://minecraft.wiki/api.php?action=query&format=json&list=categorymembers&cmtitle=${encodeURIComponent(c)}&cmlimit=500&cmtype=subcat${cont}`, UA)).json(); out.push(...j.query.categorymembers.map(m => m.title)); cont = j.continue ? "&cmcontinue=" + j.continue.cmcontinue : ""; await sleep(300); } while (cont); return out; };
const seen = new Set(); const q = ["Category:Java Edition versions"];
while (q.length) { const c = q.shift(); if (seen.has(c)) continue; seen.add(c); for (const s of await sub(c)) q.push(s); }
console.log([...seen].join("\n"));
