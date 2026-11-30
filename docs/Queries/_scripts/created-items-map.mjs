// The items an account created since a time, as a page => QID map by their P12473 (minecraft.wiki page), for batches that must
// link new items before the query service has them.
//   node created-items-map.mjs <user> <since ISO> <out.json> [class QID]
import "./ua.mjs";
import fs from "node:fs";
const [user, since, out, cls = "Q142327213"] = process.argv.slice(2), sleep = ms => new Promise(r => setTimeout(r, ms)), ids = [];
let cont = "";
do { const j = await (await fetch(`https://www.wikidata.org/w/api.php?action=query&list=usercontribs&ucuser=${encodeURIComponent(user)}&ucshow=new&ucnamespace=0&uclimit=500&ucend=${since}&ucprop=title|timestamp&format=json${cont}`)).json();
  for (const c of j.query.usercontribs) ids.push(c.title); cont = j.continue ? `&uccontinue=${encodeURIComponent(j.continue.uccontinue)}` : ""; await sleep(1000); } while (cont);
console.log("new items", ids.length, ids.at(-1), ids[0]);
const map = {};
for (let k = 0; k < ids.length; k += 50) { const j = await (await fetch(`https://www.wikidata.org/w/api.php?action=wbgetentities&ids=${ids.slice(k, k + 50).join("%7C")}&props=claims&format=json`)).json();
  for (const [q, e] of Object.entries(j.entities || {})) if (e.claims?.P31?.some(c => c.mainsnak.datavalue?.value?.id === cls)) { const w = e.claims.P12473?.[0]?.mainsnak?.datavalue?.value; if (w) map[w.replace(/^enmcw:/, "").replace(/_/g, " ")] = q; }
  await sleep(1000); }
fs.writeFileSync(out, JSON.stringify(map));
console.log("bedrock items", Object.keys(map).length);
