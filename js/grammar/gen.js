// Generated drills: endless variations from small, checked word lists.
// Every generator returns exercise strings in the notation of core.js.

const NOUNS = `
m Tisch Tische|m Stuhl Stühle|m Mann Männer|m Hund Hunde|m Bruder Brüder|m Vater Väter|m Lehrer Lehrer
m Freund Freunde|m Computer Computer|m Schlüssel Schlüssel|m Apfel Äpfel|m Zug Züge|m Baum Bäume
m Garten Gärten|m Brief Briefe|m Kuchen Kuchen|m Film Filme|m Arzt Ärzte|m Schrank Schränke|m Hut Hüte
m Koffer Koffer|m Teller Teller|m Löffel Löffel|m Berg Berge|m Fluss Flüsse|m Pullover Pullover
f Lampe Lampen|f Frau Frauen|f Tasche Taschen|f Tür Türen|f Stadt Städte|f Mutter Mütter|f Schwester Schwestern
f Katze Katzen|f Blume Blumen|f Uhr Uhren|f Wohnung Wohnungen|f Zeitung Zeitungen|f Schule Schulen
f Hand Hände|f Nacht Nächte|f Straße Straßen|f Freundin Freundinnen|f Brille Brillen|f Tomate Tomaten
f Kirche Kirchen|f Frage Fragen|f Woche Wochen|f Maus Mäuse|f Jacke Jacken|f Flasche Flaschen
n Buch Bücher|n Haus Häuser|n Kind Kinder|n Auto Autos|n Fenster Fenster|n Bild Bilder|n Glas Gläser
n Zimmer Zimmer|n Bett Betten|n Hemd Hemden|n Handy Handys|n Fahrrad Fahrräder|n Ei Eier|n Wort Wörter
n Land Länder|n Mädchen Mädchen|n Brot Brote|n Kleid Kleider|n Spiel Spiele|n Hotel Hotels|n Jahr Jahre
n Heft Hefte|n Tier Tiere|n Sofa Sofas|n Messer Messer|n Restaurant Restaurants`
  .trim().split(/[|\n]/).map((x) => { const [g, sg, pl] = x.trim().split(" "); return { g, sg, pl }; });

const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const sampleN = (arr, n) => [...arr].sort(() => Math.random() - 0.5).slice(0, n);
const datPl = (pl) => (/[ns]$/.test(pl) ? pl : pl + "n");
const GI = { m: 0, f: 1, n: 2, p: 3 };
const GNAME = { m: "чоловічий рід", f: "жіночий рід", n: "середній рід" };

const DEF = { nom: ["der", "die", "das", "die"], akk: ["den", "die", "das", "die"], dat: ["dem", "der", "dem", "den"] };
const INDEF = { nom: ["ein", "eine", "ein"], akk: ["einen", "eine", "ein"], dat: ["einem", "einer", "einem"] };
const ADJ_DEF = { nom: ["e", "e", "e", "en"], akk: ["en", "e", "e", "en"], dat: ["en", "en", "en", "en"] };
const ADJ_INDEF = { nom: ["er", "e", "es"], akk: ["en", "e", "es"], dat: ["en", "en", "en"] };
const ADJ_ZERO_PL = { nom: "e", akk: "e", dat: "en" };
const ADJS = ["neu", "alt", "groß", "klein", "schön", "gut"];
const FRAME = {
  nom: (x, pl) => `${pl ? "Das sind" : "Das ist"} ${x}.`,
  akk: (x) => `Ich sehe ${x}.`,
  dat: (x) => `Er steht neben ${x}.`,
};
const CASE_UA = { nom: "Nominativ", akk: "Akkusativ", dat: "Dativ" };
const noun = (n, cs, pl) => (pl ? (cs === "dat" ? datPl(n.pl) : n.pl) : n.sg);

// ---------------------------------------------------------------- verbs

const PERSONS = [["ich", 0], ["du", 1], ["er", 2], ["sie (вона)", 2], ["wir", 3], ["ihr", 4], ["sie (вони)", 5], ["Sie", 5]];
const REGULAR = "spielen machen wohnen lernen kaufen kochen hören fragen sagen trinken schreiben kommen gehen bleiben schwimmen singen brauchen suchen zeigen bezahlen besuchen arbeiten finden warten antworten öffnen rechnen tanzen reisen heißen sitzen".split(" ");
const STRONG = `fahren fährst fährt|schlafen schläfst schläft|tragen trägst trägt|waschen wäschst wäscht|laufen läufst läuft
fallen fällst fällt|essen isst isst|geben gibst gibt|nehmen nimmst nimmt|sprechen sprichst spricht|helfen hilfst hilft
treffen triffst trifft|lesen liest liest|sehen siehst sieht|vergessen vergisst vergisst|werfen wirfst wirft
empfehlen empfiehlst empfiehlt|halten hältst hält|raten rätst rät`.split(/[|\n]/).map((x) => x.trim().split(" "));

