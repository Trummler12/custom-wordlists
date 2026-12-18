// Demon Slayer: the groups (Trummler, 2026-11-29: yes) and who belongs to them, from the official character pages, whose texts say
// it (Aniplex of America's "A member of the Demon Slayer Corps' highest-ranking swordsmen, the Hashira", "Upper One of the Twelve
// Kizuki"; kimetsu.com's "鬼殺隊士", "炎柱", "十二鬼月・下弦の鬼のひとり。下弦の壱").
//   PRE9:  Demon Slayer Corps (head: Kagaya), Hashira, Kakushi, the Upper and the Lower Ranks (both part of the Twelve Kizuki).
//   POST9: Hashira and Kakushi part of the Corps; P463 for the members (P1545 the rank number for the Moons); the demons the pages
//          name that had no item (Nakime, Kaigaku, Hantengu, Gyutaro, Daki; Enmu with his Japanese name only), as Akaza was made.
//   node demon-slayer-groups.mjs
import fs from "node:fs";
const T = new Date().toLocaleDateString("sv-SE");
const HTA = "https://demonslayer-anime.com/hta/character/", IC = "https://demonslayer-anime.com/infinitycastle/character/";
const RIS = "https://kimetsu.com/anime/character/risshihen/", MUG = "https://kimetsu.com/anime/character/mugenresshahen_tv/", YUK = "https://kimetsu.com/anime/character/yukakuhen/";
const R = u => `|S854|"${u}"|S813|+${T}T00:00:00Z/11`;
const BASE = u => [`P1080|Q105037707${R(u)}`, `P8345|Q105037706${R(u)}`, `P1441|Q24862683${R(u)}`, `P1441|Q63350570${R(u)}`];
const group = (en, ja, den, dde, src, extra = []) => ["CREATE", ...(en ? [`LAST|Len|"${en}"`] : []), `LAST|Lja|"${ja}"`, `LAST|Den|"${den}"`, `LAST|Dde|"${dde}"`,
  `LAST|P31|Q14623646${R(src)}`, ...BASE(src).map(s => "LAST|" + s), ...extra.map(s => "LAST|" + s)];
const PRE = ["Demon Slayer: Kimetsu no Yaiba: items for the Demon Slayer Corps, the Hashira, the Kakushi and the Upper and Lower Ranks of the Twelve Kizuki, as the official character pages name them",
  ...group("Demon Slayer Corps", "鬼殺隊", "demon-hunting organization in Demon Slayer: Kimetsu no Yaiba", "Dämonenjäger-Organisation in Demon Slayer: Kimetsu no Yaiba", HTA, [`P488|Q123515823${R(HTA)}`]),
  ...group("Hashira", "柱", "the highest-ranking swordsmen of the Demon Slayer Corps", "die ranghöchsten Schwertkämpfer des Demon Slayer Corps", HTA),
  ...group(null, "隠", "unit of the Demon Slayer Corps that clears up after its battles with demons", "Einheit des Demon Slayer Corps, die nach den Kämpfen gegen Dämonen aufräumt", RIS),
  ...group("Upper Ranks", "上弦", "the six highest demons of the Twelve Kizuki in Demon Slayer: Kimetsu no Yaiba", "die sechs ranghöchsten Dämonen der Twelve Kizuki in Demon Slayer: Kimetsu no Yaiba", IC, [`P361|Q123234402${R(IC)}`, `Aen|"Upper Moons"`]),
  ...group("Lower Ranks", "下弦の鬼", "the six lower demons of the Twelve Kizuki in Demon Slayer: Kimetsu no Yaiba", "die sechs unteren Dämonen der Twelve Kizuki in Demon Slayer: Kimetsu no Yaiba", RIS, [`P361|Q123234402${R(RIS)}`, `Aen|"Lower Moons"`])];
// members: [QID, group, source, rank]
const CORPS = [["Q85805158", HTA], ["Q109321740", HTA], ["Q109321822", HTA], ["Q123515825", HTA], ["Q123515829", HTA], ["Q142329644", HTA], ["Q123515824", YUK],
  ["Q130425850", HTA], ["Q142189592", HTA], ["Q141819498", HTA], ["Q141819510", HTA], ["Q142329641", HTA], ["Q142329642", HTA], ["Q142329640", HTA], ["Q142329639", IC], ["Q142329637", RIS], ["Q123515823", HTA]];
const HASHIRA = [["Q130425850", HTA], ["Q142189592", HTA], ["Q141819498", HTA], ["Q141819510", HTA], ["Q142329641", HTA], ["Q142329642", HTA], ["Q142329640", HTA], ["Q142329639", HTA], ["Q142329637", RIS]];
const UPPER = [["Q142329654", 1], ["Q142329653", 2], ["Q142329652", 3]];
const POST = ["Demon Slayer: Kimetsu no Yaiba: the members of the Demon Slayer Corps, the Hashira and the Twelve Kizuki's Upper and Lower Ranks, as the official character pages name them (with the demons they name that had no item)",
  `G_HASHIRA|P361|G_CORPS${R(HTA)}`, `G_KAKUSHI|P361|G_CORPS${R(RIS)}`,
  ...CORPS.map(([q, s]) => `${q}|P463|G_CORPS${R(s)}`), ...HASHIRA.map(([q, s]) => `${q}|P463|G_HASHIRA${R(s)}`),
  ...UPPER.map(([q, n]) => `${q}|P463|G_UPPER|P1545|"${n}"${R(IC)}`)];
const demon = (en, ja, src, extra) => ["CREATE", ...(en ? [`LAST|Len|"${en}"`] : []), `LAST|Lja|"${ja}"`, `LAST|Den|"fictional character from Demon Slayer: Kimetsu no Yaiba"`,
  ...["Q34315358", "Q80447738", "Q87576284"].map(c => `LAST|P31|${c}${R(src)}`), ...BASE(src).map(s => "LAST|" + s), ...extra.map(s => "LAST|" + s)];
POST.push(...demon("Nakime", "鳴女", IC, [`P21|Q6581072${R(IC)}`, `P463|G_UPPER|P1545|"4"${R(IC)}`]),
  ...demon("Kaigaku", "獪岳", IC, [`P21|Q6581097${R(IC)}`, `P463|G_UPPER|P1545|"6"${R(IC)}`]),
  ...demon("Hantengu", "半天狗", IC, [`P463|G_UPPER|P1545|"4"${R(IC)}`]),
  ...demon("Gyutaro", "妓夫太郎", IC, [`P463|G_UPPER|P1545|"6"${R(IC)}`]),
  ...demon("Daki", "堕姫", IC, [`P463|G_UPPER|P1545|"6"${R(IC)}`]),
  ...demon(null, "魘夢", MUG, [`P463|G_LOWER|P1545|"1"${R(MUG)}`]));
const dir = new URL("../_data/QuickStatements/", import.meta.url);
fs.writeFileSync(new URL(`${T}_demon-slayer-groups-create_PRE9.txt`, dir), PRE.join("\n") + "\n");
fs.writeFileSync(new URL(`backlog/${T}_POST9_demon-slayer-memberships.txt`, dir), POST.join("\n") + "\n");
console.log("PRE9 lines", PRE.length - 1, "| POST9 lines", POST.length - 1);
