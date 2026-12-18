// Japanese original OP / ED songs from the series' official music pages (`Anime_Theme_Song_Credits_Official`): the season
// (or film) gets P942 with the role (opening / closing theme) and the series-wide number, the song its performer and the
// lyricist / composer where the official page names them ("(secondary)" cells came from elsewhere and are left out).
// Missing songs are created. Dub versions are not touched (memory: anime-theme-song-versions).
//   node theme-songs.mjs <answer.md> [--dry]   => QuickStatements/backlog/<today>_anime-theme-songs[-create].txt
import "./ua.mjs";
import fs from "node:fs";
import { sparql, labels } from "./wd.mjs";
const T = new Date().toLocaleDateString("sv-SE"), DRY = process.argv.includes("--dry"), q = x => x.split("/").pop();
// season labels of the answer => the item that carries P942 (no item for AoT's two compilation films: their rows stay out)
const SEASON = [
  // answers _2 / _3 (long runners: the series carries P942, numbered across seasons). null = a special without an item
  [/^One Piece (SPECIAL|TVSP)/, null], [/^One Piece /, "Q710324"], [/^Naruto Shippuden /, "Q12500134"], [/^Naruto /, "Q25929253"], [/^Boruto: Two Blue/, null], [/^Boruto: Naruto Next/, "Q100774832"],
  [/^Bleach: Thousand/, "Q112631839"], [/^Bleach /, "Q5362638"], [/^Hunter × Hunter \(1999\) OVA 第1期/, "Q142595815"], [/^Hunter × Hunter \(1999\) OVA 第2期/, "Q142595819"], [/^Hunter × Hunter \(1999\) OVA 第3期/, "Q142595821"],
  [/^Hunter × Hunter \(1999\) OVA/, null], [/^Hunter × Hunter \(1999\)/, "Q21232458"], [/^Hunter × Hunter \(2011\)/, "Q70209136"],
  [/^Dragon Ball DAIMA/, "Q123022503"], [/^Dragon Ball GT/, "Q735669"], [/^Dragon Ball Kai/, "Q704651"], [/^Dragon Ball Super: Beerus/, null], [/^Dragon Ball Super /, "Q19839121"], [/^Dragon Ball Z /, "Q477916"], [/^Dragon Ball /, "Q239506"],
  [/^Death Note/, "Q718624"], [/^Fullmetal Alchemist \(2003\)/, "Q711257"], [/^Fullmetal Alchemist: Brotherhood/, "Q437808"], [/^Inuyasha: The Final Act/, "Q3728811"], [/^Inuyasha /, "Q21587460"],
  [/^Yashahime.*壱の章/, "Q106350382"], [/^Yashahime.*弐の章/, "Q107473419"], [/^JoJo.*岸辺露伴/, null], [/^JoJo.*1st Season/, "Q17053197"], [/^JoJo.*2nd Season/, "Q16354846"], [/^JoJo.*3rd Season/, "Q22674161"],
  [/^JoJo.*黄金の風/, "Q55615102"], [/^JoJo.*ストーンオーシャン/, "Q106570650"], [/^JoJo.*スティール・ボール・ラン/, "Q133859292"], [/^One-Punch Man 第1期/, "Q105081756"], [/^One-Punch Man 第2期/, "Q105081766"], [/^One-Punch Man 第3期/, "Q135945901"],
  [/^Solo Leveling Season 1/, "Q125221706"], [/^Solo Leveling Season 2/, "Q125221707"], [/^Vinland Saga Season 1/, "Q111677557"], [/^Vinland Saga Season 2/, "Q115730093"],
  [/^Fire Force Season 1/, "Q96377950"], [/^Fire Force Season 2/, "Q97158972"], [/^Fire Force Season 3/, "Q132144216"],
  [/Demon Slayer.*立志編/, "Q105847391"], [/Demon Slayer.*無限列車編 TV/, "Q63350570"], [/Demon Slayer.*遊郭編/, "Q105847067"], [/Demon Slayer.*刀鍛冶の里編/, "Q117113126"], [/Demon Slayer.*無限城編/, "Q126948105"],
  [/Jujutsu Kaisen.*第1期/, "Q110897082"], [/Jujutsu Kaisen.*呪術廻戦 0/, "Q109914608"], [/Jujutsu Kaisen.*懐玉・玉折/, "Q142591103"], [/Jujutsu Kaisen.*第3期/, "Q136030307"],
  [/Spy × Family.*Season 1/, "Q117455980"], [/Spy × Family.*Season 3/, "Q130265370"], [/Chainsaw Man.*Season 1/, "Q114562342"], [/Chainsaw Man.*レゼ篇/, "Q123906765"],
  [/Frieren.*第1期/, "Q130377145"], [/Frieren.*第2期/, "Q130377146"], [/Kingdom.*第6シリーズ/, "Q136442641"],
  [/My Hero Academia.*Season 1\b/, "Q56276221"], [/My Hero Academia.*Season 2\b/, "Q56276222"], [/My Hero Academia.*Season 3\b/, "Q56276223"], [/My Hero Academia.*Season 4\b/, "Q70843112"],
  [/My Hero Academia.*Season 5\b/, "Q106610884"], [/My Hero Academia.*Season 6\b/, "Q113468556"], [/My Hero Academia.*Season 7\b/, "Q124053993"], [/My Hero Academia.*FINAL SEASON/, "Q135497547"],
  [/Attack on Titan.*Season 1 /, "Q47388290"], [/Attack on Titan.*Season 2/, "Q47388300"], [/Attack on Titan.*Season 3/, "Q60518750"], [/Attack on Titan.*Final Season/, "Q100332172"],
  // answer _4: Black Clover's 1st Season and Conan run as one numbering on the series; specials / OVA / seasons without an item => null
  [/^Black Clover.*1st Season/, "Q70331950"], [/^Black Clover/, null], [/^Detective Conan/, "Q5363072"],
  [/^Dr\. Stone.*テレビスペシャル/, null], [/^Dr\. Stone.*第1期/, "Q96376597"], [/^Dr\. Stone.*第4期/, "Q131304519"],
  [/^Haikyu.*OVA/, null], [/^Haikyu.*第1期/, "Q97182002"], [/^Haikyu.*第2期/, "Q97304394"], [/^Haikyu.*第3期/, "Q97304395"], [/^Haikyu.*第4期/, "Q97304396"],
  [/^Mushoku Tensei.*第1期/, "Q111549837"], [/^Mushoku Tensei.*第2期/, "Q112892604"], [/^Mushoku Tensei.*第3期/, "Q126947894"],
  [/^Tokyo Ghoul.*√A/, "Q28726274"], [/^Tokyo Ghoul/, null], [/^Oshi no Ko.*第3期/, "Q130442335"], [/^Pokémon Horizons/, null],
  // answers _6 to _9; single-season series carry P942 themselves
  [/^A Certain Magical Index Movie/, "Q3759249"], [/^A Certain Magical Index S1\b/, "Q65083155"], [/^A Certain Magical Index S2\b/, "Q65083202"], [/^A Certain Magical Index S3\b/, "Q65083210"], [/^A Certain Scientific Railgun OVA/, null],
  [/^A Certain Scientific Railgun S1\b/, "Q65083461"], [/^A Certain Scientific Railgun S2\b/, "Q65083462"], [/^A Certain Scientific Railgun S3\b/, "Q85739101"], [/^Beyblade G/, "Q2107078"], [/^Beyblade 爆転/, "Q4357736"],
  [/^Food Wars!.* S1\b/, "Q60518737"], [/^Food Wars!.* S2\b/, "Q60518738"], [/^Food Wars!.* S3\b/, "Q60518740"], [/^Food Wars!.* S4\b/, "Q70862299"], [/^Food Wars!.* S5\b/, "Q90113967"],
  [/^Kuroko's Basketball S1\b/, "Q105081931"], [/^Kuroko's Basketball S2\b/, "Q105081942"], [/^Kuroko's Basketball S3\b/, "Q105081943"], [/^Kuroko's Basketball 劇場版 LAST GAME/, "Q24868434"], [/^Kuroko's Basketball ウインターカップ/, null],
  [/^Maison Ikkoku/, "Q16143145"], [/^Maya the Honey Bee/, "Q1564651"], [/^Reborn!/, "Q120411944"], [/^Slam Dunk/, "Q100910749"], [/^Sonic X/, "Q428130"],
  [/^Vicky the Viking/, "Q713578"], [/^K-On! Movie/, "Q6888619"], [/^K-On! Season 1/, "Q66316649"], [/^K-On! Season 2/, "Q15863577"], [/^Kaguya-sama.*Season 1/, "Q102364866"],
  [/^Kaguya-sama.*Season 2/, "Q102364905"], [/^Kaguya-sama.*Season 3/, "Q109229216"], [/^Kaguya-sama.*大人への階段/, "Q135010800"], [/^Kaguya-sama.*ファーストキッス/, "Q121354029"], [/^Nadia/, "Q696455"],
  [/^Oh My Goddess! Season 1/, "Q47563457"], [/^Oh My Goddess! Season 2/, "Q6560776"], [/^Overlord Season 1/, "Q106973342"], [/^Overlord Season 2/, "Q106973349"], [/^Overlord Season 3/, "Q106973343"],
  [/^Overlord Season 4/, "Q106982495"], [/^Samurai Champloo/, "Q143276"], [/^Stitch! Season 1/, "Q120770141"], [/^Stitch! Season 2/, "Q122353007"], [/^Teasing Master Takagi-san Movie/, "Q111512826"],
  [/^Teasing Master Takagi-san Season 1/, "Q110019005"], [/^Teasing Master Takagi-san Season 2/, "Q110019006"], [/^Teasing Master Takagi-san Season 3/, "Q110019008"], [/^The Rising of the Shield Hero Season 1/, "Q110896842"], [/^The Rising of the Shield Hero Season 2/, "Q104855097"],
  [/^The Rising of the Shield Hero Season 3/, "Q110897031"], [/^The Rising of the Shield Hero Season 4/, "Q124335015"], [/^To Your Eternity Season 1/, "Q111552203"], [/^To Your Eternity Season 2/, "Q114829696"], [/^To Your Eternity Season 3/, "Q135996192"],
  [/^Uta no Prince-sama Season 1/, "Q30313404"], [/^Uta no Prince-sama Season 2/, "Q30313457"], [/^Uta no Prince-sama Season 3/, "Q30313536"], [/^Uta no Prince-sama Season 4/, "Q30313605"], [/^Blue Box Season 1/, "Q133572087"],
  [/^Blue Box Season 2/, "Q133572088"], [/^Bottom-tier Character Tomozaki 2nd/, "Q120125923"], [/^Bottom-tier Character Tomozaki Season 1/, "Q116741152"], [/^Galaxy Angel/, null], [/^Kono Oto Tomare!.*第1クール/, "Q101219746"],
  [/^Kono Oto Tomare!.*第2クール/, "Q101219747"], [/^Noragami ARAGOTO/, "Q120119784"], [/^Noragami 第1期/, "Q134397569"], [/^Princess Connect!.*Season 1/, "Q108075425"], [/^Princess Connect!.*Season 2/, "Q108075426"],
  [/^Shadows House 1st/, "Q112191856"], [/^Shadows House 2nd/, "Q112191857"], [/^Slayers Slayers \(S1/, "Q3962745"], [/^Slayers Slayers EVOLUTION/, "Q3962746"], [/^Slayers Slayers NEXT/, "Q3962749"],
  [/^Slayers Slayers REVOLUTION/, "Q3962752"], [/^Slayers Slayers TRY/, "Q3962754"], [/^Star Blazers 2199 TV/, "Q2068751"], [/^Star Blazers 2199 星巡る/, "Q19273872"], [/^Star Blazers 2199 追憶/, "Q18786711"],
  [/^Star Blazers 2199 先行/, null], [/^The Devil Is a Part-Timer! 第1期/, "Q111686487"], [/^The Devil Is a Part-Timer! 第2期 1st/, "Q111686548"], [/^The Devil Is a Part-Timer! 第2期 2nd/, "Q119219555"], [/^Toradora!/, "Q61400349"],
  [/^Haganai Season 1/, "Q106562594"], [/^Haganai Season 2/, "Q106562792"], [/^Hyouka/, "Q99853668"], [/^Isekai Quartet Season 1/, "Q97671539"], [/^Isekai Quartet Season 2/, "Q97671540"],
  [/^Isekai Quartet Season 3/, "Q136498972"], [/^Love Live! Superstar!! Season 1/, "Q109287400"], [/^Love Live! Superstar!! Season 2/, "Q113256314"], [/^Love Live! Superstar!! Season 3/, "Q124493163"], [/^My Dress-Up Darling Season 1/, "Q133467117"],
  [/^My Dress-Up Darling Season 2/, "Q133467115"], [/^Psycho-Pass 3 FIRST/, "Q86751860"], [/^Psycho-Pass Movie PROV/, "Q115040005"], [/^Psycho-Pass SS/, null], [/^Psycho-Pass Season 1/, "Q104841818"],
  [/^Psycho-Pass Season 2/, "Q18347969"], [/^Psycho-Pass Season 3/, "Q84458718"], [/^Psycho-Pass Theatrical/, "Q18578673"], [/^Rent-A-Girlfriend Season 1/, "Q111678178"], [/^Rent-A-Girlfriend Season 2/, "Q111995571"],
  [/^Rent-A-Girlfriend Season 3/, "Q119314066"], [/^Rent-A-Girlfriend Season 4/, "Q130259916"], [/^Rent-A-Girlfriend Season 5/, "Q136338745"], [/^The Eminence in Shadow Season 1/, "Q117744110"], [/^The Eminence in Shadow Season 2/, "Q120128640"],
  [/^The Misfit.*Season 1/, "Q111597206"], [/^The Misfit.*Season 2/, "Q115642012"], [/^Umamusume: Cinderella Gray/, "Q129652334"], [/^Zombie Land Saga Season 1/, "Q111683327"], [/^Zombie Land Saga Season 2/, "Q104602618"],
];
const SERIES = { "A Certain Magical Index": "とある魔術の禁書目録", "A Certain Scientific Railgun": "とある科学の超電磁砲", "Beyblade": "爆転シュート ベイブレード", "Food Wars!: Shokugeki no Soma": "食戟のソーマ", "Kuroko's Basketball": "黒子のバスケ", "Maison Ikkoku": "めぞん一刻", "Maya the Honey Bee": "みつばちマーヤの冒険", "Reborn!": "家庭教師ヒットマンREBORN!", "Slam Dunk": "SLAM DUNK", "Sonic X": "ソニックX", "Vicky the Viking": "小さなバイキングビッケ", "K-On!": "けいおん!", "Kaguya-sama: Love is War": "かぐや様は告らせたい", "Nadia: The Secret of Blue Water": "ふしぎの海のナディア", "Oh My Goddess!": "ああっ女神さまっ", "Overlord": "オーバーロード", "Samurai Champloo": "サムライチャンプルー", "Stitch!": "スティッチ!", "Teasing Master Takagi-san": "からかい上手の高木さん", "The Rising of the Shield Hero": "盾の勇者の成り上がり", "To Your Eternity": "不滅のあなたへ", "Uta no Prince-sama": "うたの☆プリンスさまっ♪", "Blue Box": "アオのハコ", "Bottom-tier Character Tomozaki": "弱キャラ友崎くん", "Kono Oto Tomare! Sounds of Life": "この音とまれ!", "Noragami": "ノラガミ", "Princess Connect! Re:Dive": "プリンセスコネクト!Re:Dive", "Shadows House": "シャドーハウス", "Slayers": "スレイヤーズ", "Star Blazers 2199": "宇宙戦艦ヤマト2199", "The Devil Is a Part-Timer!": "はたらく魔王さま!", "Toradora!": "とらドラ!", "Haganai": "僕は友達が少ない", "Hyouka": "氷菓", "Isekai Quartet": "異世界かるてっと", "Love Live! Superstar!!": "ラブライブ!スーパースター!!", "My Dress-Up Darling": "その着せ替え人形は恋をする", "Psycho-Pass": "PSYCHO-PASS サイコパス", "Rent-A-Girlfriend": "彼女、お借りします", "The Eminence in Shadow": "陰の実力者になりたくて!", "The Misfit of Demon King Academy": "魔王学院の不適合者", "Umamusume: Cinderella Gray": "ウマ娘 シンデレラグレイ", "Zombie Land Saga": "ゾンビランドサガ",
  "Black Clover (2017–)": "ブラッククローバー", "Detective Conan (1996–)": "名探偵コナン", "Dr. Stone (2019–)": "Dr.STONE", "Haikyu!! (2014–2020)": "ハイキュー!!", "Mushoku Tensei (2021–)": "無職転生 〜異世界行ったら本気だす〜", "Tokyo Ghoul (2014–2018)": "東京喰種 -トーキョーグール", "Oshi no Ko (2023–)": "【推しの子】", "One Piece": "ONE PIECE", Naruto: "NARUTO -ナルト-", "Naruto Shippuden": "NARUTO -ナルト- 疾風伝", "Boruto: Naruto Next Generations": "BORUTO-ボルト- NARUTO NEXT GENERATIONS", Bleach: "BLEACH", "Bleach: Thousand-Year Blood War": "BLEACH 千年血戦篇",
  "Hunter × Hunter (1999)": "HUNTER×HUNTER", "Hunter × Hunter (2011)": "HUNTER×HUNTER", "Dragon Ball": "ドラゴンボール", "Dragon Ball Z": "ドラゴンボールZ", "Dragon Ball GT": "ドラゴンボールGT", "Dragon Ball Kai": "ドラゴンボール改", "Dragon Ball Super": "ドラゴンボール超", "Dragon Ball DAIMA": "ドラゴンボールDAIMA",
  "Death Note": "DEATH NOTE", "Fullmetal Alchemist (2003)": "鋼の錬金術師", "Fullmetal Alchemist: Brotherhood": "鋼の錬金術師 FULLMETAL ALCHEMIST", Inuyasha: "犬夜叉", "Inuyasha: The Final Act": "犬夜叉 完結編", "Yashahime: Princess Half-Demon": "半妖の夜叉姫",
  "JoJo's Bizarre Adventure": "ジョジョの奇妙な冒険", "One-Punch Man": "ワンパンマン", "Solo Leveling": "俺だけレベルアップな件", "Vinland Saga": "ヴィンランド・サガ", "Fire Force": "炎炎ノ消防隊", "Demon Slayer": "鬼滅の刃", "Jujutsu Kaisen": "呪術廻戦", "Spy × Family": "SPY×FAMILY", "Chainsaw Man": "チェンソーマン", Frieren: "葬送のフリーレン", Kingdom: "キングダム", "My Hero Academia": "僕のヒーローアカデミア", "Attack on Titan": "進撃の巨人" };
const txt = fs.readFileSync(process.argv[2], "utf8"), rows = [];
// footnote numbers stick to table URLs (memory: research-answer-url-footnotes): Works cited has the clean form
const cited = [...txt.slice(Math.max(0, txt.lastIndexOf("Works cited"))).matchAll(/https?:\/\/[^\s)>\]]+/g)].map(m => m[0].replace(/\\/g, ""));
const clean = u => cited.find(c => c === u) || cited.find(c => u.startsWith(c) && /^\d+$/.test(u.slice(c.length))) || u.replace(/(\/|\.html?|\.php)\d+$/, "$1");
// encyclopedias, lyric databases, shops for used goods and the like are no source for a credit
const SECOND = /wikipedia|syoboi|weblio|chiebukuro|vgmdb|animelo|utaten|uta-net|anime-song|animesong|seesaawiki|moegirl|fleamarket|fandom|awa\.fm|recochoku|lisani|spice\.eplus|dic\.|genius|anidb|myanimelist|reddit/, skipped = [];
for (const l of txt.slice(txt.indexOf("## Answer 1")).split("\n")) {
  const c = l.replace(/\\/g, "").split(" | ").map(s => s.trim()); if (!/^\| [^:-]/.test(l) || c[0] === "| Series" || c.length < 10 || !/^https?:/.test(c[9])) continue;
  const series = c[0].replace(/^\| /, ""), season = c[1], kind = c[2], url = clean(c[9].split(/[\s;,]/)[0]);
  if (SECOND.test(url)) { skipped.push(`- ${series} ${season} ${kind} ${c[3]}: only a secondary page (${url})`); continue; }
  const hit = SEASON.find(([re]) => re.test(`${series} ${season}`)), work = hit ? hit[1] : undefined;
  // a title without 「」 loses only a footnote number stuck to a Japanese last letter
  const title = (c[3].match(/[「『“](.*)[」』”]/) || [])[1] || c[3].replace(/(?<=[\u3040-\u30ff\u4e00-\u9fff])\d+$/, "").trim();
  const m = kind.match(/\b(OP|ED)\s*\(?(\d+)\)?/) || kind.match(/\b(OP|ED)\b/), role = m?.[1] === "OP" ? "Q55418044" : m?.[1] === "ED" || /ED/.test(kind) ? "Q3828241" : null;
  rows.push({ series, season, kind, url, work, title, role, n: m?.[2], artist: c[4], lyr: c[5], comp: c[6] });
}
// a version made for one use (TV size, film size, acoustic) is a song of its own; left for the dub/version model
const VERSION = /ver\.|Size|TVLimited|［|＜/i;
// names: footnote numbers stick to the end of a cell ("LiSA2", "PEOPLE 16"): try the name with 0, 1 or 2 digits cut
const variants = s => { const b = s.replace(/^Produced by /, "").replace(/\s*\((secondary)\)\s*\d*$/, "").trim(); return [...new Set([b, b.replace(/\d$/, ""), b.replace(/\d\d$/, "")].map(x => x.trim()).filter(Boolean))]; };
// a slash inside a name ("DISH//") does not separate two names
const split = s => s.split(/\s*(?:×|,|、|＆|・|(?<!\/)\/(?![\/\d]|$)| feat\. | & )\s*/).flatMap(p => [p, p.replace(/\s+[A-Z][a-z]+ [A-Z][a-z]+$/, "")]).filter(Boolean); // "日笠陽子 Hikasa Yoko"
// "オグリキャップ (CV.高柳知葉)、…" is sung by the voice actors; "OxT（A × B）" and "Liella! 澁谷かのん（CV.…）" by the unit in front
const UNIT = /^(OxT|MYTH & ROID|放課後ティータイム|Liella!|DIALOGUE[＋+]|system-B)/;
const sung = cell => { const t = cell.replace(/(?<=[\u3040-\u30ff\u4e00-\u9fff]) (?=[\u3040-\u30ff\u4e00-\u9fff])/g, "").replace(/(?<=[\u3040-\u30ff\u4e00-\u9fff])\d{1,3}$/, ""), u = t.match(UNIT); if (u) return u[1];
  const b = [...t.matchAll(/[（(]\s*(CV\s*[:：.．]?)?\s*([^()（）]+)[)）]/g)], cv = b.filter(m => m[1]), take = cv.length ? cv : b.filter(m => /^[\u3040-\u30ff\u4e00-\u9fff]{3,6}([、・][\u3040-\u30ff\u4e00-\u9fff]{3,6})*$/.test(m[2].replace(/\s/g, "")));
  return take.length && !/Vo\.|CO PRODUCE|secondary/.test(cell) ? [...new Set(take.flatMap(m => m[2].replace(/\s/g, "").split(/[、・,]/)))].filter(Boolean).join("、") : t; };
