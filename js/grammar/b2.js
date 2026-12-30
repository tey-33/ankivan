// B2 topics.
export default [
{
  id: "b2-passiv", title: "Пасив: усі часи й замінники", sub: "ist gebaut worden, Zustandspassiv, lässt sich…",
  theory: `
| час | форма |
| Perfekt | ist + P II + **worden**: \`Das Haus **ist** 1990 **gebaut worden**.\` |
| Plusquamperfekt | war + P II + worden |
| Futur | wird + P II + werden |
| з модальним, минуле | \`Das **musste** gemacht **werden**.\` |

**Zustandspassiv** (стан-результат): **sein + P II**: \`Die Tür **ist geöffnet**.\` (відчинена) vs. \`Die Tür **wird geöffnet**.\` (її відчиняють).

Замінники пасиву з «можна»:
- \`Das **lässt sich** leicht **erklären**.\`
- \`Das **ist** leicht **zu erklären**.\`
- \`Das ist leicht **erklärbar**.\`

> У пасивному Perfekt — **worden**, а не geworden!`,
  ex: [
    "Das Museum {ist} 1890 {gebaut} {worden}. (bauen)",
    "Der Täter {ist} gestern {verhaftet} {worden}. (verhaften)",
    "Die Rechnung muss bis Freitag bezahlt {werden}.",
    "Das Problem lässt sich leicht {lösen}.",
    "Diese Aufgabe ist nicht {zu} {lösen}. // = kann nicht gelöst werden",
    "Das Geschäft [ist*|wird] sonntags geschlossen. // стан → sein",
    "Die Tür wird gerade [geöffnet*|geöffnet worden]. // процес зараз → wird + P II",
    "Nachdem das Auto repariert worden {war}, fuhren wir weiter.",
    "Das Dokument hätte unterschrieben werden {müssen}.",
    "Die Ergebnisse {werden} morgen {veröffentlicht} {werden}. (Futur, veröffentlichen)",
  ],
},
{
  id: "b2-konj1", title: "Konjunktiv I: непряма мова", sub: "Er sagt, er sei krank",
  theory: `
У новинах і звітах чужі слова передають у **Konjunktiv I**.

| | sein | haben | können | werden | kommen |
| ich | sei | (hätte) | könne | (würde) | (käme) |
| du | sei(e)st | habest | könnest | werdest | kommest |
| er/sie/es | **sei** | **habe** | **könne** | **werde** | **komme** |
| wir | seien | (hätten) | (könnten) | (würden) | (kämen) |
| sie/Sie | **seien** | (hätten) | (könnten) | (würden) | (kämen) |

- Найчастіше — 3-тя особа однини: основа + **-e**: er komme, er wisse, er müsse.
- Якщо форма збігається з індикативом — беремо **Konjunktiv II** (у дужках).
- Минуле: \`Er sagt, er **habe** das nicht **gewusst** / er **sei** gestern **gekommen**.\``,
  ex: [
    "Er sagt, er {sei} (sein) krank.",
    "Sie behauptet, sie {habe} (haben) keine Zeit.",
    "Der Minister erklärte, die Lage {sei} (sein) stabil.",
    "Er meint, er {könne} (können) nicht kommen.",
    "Die Polizei teilte mit, der Täter {habe} das Haus um 22 Uhr {verlassen}. (verlassen)",
    "Sie sagt, sie {sei} gestern in Berlin {gewesen}. (sein)",
    "Er fragt, ob ich morgen Zeit {habe}. (haben)",
    "Die Zeugen sagen, sie {hätten} nichts gesehen. // sie haben = індикатив → Konj. II",
    "Der Sprecher sagte, die Firma {werde} neue Mitarbeiter einstellen. (werden)",
  ],
},
{
  id: "b2-konj2-verg", title: "Konjunktiv II минулого; als ob", sub: "hätte gemacht, wäre gekommen",
  theory: `
Нереальне в **минулому**: **hätte / wäre + Partizip II**.

- \`Wenn ich das **gewusst hätte**, **wäre** ich **gekommen**.\`
- Жаль: \`Ich **hätte** mehr lernen **sollen**.\` (з модальним — подвійний інфінітив)
- Без wenn: \`**Hätte** ich das gewusst, wäre ich gekommen.\`

**als ob / als wenn** + Konj. II (дієслово в кінці), **als** + Konj. II (дієслово одразу):
- \`Er tut so, **als ob** er alles **wüsste**.\`
- \`Er tut so, **als wüsste** er alles.\``,
  ex: [
    "Wenn ich früher aufgestanden {wäre}, hätte ich den Bus nicht verpasst.",
    "Wenn du mich gefragt {hättest}, hätte ich dir geholfen.",
    "Ich {hätte} dir gern {geholfen}. (helfen)",
    "Wir {wären} gern länger {geblieben}. (bleiben)",
    "Du hättest mehr lernen {sollen}. // модальне в минулому — інфінітив",
    "Er tut so, als ob er krank {wäre}.",
    "Sie sieht aus, als {hätte} sie nicht geschlafen.",
    "{Hätte} ich das gewusst, wäre ich nicht gekommen.",
    "Wenn es nicht geregnet hätte, [wären*|hätten] wir gewandert. // wandern — рух → sein",
  ],
},
{
  id: "b2-partizip-attr", title: "Партиципи як прикметники", sub: "das lachende Kind, das gekochte Ei",
  theory: `
| | значення | приклад |
| **Partizip I** (інфінітив + **d**) | активний, одночасний процес | das **lachende** Kind (дитина, що сміється) |
| **Partizip II** | пасивний або завершений | das **gekochte** Ei (зварене яйце) |

Відмінюються як прикметники: \`mit dem weinend**en** Kind\`.

**Розширений атрибут** (книжний стиль) — все стоїть між артиклем і іменником:
- \`der Zug, der in Berlin angekommen ist\` → \`der **in Berlin angekommene** Zug\`
- \`die Frau, die am Fenster sitzt\` → \`die **am Fenster sitzende** Frau\``,
  ex: [
    "Das {weinende} Kind sucht seine Mutter. (weinen, Partizip I)",
    "Ich esse gern {gekochte} Eier. (kochen, Partizip II)",
    "Die {steigenden} Preise machen allen Sorgen. (steigen)",
    "Das {gestohlene} Fahrrad wurde gefunden. (stehlen)",
    "Wir hörten einen {schreienden} Mann. (schreien)",
    "Der {verlorene} Schlüssel lag unter dem Sofa. (verlieren)",
    "die Frau, die am Fenster sitzt → die am Fenster {sitzende} Frau",
    "das Buch, das letztes Jahr erschienen ist → das letztes Jahr {erschienene} Buch",
    "Er sprach mit der [lächelnden*|gelächelten] Verkäuferin. // процес, активно → Partizip I",
  ],
},
{
  id: "b2-n-dekl", title: "n-відміна (n-Deklination)", sub: "der Student → den Studenten, dem Studenten",
  theory: `
Частина іменників **чоловічого роду** в усіх відмінках, крім Nominativ однини, отримує **-(e)n**.

| | однина | множина |
| Nom | der Student | die Studenten |
| Akk | den Student**en** | die Studenten |
| Dat | dem Student**en** | den Studenten |
| Gen | des Student**en** | der Studenten |

Хто сюди входить:
- на **-e** (особи, тварини): der Junge, Kollege, Kunde, Löwe, Name*, Deutsche
- на **-ent, -ant, -ist, -at, -oge**: Student, Präsident, Praktikant, Polizist, Journalist, Soldat, Biologe
- окремі: der Mensch, Herr (**Herrn**), Nachbar, Bär, Held, Prinz

> * der Name, Gedanke, Buchstabe — Gen. **-ns**: des Namens.`,
  ex: [
    "Ich frage den {Polizisten}. (der Polizist)",
    "Kennst du den neuen {Kollegen}? (der Kollege)",
    "Ich spreche mit dem {Präsidenten}. (der Präsident)",
    "Das ist das Auto meines {Nachbarn}. (der Nachbar)",
    "Wir helfen dem {Jungen}. (der Junge)",
    "Sehr geehrter {Herr} Müller, … // Nominativ — без -n",
    "Ich schreibe Herrn Müller einen Brief. Ich schreibe {Herrn} Schmidt auch.",
    "Der Lehrer lobt den {Studenten}. (der Student)",
    "Jeder {Mensch} braucht Liebe. // Nominativ",
    "Wie ist der Name des {Kunden}? (der Kunde)",
  ],
},
{
  id: "b2-praep-gen", title: "Прийменники з Genitiv", sub: "wegen, trotz, während, statt, innerhalb…",
  theory: `
| прийменник | значення | приклад |
| **wegen** | через (причина) | wegen des Wetters |
| **trotz** | незважаючи на | trotz des Regens |
| **während** | під час | während des Unterrichts |
| **(an)statt** | замість | statt eines Briefes |
| **innerhalb / außerhalb** | у межах / поза | innerhalb einer Woche |
| **aufgrund** | на підставі, через | aufgrund der Krankheit |
| **dank** | завдяки | dank seiner Hilfe |
| **laut** | згідно з | laut des Berichts |

> У розмові після wegen, trotz часто кажуть Dativ: «wegen dem Wetter» — але в письмі й на іспиті — Genitiv.`,
  ex: [
    "Wegen {des} schlechten Wetters bleiben wir zu Hause.",
    "Trotz {des} Regens gingen wir spazieren.",
    "Während {des} Films darf man nicht sprechen.",
    "Bitte antworten Sie innerhalb {einer} Woche.",
    "Statt {eines} Autos kaufte er ein Fahrrad.",
    "Aufgrund {der} Krankheit konnte er nicht kommen.",
    "Dank {deiner} Hilfe habe ich die Prüfung bestanden.",
    "Außerhalb {der} Stadt ist es ruhiger.",
    "Trotz [des*|dem] Staus kamen wir pünktlich an. // письмова норма — Genitiv",
  ],
},
{
  id: "b2-konnektoren", title: "Складні сполучники", sub: "obwohl/trotzdem, indem, sodass, falls, je nachdem",
  theory: `
| значення | підрядні (дієслово в кінці) | прислівники (дієслово одразу) |
| допуст. | **obwohl** | **trotzdem, dennoch** |
| причина | **weil, da** | **deshalb, daher, deswegen** |
| наслідок | **sodass / so…dass** | **folglich, also** |
| умова | **falls, sofern** | **sonst, andernfalls** |
| спосіб | **indem** (тим, що), **ohne dass** | **dadurch** |
| протиставл. | **während** (тоді як) | **jedoch, dagegen** |

- \`**Obwohl** es regnet, gehen wir raus.\` = \`Es regnet, **trotzdem** gehen wir raus.\`
- \`Man lernt eine Sprache, **indem** man viel spricht.\``,
  ex: [
    "{Obwohl} er krank war, ging er zur Arbeit.",
    "Er war krank, {trotzdem} ging er zur Arbeit.",
    "Ich verbessere mein Deutsch, {indem} ich jeden Tag lese.",
    "Es war so kalt, {dass} der See gefror.",
    "{Falls} du Fragen hast, schreib mir.",
    "Er sprach sehr leise, {sodass} niemand ihn verstand.",
    "{Da} der Zug Verspätung hatte, kamen wir zu spät.",
    "Mein Bruder ist sportlich, {während} ich lieber lese.",
    "Ich habe viel gelernt, [trotzdem*|obwohl] habe ich die Prüfung nicht bestanden. // дієслово одразу після → trotzdem",
    "Er ging weg, [ohne dass*|indem] jemand es merkte.",
  ],
},
{
  id: "b2-modal-subj", title: "Модальні для припущень", sub: "Er muss krank sein. Er soll reich sein.",
  theory: `
Модальні дієслова можуть показувати, **наскільки мовець упевнений**:

| форма | значення |
| **muss** | майже впевнений (мабуть, точно) |
| **dürfte** | досить імовірно |
| **kann / könnte** | можливо |
| **soll** | кажуть, що (чужі слова) |
| **will** | він сам стверджує (сумнівно) |

Минуле: модальне + **Partizip II + haben/sein**:
- \`Er **muss** den Zug **verpasst haben**.\` — він, мабуть, пропустив потяг.
- \`Sie **soll** sehr reich **gewesen sein**.\` — кажуть, вона була дуже багатою.`,
  ex: [
    "Das Licht ist an. Er [muss*|soll] zu Hause sein. // логічний висновок → muss",
    "In der Zeitung steht, der Politiker [soll*|will] Geld genommen haben. // «кажуть» → soll",
    "Er behauptet, er [will*|soll] den Täter gesehen haben. // сам стверджує → will",
    "Es ist 8 Uhr. Sie {dürfte} schon im Büro sein. // досить імовірно",
    "Er ist nicht da. Er muss den Bus verpasst {haben}.",
    "Sie kann das nicht gesagt {haben}. // неможливо",
    "Der Maler soll sehr arm gewesen {sein}.",
    "Das [könnte*|muss] stimmen, aber ich bin nicht sicher.",
  ],
},
{
  id: "b2-nomen-verb", title: "Сталі сполучення іменник + дієслово", sub: "eine Entscheidung treffen, in Frage kommen…",
  theory: `
У книжній і діловій мові дієслово часто «розкладається» на іменник + дієслово:

| сполучення | = |
| eine Entscheidung **treffen** | entscheiden |
| eine Frage **stellen** | fragen |
| Kritik **üben** | kritisieren |
| in Kontakt **treten** | kontaktieren |
| zur Verfügung **stehen** | verfügbar sein |
| Rücksicht **nehmen** auf | berücksichtigen |
| in Frage **kommen** | möglich sein |
| einen Vorschlag **machen** | vorschlagen |
| Bescheid **geben/sagen** | informieren |
| zur Sprache **bringen** | ansprechen |
| eine Rolle **spielen** | wichtig sein |
| in Kraft **treten** | gültig werden |`,
  ex: [
    "Wir müssen bald eine Entscheidung {treffen}.",
    "Darf ich Ihnen eine Frage {stellen}?",
    "Das Gesetz tritt im Januar in {Kraft}.",
    "Geld {spielt} für mich keine große Rolle.",
    "Sag mir bitte {Bescheid}, wenn du da bist.",
    "Das Zimmer steht Ihnen ab Montag zur {Verfügung}.",
    "Bitte {nehmen} Sie Rücksicht auf die Nachbarn.",
    "Dieser Kandidat kommt für die Stelle nicht in {Frage}.",
    "Er {machte} einen guten Vorschlag.",
    "Der Chef {übte} Kritik an dem Projekt.",
  ],
},
];
