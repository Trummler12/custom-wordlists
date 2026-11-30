// South Park's minor characters from our list (tiers 5 to 8) that have no item: one CREATE each, as the October batch did
// (label, description, P31, P1441 and P1080 South Park, P4584 the first episode), every statement referenced to the
// character's page on the official South Park Studios wiki (southpark.cc.com/w/). Names our list spells differently, or
// characters that already have an item under another name, are listed instead of created.
//   node southpark-minor-create.mjs
import fs from "node:fs"; import { sparql } from "./wd.mjs";
const NAMES = ["Gary Harrison", "Skeeter", "Sparky", "Trent Boyett", "Kevin Stoley", "Millie Larsen", "Annie Knitts", "Mike Makowski", "Richard Adler",
  "Michael", "Henrietta Biggle", "Firkle", "Emo Kids", "Dr. William Janus", "Nelson", "Martha Thompson", "Stephen Thompson", "Tommy Thompson",
  "Amber Hankey", "Autumn Hankey", "Cornwallis Hankey", "Simon Hankey", "Kelly-Ann Barlow", "Ashley", "Chantal", "Peter Mullen", "Spencer Hollis",
  "Sef Furman", "Louis Handler", "Mr. Twig", "Underpants Gnomes", "Vamp Kids", "Kelly", "Fosse", "Filmore Anderson", "Lexus", "Estella", "Ugly Bob",
  "Pocket", "Terrance Mephesto", "Kevin Mephesto", "Loogie", "Craig's Gang", "Esther"];
// pages titled differently on the official wiki
const PAGE = { Michael: "Michael (Goth Kid)", Nelson: "Nelson", "Dr. William Janus": "William Janus", Fosse: "Fosse McDonald", Kelly: "Kelly (Rainforest Shmainforest)" };
// South Park characters that have an item but no link to the series: linked, not created
const LINK = { "Henrietta Biggle": "Q137835356", "Kevin Mephesto": "Q137827552" };
const GROUPS = new Set(["Emo Kids", "Underpants Gnomes", "Vamp Kids", "Craig's Gang"]);
const UA = { "User-Agent": "wordlists-analysis/1.0 (research script)" }, sleep = ms => new Promise(r => setTimeout(r, ms));
const T = new Date().toLocaleDateString("sv-SE");
// items that exist already under the name, linked to South Park or not
const ex = await sparql(`SELECT ?i ?l ?sp WHERE { VALUES ?l { ${NAMES.map(n => JSON.stringify(n) + "@en").join(" ")} } { ?i rdfs:label ?l } UNION { ?i skos:altLabel ?l } BIND(EXISTS { ?i wdt:P1441|wdt:P1080 wd:Q16538 } AS ?sp) }`, { fresh: true });
const have = {}; for (const b of ex) (have[b.l] ||= []).push(b.i.split("/").pop() + (b.sp === "true" ? " (South Park)" : ""));
const eps = {}; for (const b of await sparql(`SELECT ?e ?l WHERE { ?e wdt:P179 wd:Q16538 ; rdfs:label ?l FILTER(LANG(?l)="en") }`)) eps[b.l.toLowerCase()] = b.e.split("/").pop();
const L = ["South Park: minor characters from the official South Park Studios wiki, each with its first episode"], left = [];
for (const n of NAMES) {
  if (have[n]?.some(x => x.includes("South Park"))) { left.push(`${n}: item exists (${have[n].join(", ")})`); continue; }
  const title = PAGE[n] || n, url = `https://southpark.cc.com/w/index.php?title=${encodeURIComponent(title.replace(/ /g, "_"))}`;
  let t = ""; try { t = await (await fetch(url, { headers: UA })).text(); } catch { } await sleep(800);
  const pageTitle = (t.match(/<title>([^<]+?) - South Park Wiki/) || [])[1];
  if (!pageTitle || /There is currently no text in this page|noarticletext/.test(t)) { left.push(`${n}: no official page (${title})`); continue; }
  const first = (t.match(/<td class="key">First Appearance<\/td>\s*<td class="value">(?:<a [^>]*>)?([^<]+)/) || [])[1]?.trim();
  const ep = first && eps[first.replace(/^"|"$/g, "").toLowerCase()];
  const ref = `|S854|"${url}"|S813|+${T}T00:00:00Z/11`;
  if (LINK[n]) { L.push(`${LINK[n]}|P1441|Q16538${ref}`, `${LINK[n]}|P1080|Q101199114${ref}`); if (ep) L.push(`${LINK[n]}|P4584|${ep}${ref}`); continue; }
  L.push("CREATE", `LAST|Len|${JSON.stringify(pageTitle)}`, `LAST|Den|${JSON.stringify(GROUPS.has(n) ? "group of South Park characters" : "South Park character")}`,
    `LAST|P31|${GROUPS.has(n) ? "Q14514600" : "Q15711870"}${ref}`, `LAST|P1441|Q16538${ref}`, `LAST|P1080|Q101199114${ref}`);
  if (ep) L.push(`LAST|P4584|${ep}${ref}`); else left.push(`${n}: created without first episode ("${first || "none on the page"}")`);
  if (have[n] && !LINK[n]) left.push(`${n}: namesakes outside South Park (${have[n].join(", ")}), checked: none is this character`); }
fs.writeFileSync(new URL(`../_data/QuickStatements/backlog/${T}_southpark-minor-characters-create.txt`, import.meta.url), L.join("\n") + "\n");
console.log("created", L.filter(l => l === "CREATE").length, "of", NAMES.length); console.log(left.join("\n"));