for (const r of rows) { r.raw = r.artist; if (!/secondary|Not |not /.test(r.artist)) r.artist = sung(r.artist); }
const names = new Set(); for (const r of rows) for (const cell of [r.artist, r.lyr, r.comp]) if (!/secondary|Not |not /.test(cell)) for (const v of variants(cell)) { names.add(v); for (const p of split(v)) names.add(p); }
const P = {}; const nl = [...names];
// groups by the label of their class (band, unit, duo …): a P279* walk times out on WDQS
for (let k = 0; k < nl.length; k += 20) for (const b of await sparql(`SELECT ?n ?x (GROUP_CONCAT(DISTINCT ?cl; separator=" ") AS ?cls) (GROUP_CONCAT(DISTINCT ?ol; separator=" ") AS ?occ) WHERE { VALUES ?n { ${nl.slice(k, k + 20).map(n => ["ja", "en", "mul"].map(L => `${JSON.stringify(n)}@${L}`).join(" ")).join(" ")} } ?x rdfs:label|skos:altLabel ?n ; wdt:P31 ?c . ?c rdfs:label ?cl FILTER(LANG(?cl) = "en") OPTIONAL { ?x wdt:P106/rdfs:label ?ol FILTER(LANG(?ol) = "en") } } GROUP BY ?n ?x`))
  if (/\bhuman\b/.test(b.cls) ? /sing|music|song|compos|lyric|rapper|vocal|voice act|seiy|idol|guitar|producer|band|record|creator/i.test(b.occ || "") : /band|group|duo|trio|ensemble|unit|musical (group|ensemble|project)|musician|project|singer/i.test(b.cls) && !/note|instrument|genre/i.test(b.cls)) ((P[b.n] ||= new Set()).add(q(b.x)));
