// Grammar: levels and their topics.
import { S, save } from "../store.js";
import { h } from "../util.js";
import { icons } from "../icons.js";
import { go } from "../main.js";
import { withTabs, brand } from "../nav.js";
import { LEVELS, levelTopics, gstats, levelProgress, mastered, TOPICS } from "../grammar/core.js";

export const noDeckCheck = true;

export function statusMark(id) {
  const st = gstats()[id];
  if (!st) return h("span.g-mark");
  if (st.best >= 90) return h("span.g-mark.done", { html: icons.check });
  return h("span.g-mark.part", { style: { "--p": st.best / 100 } }, h("b"));
}

export default function grammar(root) {
  const body = h("div.page");
  root.append(h("div.home-head", {}, brand("Граматика")), body);
  withTabs(root, "grammar");

  let level = S.settings.gLevel || "A1";

  function draw() {
    const lv = LEVELS.find((l) => l.id === level);
    const topics = levelTopics(level);
    const prog = levelProgress(level);
    const next = topics.find((t) => !mastered(t.id)) || topics[0];
    const all = TOPICS.filter((t) => mastered(t.id)).length;

    body.replaceChildren(
      h("p.g-lead", {}, `Правила коротко і вправи до кожного: вписуєш форму або обираєш варіант. Засвоєно ${all} з ${TOPICS.length} тем.`),
      h("div.seg.g-levels", { role: "tablist" }, LEVELS.map((l) => {
        const p = levelProgress(l.id);
        return h("button" + (l.id === level ? ".on" : ""), {
          role: "tab", "aria-selected": l.id === level ? "true" : "false",
          onclick: () => { level = l.id; S.settings.gLevel = level; save("settings"); draw(); },
        }, l.id, h("small", {}, `${p.done}/${p.total}`));
      })),
      h("section.g-hero", {},
        h("div.g-hero-top", {},
          h("div", {}, h("h2", {}, `${lv.id} · ${lv.name}`), h("p", {}, lv.note)),
          h("div.g-count", {}, h("b", {}, prog.done), h("span", {}, `з ${prog.total}`))),
        h("div.g-bar", {}, h("i", { style: { width: `${(prog.done / prog.total) * 100}%` } })),
        h("div.row", {},
          h("button.btn.g-next", { onclick: () => go(`#/grammar/t/${next.id}`) },
            prog.done === prog.total ? "Повторити тему" : "Наступна тема"),
          h("button.btn.g-mix", { onclick: () => go(`#/grammar/mix/${level}/go`) }, "Мікс рівня")),
        h("p.g-next-name", {}, mastered(next.id) ? "Усі теми рівня засвоєно" : `Далі: ${next.title}`),
      ),
      h("ul.g-topics", {}, topics.map((t) => {
        const st = gstats()[t.id];
        return h("li", {}, h("button.g-topic", { onclick: () => go(`#/grammar/t/${t.id}`) },
          statusMark(t.id),
          h("div.g-topic-text", {}, h("b", {}, t.title), h("span", {}, t.sub)),
          st ? h("em", {}, `${st.best}%`) : h("span.g-chev", { html: icons.back })));
      })),
    );
  }
  draw();
}
