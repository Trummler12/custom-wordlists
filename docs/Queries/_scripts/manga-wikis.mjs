// The manga franchises' fan wikis: the box field naming a character's first chapter, and the Wikidata items of the franchise,
// manga and anime. Shared by fandom-manga-debuts.mjs (P4584 for existing items) and fandom-manga-create.mjs (the missing ones).
export const WIKIS = {
  // exclude: a debut in another work the wiki covers (Burn the Witch, whose "BURN THE WITCH Chapter 1" the chapter reader would take)
  bleach: { name: "Bleach", host: "bleach.fandom.com", prefix: "bleach", franchise: "Q904", manga: "Q12685666", anime: "Q5362638", exclude: "BURN THE WITCH" },
  // desc: how other items' descriptions name the franchise (fandom-manga-create.mjs)
  conan: { name: "Case Closed", desc: "Case Closed|Detective Conan", numField: "row6", dateField: "japanese_broadcast", host: "detectiveconan.fandom.com", prefix: "detectiveconan", franchise: "Q185143", manga: "Q3853685", anime: "Q5363072" },
  mha: { name: "My Hero Academia", host: "myheroacademia.fandom.com", prefix: "myheroacademia", franchise: "Q104884320", manga: "Q18047903", anime: "Q63686324", field: "debut" },
  db: { name: "Dragon Ball", skip: "^(Future |Dr\. Gero.s Supercomputer$)", host: "dragonball.fandom.com", prefix: "dragonball", franchise: "Q2020", manga: "Q15051307", anime: "Q239506", chapterPage: true, only: "chapter of the \\[\\[Dragon Ball \\(manga\\)" },
  fairytail: { name: "Fairy Tail", host: "fairytail.fandom.com", prefix: "fairytail", franchise: "Q104527543", manga: "Q18796", anime: "Q16510277" },
  jjk: { name: "Jujutsu Kaisen", host: "jujutsu-kaisen.fandom.com", prefix: "jujutsu-kaisen", franchise: "Q105037395", manga: "Q55522899", anime: "Q98836216", field: "debut" },
  csm: { name: "Chainsaw Man", skip: "^Kobeni.s car$", host: "chainsaw-man.fandom.com", prefix: "chainsaw-man", franchise: "Q111985678", manga: "Q65240543", anime: "Q104211858" },
  // (no franchise item: the manga stands in)
  kuroko: { name: "Kuroko's Basketball", host: "kurokonobasuke.fandom.com", prefix: "kurokonobasuke", franchise: "Q482715", manga: "Q482715", anime: "Q120118751", field: "first appearance manga" },
  kingdom: { name: "Kingdom", host: "kingdom.fandom.com", prefix: "kingdom", franchise: "Q130544533", manga: "Q1058984", anime: "Q103970675" },
  drstone: { name: "Dr. Stone", host: "dr-stone.fandom.com", prefix: "dr-stone", franchise: "Q38275959", manga: "Q38275959", anime: "Q61041618", field: "mangadebut" },
  vinland: { name: "Vinland Saga", host: "vinlandsaga.fandom.com", prefix: "vinlandsaga", franchise: "Q124290761", manga: "Q930990", anime: "Q64063188", field: "mangadebut" },
  reborn: { name: "Reborn!", host: "reborn.fandom.com", prefix: "reborn", franchise: "Q862850", manga: "Q862850", anime: "Q120411944" },
  slamdunk: { name: "Slam Dunk", host: "slamdunk.fandom.com", prefix: "slamdunk", franchise: "Q714760", manga: "Q714760", anime: "Q100910749" },
  // "debut = '''Manga''': "[[Chapter 1|Goodbye, Material World!]]"<br>'''Anime''': …": the manga part leads
  yyh: { name: "YuYu Hakusho", host: "yuyuhakusho.fandom.com", prefix: "yuyuhakusho", franchise: "Q18225473", manga: "Q18225473", anime: "Q286950", field: "debut", animeIn: "debut" },
  // the box field is `manga`; the 2003 one-shot (Ryuk's "Pilot Chapter") is another work
  deathnote: { name: "Death Note", cat: "Category:Manga characters", host: "deathnote.fandom.com", prefix: "deathnote", franchise: "Q104623150", manga: "Q1834", anime: "Q718624", field: "manga", animeField: "anime", exclude: "Pilot" },
  hxh: { name: "Hunter × Hunter", cat: ["Category:Male characters", "Category:Female characters"], host: "hunterxhunter.fandom.com", prefix: "hunterxhunter", franchise: "Q132542678", manga: "Q696071", anime: "Q70209136" },
  // a daily strip: the date of the first strip ("first-appear = [[October 1950 comic strips|October 4, 1950]] <small>(comic
  // strip)</small>") as the reference's publication date (S577) on the strip; a debut in a TV special or film is left (the field then names no strip)
  peanuts: { name: "Peanuts", host: "peanuts.fandom.com", prefix: "peanuts", franchise: "Q98149594", manga: "Q7115636", anime: "Q25210987", field: "first-appear", strip: true },
};