// performers whose label differs in case from the credit or whose class the lookup does not take (a solo project); checked by hand
const PERF = { 悠木碧: "Q1347031", OxT: "Q28361320", "MYTH & ROID": "Q24175566", "DIALOGUE＋": "Q84978056", "DIALOGUE+": "Q84978056", ELISA: "Q603971", Perfume: "Q494703", 森川美穂: "Q1047058", halca: "Q61707854", Tia: "Q16029873", 森翼: "Q11540248", "Liella!": "Q105084364", 放課後ティータイム: "Q15613597", jo0ji: "Q131010472", TOOBOE: "Q139987109", "PEOPLE 1": "Q108028380", Eve: "Q29855173" };
// the variant that named someone is the name descriptions use (V6 keeps its 6, YUI7 loses the footnote)
const shown = {};
const who = cell => { if (/secondary|Not |not /.test(cell)) return null; for (const v of variants(cell)) { if (PERF[v]) { shown[cell] = v; return [PERF[v]]; } if (P[v]?.size === 1) { shown[cell] = v; return [[...P[v]][0]]; } const parts = split(v).filter(p => P[p]?.size === 1); const all = split(v).filter(p => !/^[A-Z][a-z]+ [A-Z][a-z]+$/.test(p));
  if (parts.length && parts.length >= Math.ceil(all.length / 2)) return [...new Set(parts.map(p => [...P[p]][0]))]; } return null; };
