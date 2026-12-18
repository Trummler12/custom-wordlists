// Who has written in each of our posted Wikidata discussions (every "Article URL:" line in _data/Wikidata/*.md and new/):
// the users who signed in that section, Trummler12 apart, or "not on the page" when the thread was archived. Run before a
// pointer post, so that it lists only the threads still waiting.
//   node discussion-replies.mjs
import "./ua.mjs"; import fs from "node:fs";
const dir = new URL("../_data/Wikidata/", import.meta.url), sleep = ms => new Promise(r => setTimeout(r, ms));
// every draft in the venue folders (root, per-WikiProject, _user/, _page/ …); _done/ holds settled threads
const files = fs.readdirSync(dir, { recursive: true }).map(f => f.replace(/\\/g, "/")).filter(f => f.endsWith(".md") && !f.startsWith("_done/")).map(f => [f, new URL(f, dir)]);
const api = async q => { for (let a = 0; a < 4; a++) { const r = await fetch(`https://www.wikidata.org/w/api.php?format=json&${q}`); const t = await r.text(); if (t.startsWith("{")) return JSON.parse(t); await sleep(15000 * (a + 1)); } throw new Error("throttled: " + q); };
for (const [name, url] of files) for (const [, u] of fs.readFileSync(url, "utf8").matchAll(/^Article URL: (\S+)/gm)) {
  const m = u.match(/wiki\/([^#]+)#(.+)$/); if (!m) continue; const page = decodeURIComponent(m[1]), sec = decodeURIComponent(m[2]).replace(/_/g, " ");
  const s = ((await api(`action=parse&prop=sections&page=${encodeURIComponent(page)}`)).parse?.sections || []).find(x => x.anchor.replace(/_/g, " ") === sec || x.line.replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").trim() === sec);
  if (!s) { console.log(`${name}: not on the page (archived?) | ${page}`); await sleep(3000); continue; }
  const t = (await api(`action=parse&prop=wikitext&page=${encodeURIComponent(page)}&section=${s.index}`)).parse.wikitext["*"];
  const others = [...new Set([...t.matchAll(/\[\[User(?: talk)?:([^|\]\/#]+)/g)].map(x => x[1].trim()))].filter(n => n !== "Trummler12");
  console.log(`${name}: ${others.length ? "replies from " + others.join(", ") : "no reply"} | ${page} # ${sec.slice(0, 60)}`); await sleep(3000); }
