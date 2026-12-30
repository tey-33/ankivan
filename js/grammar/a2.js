// A2 topics.
export default [
{
  id: "a2-perfekt", title: "Perfekt", sub: "минулий час розмовної мови: haben/sein + Partizip II",
  theory: `
**haben / sein** (на 2-му місці) + **Partizip II** (у кінці): \`Ich habe Pizza gegessen.\`

З **sein** — дієслова руху й зміни стану (без прямого додатка):
- рух: gehen, kommen, fahren, fliegen, laufen, reisen, umziehen
- зміна стану: aufstehen, einschlafen, werden, sterben, wachsen
- а також: **sein, bleiben, passieren**

Усі інші — з **haben** (зокрема всі з Akkusativ та зворотні: \`Ich habe mich gefreut.\`).

> \`Ich bin nach Berlin gefahren.\` але \`Ich habe das Auto gefahren.\` (є додаток → haben).`,
  gen: ["perfekt"],
  ex: [
    "Gestern {habe} ich lange {geschlafen}. (schlafen)",
    "Wir {sind} am Wochenende nach Prag {gefahren}. (fahren)",
    "{Hast} du schon {gegessen}? (essen)",
    "Er {ist} zu Hause {geblieben}. (bleiben)",
    "Was {ist} {passiert}? (passieren)",
    "Ich {bin} heute um 6 Uhr {aufgestanden}. (aufstehen)",
    "Sie {hat} ihre Oma {besucht}. (besuchen)",
    "Wann {seid} ihr {angekommen}? (ankommen)",
    "Ich [habe*|bin] dich gestern angerufen. // anrufen + Akk → haben",
    "Wir [sind*|haben] ins Kino gegangen. // gehen — рух → sein",
  ],
},
{
  id: "a2-partizip", title: "Partizip II", sub: "ge-…-t, ge-…-en і без ge-",
  theory: `
| тип | правило | приклад |
| слабкі | **ge-** основа **-t** | machen → **ge**mach**t**, arbeiten → **ge**arbeit**et** |
| сильні | **ge-** (змінена) основа **-en** | sehen → **ge**seh**en**, trinken → **ge**trunk**en** |
| змішані | ge- змінена основа -t | bringen → gebracht, denken → gedacht, wissen → gewusst |
| відокремлювані | префікс + **ge** + … | einkaufen → ein**ge**kauft, aufstehen → auf**ge**standen |
| be-, ver-, er-, ent-… | **без ge-** | besuchen → besucht, verstehen → verstanden |
| -ieren | **без ge-** | studieren → studiert |

> Сильні форми треба вчити: gehen → gegangen, schreiben → geschrieben, nehmen → genommen.`,
  gen: ["partizip"],
  ex: [
    "fotografieren → {fotografiert}",
    "erzählen → {erzählt}",
    "mitbringen → {mitgebracht}",
    "vergessen → {vergessen}",
    "aufmachen → {aufgemacht}",
    "bekommen → {bekommen}",
  ],
},
{
  id: "a2-dativ", title: "Dativ (давальний відмінок)", sub: "кому? — dem, der, dem, den + -n",
  theory: `
| | m | f | n | мн. |
| Nom | der / ein | die / eine | das / ein | die |
| Dat | **dem / einem** | **der / einer** | **dem / einem** | **den** + іменник на **-n** |

Dativ — непрямий додаток (кому?): \`Ich gebe dem Kind ein Buch.\`

Дієслова лише з Dativ: \`helfen, danken, gefallen, gehören, gratulieren, antworten, schmecken, passen, fehlen\`.
- \`Das Kleid gefällt mir.\` — сукня мені подобається.
- \`Ich helfe meinem Vater.\`

> У множині іменник отримує -n: \`mit den Kindern\` (крім слів на -s і -n).`,
  gen: ["article:dat"],
  ex: [
    "Ich helfe {dem} (der) Mann.",
    "Das Buch gehört {der} (die) Lehrerin.",
    "Wir danken {den} (die) Kindern.",
    "Er gibt {einer} (eine) Frau die Blumen.",
    "Ich schenke {meinem} (mein) Vater eine Uhr.",
    "Die Jacke gefällt [mir*|mich]. // gefallen + Dativ",
    "Ich gratuliere [dir*|dich] zum Geburtstag. // gratulieren + Dativ",
    "Wir spielen mit den {Kindern}. (Kinder)",
  ],
},
{
  id: "a2-pronomen", title: "Особові займенники: Akk і Dat", sub: "mich / mir, dich / dir, ihn / ihm…",
  theory: `
| Nom | Akk | Dat |
| ich | mich | mir |
| du | dich | dir |
| er | **ihn** | **ihm** |
| sie | sie | ihr |
| es | es | ihm |
| wir | uns | uns |
| ihr | euch | euch |
| sie / Sie | sie / Sie | ihnen / Ihnen |

Якщо обидва додатки — займенники, **Akk перед Dat**: \`Ich gebe es ihm.\`
Якщо Dat — іменник: \`Ich gebe dem Kind das Buch.\` → \`Ich gebe es dem Kind.\``,
  ex: [
    "Ich liebe {dich}. (du)",
    "Kannst du {mir} helfen? (ich)",
    "Ich kenne {ihn} nicht. (er)",
    "Wie geht es {Ihnen}? (Sie)",
    "Das Geschenk ist für {euch}. (ihr)",
    "Ich rufe {sie} morgen an. (sie, вона)",
    "Gehört das Buch {ihm}? (er)",
    "Wir besuchen {euch} am Sonntag. (ihr)",
    "Das schmeckt {uns} sehr gut. (wir)",
    "Ich gebe {ihnen} das Geld. (sie, вони)",
    "Ich frage [ihn*|ihm]. // fragen + Akk",
    "Ich antworte [ihm*|ihn]. // antworten + Dat",
  ],
},
{
  id: "a2-praep-dat", title: "Прийменники з Dativ", sub: "aus, bei, mit, nach, seit, von, zu (+ gegenüber)",
  theory: `
Після **aus, bei, mit, nach, seit, von, zu, gegenüber** — завжди Dativ.

| прийменник | приклад |
| aus — з (звідки) | aus der Ukraine, aus dem Haus |
| bei — біля, у когось | bei meiner Oma, beim Arzt |
| mit — з, разом; транспорт | mit dem Bus, mit Freunden |
| nach — після; до (міст/країн без артикля) | nach dem Essen, nach Berlin |
| seit — від (досі) | seit einem Jahr |
| von — від | von meinem Vater |
| zu — до (людей, місць) | zum Arzt, zur Schule |

Злиття: **zu dem → zum, zu der → zur, bei dem → beim, von dem → vom**.

> Додому — \`nach Hause\`, удома — \`zu Hause\`.`,
  ex: [
    "Ich fahre mit {dem} Bus. (der)",
    "Er kommt aus {der} Schweiz.",
    "Ich gehe {zum} Arzt. (zu + dem)",
    "Sie geht {zur} Schule. (zu + der)",
    "Nach {dem} Essen trinken wir Kaffee. (das)",
    "Ich wohne seit {einem} Jahr hier. (ein)",
    "Das Geschenk ist von {meiner} Mutter. (meine)",
    "Wir sind heute Abend bei {unseren} Freunden. (unsere)",
    "Ich fahre morgen [nach*|zu] Hamburg. // міста й країни без артикля → nach",
    "Ich gehe jetzt [nach*|zu] Hause. // додому — nach Hause",
    "Am Abend bin ich [zu*|nach] Hause. // удома — zu Hause",
    "Er ist gerade {beim} Bäcker. (bei + dem)",
  ],
},
{
  id: "a2-praep-akk", title: "Прийменники з Akkusativ", sub: "durch, für, gegen, ohne, um, bis",
  theory: `
Після **durch, für, gegen, ohne, um, bis** — завжди Akkusativ. (Запам'ятовуйте як «DOGFU»: durch, ohne, gegen, für, um.)

| прийменник | приклад |
| durch — через, крізь | durch den Park |
| für — для | für meinen Bruder |
| gegen — проти; близько (часу) | gegen den Wind, gegen 8 Uhr |
| ohne — без | ohne einen Euro |
| um — навколо; о (годині) | um den Tisch, um 5 Uhr |
| bis — до | bis nächsten Montag |`,
  ex: [
    "Wir gehen durch {den} Park. (der)",
    "Das Geschenk ist für {meinen} Vater. (mein)",
    "Ich gehe nie ohne {meinen} Schirm aus dem Haus. (mein)",
    "Er spielt gegen {seinen} Bruder. (sein)",
    "Wir sitzen um {den} Tisch. (der)",
    "Ich habe ein Geschenk für {dich}. (du)",
    "Ohne {dich} gehe ich nicht. (du)",
    "Die Kinder laufen durch {die} Stadt. (die)",
    "Ich bin gegen {diesen} Plan. (dieser)",
    "Wir fahren [durch*|aus] den Tunnel.",
  ],
},
{
  id: "a2-wechsel", title: "Wechselpräpositionen", sub: "wo? + Dativ, wohin? + Akkusativ",
  theory: `
**in, an, auf, über, unter, vor, hinter, neben, zwischen** — два відмінки:

| питання | відмінок | приклад |
| **wo?** (де? місце) | Dativ | Das Buch liegt **auf dem** Tisch. |
| **wohin?** (куди? рух) | Akkusativ | Ich lege das Buch **auf den** Tisch. |

Пари дієслів:
- **legen** (покласти, Akk) → **liegen** (лежати, Dat)
- **stellen** (поставити) → **stehen** (стояти)
- **hängen** (повісити) → **hängen** (висіти)
- **setzen** (посадити) → **sitzen** (сидіти)

Злиття: \`in dem → im, in das → ins, an dem → am, an das → ans\`.`,
  ex: [
    "Das Bild hängt an {der} Wand. (die) // wo? → Dativ",
    "Ich hänge das Bild an {die} Wand. (die) // wohin? → Akkusativ",
    "Die Katze schläft auf {dem} Sofa. (das)",
    "Er legt das Handy auf {den} Tisch. (der)",
    "Wir gehen heute {ins} Kino. (in + das)",
    "Ich bin {im} Supermarkt. (in + dem)",
    "Stell die Flasche in {den} Kühlschrank! (der)",
    "Der Hund liegt unter {dem} Tisch. (der)",
    "Das Auto steht vor {dem} Haus. (das)",
    "Ich [lege*|liege] das Buch auf den Tisch. // покласти (куди?) — legen",
    "Das Buch [liegt*|legt] auf dem Tisch. // лежати (де?) — liegen",
    "Wir fahren im Sommer {ans} Meer. (an + das)",
  ],
},
{
  id: "a2-praet-basic", title: "Präteritum: sein, haben, модальні", sub: "war, hatte, konnte, musste…",
  theory: `
У розмові для sein, haben і модальних дієслів частіше вживають **Präteritum**, а не Perfekt.

| | sein | haben | können | müssen | wollen |
| ich | war | hatte | konnte | musste | wollte |
| du | warst | hattest | konntest | musstest | wolltest |
| er/sie/es | war | hatte | konnte | musste | wollte |
| wir | waren | hatten | konnten | mussten | wollten |
| ihr | wart | hattet | konntet | musstet | wolltet |
| sie/Sie | waren | hatten | konnten | mussten | wollten |

Також: dürfen → durfte, sollen → sollte, mögen → mochte. **Умлаут зникає!**`,
  ex: [
    "Gestern {war} (sein) ich krank.",
    "Wir {hatten} (haben) keine Zeit.",
    "{Warst} (sein) du schon in Wien?",
    "Er {konnte} (können) nicht kommen.",
    "Ich {musste} (müssen) lange warten.",
    "Ihr {wart} (sein) sehr laut.",
    "Als Kind {wollte} (wollen) ich Pilot werden.",
    "{Hattest} (haben) du Angst?",
    "Wir {durften} (dürfen) nicht rauchen.",
    "Sie {waren} (sein) letztes Jahr in Spanien.",
  ],
},
{
  id: "a2-nebensatz", title: "Підрядні речення: weil, dass, wenn, ob", sub: "дієслово йде в кінець",
  theory: `
Після **weil, dass, wenn, ob** (і інших підрядних сполучників) **дієслово — в кінці**:

- \`Ich lerne Deutsch, **weil** ich in Berlin studieren **will**.\`
- \`Ich glaube, **dass** er recht **hat**.\`
- \`Ich weiß nicht, **ob** sie **kommt**.\` (ob — «чи»)
- \`**Wenn** es regnet, **bleibe** ich zu Hause.\`

Відокремлюване дієслово — разом: \`…, weil ich früh **aufstehe**.\`
Perfekt: \`…, weil ich krank **gewesen bin**.\`

> Якщо підрядне йде першим, головне починається з дієслова: \`Wenn ich Zeit habe, **komme** ich.\``,
  ex: [
    "Ich bleibe zu Hause, weil ich krank [bin*|ich bin]. // weil → дієслово в кінець",
    "Ich weiß, dass du müde {bist}. (sein)",
    "Er sagt, dass er morgen {kommt}. (kommen)",
    "Ich frage, {ob} sie Zeit hat.",
    "{Wenn} es regnet, nehme ich einen Schirm.",
    "Wenn ich Zeit habe, [komme ich*|ich komme] zu dir.",
    "Ich bin müde, weil ich so früh {aufgestanden} bin. (aufstehen)",
    "Ich hoffe, dass wir uns bald {sehen}. (sehen)",
    "Weißt du, [ob*|dass|wenn] der Laden heute offen ist? // «чи» → ob",
    "Sie lernt viel, weil sie die Prüfung bestehen {will}. (wollen)",
    "Ich glaube, dass er nicht kommen {kann}. (können)",
  ],
},
{
  id: "a2-reflexiv", title: "Зворотні дієслова", sub: "sich freuen, sich waschen, sich interessieren für…",
  theory: `
| | Akk | Dat |
| ich | mich | mir |
| du | dich | dir |
| er/sie/es | **sich** | **sich** |
| wir | uns | uns |
| ihr | euch | euch |
| sie/Sie | **sich** | **sich** |

Зазвичай Akk: \`Ich freue mich.\` Якщо в реченні вже є інший Akk-додаток — Dat: \`Ich wasche **mir** die Hände.\`, \`Ich kaufe **mir** ein Buch.\`

Часті: sich freuen (auf/über), sich interessieren für, sich ärgern über, sich treffen, sich beeilen, sich setzen, sich erinnern an, sich vorstellen, sich anziehen, sich fühlen.`,
  ex: [
    "Ich freue {mich} auf den Urlaub.",
    "Wir treffen {uns} um 8 Uhr.",
    "Er interessiert {sich} für Musik.",
    "Beeil {dich}! (du)",
    "Ich wasche {mir} die Hände. // є інший Akk (die Hände) → mir",
    "Habt ihr {euch} schon angemeldet?",
    "Sie fühlt {sich} heute nicht gut.",
    "Ich putze {mir} die Zähne.",
    "Setzen Sie {sich} bitte!",
    "Erinnerst du {dich} an mich?",
  ],
},
{
  id: "a2-komparativ", title: "Ступені порівняння", sub: "schnell → schneller → am schnellsten; als / wie",
  theory: `
| | правило | приклад |
| порівняльний | + **-er** | schnell**er** |
| найвищий | **am** … **-sten** | **am** schnell**sten** |

- Короткі слова з a, o, u часто з умлаутом: alt → **ä**lter → am **ä**ltesten, groß → gr**ö**ßer.
- Після -d, -t, -s, -ß, -z: **-esten**: am ältesten, am kürzesten.
- Неправильні: **gut – besser – am besten, viel – mehr – am meisten, gern – lieber – am liebsten, hoch – höher – am höchsten**.

Порівняння:
- однаково: \`so groß **wie**\`
- нерівно: \`größer **als**\``,
  gen: ["compare"],
  ex: [
    "Mein Bruder ist größer [als*|wie] ich. // порівняльний ступінь + als",
    "Sie ist so alt [wie*|als] ich. // so … wie",
    "Ich trinke Tee {lieber} als Kaffee. (gern)",
    "Berlin ist {größer} als München. (groß)",
    "Im Sommer ist es {am} {wärmsten}. (warm)",
    "Dieses Handy ist {teurer} als das andere. (teuer)",
  ],
},
{
  id: "a2-adj-def", title: "Прикметник після der/die/das", sub: "-e або -en",
  theory: `
Після означеного артикля (і dieser, jeder, welcher) прикметник має лише **-e** або **-en**:

| | m | f | n | мн. |
| Nom | der neu**e** | die neu**e** | das neu**e** | die neu**en** |
| Akk | den neu**en** | die neu**e** | das neu**e** | die neu**en** |
| Dat | dem neu**en** | der neu**en** | dem neu**en** | den neu**en** |

> Просте правило: **-e** лише в 5 місцях (Nom усі однини + Akk f і n). Все інше — **-en**.`,
  gen: ["adj:def"],
  ex: [
    "Der {alte} Mann wohnt hier.",
    "Ich mag die {rote} Jacke.",
    "Wir wohnen in dem {kleinen} Haus.",
    "Siehst du den {großen} Hund?",
    "Diese {neuen} Schuhe sind toll.",
    "Er spricht mit der {netten} Lehrerin.",
  ],
},
{
  id: "a2-konnektoren", title: "Сполучники й порядок слів", sub: "und/aber/denn vs. deshalb/trotzdem/dann",
  theory: `
**Позиція 0** — не змінюють порядок: **und, aber, oder, denn, sondern** (ADUSO).
\`Ich bleibe zu Hause, **denn** ich **bin** krank.\`

**Займають 1-ше місце** → дієслово одразу після них: **deshalb, darum, trotzdem, dann, danach, sonst, außerdem**.
\`Ich bin krank, **deshalb bleibe** ich zu Hause.\`

**Підрядні** → дієслово в кінці: weil, dass, wenn, ob, obwohl…

> \`sondern\` — «а» після заперечення: \`nicht heute, sondern morgen\`.`,
  ex: [
    "Ich bin müde, deshalb [gehe ich*|ich gehe] ins Bett.",
    "Ich bin müde, denn [ich habe*|habe ich] schlecht geschlafen.",
    "Es regnet, trotzdem [gehen wir*|wir gehen] spazieren.",
    "Ich trinke keinen Kaffee, {sondern} Tee.",
    "Zuerst frühstücke ich, dann [fahre ich*|ich fahre] zur Arbeit.",
    "Beeil dich, {sonst} verpassen wir den Zug.",
    "Ich möchte kommen, [aber*|deshalb] ich habe keine Zeit.",
    "Er lernt viel, [deshalb*|denn] spricht er gut Deutsch. // дієслово після → deshalb",
    "Kommst du mit [oder*|sondern] bleibst du hier?",
    "Ich habe Hunger, [weil*|denn] ich nichts gegessen habe. // дієслово в кінці → weil",
  ],
},
];
