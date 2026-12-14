// The official companion books of the manga (databooks, character books, guidebooks: Japanese "fan books") as items, so the
// character data the fan wikis cite from them (height, birthday, age) can be referenced to book and page (S248 + S304).
// Deep Research 2026-12-08 (`done/Official_Databooks_Manga_1.md`, `_2.md`) named them; every ISBN is checked against openBD
// (the Japanese publishers' book database, api.openbd.jp), which gives title, publisher and month. Modelled on the item
// Wikidata already has, the Jujutsu Kaisen Official Fan Book (Q123682761): written work + fan book, publisher, ja title,
// franchise, Japan, date, ISBN-13. Author: the manga's (P50).
//   node manga-fanbooks-create.mjs [--dry]
import "./ua.mjs"; import fs from "node:fs"; import { sparql } from "./wd.mjs"; import { WIKIS } from "./manga-wikis.mjs";
const dry = process.argv.includes("--dry"), T = new Date().toLocaleDateString("sv-SE");
const SHUEISHA = "Q844822", KODANSHA = "Q726081", SHOGAKUKAN = "Q785697";
// isbn, wiki key, en title, ja title as printed (openBD gives a catalogue form), day where a publisher page states it
const BOOKS = [
  ["9784088805252", "bleach", "Bleach 13 Blades.", "BLEACH 13 BLADEs."],
  ["9784088748450", "bleach", "Bleach Official Character Book 2: Masked", "BLEACH OFFICIAL CHARACTER BOOK 2 MASKED"],
  ["9784088807195", "mha", "My Hero Academia Official Character Book: Ultra Archive", "僕のヒーローアカデミア公式キャラクターブック Ultra Archive"],
  ["9784088821283", "mha", "My Hero Academia Official Character Book 2: Ultra Analysis", "僕のヒーローアカデミア公式キャラクターブック2 Ultra Analysis"],
  ["9784088843094", "mha", "My Hero Academia Final Fanbook: Ultra Age", "僕のヒーローアカデミア ファイナルファンブック Ultra Age"],
  ["9784087824964", "db", "Dragon Ball Chōzenshū 1: Story & World Guide", "ドラゴンボール超全集 1"],
  ["9784087824995", "db", "Dragon Ball Chōzenshū 4: Super Encyclopedia", "ドラゴンボール超全集 4 超事典"],
  ["9784063759457", "fairytail", "Fairy Tail+", "FAIRY TAIL+"],
  ["9784088832487", "drstone", "Dr. Stone Official Fanbook: Kingdom of Science Encyclopedia", "Dr.STONE公式ファンブック 科学王国事典"],
  ["9784065163849", "vinland", "Vinland Saga Official Guidebook", "ヴィンランド・サガ公式ガイドブック"],
  ["9784088741963", "reborn", "Reborn! Official Character Book: Vongola 77", "家庭教師ヒットマンREBORN! 公式キャラクターブック Vongola77"],
  ["9784088737324", "yyh", "Yu Yu Hakusho Official Characters Book: Reikai Shinshiroku", "幽☆遊☆白書 公式キャラクターズブック 霊界紳士録"],
  ["9784088737010", "hxh", "Hunter × Hunter: Hunter's Guide", "HUNTER×HUNTER ハンター協会公式発行 ハンターズ・ガイド"],
  ["9784091246813", "conan", "Detective Conan 50+ Plus Super Digest Book", "名探偵コナン50+PLUS スーパーダイジェストブック", "2014-04-18", "https://www.shogakukan.co.jp/books/09124681"],
  ["9784098510993", "conan", "Detective Conan 100+ Plus Super Digest Book", "名探偵コナン100+PLUS スーパーダイジェストブック", "2022-04-13", "https://www.shogakukan.co.jp/books/09851099"],
  // Deep Research 2026-12-09 (`done/Fanbook_ISBNs_Missing.md`); no ISBN exists for Bleach's THE REBOOTED SOULS (a bookshop
  // bonus) and the 2001 Hunter × Hunter character book (a magazine extra issue)
  ["9784088740799", "bleach", "Bleach Official Character Book: Souls.", "BLEACH OFFICIAL CHARACTER BOOK SOULs."],
  ["9784088748610", "bleach", "Bleach Official Character Book 3: Unmasked", "BLEACH OFFICIAL CHARACTER BOOK 3 UNMASKED"],
  // not in openBD: Hanmoto's catalogue page instead (7th field: publisher, month, page)
  ["9784088794297", "kingdom", "Kingdom Official Guidebook: Eiketsu Rekki", "キングダム公式ガイドブック 英傑列紀", null, null, { publisher: "集英社", pubdate: "201208", url: "https://www.hanmoto.com/bd/isbn/9784088794297" }],
  ["9784088904238", "kingdom", "Kingdom Official Guidebook: Hadō Rekki", "キングダム公式ガイドブック 覇道列紀"],
  ["9784088920047", "kingdom", "Kingdom Official Guidebook 3: Sengoku Shichiyū Jinbutsuroku", "キングダム公式ガイドブック 第3弾 戦国七雄人物録"],
  ["9784091246936", "conan", "Detective Conan 60+ Plus Super Digest Book", "名探偵コナン60+PLUS スーパーダイジェストブック", "2014-05-16", "https://www.shogakukan.co.jp/comics/detail/_isbn_9784091246936"],
  ["9784091251992", "conan", "Detective Conan 70+ Plus Super Digest Book", "名探偵コナン70+PLUS スーパーダイジェストブック", "2014-07-18", "https://www.shogakukan.co.jp/comics/detail/_isbn_9784091251992"],
  ["9784091260604", "conan", "Detective Conan 80+ Plus Super Digest Book", "名探偵コナン80+PLUS スーパーダイジェストブック", "2015-04-17", "https://www.shogakukan.co.jp/books/09126060"],
  ["9784091276254", "conan", "Detective Conan 90+ Plus Super Digest Book", "名探偵コナン90+PLUS スーパーダイジェストブック", "2017-04-12", "https://www.shogakukan.co.jp/books/09127625"],
  ["9784091287472", "conan", "Detective Conan Black Plus Super Digest Book", "名探偵コナンBLACK PLUS スーパーダイジェストブック", "2018-12-18", "https://www.shogakukan.co.jp/books/09128747"],
  ["9784088705743", "kuroko", "Kuroko's Basketball Official Fanbook: Characters Bible", "黒子のバスケ オフィシャルファンブック CHARACTERS BIBLE"],
];
const H = { "User-Agent": "wordlists-analysis/1.0 (User:Trummler12)" };
const OB = await (await fetch(`https://api.openbd.jp/v1/get?isbn=${BOOKS.map(b => b[0]).join(",")}`, { headers: H })).json();
// Death Note 13: How to Read is on Wikidata already (work Q96676226, edition Q135404429), found only by its ISBN-10 edition: check both
const hy = i => `${i.slice(0, 3)}-${i.slice(3, 4)}-${i.slice(4, 6)}-${i.slice(6, 12)}-${i.slice(12)}`;
// the manga's author and the franchise, per wiki key
const KEYS = [...new Set(BOOKS.map(b => b[1]))], info = {};
for (const k of KEYS) { const c = WIKIS[k]; const a = await sparql(`SELECT ?a WHERE { wd:${c.manga} wdt:P50 ?a }`), [j] = await sparql(`SELECT ?l WHERE { wd:${c.manga} rdfs:label ?l FILTER(LANG(?l) = "ja") }`);
  info[k] = { manga: c.manga, franchise: c.franchise, authors: a.map(b => b.a.split("/").pop()), name: c.name, ja: j?.l }; }
