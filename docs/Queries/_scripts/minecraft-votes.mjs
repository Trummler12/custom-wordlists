// Minecraft's community votes (Mob Vote, Biome Vote, 2017 to 2023) from Mojang's pages (research of 2026-11-29,
// _data/Prompts/Minecraft_Mob_Votes.md):
//   PRE5:  an item per vote: P31 *Minecraft Mob Vote* (its description covers the biome votes), P361 Minecraft Live, the date
//          (P585, or P580 / P582 for the two-day votes of 2022 and 2023), P1346 the winning mob.
//   POST5: the losing candidates that had no item (CREATE: a Minecraft mob that was never added), and P1344 *participant in* the
//          vote on every candidate mob; VOTE:<year> placeholders until the votes exist.
// The biome candidates (Taiga, Desert, Savanna; the 2019 winner "mountains", renamed since) wait for the biome items.
//   node minecraft-votes.mjs
import fs from "node:fs";
const T = new Date().toLocaleDateString("sv-SE"), A = "https://www.minecraft.net/en-us/article/";
const R = u => `|S854|"${u.startsWith("http") ? u : A + u}"|S813|+${T}T00:00:00Z/11`, D = d => `+${d}T00:00:00Z/11`;
const VOTES = [
  { y: 2017, kind: "Mob", ev: "MINECON Earth 2017", date: ["2017-11-18"], dateSrc: "vote-new-mob-minecraft", win: "Q114353663", winSrc: "phantom" },
  { y: 2018, kind: "Biome", ev: "MINECON Earth 2018", date: ["2018-09-29"], dateSrc: "vote-biome-we-update-next" },
  { y: 2019, kind: "Biome", ev: "MINECON Live 2019", date: ["2019-09-28"], dateSrc: "everything-we-announced-minecon-live-2019" },
  { y: 2020, kind: "Mob", ev: "Minecraft Live 2020", date: ["2020-10-03"], dateSrc: "minecraft-live-vote-for-next-mob", win: "Q114353566", winSrc: "minecraft-live-the-recap" },
  { y: 2021, kind: "Mob", ev: "Minecraft Live 2021", date: ["2021-10-16"], dateSrc: "mob-vote-2021-copper-golem", win: "Q113905047", winSrc: "minecraft-live-2021-the-recap" },
  { y: 2022, kind: "Mob", ev: "Minecraft Live 2022", date: ["2022-10-14", "2022-10-15"], dateSrc: "minecraft-live-2022-the-details", win: "Q120143824", winSrc: "minecraft-live-2022-the-recap" },
  { y: 2023, kind: "Mob", ev: "Minecraft Live 2023", date: ["2023-10-13", "2023-10-15"], dateSrc: "counting-down-minecraft-live", win: "Q124061894", winSrc: "minecraft-live-2023--the-recap-" } ];
// candidates: existing mob items, and the new ones (name, the page that names them)
const CAND = [
  [2017, "Q114353663", "phantom"], [2017, "Barnacle", "phantom"], [2017, "Q114362152", "phantom"], [2017, "Great Hunger", "phantom"],
  [2020, "Q114362078", "minecraft-live-the-recap"], [2020, "Q114362091", "minecraft-live-the-recap"], [2020, "Q114353566", "minecraft-live-the-recap"],
  [2021, "Glare", "minecraft-live-2021-the-recap"], [2021, "Q113905047", "minecraft-live-2021-the-recap"], [2021, "Q142326822", "minecraft-live-2021-the-recap"],
  [2022, "Q120143824", "minecraft-live-2022-the-recap"], [2022, "Rascal", "minecraft-live-2022-the-recap"], [2022, "Tuff Golem", "minecraft-live-2022-the-recap"],
  [2023, "Penguin", "counting-down-minecraft-live"], [2023, "Q124061894", "counting-down-minecraft-live"], [2023, "Crab", "counting-down-minecraft-live"] ];
const PRE = ["Minecraft: an item for each Mob Vote and Biome Vote held at MINECON Earth, MINECON Live and Minecraft Live (2017 to 2023), with date and winner from Mojang's articles"];
for (const v of VOTES) {
  const en = `Minecraft ${v.kind} Vote ${v.y}`;
  PRE.push("CREATE", `LAST|Len|"${en}"`, `LAST|Lde|"${en}"`, `LAST|Den|"community vote at ${v.ev} on which ${v.kind.toLowerCase()} comes to Minecraft"`,
    `LAST|Dde|"Community-Abstimmung bei ${v.ev} darüber, welche${v.kind === "Mob" ? "r Mob" : "s Biom"} zu Minecraft kommt"`,
    `LAST|P31|Q142327220${R(v.dateSrc)}`, `LAST|P361|Q2023501${R(v.dateSrc)}`);
  if (v.date.length === 1) PRE.push(`LAST|P585|${D(v.date[0])}${R(v.dateSrc)}`);
  else PRE.push(`LAST|P580|${D(v.date[0])}${R(v.dateSrc)}`, `LAST|P582|${D(v.date[1])}${R(v.dateSrc)}`);
  if (v.win) PRE.push(`LAST|P1346|${v.win}${R(v.winSrc)}`); }
const POST = ["Minecraft: the Mob Vote candidates as participants of their vote, with an item for each losing candidate that had none (a mob Mojang presented but never added)"];
for (const [y, c, src] of CAND) {
  if (/^Q\d+$/.test(c)) { POST.push(`${c}|P1344|VOTE:${y}${R(src)}`); continue; }
  POST.push("CREATE", `LAST|Len|"${c}"`, `LAST|Lde|"${c}"`, `LAST|Den|"candidate mob of the Minecraft Mob Vote ${y}, never added to the game"`,
    `LAST|Dde|"Kandidat der Minecraft Mob Vote ${y}, nie ins Spiel aufgenommen"`,
    `LAST|P31|Q113904998${R(src)}`, `LAST|P31|Q114422239${R(src)}`, `LAST|P8345|Q25445348${R(src)}`, `LAST|P170|Q1129295${R(src)}`, `LAST|P1344|VOTE:${y}${R(src)}`); }
const dir = new URL("../_data/QuickStatements/", import.meta.url);
fs.writeFileSync(new URL(`${T}_minecraft-votes-create_PRE5.txt`, dir), PRE.join("\n") + "\n");
fs.writeFileSync(new URL(`backlog/${T}_POST5_minecraft-vote-candidates.txt`, dir), POST.join("\n") + "\n");
console.log("PRE5 lines", PRE.length - 1, "| POST5 lines", POST.length - 1);