// existing songs by title, preferring one whose performer matches
// a song item (work) before its recording (track) before the single it came out on
const RANK = { Q7366: 0, Q105543609: 0, Q2188189: 0, Q55850593: 1, Q7302866: 1, Q134556: 2 };
// labels differ in case from the pages ("From the edge"): the Latin titles are also tried capitalised
const cap = t => t.replace(/\b[a-z]/g, c => c.toUpperCase()), titleForms = t => [...new Set([t, cap(t), t[0].toUpperCase() + t.slice(1), t.toUpperCase(), t.toLowerCase(), t.normalize("NFKC"), t.normalize("NFKC").replace(/!/g, "！"), ...(ROMAJI[t] ? [ROMAJI[t]] : [])])];
// items labelled only in rōmaji, which the ja title does not hit
const ROMAJI = { "コイコガレ": "Koi Kogare" };
const titles = [...new Set(rows.map(r => r.title).filter(Boolean).flatMap(titleForms))], S = {};
for (let k = 0; k < titles.length; k += 12) for (const b of await sparql(`SELECT ?t ?s (GROUP_CONCAT(DISTINCT STRAFTER(STR(?c), "entity/"); separator=" ") AS ?cls) (GROUP_CONCAT(DISTINCT STRAFTER(STR(?pf), "entity/"); separator=" ") AS ?perf) WHERE { VALUES ?t { ${titles.slice(k, k + 12).map(t => ["ja", "en", "mul"].map(L => `${JSON.stringify(t)}@${L}`).join(" ")).join(" ")} } ?s rdfs:label|skos:altLabel ?t ; wdt:P31 ?c . VALUES ?c { wd:Q7366 wd:Q134556 wd:Q105543609 wd:Q2188189 wd:Q55850593 wd:Q7302866 } OPTIONAL { ?s wdt:P175 ?pf } } GROUP BY ?t ?s`))
  if (!(S[b.t] ||= []).some(x => x.q === q(b.s))) S[b.t].push({ q: q(b.s), rank: Math.min(...b.cls.split(" ").map(c => RANK[c] ?? 1)), perf: (b.perf || "").split(" ").filter(Boolean) });