function present(inf, du = null, er = null) {
  const stem = inf.replace(/en$/, "");
  const e = /(t|d|chn|ffn|tm|gn)$/.test(stem) ? "e" : "";
  const sib = /(s|ß|z|x)$/.test(stem);
  return [
    stem + "e",
    du || stem + e + (sib ? "t" : "st"),
    er || stem + e + "t",
    inf,
    stem + e + "t",
    inf,
  ];
}

const PERFEKT = `machen gemacht h|spielen gespielt h|kaufen gekauft h|lernen gelernt h|arbeiten gearbeitet h|wohnen gewohnt h
kochen gekocht h|hören gehört h|besuchen besucht h|bezahlen bezahlt h|studieren studiert h|telefonieren telefoniert h
einkaufen eingekauft h|aufräumen aufgeräumt h|essen gegessen h|trinken getrunken h|schreiben geschrieben h
lesen gelesen h|sehen gesehen h|sprechen gesprochen h|finden gefunden h|nehmen genommen h|geben gegeben h
schlafen geschlafen h|helfen geholfen h|treffen getroffen h|vergessen vergessen h|verstehen verstanden h
anrufen angerufen h|fernsehen ferngesehen h|bringen gebracht h|denken gedacht h|wissen gewusst h|kennen gekannt h
gehen gegangen s|kommen gekommen s|fahren gefahren s|fliegen geflogen s|laufen gelaufen s|bleiben geblieben s
sein gewesen s|werden geworden s|aufstehen aufgestanden s|ankommen angekommen s|einschlafen eingeschlafen s
umziehen umgezogen s|reisen gereist s|wachsen gewachsen s`.split(/[|\n]/).map((x) => x.trim().split(" "));
const AUX = { h: ["habe", "hast", "hat", "haben", "habt", "haben"], s: ["bin", "bist", "ist", "sind", "seid", "sind"] };

// er-form of Präteritum; weak ones end in -te
const PRAET = `machen machte|spielen spielte|kaufen kaufte|lernen lernte|arbeiten arbeitete|wohnen wohnte|kochen kochte
hören hörte|sagen sagte|fragen fragte|brauchen brauchte|warten wartete|haben hatte|bringen brachte|denken dachte
wissen wusste|kennen kannte|können konnte|müssen musste|wollen wollte|dürfen durfte|sollen sollte|mögen mochte
gehen ging|kommen kam|fahren fuhr|fliegen flog|laufen lief|bleiben blieb|sein war|werden wurde|essen aß
trinken trank|schreiben schrieb|lesen las|sehen sah|sprechen sprach|finden fand|nehmen nahm|geben gab
schlafen schlief|helfen half|treffen traf|vergessen vergaß|verstehen verstand|beginnen begann|bekommen bekam
stehen stand|sitzen saß|liegen lag|tun tat|rufen rief|ziehen zog|singen sang|tragen trug|gewinnen gewann`
  .split(/[|\n]/).map((x) => x.trim().split(" "));

function praeteritum(base) {
  const weak = /te$/.test(base) || base === "wurde";
  if (weak) return [base, base + "st", base, base + "n", base + "t", base + "n"];
  // strong: ich/er = base; du/ihr skipped by the caller (e-insertions vary)
  return [base, null, base, base + "en", null, base + "en"];
}

const COMPARE = `schnell schneller schnellsten|klein kleiner kleinsten|schön schöner schönsten|billig billiger billigsten
langsam langsamer langsamsten|interessant interessanter interessantesten|alt älter ältesten|jung jünger jüngsten
groß größer größten|kurz kürzer kürzesten|lang länger längsten|warm wärmer wärmsten|kalt kälter kältesten
stark stärker stärksten|gut besser besten|viel mehr meisten|gern lieber liebsten|hoch höher höchsten
nah näher nächsten|teuer teurer teuersten|dunkel dunkler dunkelsten|klug klüger klügsten|arm ärmer ärmsten
heiß heißer heißesten|neu neuer neuesten|spät später spätesten|leicht leichter leichtesten|schwer schwerer schwersten`
  .split(/[|\n]/).map((x) => x.trim().split(" "));

const POSS = [["ich", "mein"], ["du", "dein"], ["er", "sein"], ["sie (вона)", "ihr"], ["wir", "unser"], ["ihr", "euer"], ["Sie", "Ihr"]];
const POSS_END = { nom: ["", "e", "", "e"], akk: ["en", "e", "", "e"], dat: ["em", "er", "em", "en"] };
const possForm = (stem, end) => (stem === "euer" && end ? "eur" + end : stem + end);

// ---------------------------------------------------------------- generators

