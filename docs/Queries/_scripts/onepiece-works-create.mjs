// One Piece works that islands and crews debut in but that had no item (onepiece-places-batch.mjs works lists them): three
// handheld games, the Vivre Card databook, two novels. Facts from Japanese Wikipedia's ONE PIECE article (its game table, the
// databook and novel lists with ISBNs) as a permalink; the novel LAW sequel from ONE PIECE.com's announcement of its serialisation;
// developers (not in that table) from the One Piece Wiki's Game Box, beside its Fandom ID.
//   node onepiece-works-create.mjs
import fs from "node:fs";
const T = new Date().toLocaleDateString("sv-SE");
const JAWP = `|S143|Q177837|S4656|"https://ja.wikipedia.org/w/index.php?title=ONE_PIECE&oldid=111909771"`, WEB = u => `|S854|"${u}"|S813|+${T}T00:00:00Z/11`;
const OPW = t => WEB(`https://onepiece.fandom.com/wiki/${encodeURI(t.replace(/ /g, "_"))}`), day = d => `+${d}T00:00:00Z/11`;
// the WonderSwan list has the exact dates and the publisher, the ONE PIECE article only the year
const WSL = `|S143|Q177837|S4656|"https://ja.wikipedia.org/wiki/${encodeURIComponent("ワンダースワンのゲームタイトル一覧")}"`;
// [en, ja, en description, de description, statements [stmt, ref]]
const W = [
  ["Legend of the Rainbow Island", "From TV animation ONE PIECE 〜虹の島伝説〜", "2001 One Piece video game for the WonderSwan Color", "One-Piece-Videospiel von 2001 für den WonderSwan Color", [
    ["P31|Q7889", JAWP], ["P400|Q1048035", JAWP], ["P123|Q507269", WSL], ["P136|Q1422746", JAWP], ["P577|" + day("2001-09-13"), WSL], ["P178|Q11321455", null]]],
  ["One Piece: Treasure Wars", "From TV animation ONE PIECE トレジャーウォーズ", "2002 One Piece video game for the WonderSwan Color", "One-Piece-Videospiel von 2002 für den WonderSwan Color", [
    ["P31|Q7889", JAWP], ["P400|Q1048035", JAWP], ["P123|Q507269", WSL], ["P136|Q19272838", JAWP], ["P577|" + day("2002-01-03"), WSL], ["P178|Q54149705", null]]],
  ["One Piece: Great Hidden Treasure of the Nanatsu Islands", "ONE PIECE ナナツ島の大秘宝", "2002 One Piece video game for the Game Boy Advance", "One-Piece-Videospiel von 2002 für den Game Boy Advance", [
    ["P31|Q7889", JAWP], ["P400|Q188642", JAWP], ["P123|Q1371744", JAWP], ["P136|Q1422746", JAWP], ["P178|Q2636715", null], ["P577|" + day("2002-11-15"), null]]],
  ["Vivre Card - One Piece Visual Dictionary", "VIVRE CARD〜ONE PIECE図鑑〜", "One Piece databook, published as sets of cards", "One-Piece-Datenbuch in Form von Kartensets", [
    ["P31|Q13136", JAWP], ["P31|Q277759", JAWP], ["P50|Q2010", null], ["P123|Q844822", JAWP], ["P577|" + day("2018-09-04"), JAWP]]],
  ["One Piece novel Law: The Hour of Kikoku", "ONE PIECE novel LAW 鬼哭の刻", "One Piece novel by Shūsei Sakagami", "One-Piece-Roman von Shūsei Sakagami",
    (u => [["P31|Q7725634", u], ["P7937|Q8261", u], ["P50|Q11424809", u], ["P144|Q28667972", u], ["P577|" + day("2024-12-04"), u]])(WEB("https://one-piece.com/news/70129/index.html"))],
  ["One Piece novel ZORO", "ONE PIECE novel ZORO", "One Piece novel by Jun Esaka", "One-Piece-Roman von Jun Esaka", [
    ["P31|Q7725634", JAWP], ["P7937|Q8261", JAWP], ["P2093|\"江坂純\"", JAWP], ["P144|Q28667972", JAWP], ["P123|Q844822", JAWP], ["P577|" + day("2026-07-03"), JAWP], ["P212|\"978-4-08-703571-1\"", JAWP]]] ];
// the games have items under their romanised or official English title (found by platform, not by the wiki's title): they get
// what they lack, the wiki's title as alias, and no CREATE
const HAVE = { "Legend of the Rainbow Island": ["Q3882546", "One Piece: Niji no Shima Densetsu", ["P31", "P400", "P577"]], "One Piece: Treasure Wars": ["Q3882549", "One Piece: Treasure Wars", ["P31", "P400", "P577", "P495"]],
  "One Piece: Great Hidden Treasure of the Nanatsu Islands": ["Q3882552", "One Piece: Big Secret Treasure of the Seven Phantom Islands", ["P31", "P400", "P577"]] };
const L = ["One Piece: the games, databook and novels that some of its islands and crews first appear in"];
for (const [en, ja, den, dde, st] of W) {
  const [q, label, has] = HAVE[en] || ["LAST", null, []], S = q;
  if (q === "LAST") L.push("CREATE", `LAST|Len|${JSON.stringify(en)}`, `LAST|Den|${JSON.stringify(den)}`, `LAST|Dde|${JSON.stringify(dde)}`);
  else if (label !== en) L.push(`${S}|Aen|${JSON.stringify(en)}`);
  L.push(`${S}|Lja|${JSON.stringify(ja)}`, `${S}|P1476|ja:${JSON.stringify(ja)}${JAWP}`);
  for (const [s, r] of st) if (!has.includes(s.split("|")[0])) L.push(`${S}|${s}${r || OPW(en)}`);
  for (const s of ["P8345|Q673", "P495|Q17", "P407|Q5287"]) if (!has.includes(s.split("|")[0])) L.push(`${S}|${s}${OPW(en)}`);
  if (HAVE[en]) L.push(`${S}|P179|Q13199126${OPW(en)}`);
  L.push(`${S}|P6262|"onepiece:${en.replace(/ /g, "_")}"`); }
fs.writeFileSync(new URL(`../_data/QuickStatements/backlog/${T}_onepiece-debut-works-create_PRE2.txt`, import.meta.url), L.join("\n") + "\n");
console.log("works", W.length, "| lines", L.length - 1);