const have942 = {}; for (const b of await sparql(`SELECT ?w ?s WHERE { VALUES ?w { ${[...new Set(rows.map(r => r.work).filter(Boolean))].map(x => "wd:" + x).join(" ")} } ?w wdt:P942 ?s }`, { fresh: true })) (have942[q(b.w)] ||= new Set()).add(q(b.s));
const used = {}, post = [`Anime opening and ending themes from the series' official music pages (links to the new songs)`];
const link = [`Anime opening and ending themes from the series' official music pages`], create = [`Anime opening and ending themes from the series' official music pages (songs not yet on Wikidata)`], rep = skipped;
// does the page name the song? (--pages <dir> keeps the fetched pages); a page that answers without the title is no reference
const PAGES = process.argv.includes("--pages") ? process.argv[process.argv.indexOf("--pages") + 1] : null, page = {}, flat = t => t.normalize("NFKC").toLowerCase().replace(/[\s"'“”‘’「」『』～〜~\-‐–—・･!！?？♪☆★♡.,、。()（）]/g, "");
if (PAGES) { fs.mkdirSync(PAGES, { recursive: true }); for (const u of new Set(rows.filter(r => r.work).map(r => r.url))) { const f = `${PAGES}/${Buffer.from(u).toString("base64url").slice(-80)}.html`;
  if (!fs.existsSync(f)) { try { const r = await fetch(u, { headers: { "User-Agent": "wordlists-analysis/1.0" }, signal: AbortSignal.timeout(30000) }); const b = Buffer.from(await r.arrayBuffer()), cs = (r.headers.get("content-type") + b.subarray(0, 2000).toString("latin1")).match(/charset=["']?([\w-]+)/i)?.[1] || "utf-8"; fs.writeFileSync(f, r.ok ? new TextDecoder(cs).decode(b) : ""); } catch { fs.writeFileSync(f, ""); } await new Promise(r => setTimeout(r, 1500)); }
  page[u] = flat(fs.readFileSync(f, "utf8").replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/&#39;|&rsquo;/g, "'")); } }
const EN = await labels([...new Set(rows.flatMap(r => who(r.artist) || []))]), nameEn = (perf, r) => { const a = perf.map(p => EN[p]).filter(Boolean); return a.length !== perf.length || !a.length ? (shown[r.artist] ?? r.artist.replace(/\d+$/, "")) : a.length > 3 ? `${a[0]}, ${a[1]} and others` : a.length > 1 ? `${a.slice(0, -1).join(", ")} and ${a.at(-1)}` : a[0]; };
for (const r of rows) {
  const ref = `|S854|"${r.url}"|S813|+${T}T00:00:00Z/11`, tag = `${r.series} ${r.season} ${r.kind} ${r.title}`;
  if (!r.work) { rep.push(`- ${tag}: no item for the season or film`); continue; }
  if (!r.title || VERSION.test(r.title)) { rep.push(`- ${tag}: version of a song, left for the version model`); continue; }
  if (page[r.url] && !page[r.url].includes(flat(r.title))) { rep.push(`- ${tag}: the page does not name the song (${r.url})`); continue; }
  if (PAGES && !page[r.url]) { rep.push(`- ${tag}: page not readable (${r.url})`); continue; }
  const perf = who(r.artist); if (!perf) rep.push(`- ${tag}: performer "${r.artist}" not found or not certain`);
  const cand = [...new Map(titleForms(r.title).flatMap(t => S[t] || []).map(c => [c.q, c])).values()], fit0 = perf ? cand.filter(c => c.perf.some(p => perf.includes(p))) : [], best = Math.min(...fit0.map(c => c.rank)), fit = fit0.filter(c => c.rank === best);
  const song = fit.length === 1 ? fit[0] : cand.length === 1 && !cand[0].perf.length ? cand[0] : null; // an unknown performer never takes a song credited to someone
  const qual = (r.role ? `|P3831|${r.role}` : "") + (r.n ? `|P1545|"${r.n}"` : "");
  // every same-titled item credited to someone else: the song is not on Wikidata yet
  const others = perf && cand.length && !fit0.length && cand.every(c => c.perf.length);
  // a character singing a known song is a cover: left for the version model (Teasing Master Takagi-san)
  if (others && /CV/.test(r.raw)) { rep.push(`- ${tag}: cover sung in character (${cand.map(c => c.q).join(" ")}), left for the version model`); continue; }
  if (cand.length && !song && !others) { rep.push(`- ${tag}: ${cand.length} songs of that title, none clearly by ${r.artist} (${cand.map(c => c.q).join(" ")})`); continue; }
  const lyr = who(r.lyr), comp = who(r.comp);
  if (song) {
    (used[song.q] ||= new Set()).add(r.title);
    link.push(`${r.work}|P942|${song.q}${qual}${ref}`);
    for (const p of perf || []) link.push(`${song.q}|P175|${p}${ref}`);
    for (const p of lyr || []) link.push(`${song.q}|P676|${p}${ref}`);
    for (const p of comp || []) link.push(`${song.q}|P86|${p}${ref}`);
    continue;
  }
  if (!perf) { rep.push(`- ${tag}: no song item and no certain performer, no CREATE`); continue; }
  const role = r.role === "Q55418044" ? "オープニングテーマ" : r.role === "Q3828241" ? "エンディングテーマ" : "主題歌", roleEn = r.role === "Q55418044" ? "opening theme" : r.role === "Q3828241" ? "ending theme" : "theme song";
  const latin = /^[\x20-\x7E]+$/.test(r.title), den = `song by ${nameEn(perf, r)}, ${roleEn}${r.n ? " " + r.n : ""} of the anime ${r.series.replace(/ \(\d{4}–\d{0,4}\)$/, "")}`; // answer _4 writes "Dr. Stone (2019–)"
  create.push("CREATE", `LAST|Lja|"${r.title}"`, ...(latin ? [`LAST|Len|"${r.title}"`] : []), `LAST|Dja|"${(shown[r.artist] ?? r.artist.replace(/\d+$/, ""))}の楽曲、アニメ『${SERIES[r.series]}』の${role}"`, `LAST|Den|"${den}"`,
    `LAST|P31|Q7366`, `LAST|P1476|ja:"${r.title}"${ref}`, ...perf.map(p => `LAST|P175|${p}${ref}`), ...(lyr || []).map(p => `LAST|P676|${p}${ref}`), ...(comp || []).map(p => `LAST|P86|${p}${ref}`), `LAST|P407|Q5287`, `LAST|P495|Q17`);
  post.push(`${r.work}|P942|DESC:${den}${qual}${ref}`);
  rep.push(`- ${tag}: CREATE, P942 from ${r.work} in POST1`);
}
// one item chosen for two titles is a double single found by an alias (明け星/白銀): neither title is linked to it
const clash = new Set(Object.entries(used).filter(([, t]) => t.size > 1).map(([k, t]) => (rep.push(`- ${k} matched ${[...t].join(" and ")}: a release of several songs, not linked`), k)));
for (let i = link.length - 1; i > 0; i--) { const c = link[i].split("|"); if (clash.has(c[0]) || (c[1] === "P942" && clash.has(c[2]))) link.splice(i, 1); }
const out = `../_data/QuickStatements/backlog/${T}_anime-theme-songs${(process.argv[2].match(/Official(_\d+)\.md$/) || ["", ""])[1].replace("_", "-")}`;
console.log(`rows ${rows.length} | link lines ${link.length - 1} | CREATE ${create.filter(l => l === "CREATE").length}\n` + rep.join("\n"));
if (!DRY) { fs.writeFileSync(out + ".txt", link.join("\n") + "\n"); if (create.length > 1) { fs.writeFileSync(out.replace(/_anime/, "_anime") + "-create_PRE1.txt", create.join("\n") + "\n"); fs.writeFileSync(out.replace(/(\d{4}-\d\d-\d\d)_/, "$1_POST1_") + "-links.txt", post.join("\n") + "\n"); } }
