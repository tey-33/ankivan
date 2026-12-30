// Classic spaced repetition: show the answer, rate yourself.

import { IX, removeEvent } from "../store.js";
import { syncNow } from "../net.js";
import { h, plural } from "../util.js";
import { icons } from "../icons.js";
import { reviewQueue, cardFrame, dueCounts } from "../cards.js";
import { batchPlan, answerCard, again as nextPortion } from "../session.js";
import { go, toast } from "../main.js";
import * as audio from "../audio.js";

export default function review(root, did, query) {
  const deck = IX.decks.get(did);
  // ?n=10: just a portion of today's queue; otherwise everything that is due
  const portion = query?.has("n");
  let queue = portion ? batchPlan(did, query.get("n") === "all" ? Infinity : Number(query.get("n")) || 10) : reviewQueue(did);
  const portionSize = queue.length;
  let good = 0;
  let current = null;
  let revealed = false;
  let shownAt = 0;
  const history = []; // for undo: {queue, entryUid}
  let answeredHere = 0;

  const counts = h("div.review-counts", {}, h("span.n"), h("span.l"), h("span.r"));
  const undoBtn = h("button.icon-btn", { html: icons.undo, "aria-label": "Скасувати", disabled: true, onclick: undo });
  const wrap = h("div.card-wrap");
  const showBtn = h("button.btn.primary.big.wide", { onclick: reveal }, "Показати відповідь");
  const easeRow = h("div.ease-row", { hidden: true },
    [["Знову", 1], ["Важко", 2], ["Добре", 3], ["Легко", 4]].map(([label, e]) =>
      h(`button.ease.e${e}`, { onclick: () => answer(e) }, h("small"), h("span", {}, label))));
  const foot = h("div.study-foot", {}, showBtn, easeRow);

  root.classList.add("study");
  root.append(
    h("header.topbar", {},
      h("button.icon-btn", { html: icons.close, "aria-label": "Закрити", onclick: leave }),
      h("div.title", {}, counts),
      undoBtn,
    ),
    wrap,
    foot,
  );

  function updateCounts() {
    const c = { n: 0, l: 0, r: 0 };
    for (const q of queue) c[q.kind === 0 ? "n" : q.kind === 2 ? "r" : "l"]++;
    const cur = current ? (current.kind === 0 ? "n" : current.kind === 2 ? "r" : "l") : null;
    for (const k of ["n", "l", "r"]) {
      const el = counts.querySelector("." + k);
      el.textContent = c[k];
      el.className = k + (c[k] ? " on" : "") + (k === cur ? " cur" : "");
    }
    undoBtn.disabled = !history.length;
  }

  function next() {
    revealed = false;
    current = queue[0] || null;
    updateCounts();
    if (!current) return finished();
    const card = IX.cards.get(current.id);
    const conf = true;
    wrap.replaceChildren(cardFrame(card.q, card, { onTap: reveal, autoplay: conf }));
    wrap.scrollTop = 0;
    showBtn.hidden = false;
    easeRow.hidden = true;
    shownAt = Date.now();
  }

  function reveal() {
    if (!current || revealed) return;
    revealed = true;
    const card = IX.cards.get(current.id);
    const frame = cardFrame(card.a, card, { autoplay: true });
    frame.addEventListener("load", () => {
      const hr = frame.contentDocument?.getElementById("answer");
      if (hr) setTimeout(() => (wrap.scrollTop = Math.max(0, hr.offsetTop - 60)), 50);
    });
    wrap.replaceChildren(frame);
    showBtn.hidden = true;
    easeRow.hidden = false;
    const labels = card.labels();
    [...easeRow.children].forEach((b, i) => (b.querySelector("small").textContent = labels[i]));
  }

  function answer(ease) {
    if (!current || !revealed) return;
    const entry = answerCard(current.id, ease, Date.now() - shownAt);
    const again = !entry.done;
    if (ease >= 2) good++;
    history.push({ queue: queue.slice(), uid: entry.uid, ease });
    if (history.length > 30) history.shift();
    answeredHere++;

    const [cur, ...rest] = queue;
    // A portion only brings back what you forgot (Again); cards in later
    // learning steps come in the next portion, when they are due.
    if (again && (!portion || ease === 1)) {
      const back = { ...cur, kind: 1 };
      const pos = ease === 1 ? Math.min(3, rest.length) : rest.length;
      rest.splice(pos, 0, back);
    }
    queue = rest;
    audio.stop();
    if (answeredHere % 10 === 0) syncNow().catch(() => {});
    next();
  }

  function undo() {
    const last = history.pop();
    if (!last) return;
    removeEvent(last.uid);
    answeredHere--;
    if (last.ease >= 2) good--;
    queue = last.queue;
    next();
    toast("Скасовано");
  }

  function finished() {
    const c = dueCounts(did);
    const left = c.new + c.learn + c.review;
    wrap.replaceChildren(h("div.summary", { style: { paddingTop: "60px" } },
      h("div", { style: { fontSize: "64px" } }, portion && left ? "🎯" : "🎉"),
      h("h2", {}, portion && left ? "Порцію пройдено!" : "Готово на сьогодні!"),
      answeredHere
        ? h("div.anki-note", {}, h("b", {}, `Зараховано: ${answeredHere}`),
          h("span", {}, `${plural(answeredHere, "відповідь", "відповіді", "відповідей")}: ✓ ${good} добре · ↻ ${answeredHere - good} знову`))
        : h("p.muted", {}, "Карток для повторення зараз немає."),
      left ? h("p.muted", { style: { fontSize: "14px", margin: 0 } }, `На сьогодні ще чекає ${plural(left, "картка", "картки", "карток")}.`) : null,
    ));
    showBtn.hidden = true;
    easeRow.hidden = true;
    foot.replaceChildren(h("div.stack", {},
      portion && left ? h("button.btn.primary.big.wide", { onclick: () => nextPortion(did, "review", query) }, "Наступна порція") : null,
      h("button.btn.wide" + (portion && left ? ".ghost" : ".primary.big"), { onclick: leave }, "До колоди"),
    ));
    syncNow().catch(() => {});
  }

  function leave() {
    go(`#/deck/${did}`, { replace: true });
    syncNow().catch(() => {});
  }

  const onKey = (e) => {
    if (e.key === " " || e.key === "Enter") { e.preventDefault(); revealed ? answer(3) : reveal(); }
    else if (["1", "2", "3", "4"].includes(e.key)) answer(Number(e.key));
    else if (e.key === "z" && (e.ctrlKey || e.metaKey)) undo();
  };
  document.addEventListener("keydown", onKey);
  next();
  if (!deck) go("#/", { replace: true });
  return () => document.removeEventListener("keydown", onKey);
}
