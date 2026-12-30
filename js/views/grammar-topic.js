// One grammar topic: the rule, then exercises.
import { h, plural } from "../util.js";
import { icons } from "../icons.js";
import { go } from "../main.js";
import { topic, theoryHtml, gstats, topicPool, TOPICS, LEVELS } from "../grammar/core.js";

export const noDeckCheck = true;

export default function grammarTopic(root, kind, id) {
  if (kind === "mix") { go(`#/grammar/mix/${id}/go`, { replace: true }); return; }
  const t = topic(id);
  if (!t) { go("#/grammar", { replace: true }); return; }
  const st = gstats()[t.id];
  const sameLevel = TOPICS.filter((x) => x.level === t.level);
  const idx = sameLevel.indexOf(t);
  const nextT = sameLevel[idx + 1];
  const gen = (t.gen || []).length > 0;
  const lv = LEVELS.find((l) => l.id === t.level);

  root.append(
    h("header.topbar", {},
      h("button.icon-btn", { html: icons.back, "aria-label": "До граматики", onclick: () => go("#/grammar", { replace: true }) }),
      h("div.title", {}, ""),
      h("div", { style: { width: "42px" } }),
    ),
    h("div.page.g-page.enter-screen", {},
      h("div.g-crumb", {}, h("span.g-lv", {}, t.level), `${lv.name} · тема ${idx + 1} з ${sameLevel.length}`),
      h("h1.g-title", {}, t.title),
      h("p.g-sub", {}, t.sub),
      h("article.g-theory", { html: theoryHtml(t.theory) }),
      h("div.g-start", {},
        h("button.btn.primary.big.wide", { onclick: () => go(`#/grammar/t/${t.id}/go`) }, "Почати вправи"),
        h("p.muted", {},
          `10 вправ${gen ? " (щоразу нові)" : ` з ${plural(topicPool(t).length, "доступної", "доступних", "доступних")}`}. `
          + (st ? `Найкращий результат: ${st.best}%.` : "Тема засвоєна, коли наберете 90% і більше.")),
        nextT ? h("button.btn.ghost.wide", { onclick: () => go(`#/grammar/t/${nextT.id}`, { replace: true }) }, `Наступна тема: ${nextT.title}`) : null,
      ),
    ),
  );
}
