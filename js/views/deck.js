import { S, IX, save } from "../store.js";
import { onNet } from "../net.js";
import { h, rich, plural, fill } from "../util.js";
import { icons, deckColor } from "../icons.js";
import { dueCounts, practiceItems, direction, learnLevels } from "../cards.js";
import { batchPreview, SIZES, portionPrefs, portionUrl } from "../session.js";
import { go } from "../main.js";
import { deckCard } from "./home.js";

// Every mode. "review" is the classic show-answer-and-rate.
export const MODES = [
  { key: "review", name: "Класика", desc: "4 кнопки оцінки", icon: "review", color: "#10b48c", min: 1, portionOnly: true },
  { key: "learn", name: "Заучування", desc: "Вибір і письмо", icon: "learn", color: "#a46bff", min: 2 },
  { key: "cards", name: "Картки", desc: "Знаю / ще вчу", icon: "cards", color: "#3d8bfd", min: 1 },
  { key: "match", name: "Пари", desc: "Зіставлення на час", icon: "match", color: "#e5508a", min: 2 },
  { key: "blitz", name: "Блискавка", desc: "Правда чи ні", icon: "bolt", color: "#14a3c7", min: 2 },
  { key: "blaster", name: "Бластер", desc: "Збий правильну відповідь", icon: "rocket", color: "#ff7a59", min: 2 },
  { key: "test", name: "Тест", desc: "З оцінкою", icon: "test", color: "#f5a524", min: 2 },
];

