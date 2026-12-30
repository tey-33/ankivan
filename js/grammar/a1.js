// A1 topics. Notation: see core.js.
export default [
{
  id: "a1-sein-haben", title: "sein і haben", sub: "«бути» й «мати» — без них ані речення",
  theory: `
Два найчастіші дієслова неправильні: їх треба просто вивчити.

|        | sein | haben |
| ich    | bin  | habe  |
| du     | bist | hast  |
| er/sie/es | ist | hat |
| wir    | sind | haben |
| ihr    | seid | habt  |
| sie/Sie | sind | haben |

**Sie** з великої літери — ввічливе «Ви» (і до однієї людини, і до кількох). Форма така сама, як у «вони».

> Вік кажемо з sein: \`Ich bin 20 Jahre alt.\` А не «маю 20 років».`,
  ex: [
    "Ich {bin} (sein) Student.",
    "Du {bist} (sein) sehr nett.",
    "Wir {haben} (haben) heute keine Zeit.",
    "{Hast} (haben) du einen Bruder?",
    "Das {ist} (sein) mein Freund Paul.",
    "Ihr {seid} (sein) zu spät!",
    "Er {hat} (haben) Hunger.",
    "Meine Eltern {sind} (sein) in Berlin.",
    "{Haben} (haben) Sie ein Auto?",
    "{Seid} (sein) ihr müde?",
    "Ihr {habt} (haben) ein schönes Haus.",
    "Anna {ist} (sein) 25 Jahre alt.",
    "Ich {habe} (haben) zwei Schwestern.",
    "Wie alt [bist*|hast|seid] du? // вік — завжди з sein",
    "Er [hat*|ist|habt] Durst. // Durst/Hunger/Zeit haben",
  ],
},
{
  id: "a1-praesens", title: "Теперішній час: правильні дієслова", sub: "основа + закінчення -e, -st, -t, -en",
  theory: `
Беремо основу (інфінітив без **-en**) і додаємо закінчення:

|        | wohnen | arbeiten | tanzen |
| ich    | wohn**e**  | arbeit**e**   | tanz**e**  |
| du     | wohn**st** | arbeit**est** | tanz**t**  |
| er/sie/es | wohn**t** | arbeit**et** | tanz**t** |
| wir    | wohn**en** | arbeit**en**  | tanz**en** |
| ihr    | wohn**t**  | arbeit**et**  | tanz**t**  |
| sie/Sie | wohn**en** | arbeit**en** | tanz**en** |

- Основа на **-t, -d** (і -chn, -ffn, -tm): вставляємо **-e-**: \`du findest, er arbeitet, ihr wartet\`.
- Основа на **-s, -ß, -z, -x**: у du лише **-t**: \`du heißt, du tanzt, du reist\`.`,
  gen: ["present:regular"],
  ex: [
    "Wo {wohnst} (wohnen) du?",
    "Ich {lerne} (lernen) Deutsch.",
    "Er {arbeitet} (arbeiten) in einer Bank.",
    "Wie {heißt} (heißen) du?",
    "Wir {spielen} (spielen) Fußball.",
    "Ihr {wartet} (warten) auf den Bus.",
    "Sie {kocht} (kochen) heute Abend.",
    "{Findest} (finden) du das gut?",
    "Was {macht} (machen) ihr am Wochenende?",
    "Paul {tanzt} (tanzen) gern.",
  ],
},
{
  id: "a1-strong", title: "Дієслова зі зміною голосної", sub: "fahren → du fährst, sprechen → er spricht",
  theory: `
У частини дієслів голосна змінюється, але **лише в du та er/sie/es**:

| | fahren | sprechen | lesen |
| ich | fahre | spreche | lese |
| du | f**ä**hrst | spr**i**chst | l**ie**st |
| er/sie/es | f**ä**hrt | spr**i**cht | l**ie**st |
| wir | fahren | sprechen | lesen |

- **a → ä**: fahren, schlafen, tragen, waschen, fallen, halten; **au → äu**: laufen
- **e → i**: sprechen, essen, geben, nehmen (nimmst!), helfen, treffen, vergessen
- **e → ie**: lesen, sehen, empfehlen

> \`essen\`: du isst, er isst. \`nehmen\`: du nimmst, er nimmt.`,
  gen: ["present:strong"],
  ex: [
    "Er {fährt} (fahren) mit dem Zug.",
    "{Sprichst} (sprechen) du Englisch?",
    "Das Baby {schläft} (schlafen) schon.",
    "Was {isst} (essen) du gern?",
    "Sie {liest} (lesen) ein Buch.",
    "Wir {fahren} (fahren) nach Hamburg.",
    "{Siehst} (sehen) du das Haus dort?",
    "Er {nimmt} (nehmen) den Bus.",
    "Ich {helfe} (helfen) dir gern.",
    "Anna {gibt} (geben) mir das Heft.",
    "{Läufst} (laufen) du jeden Morgen?",
  ],
},
{
  id: "a1-gender", title: "Рід іменників: der, die, das", sub: "і неозначений артикль ein / eine",
  theory: `
Кожен іменник має рід. Вчіть слово **разом з артиклем**.

| | чоловічий | жіночий | середній | множина |
| означений | ~der~ Tisch | ~die~ Lampe | ~das~ Buch | die Bücher |
| неозначений | ein Tisch | eine Lampe | ein Buch | — |

Підказки за закінченням (майже завжди працюють):
- **die**: -ung, -heit, -keit, -schaft, -ion, -tät, -ei, -in (Lehrerin); більшість на -e
- **das**: -chen, -lein (зменшувальні), -ment, -um; інфінітив як іменник: das Essen
- **der**: дні, місяці, пори року; -er (особи: der Lehrer), -ismus, -ling

> Іменники в німецькій завжди з великої літери.`,
  gen: ["gender"],
  ex: [
    "[der|die*|das] Zeitung // -ung → завжди die",
    "[der|die|das*] Mädchen // -chen → завжди das",
    "[der|die*|das] Freiheit // -heit → die",
    "[der*|die|das] Montag // дні тижня — der",
    "[der|die*|das] Information // -ion → die",
    "[der|die|das*] Häuschen // -chen → das",
    "[der*|die|das] Winter // пори року — der",
    "[der|die*|das] Freundschaft // -schaft → die",
    "Das ist {eine} Lampe. (die)",
    "Das ist {ein} Tisch. (der)",
  ],
},
{
  id: "a1-plural", title: "Множина іменників", sub: "-e, -er, -n, -s, без закінчення та умлаут",
  theory: `
Артикль множини завжди **die**, а от закінчення різні — вчіть множину разом зі словом.

| тип | приклад |
| -e (часто з умлаутом) | der Tisch → die Tisch**e**, die Stadt → die St**ä**dt**e** |
| -er (з умлаутом, якщо можна) | das Buch → die B**ü**ch**er**, das Kind → die Kind**er** |
| -(e)n | die Lampe → die Lampe**n**, die Frau → die Frau**en** |
| без закінчення (-er, -el, -en) | der Lehrer → die Lehrer, der Apfel → die **Ä**pfel |
| -s (запозичення) | das Auto → die Auto**s** |

- Жіночі на **-in** → **-innen**: die Freundin → die Freundinnen.
- Слова на **-ung, -heit, -keit** → **-en**.`,
  gen: ["plural"],
  ex: [
    "die Wohnung → die {Wohnungen}",
    "die Lehrerin → die {Lehrerinnen}",
    "der Vater → die {Väter}",
    "das Foto → die {Fotos}",
    "die Möglichkeit → die {Möglichkeiten}",
  ],
},
{
  id: "a1-akk", title: "Akkusativ (знахідний відмінок)", sub: "кого? що? — змінюється лише чоловічий рід",
  theory: `
Пряме доповнення (кого? що?) стоїть в Akkusativ. Змінюється **тільки чоловічий рід**: der → **den**, ein → **einen**.

| | m | f | n | мн. |
| Nominativ | der / ein | die / eine | das / ein | die |
| Akkusativ | **den / einen** | die / eine | das / ein | die |

Akkusativ вимагають, наприклад: \`haben, sehen, kaufen, brauchen, suchen, essen, trinken, besuchen, es gibt\`.

> \`Es gibt einen Park.\` — «є (існує) парк»: після es gibt завжди Akkusativ.`,
  gen: ["article:akk"],
  ex: [
    "Ich kaufe {einen} (ein) Pullover.",
    "Wir brauchen {einen} (ein) Tisch.",
    "Er hat {eine} (eine) Schwester.",
    "Hier gibt es {einen} (ein) Supermarkt.",
    "Siehst du {den} (der) Mann dort?",
    "Ich trinke {einen} (ein) Kaffee.",
    "Sie besucht {den} (der) Onkel.",
    "Er sucht [den*|der|dem] Schlüssel. // suchen + Akkusativ, der → den",
  ],
},
{
  id: "a1-negation", title: "Заперечення: nicht і kein", sub: "kein — замість ein та без артикля",
  theory: `
**kein** заперечує іменник з неозначеним артиклем або без артикля. Відмінюється як ein (у множині — keine).

| | m | f | n | мн. |
| Nom | kein | keine | kein | keine |
| Akk | **keinen** | keine | kein | keine |

**nicht** заперечує все інше: дієслово, прикметник, іменник з означеним артиклем, ім'я.
- \`Ich habe keine Zeit.\` / \`Ich komme nicht.\`
- \`Das ist nicht mein Buch.\` / \`Das Wetter ist nicht gut.\`

> nicht стоїть зазвичай у кінці речення, але **перед** прикметником, прийменником і другою частиною дієслова: \`Ich rufe dich nicht an.\``,
  gen: ["kein"],
  ex: [
    "Ich habe [keine*|nicht] Zeit. // Zeit без артикля → kein",
    "Das Essen ist [nicht*|kein] gut. // прикметник → nicht",
    "Er trinkt [keinen*|nicht] Kaffee. // Kaffee без артикля → kein",
    "Ich komme heute [nicht*|kein]. // дієслово → nicht",
    "Das ist [nicht*|kein] der Bus nach Berlin. // означений артикль → nicht",
    "Wir haben {keine} Kinder.",
    "Sie hat {keinen} Freund.",
    "Ich wohne [nicht*|kein] in Köln.",
    "Das ist {kein} Problem.",
    "Er spricht [kein*|nicht] Deutsch. // мова без артикля: kein Deutsch",
  ],
},
{
  id: "a1-word-order", title: "Порядок слів у реченні", sub: "дієслово завжди на 2-му місці",
  theory: `
У звичайному реченні **дієслово — на другому місці**. На першому може бути підмет, час, місце — що завгодно, тоді підмет іде одразу після дієслова.

| 1 | 2 | далі |
| Ich | **lerne** | heute Deutsch. |
| Heute | **lerne** | ich Deutsch. |
| Deutsch | **lerne** | ich heute. |

- Питання так/ні: дієслово **на першому** місці: \`Lernst du Deutsch?\`
- W-питання: W-слово + дієслово: \`Was lernst du?\`
- Наказ: дієслово на першому місці.

> Часто: «час – причина – спосіб – місце» (te-ka-mo-lo): \`Ich fahre morgen mit dem Bus nach Berlin.\``,
  ex: [
    "Morgen [fahre ich*|ich fahre] nach Berlin. // на 1-му місці «morgen» → дієслово, потім підмет",
    "Heute Abend [kocht er*|er kocht] Pasta.",
    "[Wohnst du*|Du wohnst] in Wien? // питання так/ні: дієслово першим",
    "Am Montag {habe} ich keine Zeit. (haben)",
    "Jetzt {gehen} wir nach Hause. (gehen)",
    "In Deutschland [spricht man*|man spricht] Deutsch.",
    "Was [machst du*|du machst] am Wochenende?",
    "Leider [kann ich*|ich kann] nicht kommen.",
    "Um acht Uhr {beginnt} der Kurs. (beginnen)",
    "Wann [kommt der Zug*|der Zug kommt] an?",
  ],
},
{
  id: "a1-w-fragen", title: "Питальні слова", sub: "wer, was, wo, wohin, woher, wann, wie, warum…",
  theory: `
| слово | значення |
| wer? | хто? (Akk: **wen?**, Dat: **wem?**) |
| was? | що? |
| wo? | де? |
| wohin? | куди? |
| woher? | звідки? |
| wann? | коли? |
| wie? | як? |
| warum? | чому? |
| wie viel / wie viele? | скільки? (незлічуване / злічуване) |
| welcher, welche, welches? | який? (з вибору) |

> \`Wie spät ist es?\` — котра година? \`Wie lange?\` — як довго?`,
  ex: [
    "{Wo} wohnst du? — In München.",
    "{Woher} kommst du? — Aus der Ukraine.",
    "{Wohin} fährst du? — Nach Italien.",
    "{Wann} beginnt der Film? — Um 20 Uhr.",
    "{Wer} ist das? — Das ist meine Mutter.",
    "{Warum} lernst du Deutsch? — Weil ich in Deutschland studiere.",
    "{Wie} heißt du? — Ivan.",
    "{Was} trinkst du? — Tee, bitte.",
    "Wie {viele} Geschwister hast du? — Zwei.",
    "{Wen} besuchst du? — Meine Oma. // Akkusativ від wer — wen",
    "{Wem} hilfst du? — Meinem Bruder. // Dativ від wer — wem",
    "[Welches*|Welcher|Welche] Buch liest du? // das Buch → welches",
  ],
},
{
  id: "a1-modal", title: "Модальні дієслова", sub: "können, müssen, wollen, dürfen, sollen, möchten",
  theory: `
Модальне дієслово стоїть на 2-му місці, а основне — **в кінці в інфінітиві**: \`Ich kann gut schwimmen.\`

| | können | müssen | wollen | dürfen | sollen | möchten |
| ich | kann | muss | will | darf | soll | möchte |
| du | kannst | musst | willst | darfst | sollst | möchtest |
| er/sie/es | kann | muss | will | darf | soll | möchte |
| wir | können | müssen | wollen | dürfen | sollen | möchten |
| ihr | könnt | müsst | wollt | dürft | sollt | möchtet |

- **ich = er**: без закінчення (ich kann, er kann).
- können — вміти/могти; müssen — мусити; wollen — хотіти (тверде); möchten — хотів би (ввічливо); dürfen — мати дозвіл; sollen — мати (за чиїмось дорученням).
- \`nicht müssen\` = не треба; \`nicht dürfen\` = не можна!`,
  ex: [
    "Ich {kann} (können) gut schwimmen.",
    "Du {musst} (müssen) mehr lernen.",
    "{Möchtest} (möchten) du einen Kaffee?",
    "Hier {darf} (dürfen) man nicht rauchen.",
    "Wir {wollen} (wollen) ins Kino gehen.",
    "Er {will} (wollen) Arzt werden.",
    "{Könnt} (können) ihr mir helfen?",
    "Der Arzt sagt, ich {soll} (sollen) viel Wasser trinken.",
    "Ihr {müsst} (müssen) leise sein.",
    "Kannst du morgen [kommen*|kommst|zu kommen]? // інфінітив без zu в кінці",
    "Du [musst nicht*|darfst nicht] kommen, ich schaffe das allein. // не треба → nicht müssen",
    "Im Museum [darf*|muss] man nicht fotografieren. // заборона → nicht dürfen",
  ],
},
{
  id: "a1-trennbar", title: "Відокремлювані дієслова", sub: "aufstehen → Ich stehe um 7 auf.",
  theory: `
Наголошені префікси **an-, auf-, aus-, ein-, mit-, zu-, ab-, vor-, fern-, zurück-** відокремлюються: дієслово на 2-му місці, префікс — **у самому кінці**.

- \`aufstehen\` → \`Ich stehe um sieben Uhr auf.\`
- \`einkaufen\` → \`Wir kaufen am Samstag ein.\`
- \`anrufen\` → \`Rufst du mich morgen an?\`

Після модального дієслова — разом в інфінітиві: \`Ich muss früh aufstehen.\`

> Невідокремлювані (ненаголошені): **be-, ge-, er-, ver-, zer-, ent-, emp-, miss-**: \`Ich verstehe dich.\``,
  ex: [
    "Ich {stehe} jeden Tag um 6 Uhr {auf}. (aufstehen)",
    "Wann {kommt} der Zug {an}? (ankommen)",
    "Wir {kaufen} heute im Supermarkt {ein}. (einkaufen)",
    "{Rufst} du mich später {an}? (anrufen)",
    "Er {sieht} jeden Abend {fern}. (fernsehen)",
    "Ich {bringe} einen Kuchen {mit}. (mitbringen)",
    "Bitte {mach} die Tür {zu}! (zumachen)",
    "Der Film {fängt} um acht {an}. (anfangen)",
    "Ich muss morgen früh {aufstehen}. (aufstehen)",
    "Ich [verstehe*|stehe … ver] das nicht. // ver- не відокремлюється",
    "Sie {besucht} ihre Oma. (besuchen) // be- не відокремлюється",
  ],
},
{
  id: "a1-possessiv", title: "Присвійні займенники", sub: "mein, dein, sein, ihr, unser, euer, Ihr",
  theory: `
| особа | ich | du | er/es | sie | wir | ihr | sie/Sie |
| займенник | mein | dein | sein | ihr | unser | euer | ihr / Ihr |

Закінчення — як у **ein / kein**:

| | m | f | n | мн. |
| Nom | mein | mein**e** | mein | mein**e** |
| Akk | mein**en** | mein**e** | mein | mein**e** |
| Dat | mein**em** | mein**er** | mein**em** | mein**en** |

> euer + закінчення втрачає e: \`eure Mutter, euren Vater\`.`,
  gen: ["possessive:nom,akk"],
  ex: [
    "Das ist {meine} (ich) Schwester.",
    "Wo ist {dein} (du) Handy?",
    "Ich suche {meinen} (ich) Schlüssel.",
    "Paul und {seine} (er) Frau wohnen in Bonn.",
    "Anna besucht {ihren} (sie) Bruder.",
    "Wie heißt {eure} (ihr) Lehrerin?",
    "Ist das {Ihr} (Sie) Auto, Herr Müller?",
    "Wir lieben {unsere} (wir) Kinder.",
  ],
},
{
  id: "a1-imperativ", title: "Наказовий спосіб", sub: "Komm! Kommt! Kommen Sie!",
  theory: `
| кому | як утворити | приклад |
| du | основа без -st, без du | du kommst → **Komm!** |
| ihr | як теперішній час, без ihr | ihr kommt → **Kommt!** |
| Sie | інфінітив + Sie | **Kommen Sie!** |

- e → i зберігається: \`du sprichst → Sprich!\`, \`du nimmst → Nimm!\`, \`du liest → Lies!\`
- a → ä **не** зберігається: \`du fährst → Fahr!\`, \`du schläfst → Schlaf!\`
- sein: \`Sei! Seid! Seien Sie!\`
- Префікс у кінець: \`Mach die Tür zu!\``,
  ex: [
    "(du, kommen) {Komm} bitte her!",
    "(ihr, sein) {Seid} bitte leise!",
    "(Sie, warten) {Warten} Sie bitte hier!",
    "(du, nehmen) {Nimm} doch noch ein Stück Kuchen!",
    "(du, lesen) {Lies} den Text!",
    "(du, fahren) {Fahr} nicht so schnell!",
    "(du, sein) {Sei} nicht traurig!",
    "(ihr, aufräumen) {Räumt} euer Zimmer {auf}!",
    "(du, sprechen) {Sprich} bitte lauter!",
    "(du, arbeiten) {Arbeite} nicht so viel!",
  ],
},
{
  id: "a1-zeit", title: "Час: am, um, im, von … bis", sub: "дні, години, місяці",
  theory: `
| коли | прийменник | приклад |
| година | **um** | um 8 Uhr |
| день, частина дня | **am** | am Montag, am Abend, am Wochenende |
| місяць, пора року | **im** | im Mai, im Sommer |
| рік | без прийменника | 2025 (або im Jahr 2025) |
| проміжок | **von … bis** | von 9 bis 17 Uhr |

> Але: \`in der Nacht\`, \`am Morgen\`, \`um Mitternacht\`. \`seit\` — від минулого до тепер: \`seit drei Jahren\`.`,
  ex: [
    "Der Kurs beginnt {um} 9 Uhr.",
    "{Am} Montag habe ich frei.",
    "{Im} Sommer fahren wir ans Meer.",
    "Ich arbeite {von} 8 {bis} 16 Uhr.",
    "{Im} Dezember ist es kalt.",
    "Was machst du {am} Wochenende?",
    "{In} der Nacht schlafe ich.",
    "{Am} Abend sehe ich fern.",
    "Ich lerne {seit} zwei Jahren Deutsch.",
    "Mein Geburtstag ist {im} April.",
  ],
},
];
