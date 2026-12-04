// CREATE batch for Minecraft: Bedrock Edition versions (and the Pocket Edition ones before the rename), from mc-bedrock-versions.mjs:
// P31 *Bedrock Edition version* (Q142327213), the page title as mul label, P348 the version number where it is one, P548 the type
// (release, beta for Betas and Previews, alpha for Pocket Edition's alpha builds), P577 the first date the infobox gives, P12473
// the page; the official changelog (feedback.minecraft.net, minecraft.net) as source where the page cites one, else the page.
//   node mc-bedrock-create.mjs <bedrock-versions.json>
import fs from "node:fs";
const B = JSON.parse(fs.readFileSync(process.argv[2], "utf8")), T = new Date().toLocaleDateString("sv-SE");
const MON = { January: 1, February: 2, March: 3, April: 4, May: 5, June: 6, July: 7, August: 8, September: 9, October: 10, November: 11, December: 12 };
// a beta's period ("July 10 ~ 26, 2019", "March 26 ~ April 2, 2020") counts from its first day, the release
const range = s => { const m = (s || "").match(/(January|February|March|April|May|June|July|August|September|October|November|December) (\d{1,2}) ~ (?:[A-Z][a-z]+ )?\d{1,2}, (\d{4})/); return m ? `${m[1]} ${m[2]}, ${m[3]}` : s; };
const day = s0 => { const s = range(s0), m = (s || "").match(/(January|February|March|April|May|June|July|August|September|October|November|December) (\d{1,2}),? (\d{4})/);
  if (m) return `+${m[3]}-${String(MON[m[1]]).padStart(2, "0")}-${m[2].padStart(2, "0")}T00:00:00Z/11`;
  const y = (s || "").match(/(January|February|March|April|May|June|July|August|September|October|November|December),? (\d{4})/); return y ? `+${y[2]}-${String(MON[y[1]]).padStart(2, "0")}-00T00:00:00Z/10` : null; };
const wikiUrl = t => `https://minecraft.wiki/w/${encodeURI(t.replace(/ /g, "_"))}`;
const kind = v => /^Beta$|^Preview$/i.test(v.type || "") ? "beta" : /^Build$/i.test(v.type || "") ? "alpha" : v.type ? "other" : "release";
const P548 = { release: "Q2804309", beta: "Q3295609", alpha: "Q2122918" };
const DESC = { release: ["release of Minecraft: Bedrock Edition", "Vollversion von Minecraft: Bedrock Edition"], beta: ["beta or preview of Minecraft: Bedrock Edition", "Beta- oder Preview-Version von Minecraft: Bedrock Edition"],
  alpha: ["alpha build of Minecraft: Pocket Edition", "Alpha-Build von Minecraft: Pocket Edition"], other: ["development build of Minecraft: Bedrock Edition", "Entwicklungsbuild von Minecraft: Bedrock Edition"] };
const PE = { release: ["version of Minecraft: Pocket Edition", "Version von Minecraft: Pocket Edition"] };
const L = ["Minecraft: Bedrock Edition (and Pocket Edition before it): an item for each of its versions (releases, betas, previews, builds), sourced to Mojang's changelog where there is one"];
const c = {}; let off = 0;
for (const v of B) { const k = kind(v), d = day(v.date); if (!d) continue; c[k] = (c[k] || 0) + 1;
  const pe = v.wiki.startsWith("Pocket Edition"), desc = pe && PE[k] ? PE[k] : pe && k === "other" ? ["development build of Minecraft: Pocket Edition", "Entwicklungsbuild von Minecraft: Pocket Edition"] : DESC[k];
  const R = `|S854|"${v.src || wikiUrl(v.wiki)}"|S813|+${T}T00:00:00Z/11`; if (v.src) off++;
  L.push("CREATE", `LAST|Lmul|${JSON.stringify(v.wiki)}`, `LAST|Den|${JSON.stringify(desc[0])}`, `LAST|Dde|${JSON.stringify(desc[1])}`, `LAST|P31|Q142327213${R}`);
  if (v.aprilFools) L.push(`LAST|P31|Q29063418${R}`);
  if (v.id && /^[\w.~-]+$/.test(v.id)) L.push(`LAST|P348|${JSON.stringify(v.id)}${R}`);
  if (P548[k]) L.push(`LAST|P548|${P548[k]}${R}`);
  L.push(`LAST|P577|${d}${R}`, `LAST|P12473|${JSON.stringify("enmcw:" + v.wiki.replace(/ /g, "_"))}`); }
fs.writeFileSync(new URL(`../_data/QuickStatements/backlog/${T}_minecraft-bedrock-versions-create_PRE1.txt`, import.meta.url), L.join("\n") + "\n");
console.log("versions", B.length, "|", JSON.stringify(c), "| with Mojang's changelog as source", off);