export default function deck(root, did) {
  const d = IX.decks.get(did);
  const body = h("div.page");
  root.append(
    h("header.topbar", {},
      h("button.icon-btn", { html: icons.back, "aria-label": "Назад", onclick: () => go(d.parent ? `#/deck/${d.parent}` : "#/", { replace: true }) }),
      h("div.title", {}, ""),
      h("button.icon-btn", { html: icons.gear, "aria-label": "Налаштування колоди", onclick: () => go(`#/deck/${did}/edit`) }),
    ),
    body,
  );

  function setPrefs(p) {
    S.settings.portion = { ...portionPrefs(), ...p };
    save("settings");
    draw();
  }

  function portionCard(items) {
    const prefs = portionPrefs();
    const c = dueCounts(did);
    const due = c.new + c.learn + c.review;
    if (!due) {
      return h("section.portion.done", {},
        h("div.portion-done", {},
          h("div.big-emoji", {}, "🎉"),
          h("div", {}, h("b", {}, "На сьогодні все"), h("span", {}, "До завтра карток немає. Можна потренуватися вільно нижче, це не змінює розклад."))));
    }
    const size = prefs.size === "all" ? Infinity : prefs.size;
    const pv = batchPreview(did, size);
    const chip = (n, cls, word) => (n ? h("span.mix-chip." + cls, {}, h("b", {}, n), " " + word) : null);
    const sizes = h("div.seg", {}, [...SIZES, "all"].map((v) => h("button" + ((v === "all" ? size === Infinity : v === size) ? ".on" : ""), {
      onclick: () => setPrefs({ size: v === "all" ? "all" : v }),
    }, v === "all" ? `Усі ${due}` : String(v))));
    const mode = MODES.find((m) => m.key === prefs.mode);
    const modes = h("div.mode-strip", {}, MODES.map((m) => {
      const ok = items.length >= m.min || m.key === "review" || m.key === "cards";
      return h("button.mode-pill" + (m.key === prefs.mode ? ".on" : "") + (ok ? "" : ".disabled"), {
        style: { "--c": m.color },
        onclick: () => ok && setPrefs({ mode: m.key }),
      }, h("i", { html: icons[m.icon] }), m.name);
    }));
    requestAnimationFrame(() => modes.querySelector(".on")?.scrollIntoView({ inline: "center", block: "nearest" }));
    return h("section.portion", {},
      h("div.portion-head", {},
        h("div", {}, h("h2", {}, "Наступна порція"), h("span", {}, `Сьогодні чекає ${plural(due, "картка", "картки", "карток")}`)),
        h("div.portion-ring", { style: { "--p": Math.min(1, pv.total / due) } }, h("b", {}, pv.total)),
      ),
      h("div.mix", {}, chip(pv.review, "r", "повт."), chip(pv.learn, "l", "вивч."), chip(pv.new, "n", "нових")),
      h("div.portion-label", {}, "Скільки карток"), sizes,
      h("div.portion-label", {}, "Як вчити"), modes,
      h("button.btn.primary.big.wide.portion-go", { onclick: () => go(portionUrl(did, prefs)) },
        h("span", { html: icons.play }), `${mode.name} · ${plural(pv.total, "картка", "картки", "карток")}`),
      h("p.portion-note", {}, "Кожна відповідь зараховується й визначає, коли картка з'явиться знову."),
    );
  }

  function draw() {
    const items = practiceItems(did);
    const c = dueCounts(did);
    const due = c.new + c.learn + c.review;
    const levels = learnLevels(did);
    const mastered = items.filter((it) => (levels[it.id] || 0) >= 2).length;
    const freeMode = S.settings.freeSet === "all" ? "all" : "weak";
    const freeN = portionPrefs().size === "all" ? 20 : portionPrefs().size;

    const freeSeg = h("div.seg.small", {},
      h("button" + (freeMode === "weak" ? ".on" : ""), { onclick: () => { S.settings.freeSet = "weak"; save("settings"); draw(); } }, `Найслабші ${Math.min(freeN, items.length)}`),
      h("button" + (freeMode === "all" ? ".on" : ""), { onclick: () => { S.settings.freeSet = "all"; save("settings"); draw(); } }, `Усі ${items.length}`),
    );
    const freeQuery = freeMode === "weak" ? `?f=${freeN}` : "";
    const modes = h("div.modes", {}, MODES.filter((m) => !m.portionOnly).map((m) => {
      const ok = items.length >= m.min;
      return h("button.mode" + (ok ? "" : ".disabled"), { onclick: () => ok && go(`#/deck/${did}/${m.key}${freeQuery}`) },
        h("div.ic", { style: { background: m.color }, html: icons[m.icon] }),
        h("b", {}, m.name),
        h("small", {}, m.key === "learn" && items.length ? `${mastered} з ${items.length} засвоєно` : m.desc),
      );
    }));

    const dir = direction(did);
    const dirChip = h("button.chip" + (dir === "term" ? ".on" : ""), {
      html: icons.swap.replace("<svg", '<svg width="16" height="16"') + (dir === "def" ? " Питання → відповідь" : " Відповідь → питання"),
      onclick: () => {
        S.settings.dir = { ...S.settings.dir, [did]: dir === "def" ? "term" : "def" };
        save("settings");
        draw();
      },
    });

    const subs = IX.children.get(did) || [];
    const shown = items.slice(0, 60);
    fill(body,
      h("div.deck-hero", {},
        h("div.deck-icon.lg", { style: { background: deckColor(did) } }, (d.name.trim()[0] || "?").toUpperCase()),
        h("div", {},
          h("h1", {}, d.name),
          h("p", {}, plural(items.length, "термін", "терміни", "термінів") + (subs.length ? " · " + plural(subs.length, "підколода", "підколоди", "підколод") : "")),
        ),
      ),
      h("div.deck-tools", {},
        h("button.btn.outline", { onclick: () => go(`#/deck/${did}/add`) }, "+ Додати картку"),
        h("button.btn.outline", { onclick: () => go(`#/deck/${did}/list`) }, "Пошук і зміни")),
      portionCard(items),
      due ? h("button.link-row", { onclick: () => go(`#/deck/${did}/review`) },
        h("i", { html: icons.review }),
        h("div", {}, h("b", {}, "Повторити все за розкладом"), h("span", {}, "Класичне повторення без порцій")),
        h("em", {}, due), h("i.chev", { html: icons.chevron })) : null,
      h("div.section-title.with-sub", {}, "Вільне тренування", h("span", {}, "не змінює розклад")),
      h("div.free-bar", {}, freeSeg, dirChip),
      modes,
      subs.length ? h("div.subdecks", {}, h("div.section-title", {}, "Підколоди"), subs.map((s) => deckCard(s))) : null,
      items.length ? h("div.section-title", {}, `Терміни в колоді (${items.length})`) : null,
      h("ul.term-list", {}, shown.map((it) => h("li", { onclick: () => go(`#/note/${it.card.nid}`) }, rich(it.card.q), rich(it.card.d)))),
      items.length > shown.length ? h("p.muted", { style: { textAlign: "center" } }, `…і ще ${items.length - shown.length}`) : null,
    );
    root.querySelector(".topbar").style.setProperty("--deck", deckColor(did));
  }

  draw();
  let v = S.snap.version;
  return onNet(() => { if (S.snap.version !== v) { v = S.snap.version; if (IX.decks.has(did)) draw(); } });
}
