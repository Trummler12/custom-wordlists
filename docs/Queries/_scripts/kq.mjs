import "./ua.mjs"; import { sparql } from "./wd.mjs";
const N = ["竈門炭治郎","我妻善逸","嘴平伊之助","栗花落カナヲ","不死川玄弥","冨岡義勇","宇髄天元","時透無一郎","胡蝶しのぶ","甘露寺蜜璃","伊黒小芭内","不死川実弥","悲鳴嶼行冥","煉獄杏寿郎","産屋敷耀哉","村田","神崎アオイ","黒死牟","童磨","猗窩座","鳴女","獪岳","魘夢","十二鬼月","半天狗","玉壺","堕姫","妓夫太郎","鬼殺隊","柱","隠","上弦","下弦","胡蝶カナエ","鋼鐡塚","鉄穴森"];
const r = await sparql(`SELECT ?n ?i ?en ?d WHERE { VALUES ?n { ${N.map(n => JSON.stringify(n) + "@ja").join(" ")} } { ?i rdfs:label ?n } UNION { ?i skos:altLabel ?n } OPTIONAL { ?i rdfs:label ?en FILTER(LANG(?en)="en") } OPTIONAL { ?i schema:description ?d FILTER(LANG(?d)="en") } }`, { fresh: true });
for (const b of r) console.log(b.n, b.i.split("/").pop(), b.en, "|", b.d);
const m = await sparql(`SELECT ?i ?en ?ja WHERE { ?i wdt:P8345 wd:Q105037706 ; wdt:P31/wdt:P279* wd:Q95074 . OPTIONAL { ?i rdfs:label ?en FILTER(LANG(?en)="en") } OPTIONAL { ?i rdfs:label ?ja FILTER(LANG(?ja)="ja") } }`, { fresh: true });
console.log("franchise characters", m.length); for (const b of m) console.log(" ", b.i.split("/").pop(), b.en, "|", b.ja);
