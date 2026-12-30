// B1 topics.
export default [
{
  id: "b1-praeteritum", title: "Präteritum", sub: "минулий час оповіді: machte, ging, kam…",
  theory: `
У письмовій мові (оповідання, новини) минуле — у **Präteritum**.

| | слабкі: machen | сильні: gehen |
| ich | mach**te** | ging |
| du | mach**test** | ging**st** |
| er/sie/es | mach**te** | ging |
| wir | mach**ten** | ging**en** |
| ihr | mach**tet** | ging**t** |
| sie/Sie | mach**ten** | ging**en** |

- Слабкі: основа + **-te**; після -t/-d: arbeit**ete**.
- Сильні: змінена основа, **ich і er без закінчення**: kam, fuhr, sah, las, schrieb, trank, aß, nahm, gab, fand, stand.
- Змішані: brachte, dachte, wusste, kannte.`,
  gen: ["praeteritum"],
  ex: [
    "Gestern {regnete} (regnen) es den ganzen Tag.",
    "Er {kam} (kommen) erst um Mitternacht nach Hause.",
    "Wir {fuhren} (fahren) mit dem Zug nach Wien.",
    "Sie {schrieb} (schreiben) ihm einen langen Brief.",
    "Als Kind {las} (lesen) ich sehr viel.",
    "Der Film {begann} (beginnen) um acht.",
    "Ich {wusste} (wissen) das nicht.",
    "Er {stand} (stehen) am Fenster und {dachte} (denken) nach.",
  ],
},
{
  id: "b1-plusquam", title: "Plusquamperfekt", sub: "давноминулий: hatte gemacht, war gegangen",
  theory: `
Дія, що сталася **раніше** за іншу дію в минулому.

**hatte / war** (Präteritum) + **Partizip II**:
- \`Als ich ankam, **war** der Zug schon **abgefahren**.\`
- \`Nachdem er **gegessen hatte**, ging er spazieren.\`

Вибір haben/sein — як у Perfekt.

> Часто з \`nachdem\` і \`schon\`.`,
  ex: [
    "Als wir ankamen, {hatte} der Film schon {begonnen}. (beginnen)",
    "Nachdem sie gegessen {hatte}, ging sie ins Bett.",
    "Ich {war} noch nie in Paris {gewesen}, bevor ich 30 wurde. (sein)",
    "Er war müde, weil er schlecht {geschlafen} {hatte}. (schlafen)",
    "Nachdem wir {angekommen} {waren}, riefen wir die Eltern an. (ankommen)",
    "Sie {hatte} den Schlüssel {vergessen}, deshalb konnte sie nicht rein. (vergessen)",
    "Als ich zum Bahnhof kam, [war*|hatte] der Zug schon abgefahren. // abfahren — рух → sein",
    "Nachdem er die Arbeit beendet [hatte*|war], ging er nach Hause.",
  ],
},
{
  id: "b1-adj-all", title: "Відмінювання прикметників: усі типи", sub: "з der, з ein і без артикля",
  theory: `
**Після ein/kein/mein** — артикль іноді «без закінчення», тоді прикметник показує рід:

| | m | f | n | мн. (meine) |
| Nom | ein neu**er** | eine neu**e** | ein neu**es** | meine neu**en** |
| Akk | einen neu**en** | eine neu**e** | ein neu**es** | meine neu**en** |
| Dat | einem neu**en** | einer neu**en** | einem neu**en** | meinen neu**en** |

**Без артикля** — прикметник бере закінчення артикля der/die/das:

| | m | f | n | мн. |
| Nom | kalt**er** Kaffee | kalt**e** Milch | kalt**es** Wasser | kalt**e** Getränke |
| Akk | kalt**en** Kaffee | kalt**e** Milch | kalt**es** Wasser | kalt**e** Getränke |
| Dat | kalt**em** Kaffee | kalt**er** Milch | kalt**em** Wasser | kalt**en** Getränken |

> Логіка: десь у групі має бути «сильне» закінчення (r, s, m, e…). Якщо артикль його вже має — прикметнику досить -e/-en.`,
  gen: ["adj:mix"],
  ex: [
    "Ich trinke gern kalt{es} Wasser. // без артикля, das Wasser → -es",
    "Mit frisch{em} Brot schmeckt alles. // без артикля, Dativ das → -em",
    "Er hat einen neu{en} Job.",
    "Das ist ein interessant{es} Buch.",
    "Wir suchen eine günstig{e} Wohnung.",
    "Ich wünsche dir einen schön{en} Tag!",
    "Bei schlecht{em} Wetter bleiben wir zu Hause. // das Wetter, Dativ без артикля",
    "Viele Grüße an deine lieb{en} Eltern!",
  ],
},
{
  id: "b1-genitiv", title: "Genitiv", sub: "чий? — des Mannes, der Frau",
  theory: `
| | m | f | n | мн. |
| означений | **des** Mann**es** | **der** Frau | **des** Kind**es** | **der** Kinder |
| неозначений | **eines** Mann**es** | **einer** Frau | **eines** Kind**es** | — |

- Чоловічий і середній рід: іменник отримує **-(e)s** (односкладові часто -es: des Mannes, des Buches; довші -s: des Vaters, des Autos).
- Прикметник у Genitiv після артикля — **-en**: \`des alten Mannes\`.
- Імена: \`Annas Buch\`, \`Peters Auto\` (без апострофа).

> У розмові часто замість Genitiv — \`von + Dativ\`: das Auto von meinem Vater.`,
  ex: [
    "Das ist das Auto {des} Lehrers. (der Lehrer)",
    "Die Farbe {der} Jacke gefällt mir. (die Jacke)",
    "Der Name {des} Kindes ist Max. (das Kind)",
    "Das Haus meines {Vaters} ist alt. (der Vater)",
    "Die Meinung {der} Studenten ist wichtig. (мн.)",
    "Das ist {Annas} Fahrrad. (Anna)",
    "Am Ende {des} Films weinte sie. (der Film)",
    "Die Wohnung {meiner} Schwester ist groß. (meine)",
    "Das Dach des alt{en} Hauses ist kaputt.",
  ],
},
{
  id: "b1-relativ", title: "Відносні речення", sub: "der Mann, der… / dem… / den… / dessen…",
  theory: `
Відносний займенник = артикль (крім Dativ мн. і Genitiv). **Рід і число** — від слова, до якого відносимо; **відмінок** — від ролі в підрядному реченні. Дієслово в кінці.

| | m | f | n | мн. |
| Nom | der | die | das | die |
| Akk | den | die | das | die |
| Dat | dem | der | dem | **denen** |
| Gen | **dessen** | **deren** | **dessen** | **deren** |

- \`Der Mann, **der** dort steht, ist mein Lehrer.\` (Nom)
- \`Der Mann, **den** ich sehe…\` (Akk)
- \`Der Mann, **dem** ich helfe…\` (Dat)
- \`Die Frau, **mit der** ich spreche…\` (прийменник перед займенником)
- \`Der Freund, **dessen** Auto kaputt ist…\``,
  ex: [
    "Das ist der Mann, {der} neben uns wohnt.",
    "Das ist die Frau, {die} ich gestern getroffen habe.",
    "Das ist das Buch, {das} mir so gefällt.",
    "Der Kollege, {dem} ich geholfen habe, hat sich bedankt.",
    "Die Kinder, mit {denen} sie spielt, sind nett.",
    "Der Film, {den} wir gesehen haben, war langweilig.",
    "Die Stadt, in {der} ich wohne, ist sehr schön.",
    "Mein Freund, {dessen} Vater Arzt ist, studiert Medizin.",
    "Die Studentin, {deren} Handy kaputt ist, ruft mich an.",
    "Das ist der Kuli, mit {dem} ich schreibe.",
    "Die Leute, {die} hier arbeiten, sind freundlich.",
    "Der Mann, [den*|der|dem] ich anrufe, heißt Tom. // anrufen + Akk, der Mann → den",
  ],
},
{
  id: "b1-zu-inf", title: "Інфінітив із zu; um … zu, damit", sub: "Ich habe keine Lust, zu kochen",
  theory: `
**zu + інфінітив** після багатьох дієслів і виразів: \`versuchen, vergessen, anfangen, aufhören, hoffen, Lust haben, Zeit haben, es ist wichtig…\`
- \`Ich versuche, pünktlich **zu kommen**.\`
- Відокремлювані: zu всередині: \`anzurufen\`, \`aufzustehen\`.

**Без zu** — після модальних, werden, lassen, а також: gehen, sehen, hören, lernen.

Мета:
- **um … zu** — коли підмет той самий: \`Ich lerne, **um** die Prüfung **zu** bestehen.\`
- **damit** — коли підмети різні: \`Ich spreche langsam, **damit** du mich verstehst.\`

Також **ohne … zu** (не роблячи), **statt … zu** (замість того, щоб).`,
  ex: [
    "Ich habe keine Lust, heute {zu} {kochen}. (kochen)",
    "Vergiss nicht, Mama {anzurufen}! (anrufen)",
    "Es ist wichtig, jeden Tag {zu} {üben}. (üben)",
    "Er hat aufgehört {zu} rauchen.",
    "Ich kann heute nicht [kommen*|zu kommen]. // після модального — без zu",
    "Ich spare Geld, {um} ein Auto {zu} kaufen.",
    "Ich erkläre es dir, {damit} du es verstehst. // різні підмети → damit",
    "Er ging, {ohne} sich {zu} verabschieden.",
    "{Statt} zu lernen, spielt er Computerspiele.",
    "Hast du Zeit, mir {zu} helfen?",
    "Ich versuche, früher {aufzustehen}. (aufstehen)",
  ],
},
{
  id: "b1-konj2", title: "Konjunktiv II (теперішній)", sub: "würde, wäre, hätte, könnte — мрії, поради, ввічливість",
  theory: `
Нереальні умови, бажання, поради й ввічливі прохання.

| | sein | haben | können | werden → würde + інфінітив |
| ich | wäre | hätte | könnte | würde … machen |
| du | wär(e)st | hättest | könntest | würdest … |
| er/sie/es | wäre | hätte | könnte | würde … |
| wir | wären | hätten | könnten | würden … |
| ihr | wär(e)t | hättet | könntet | würdet … |

Також: müsste, dürfte, sollte, wüsste. Для більшості інших дієслів — **würde + інфінітив**.

- Умова: \`Wenn ich Zeit **hätte**, **würde** ich **kommen**.\`
- Бажання: \`Wenn ich doch reich **wäre**!\` / \`Ich **wäre** gern am Meer.\`
- Порада: \`Du **solltest** mehr schlafen.\`
- Прохання: \`**Könnten** Sie mir helfen?\``,
  ex: [
    "Wenn ich mehr Zeit {hätte} (haben), würde ich reisen.",
    "Wenn ich du {wäre} (sein), würde ich das nicht machen.",
    "{Könnten} (können) Sie bitte das Fenster schließen?",
    "Du {solltest} (sollen) mehr Wasser trinken.",
    "Ich {würde} gern einen Kaffee trinken.",
    "Wenn es nicht regnen würde, {würden} wir spazieren gehen.",
    "Ich {hätte} (haben) gern ein Glas Wasser.",
    "Wenn wir Geld {hätten} (haben), {würden} wir ein Haus kaufen.",
    "Was {würdest} du an meiner Stelle tun?",
    "{Wäre} (sein) es möglich, morgen zu kommen?",
    "Wenn ich das nur {wüsste} (wissen)!",
  ],
},
{
  id: "b1-passiv", title: "Пасив (Präsens і Präteritum)", sub: "Das Haus wird gebaut / wurde gebaut",
  theory: `
Важлива дія, а не хто її робить. **werden + Partizip II**.

| час | форма | приклад |
| Präsens | wird / werden + P II | Das Auto **wird repariert**. |
| Präteritum | wurde / wurden + P II | Das Auto **wurde repariert**. |
| з модальним | modal + P II + werden | Das Auto **muss repariert werden**. |

Хто робить: **von + Dativ**: \`Das Buch wurde **von** einem Studenten geschrieben.\`
Akk-додаток активу стає підметом: \`Man baut **das Haus**.\` → \`**Das Haus** wird gebaut.\``,
  ex: [
    "Hier {wird} ein neues Krankenhaus {gebaut}. (bauen)",
    "Die Briefe {werden} jeden Morgen {gebracht}. (bringen)",
    "Das Fenster {wurde} gestern {geöffnet}. (öffnen)",
    "Die Häuser {wurden} 1900 {gebaut}. (bauen)",
    "Der Brief muss heute {geschrieben} {werden}. (schreiben)",
    "In Österreich {wird} Deutsch {gesprochen}. (sprechen)",
    "Das Bild wurde {von} Picasso gemalt.",
    "Die Hausaufgaben {müssen} bis morgen gemacht werden. (müssen)",
    "Wann {wurde} Amerika {entdeckt}? (entdecken)",
    "Das Essen [wird*|ist|hat] gerade gekocht. // процес → werden",
  ],
},
{
  id: "b1-verb-praep", title: "Дієслова з прийменниками; da- і wo-", sub: "warten auf, denken an → darauf, worauf…",
  theory: `
Багато дієслів мають сталий прийменник — вчіть разом:

| дієслово | приклад |
| warten auf + Akk | auf den Bus |
| denken an + Akk | an dich |
| sich freuen auf + Akk (майбутнє) / über + Akk (уже є) | auf den Urlaub / über das Geschenk |
| sich interessieren für + Akk | für Kunst |
| sich ärgern über + Akk | über den Lärm |
| träumen von + Dat | von einem Haus |
| teilnehmen an + Dat | am Kurs |
| sprechen mit (Dat) über (Akk) | mit ihm über das Problem |
| Angst haben vor + Dat | vor Hunden |
| sich kümmern um + Akk | um die Kinder |

Для **речей** — **da-/wo-** (+ r перед голосною): \`Ich warte **darauf**.\` \`**Worauf** wartest du?\`
Для **людей** — прийменник + займенник: \`Ich denke **an dich**.\` \`**An wen** denkst du?\``,
  ex: [
    "Ich warte {auf} den Bus.",
    "Er denkt oft {an} seine Familie.",
    "Wir freuen uns {auf} die Ferien.",
    "Sie interessiert sich {für} Politik.",
    "Ich träume {von} einer Reise nach Japan.",
    "Hast du Angst {vor} Spinnen?",
    "{Worauf} wartest du? — Auf den Zug.",
    "Ich habe mich sehr {darüber} gefreut. (über das Geschenk)",
    "{An wen} denkst du? — An meine Mutter.",
    "Kümmerst du dich {um} die Katze?",
    "Er nimmt {an} dem Kurs teil.",
    "Ich ärgere mich über den Lärm. — Ich ärgere mich auch {darüber}.",
  ],
},
{
  id: "b1-doppel", title: "Подвійні сполучники", sub: "entweder…oder, weder…noch, sowohl…als auch, nicht nur…sondern auch",
  theory: `
| сполучник | значення |
| **entweder … oder** | або … або |
| **weder … noch** | ні … ні |
| **sowohl … als auch** | як … так і |
| **nicht nur … sondern auch** | не тільки … а й |
| **zwar … aber** | хоча … але, щоправда |
| **je … desto** | чим … тим |

- \`Wir fahren **entweder** ans Meer **oder** in die Berge.\`
- \`Ich habe **weder** Zeit **noch** Geld.\`
- \`**Je** mehr ich lerne, **desto** besser verstehe ich.\` (je — дієслово в кінці; desto — дієслово одразу після прикметника)`,
  ex: [
    "Ich trinke {weder} Kaffee {noch} Tee.",
    "Er spricht {sowohl} Englisch {als} auch Spanisch.",
    "{Entweder} du kommst mit, {oder} du bleibst hier.",
    "Sie ist nicht nur klug, {sondern} auch sehr nett.",
    "Das Hotel ist {zwar} teuer, {aber} sehr schön.",
    "{Je} länger ich warte, {desto} nervöser werde ich.",
    "Je mehr du übst, desto [besser sprichst du*|besser du sprichst] Deutsch.",
    "Ich habe weder Hunger [noch*|oder] Durst.",
  ],
},
{
  id: "b1-als-wenn", title: "als, wenn, wann, ob", sub: "коли в минулому, коли повторно, чи",
  theory: `
| слово | коли |
| **als** | одна подія або період у **минулому**: \`Als ich klein war, …\` |
| **wenn** | повторювані дії (також у минулому: «щоразу коли») і умова/майбутнє: \`Wenn ich Zeit habe, …\` |
| **wann** | питання «коли?» (і непряме): \`Weißt du, wann er kommt?\` |
| **ob** | «чи»: \`Ich weiß nicht, ob er kommt.\` |`,
  ex: [
    "{Als} ich ein Kind war, wohnte ich in Kyjiw.",
    "{Wenn} ich nach Hause komme, koche ich immer zuerst Tee.",
    "Weißt du, {wann} der Zug abfährt?",
    "Ich frage mich, {ob} er die Wahrheit sagt.",
    "{Als} wir in Rom waren, hat es geregnet.",
    "Immer {wenn} sie Musik hörte, war sie glücklich. // повторювано → wenn",
    "{Wenn} du Hilfe brauchst, ruf mich an!",
    "Ich weiß nicht, {wann} das Konzert beginnt.",
    "[Als*|Wenn] ich 2019 nach Deutschland kam, sprach ich kein Deutsch.",
  ],
},
{
  id: "b1-futur", title: "Futur I", sub: "werden + інфінітив",
  theory: `
**werden** (на 2-му місці) + **інфінітив** (у кінці):

| ich werde | du wirst | er wird | wir werden | ihr werdet | sie werden |

- \`Ich **werde** morgen **anrufen**.\`
- Часто майбутнє — просто Präsens + час: \`Ich rufe morgen an.\`
- Futur I також для припущень: \`Er **wird** krank **sein**.\` (мабуть, він хворий)`,
  ex: [
    "Ich {werde} dich morgen anrufen.",
    "{Wirst} du zur Party kommen?",
    "Es {wird} morgen regnen.",
    "Wir {werden} im Sommer nach Spanien fliegen.",
    "Ihr {werdet} das schon schaffen!",
    "Nächstes Jahr werde ich in Berlin {studieren}. (studieren)",
    "Sie {werden} sicher bald heiraten.",
    "Er wird wohl noch im Büro [sein*|ist|zu sein]. // припущення: werden + інфінітив",
  ],
},
{
  id: "b1-temporal", title: "Часові сполучники", sub: "bevor, nachdem, während, seit, bis, sobald",
  theory: `
| сполучник | значення | приклад |
| **bevor** | перед тим як | Bevor ich gehe, rufe ich dich an. |
| **nachdem** | після того як (+ раніший час!) | Nachdem ich gegessen habe, gehe ich. |
| **während** | у той час як | Während er kocht, lese ich. |
| **seit(dem)** | відтоді як | Seit ich hier wohne, bin ich glücklich. |
| **bis** | доки (не) | Warte, bis ich komme! |
| **sobald** | щойно | Sobald ich Zeit habe, melde ich mich. |

**nachdem** — часова послідовність: Präsens ← Perfekt, Präteritum ← Plusquamperfekt.`,
  ex: [
    "{Bevor} ich schlafen gehe, putze ich mir die Zähne.",
    "{Nachdem} er die Prüfung bestanden hatte, feierte er.",
    "{Während} ich koche, deckst du den Tisch.",
    "Warte hier, {bis} ich zurückkomme!",
    "{Sobald} ich die Ergebnisse habe, sage ich es dir.",
    "{Seit} sie in Berlin wohnt, spricht sie besser Deutsch.",
    "Nachdem ich gefrühstückt [habe*|hatte], fahre ich zur Arbeit. // головне в Präsens → Perfekt",
    "Nachdem sie angekommen [war*|ist], rief sie an. // головне в Präteritum → Plusquamperfekt",
  ],
},
];
