// Match game: clear the board of question/answer pairs as fast as possible.

import { save, deckStats } from "../store.js";
import { h, rich, shuffle, sample, fmtTime, vibrate, confetti } from "../util.js";
import { icons } from "../icons.js";
import { studySet, sessionSummary, sessionFoot, nothingDue, again } from "../session.js";
import { go } from "../main.js";

const PAIRS = 6;
const PENALTY = 1000;

export default function match(root, did, query) {
  const { items, session, limited } = studySet(did, query);
  const st = deckStats(did);
  const timer = h("span.timer", {}, "0.0 с");
  const body = h("div.study-body");
  let tick = null;

  root.classList.add("study");
  root.append(
    h("header.topbar", {},
      h("button.icon-btn", { html: icons.close, onclick: () => go(`#/deck/${did}`, { replace: true }) }),
      h("div.title", {}, "Пари"),
      timer,
    ),
    body,
  );

  function intro() {
    clearInterval(tick);
    timer.textContent = "";
    body.replaceChildren(h("div.game-start", {},
      h("div.emoji", {}, "🧩"),
      h("h2", {}, "Готові зіставляти?"),
      h("p.muted", {}, limited
        ? `${items.length} пар${items.length > PAIRS ? `, по ${PAIRS} на полі` : ""}. Помилка: +1 секунда.` + (session ? " Кожна пара зараховується: без помилки — «добре», з помилкою — «знову»." : "")
        : "Знайдіть усі пари «питання — відповідь» якнайшвидше. Помилка: +1 секунда."),
      !limited && st.matchBest ? h("div.best", {}, `Рекорд: ${fmtTime(st.matchBest)}`) : null,
      h("button.btn.primary.big", { style: { minWidth: "220px" }, onclick: play }, "Почати гру"),
    ));
  }

  // Prefer items whose text fits on a tile.
  function pickItems() {
    const short = items.filter((it) => it.promptText.length <= 90 && it.answerText.length <= 90);
    const src = short.length >= Math.min(PAIRS, items.length) ? short : items;
    return sample(src, Math.min(PAIRS, src.length));
  }

  function tileContent(html, text) {
    // plain text when there is some, the HTML (e.g. an image) otherwise
    return text && !/<img/i.test(html) ? h("div.rich", {}, text) : rich(html);
  }

  // A portion/set is played as several boards; the whole deck as one random board.
  let boards = [], penalty = 0, t0 = 0, done = 0;
  const elapsed = () => performance.now() - t0 + penalty;

  function play() {
    const list = limited ? items.slice() : pickItems();
    boards = [];
    for (let i = 0; i < list.length; i += PAIRS) boards.push(list.slice(i, i + PAIRS));
    // don't leave a lonely pair on the last board
    if (boards.length > 1 && boards.at(-1).length < 2) boards.at(-2).push(...boards.pop());
    penalty = 0; done = 0;
    t0 = performance.now();
    clearInterval(tick);
    tick = setInterval(() => (timer.textContent = fmtTime(elapsed())), 100);
    board();
  }

  function board() {
    const chosen = boards[done];
    const tiles = shuffle(chosen.flatMap((it) => [
      { it, el: h("button.tile", {}, tileContent(it.prompt, it.promptText)) },
      { it, el: h("button.tile", {}, tileContent(it.answer, it.answerText)) },
    ]));
    const grid = h("div.match-grid", { style: { gridTemplateColumns: tiles.length <= 8 ? "repeat(2, 1fr)" : "repeat(3, 1fr)" } });
    let sel = null, left = chosen.length;

    for (const t of tiles) {
      t.el.addEventListener("click", () => {
        if (t.done || t === sel) {
          if (t === sel) { t.el.classList.remove("sel"); sel = null; }
          return;
        }
        if (!sel) { sel = t; t.el.classList.add("sel"); return; }
        const a = sel, b = t;
        sel = null;
        a.el.classList.remove("sel");
        if (a.it === b.it) {
          vibrate(10);
          a.done = b.done = true;
          a.el.classList.add("ok");
          b.el.classList.add("ok");
          setTimeout(() => { a.el.classList.add("gone"); b.el.classList.add("gone"); }, 300);
          session?.record(a.it, true);
          if (--left === 0) {
            if (++done < boards.length) setTimeout(board, 350);
            else finish(elapsed());
          }
        } else {
          vibrate(40);
          penalty += PENALTY;
          session?.record(a.it, false); // the card you started the pair with
          for (const x of [a, b]) {
            x.el.classList.remove("bad");
            void x.el.offsetWidth;
            x.el.classList.add("bad");
            setTimeout(() => x.el.classList.remove("bad"), 400);
          }
        }
      });
      grid.append(t.el);
    }
    const head = boards.length > 1 ? h("div.board-step", {}, `Поле ${done + 1} з ${boards.length}`) : null;
    body.replaceChildren(...[head, grid].filter(Boolean));
  }

  function finish(ms) {
    clearInterval(tick);
    timer.textContent = fmtTime(ms);
    if (session) {
      setTimeout(() => {
        body.replaceChildren(h("div.summary-scroll", {},
          sessionSummary(session, { emoji: "🧩", title: fmtTime(ms) }),
          sessionFoot(session, "match"),
        ));
        if (!session.again) confetti(document.body);
      }, 350);
      return;
    }
    if (limited) {
      setTimeout(() => body.replaceChildren(h("div.game-start", {},
        h("div.emoji", {}, "⏱️"), h("h2", {}, fmtTime(ms)),
        h("button.btn.primary.big", { style: { minWidth: "220px" }, onclick: () => again(did, "match", query) }, "Нова добірка"),
        h("button.btn.outline", { onclick: play }, "Ці самі ще раз"),
        h("button.btn.ghost", { onclick: () => go(`#/deck/${did}`, { replace: true }) }, "До колоди"),
      )), 350);
      return;
    }
    const record = !st.matchBest || ms < st.matchBest;
    if (record) { st.matchBest = Math.round(ms); save("stats"); }
    setTimeout(() => {
      body.replaceChildren(h("div.game-start", {},
        h("div.emoji", {}, record ? "🏆" : "⏱️"),
        h("h2", {}, fmtTime(ms)),
        h("p.muted", {}, record ? "Новий рекорд!" : `Рекорд: ${fmtTime(st.matchBest)}`),
        h("button.btn.primary.big", { style: { minWidth: "220px" }, onclick: play }, "Грати ще"),
        h("button.btn.ghost", { onclick: () => go(`#/deck/${did}`, { replace: true }) }, "До колоди"),
      ));
      if (record) confetti(document.body);
    }, 350);
  }

  if (!items.length) body.replaceChildren(nothingDue(did, session));
  else if (items.length < 2 && !session) body.replaceChildren(nothingDue(did, null));
  else intro();
  return () => clearInterval(tick);
}
