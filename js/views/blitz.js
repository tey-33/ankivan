// Blitz: 60 seconds of "is this the right answer?" Streaks score extra.

import { save, deckStats } from "../store.js";
import { h, rich, shuffle, vibrate, confetti } from "../util.js";
import { icons } from "../icons.js";
import { distractors } from "../cards.js";
import { studySet, sessionSummary, sessionFoot, nothingDue, again } from "../session.js";
import { go } from "../main.js";

const DURATION = 60_000;
const WRONG_COST = 3_000;

export default function blitz(root, did, query) {
  const { items, pool, session, limited } = studySet(did, query);
  // a portion: every card once (mistakes come back once more), time to spare
  const duration = session ? Math.max(DURATION, items.length * 6000) : DURATION;
  const st = deckStats(did);
  const bar = h("div.progress", {}, h("i", { style: { background: "var(--accent-2)" } }));
  const scoreEl = h("span.timer", {}, "");
  const body = h("div.study-body");
  const foot = h("div.study-foot");
  let raf = null, keyHandler = null;

  root.classList.add("study");
  root.append(
    h("header.topbar", {},
      h("button.icon-btn", { html: icons.close, onclick: () => go(`#/deck/${did}`, { replace: true }) }),
      bar, scoreEl,
    ),
    body, foot,
  );

  function intro() {
    cancelAnimationFrame(raf);
    keyHandler = null;
    bar.firstChild.style.width = "100%";
    scoreEl.textContent = "";
    foot.replaceChildren();
    body.replaceChildren(h("div.game-start", {},
      h("div.emoji", {}, "⚡"),
      h("h2", {}, "Блискавка"),
      h("p.muted", {}, session
        ? `${items.length} карток, ${Math.round(duration / 1000)} секунд. Чи правильна показана відповідь? Перша відповідь на кожну картку зараховується.`
        : "60 секунд. Чи правильна показана відповідь? Серія правильних дає бонус, помилка забирає 3 секунди."),
      !limited && st.blitzBest ? h("div.best", {}, `Рекорд: ${st.blitzBest} очок`) : null,
      h("button.btn.primary.big", { style: { minWidth: "220px" }, onclick: play }, "Старт"),
    ));
  }

  function play() {
    let deckOrder = shuffle(items), di = 0;
    const retry = new Set();
    let score = 0, streak = 0, right = 0, wrong = 0;
    const missed = [];
    let end = performance.now() + duration;
    let q = null;

    const streakEl = h("span.streak");
    const card = h("div.q-card");
    body.replaceChildren(h("div.blitz-card", {}, h("div.blitz-hud", {}, streakEl), card));
    const yes = h("button.btn.know", { onclick: () => answer(true) }, "✓ Так");
    const no = h("button.btn.learning", { onclick: () => answer(false) }, "✗ Ні");
    foot.replaceChildren(h("div.tf-big", {}, no, yes));
    keyHandler = (e) => {
      if (e.key === "ArrowRight" || e.key === "y") answer(true);
      if (e.key === "ArrowLeft" || e.key === "n") answer(false);
    };

    function nextQ() {
      if (di >= deckOrder.length) {
        if (session) { q = null; cancelAnimationFrame(raf); return finish(score, right, wrong, missed); }
        deckOrder = shuffle(items); di = 0;
      }
      const item = deckOrder[di++];
      const truth = Math.random() < 0.5;
      const shown = truth ? item : distractors(item, pool, 1)[0] || item;
      q = { item, shown, truth: shown === item };
      card.replaceChildren(rich(item.prompt, "q-prompt"), h("div.eq", {}, "＝"), rich(shown.answer, "q-prompt"));
      scoreEl.textContent = score;
      streakEl.textContent = streak >= 3 ? `🔥 серія ${streak} · ×${mult()}` : "";
    }
    const mult = () => (streak >= 10 ? 3 : streak >= 5 ? 2 : 1);

    function answer(v) {
      if (!q) return;
      const ok = v === q.truth;
      session?.record(q.item, ok);
      if (session && !ok && !retry.has(q.item)) { retry.add(q.item); deckOrder.push(q.item); }
      card.classList.remove("flash-good", "flash-bad");
      void card.offsetWidth;
      if (ok) {
        streak++; right++;
        score += mult();
        card.classList.add("flash-good");
        vibrate(8);
      } else {
        streak = 0; wrong++;
        end -= WRONG_COST;
        missed.push(q.item);
        card.classList.add("flash-bad");
        vibrate(50);
      }
      nextQ();
    }

    const loop = () => {
      const left = end - performance.now();
      bar.firstChild.style.width = Math.max(0, (left / duration) * 100) + "%";
      if (left <= 0) return finish(score, right, wrong, missed);
      raf = requestAnimationFrame(loop);
    };
    nextQ();
    raf = requestAnimationFrame(loop);

    // swipe on the card
    let x0 = null;
    card.addEventListener("pointerdown", (e) => (x0 = e.clientX));
    card.addEventListener("pointerup", (e) => {
      if (x0 === null) return;
      const dx = e.clientX - x0;
      x0 = null;
      if (Math.abs(dx) > 60) answer(dx > 0);
    });
  }

  function finish(score, right, wrong, missed) {
    keyHandler = null;
    if (session) {
      body.replaceChildren(sessionSummary(session, { emoji: "⚡", title: `${score} очок`,
        extra: h("p.muted", { style: { margin: 0 } }, `${right} правильно · ${wrong} помилок`) }));
      foot.replaceChildren(sessionFoot(session, "blitz"));
      if (!wrong) confetti(document.body);
      return;
    }
    if (limited) {
      body.replaceChildren(h("div.summary", {}, h("div", { style: { fontSize: "60px" } }, "⚡"), h("h2", {}, `${score} очок`),
        h("p.muted", {}, `${right} правильно · ${wrong} помилок`)));
      foot.replaceChildren(h("div.row", {},
        h("button.btn.outline", { onclick: play }, "Ще раз"),
        h("button.btn.primary", { onclick: () => again(did, "blitz", query) }, "Нова добірка")));
      return;
    }
    const record = score > (st.blitzBest || 0);
    if (record) { st.blitzBest = score; save("stats"); }
    const acc = right + wrong ? Math.round((right / (right + wrong)) * 100) : 0;
    const uniq = [...new Set(missed)];
    body.replaceChildren(h("div.summary", {},
      h("div", { style: { fontSize: "60px" } }, record ? "🏆" : "⚡"),
      h("h2", {}, `${score} очок`),
      h("p.muted", {}, `${right} правильно · ${wrong} помилок · точність ${acc}%` + (record ? " · новий рекорд!" : ` · рекорд ${st.blitzBest}`)),
      uniq.length ? h("div.section-title", { style: { alignSelf: "flex-start" } }, "Варто повторити") : null,
      uniq.length ? h("ul.round-list", {}, uniq.map((it) => h("li", {},
        h("div", { style: { flex: 1, minWidth: 0 } }, rich(it.prompt)),
        h("div.muted", { style: { flex: 1, minWidth: 0 } }, rich(it.answer))))) : null,
    ));
    foot.replaceChildren(h("div.row", {},
      h("button.btn.outline", { onclick: () => go(`#/deck/${did}`, { replace: true }) }, "До колоди"),
      h("button.btn.primary", { onclick: play }, "Ще раз"),
    ));
    if (record) confetti(document.body);
  }

  const onKey = (e) => keyHandler?.(e);
  document.addEventListener("keydown", onKey);
  if (!items.length) body.replaceChildren(nothingDue(did, session));
  else intro();
  return () => { cancelAnimationFrame(raf); document.removeEventListener("keydown", onKey); };
}