export const GENERATORS = {
  /** der/die/das of a noun */
  gender: () => sampleN(NOUNS, 14).map((n) =>
    `[${["der", "die", "das"].map((a, i) => a + (i === GI[n.g] ? "*" : "")).join("|")}] ${n.sg} // ${n.sg} — ${GNAME[n.g]}, мн. die ${n.pl}`),

  plural: () => sampleN(NOUNS, 14).map((n) => `${DEF.nom[GI[n.g]]} ${n.sg} → die {${n.pl}}`),

  /** article in a case: "akk" or "dat" (or "nom,akk,dat") */
  article: (cases = "akk") => {
    const cs = cases.split(",");
    return sampleN(NOUNS, 16).map((n, i) => {
      const c = cs[i % cs.length];
      const pl = Math.random() < 0.2;
      const gi = pl ? 3 : GI[n.g];
      const indef = !pl && Math.random() < 0.4 && c !== "nom";
      const art = indef ? INDEF[c][gi] : DEF[c][gi];
      const hint = indef ? (n.g === "f" ? "eine" : "ein") : DEF.nom[gi];
      return FRAME[c](`{${art}} (${hint}) ${noun(n, c, pl)}`, pl) + ` // ${CASE_UA[c]}, ${pl ? "множина" : GNAME[n.g]}`;
    });
  },

  kein: () => sampleN(NOUNS, 12).map((n, i) => {
    const c = i % 2 ? "akk" : "nom";
    const pl = Math.random() < 0.2;
    const gi = pl ? 3 : GI[n.g];
    const form = "kein" + POSS_END[c][gi];
    const txt = c === "nom" ? `${pl ? "Das sind" : "Das ist"} {${form}} ${pl ? n.pl : n.sg}.` : `Ich habe {${form}} ${pl ? n.pl : n.sg}.`;
    return txt + ` // ${CASE_UA[c]}, ${pl ? "множина" : GNAME[n.g]}`;
  }),

  possessive: (cases = "nom,akk") => {
    const cs = cases.split(",");
    return sampleN(NOUNS, 14).map((n, i) => {
      const c = cs[i % cs.length];
      const [who, stem] = pick(POSS);
      const pl = Math.random() < 0.2;
      const gi = pl ? 3 : GI[n.g];
      const form = possForm(stem, POSS_END[c][gi]);
      return FRAME[c](`{${form}} (${who.replace(" (", ", ").replace(")", "")}) ${noun(n, c, pl)}`, pl) + ` // ${CASE_UA[c]}, ${pl ? "множина" : GNAME[n.g]}`;
    });
  },

  /** adjective endings; arg: def | indef | zero | mix */
  adj: (kind = "mix") => {
    const out = [];
    for (let i = 0; i < 16; i++) {
      const n = pick(NOUNS);
      const c = pick(["nom", "akk", "dat"]);
      const k = kind === "mix" ? pick(["def", "indef", "zero"]) : kind;
      const a = pick(ADJS);
      let pl = k === "zero" ? true : Math.random() < 0.2;
      if (k === "indef") pl = false;
      const gi = pl ? 3 : GI[n.g];
      let art, end, why;
      if (k === "def") { art = DEF[c][gi] + " "; end = ADJ_DEF[c][gi]; why = "після означеного артикля"; }
      else if (k === "indef") { art = INDEF[c][gi] + " "; end = ADJ_INDEF[c][gi]; why = "після неозначеного артикля"; }
      else { art = ""; end = ADJ_ZERO_PL[c]; why = "без артикля"; }
      out.push(FRAME[c](`${art}${a}{${end}} ${noun(n, c, pl)}`, pl) + ` // ${CASE_UA[c]}, ${pl ? "множина" : GNAME[n.g]}, ${why}: -${end}`);
    }
    return out;
  },

  /** present tense; arg: regular | strong | all */
  present: (kind = "all") => {
    const verbs = [];
    if (kind !== "strong") verbs.push(...REGULAR.map((v) => [v, present(v)]));
    if (kind !== "regular") verbs.push(...STRONG.map(([v, du, er]) => [v, present(v, du, er)]));
    return sampleN(verbs, 16).map(([inf, forms]) => {
      // strong verbs: mostly ask du/er where the vowel changes
      const strong = STRONG.some((s) => s[0] === inf);
      const [p, i] = strong && Math.random() < 0.75 ? pick(PERSONS.slice(1, 4)) : pick(PERSONS);
      return `${p} {${forms[i]}} (${inf})`;
    });
  },

  perfekt: () => sampleN(PERFEKT, 16).map(([inf, p2, aux]) => {
    const [p, i] = pick(PERSONS);
    return `Perfekt: ${p} {${AUX[aux][i]} ${p2}} (${inf}) // ${aux === "s" ? "з sein" : "з haben"}: ${AUX[aux][2]} ${p2}`;
  }),

  partizip: () => sampleN(PERFEKT, 16).map(([inf, p2]) => `${inf} → {${p2}}`),

  praeteritum: () => sampleN(PRAET, 16).map(([inf, base]) => {
    const forms = praeteritum(base);
    const opts = PERSONS.filter(([, i]) => forms[i]);
    const [p, i] = pick(opts);
    return `Präteritum: ${p} {${forms[i]}} (${inf})`;
  }),

  compare: () => sampleN(COMPARE, 12).map(([a, k, s]) => `${a} → {${k}} → am {${s}}`),
};
