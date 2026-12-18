// One Piece: the works a One Piece Wiki `first` field can name, and the debut each one gives, shared by the places and the
// character batches. An anime episode has an item only up to 8, so later ones are cited as the anime with P958 "episode N".
import { sparql } from "./wd.mjs";
export const MANGA = "Q28667972", ANIME = "Q710324", UNIV = "Q16682047", FR = "Q673";
export const WORK = { "Set Sail Pirate Crew!": "Q3882551", "One Piece Odyssey": "Q111395668", "One Piece: World Seeker": "Q47474014", "One Piece: Unlimited Cruise": "Q2724297",
  "One Piece Film: Z": "Q860903", "One Piece Film Z": "Q860903", "Dead End Adventure": "Q1207231", "Baron Omatsuri and the Secret Island": "Q1048742", "One Piece: Ocean's Dream!": "Q3882545",
  "Heart of Gold": "Q108666474", "Clockwork Island Adventure": "Q1186160", "One Piece Film: Red": "Q109638221", "One Piece: The Movie": "Q1209459", "Adventure of Nebulandia": "Q24868707",
  "The Cursed Holy Sword": "Q1134641", "Cross Epoch": "Q1150929", "One Piece - Defeat Him! The Pirate Ganzack": "Q1048795", "Episode of Luffy": "Q11237364",
  "Episode of Chopper Plus: Bloom in Winter, Miracle Sakura": "Q1048722", "The Giant Mechanical Soldier of Karakuri Castle": "Q1048739", "One Piece Film: Gold": "Q21646817",
  "Chopper's Kingdom on the Island of Strange Animals": "Q1134544", "One Piece: Stampede": "Q56313751", "One Piece 3D: Straw Hat Chase": "Q866921", "3D2Y": "Q18217801", "One Piece: Unlimited Adventure": "Q262897", "One Piece: Unlimited World Red": "Q15285503", "One Piece: Treasure Wars 2 Welcome to Buggyland": "Q3882550", "One Piece novel HEROINES": "Q135683949", "J-Stars Victory Vs": "Q15007953", "Jump Super Stars (One-Shot)": "Q2706488",
  "Legend of the Rainbow Island": "Q3882546", "One Piece: Treasure Wars": "Q3882549", "One Piece: Great Hidden Treasure of the Nanatsu Islands": "Q3882552",
  // created by onepiece-works-create.mjs (PRE2, imported 2026-11-29)
  "Vivre Card - One Piece Visual Dictionary": "Q142334407", "One Piece novel Law: The Hour of Kikoku": "Q142334410", "One Piece novel Law": "Q142334410", "One Piece novel ZORO": "Q142334414" };
export const SERIES = { "One Piece Party": "Q124034224", "Chopperman": "Q10923740", "Chin Piece": "Q60986515" };
export const EP = { 1: "Q43371394", 2: "Q43848000", 3: "Q43965105", 4: "Q43965226", 5: "Q43965235", 6: "Q43965328", 7: "Q43977122", 8: "Q43977130" };
export const VOL = Object.fromEntries((await sparql(`SELECT ?v ?n WHERE { ?v wdt:P179 wd:${MANGA} ; wdt:P31 wd:Q7725634 ; wdt:P478 ?n }`, { fresh: true })).map(b => [b.n, b.v.split("/").pop()]));
/** The debut a `first` field gives: { works: [P1441 values], ep: the episode's item if it has one, ref: the reference }, or null
 *  when its work has no item. A manga chapter wins over the anime episode beside it (the anime adapts the manga later). */
export const debut = (first, page = "") => {
  const mc = first.match(/\[\[Chapter (\d+)\]\]/);
  if (mc) return { works: [MANGA], ref: `|S248|${MANGA}|S792|"${mc[1]}"` + (page ? `|S304|"${page}"` : "") };
  const t = (first.match(/\[\[([^\]|#]+)/) || [])[1]?.trim(); if (!t) return null; let m;
  if ((m = t.match(/^Episode (\d+)$/))) return { works: [ANIME], ep: EP[m[1]], ref: EP[m[1]] ? `|S248|${EP[m[1]]}` : `|S248|${ANIME}|S958|"episode ${m[1]}"` };
  if ((m = t.match(/^Episode Special (\d+)$/))) return { works: [ANIME], ref: `|S248|${ANIME}|S958|"TV special ${m[1]}"` };
  if ((m = t.match(/^Chapter (\d+) \((One Piece Party|Chopperman)\)$/))) return { works: [SERIES[m[2]]], ref: `|S248|${SERIES[m[2]]}|S792|"${m[1]}"` };
  if (t === "Chin Piece" && (m = first.match(/Chin Piece Volume (\d+)#Chapter (\d+)/))) return { works: [SERIES[t]], ref: `|S248|${SERIES[t]}|S478|"${m[1]}"|S792|"${m[2]}"` };
  if ((m = t.match(/^One Piece Party Volume (\d+)$/))) return { works: [SERIES["One Piece Party"]], ref: `|S248|${SERIES["One Piece Party"]}|S478|"${m[1]}"` };
  if ((m = t.match(/^SBS Volume (\d+)$/)) && VOL[m[1]]) return { works: [MANGA], ref: `|S248|${VOL[m[1]]}|S958|"SBS"` };
  if (WORK[t]) return { works: [WORK[t]], ref: `|S248|${WORK[t]}` };
  return null; };
/** The work a `first` field names, for the list of debuts whose work has no item. */
export const debutTitle = first => ((first.match(/\[\[([^\]|#]+)/) || [])[1] || "(no debut given)").trim();