const had = new Set((await sparql(`SELECT ?v WHERE { VALUES ?v { ${BOOKS.map(b => `"${hy(b[0])}" "${b[0]}"`).join(" ")} } ?i wdt:P212|wdt:P957 ?v }`, { fresh: true })).map(b => b.v.replace(/-/g, "")));
const L = ["Official fan books (character books, guidebooks) of manga, with ISBN, publisher and date as the Japanese publishers' book database openBD gives them"];
const notes = [];
for (let n = 0; n < BOOKS.length; n++) { const [isbn, key, en, ja, day, dayUrl, cat] = BOOKS[n], I = info[key];
  const ob = OB[n]?.summary?.isbn === isbn ? OB[n].summary : cat ? { ...cat, isbn } : null;
  if (had.has(isbn)) { notes.push(`${isbn}: on Wikidata already`); continue; }
  if (!ob) { notes.push(`${isbn}: not in openBD`); continue; }
  const pub = /集英社/.test(ob.publisher) ? SHUEISHA : /講談社/.test(ob.publisher) ? KODANSHA : /小学館/.test(ob.publisher) ? SHOGAKUKAN : null; if (!pub) { notes.push(`${isbn}: publisher ${ob.publisher}`); continue; }
  const ref = `|S854|"${cat && !OB[n] ? cat.url : `https://api.openbd.jp/v1/get?isbn=${isbn}`}"|S813|+${T}T00:00:00Z/11`;
  const date = day ? `+${day}T00:00:00Z/11` : /^\d{6}$/.test(ob.pubdate) ? `+${ob.pubdate.slice(0, 4)}-${ob.pubdate.slice(4, 6)}-00T00:00:00Z/10` : null;
  L.push("CREATE", `LAST|Len|"${en}"`, `LAST|Den|"official fan book of the manga ${I.name}"`, `LAST|Lja|"${ja}"`, ...(I.ja ? [`LAST|Dja|"漫画『${I.ja}』の公式ファンブック"`] : []),
    `LAST|P31|Q47461344`, `LAST|P31|Q52153485`, `LAST|P1476|ja:"${ja}"`, `LAST|P407|Q5287`, `LAST|P495|Q17`, `LAST|P123|${pub}${ref}`,
    ...(date ? [`LAST|P577|${date}${day ? `|S854|"${dayUrl}"|S813|+${T}T00:00:00Z/11` : ref}`] : []), `LAST|P212|"${hy(isbn)}"${ref}`, `LAST|P921|${I.manga}`, ...(I.franchise && I.franchise !== I.manga && I.franchise !== "Q104884320" ? [`LAST|P8345|${I.franchise}`] : []),
    ...I.authors.map(a => `LAST|P50|${a}`)); }
console.log(`books ${BOOKS.length} | CREATE ${L.filter(l => l === "CREATE").length}`); for (const x of notes) console.log("  " + x);
if (!dry) { fs.writeFileSync(new URL(`../_data/QuickStatements/backlog/${T}_manga-fanbooks-create.txt`, import.meta.url), L.join("\n") + "\n"); console.log("written"); }
