// CREATE batch for the Java Edition versions minecraft.wiki documents but Mojang's manifest lacks (mc-missing-versions.mjs):
// the same model as the manifest's 927 (P31 Java Edition version, P548 the version type, P577 the day, P12473 the page), with the
// wiki page as source instead of the manifest. Left out: server-only builds, overview pages and subpages, versions without a date
// (upcoming), and 1.0.1 (a server-only update). P348 where the id is an id (the archived jar's or json's, or a title like 12w36a), not a title with spaces.
//   node mc-missing-create.mjs <missing-versions.json>
import fs from "node:fs";
const M = JSON.parse(fs.readFileSync(process.argv[2], "utf8"));
const T = new Date().toLocaleDateString("sv-SE");
const url = t => `https://minecraft.wiki/w/${encodeURI(t.replace(/ /g, "_"))}`, R = t => `|S854|"${url(t)}"|S813|+${T}T00:00:00Z/11`;
const MON = { January: 1, February: 2, March: 3, April: 4, May: 5, June: 6, July: 7, August: 8, September: 9, October: 10, November: 11, December: 12 };
const day = s => { if (!s) return null; let m = s.match(/(January|February|March|April|May|June|July|August|September|October|November|December) (\d{1,2}),? (\d{4})/);
  if (m) return `+${m[3]}-${String(MON[m[1]]).padStart(2, "0")}-${m[2].padStart(2, "0")}T00:00:00Z/11`;
  m = s.match(/(January|February|March|April|May|June|July|August|September|October|November|December),? (\d{4})/); if (m) return `+${m[2]}-${String(MON[m[1]]).padStart(2, "0")}-00T00:00:00Z/10`;
  m = s.match(/\b(20\d\d)\b/); return m ? `+${m[1]}-00-00T00:00:00Z/9` : null; };
const kind = v => { const t = v.wiki.replace(/^Java Edition /, "");
  if (v.aprilFools) return "april";
  switch (v.wikiType) { case "Snapshot": case "Experimental snapshot": return "snapshot"; case "Pre-release": return "pre"; case "Release candidate": return "rc";
    case "Preview": case "Test Build": case "Developer version": return "dev"; }
  if (/^(pre-Classic|Classic|Indev|Infdev|Alpha)/.test(t)) return "alpha"; if (/^Beta/.test(t)) return "beta"; return "other"; };
const P548 = { snapshot: "Q21727724", april: "Q21727724", pre: "Q51930650", rc: "Q1072356", alpha: "Q2122918", beta: "Q3295609" };
const DESC = { snapshot: ["snapshot of Minecraft: Java Edition", "Snapshot von Minecraft: Java Edition"], april: ["April Fools' version of Minecraft: Java Edition", "Aprilscherz-Version von Minecraft: Java Edition"],
  pre: ["pre-release of Minecraft: Java Edition", "Pre-Release von Minecraft: Java Edition"], rc: ["release candidate of Minecraft: Java Edition", "Release Candidate von Minecraft: Java Edition"],
  alpha: ["early version of Minecraft: Java Edition (pre-Classic to Alpha)", "frühe Version von Minecraft: Java Edition (pre-Classic bis Alpha)"], beta: ["Beta version of Minecraft: Java Edition", "Beta-Version von Minecraft: Java Edition"],
  dev: ["development version of Minecraft: Java Edition", "Entwicklungsversion von Minecraft: Java Edition"], other: ["version of Minecraft: Java Edition", "Version von Minecraft: Java Edition"] };
const skip = v => /server/i.test(v.wiki) || v.wiki.includes("/") || /^Java Edition (Combat Tests|music update|1\.0\.1)$/.test(v.wiki) || !day(v.date);
const keep = M.filter(v => !skip(v)), L = ["Minecraft: Java Edition: an item for each version minecraft.wiki documents that is missing from Mojang's version manifest (old snapshots, pre-releases, Classic, Indev and Infdev builds, experimental snapshots), sourced to its page"];
const c = {};
for (const v of keep) { const k = kind(v), t = v.wiki, isId = /^[\w.~-]+$/.test(v.id), alias = isId && v.id !== t.replace(/^Java Edition /, ""); c[k] = (c[k] || 0) + 1;
  L.push("CREATE", `LAST|Lmul|${JSON.stringify(t)}`, `LAST|Den|${JSON.stringify(DESC[k][0])}`, `LAST|Dde|${JSON.stringify(DESC[k][1])}`);
  if (alias) L.push(`LAST|Aen|${JSON.stringify(v.id)}`);
  L.push(`LAST|P31|Q142327211${R(t)}`); if (k === "april") L.push(`LAST|P31|Q29063418${R(t)}`);
  if (isId) L.push(`LAST|P348|${JSON.stringify(v.id)}${R(t)}`);
  if (P548[k]) L.push(`LAST|P548|${P548[k]}${R(t)}`);
  L.push(`LAST|P577|${day(v.date)}${R(t)}`, `LAST|P12473|${JSON.stringify("enmcw:" + t.replace(/ /g, "_"))}`); }
fs.writeFileSync(new URL(`../_data/QuickStatements/backlog/${T}_minecraft-java-versions-missing-create_PRE6.txt`, import.meta.url), L.join("\n") + "\n");
console.log("pages", M.length, "| kept", keep.length, "|", JSON.stringify(c), "| left out:", M.filter(skip).map(v => v.wiki.replace(/^Java Edition /, "")).filter(t => !/server/i.test(t)).join(", "));
