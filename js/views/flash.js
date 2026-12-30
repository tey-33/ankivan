// Flashcards: tap to flip, swipe right = know, left = still learning.

import { S, save } from "../store.js";
import { h, rich, shuffle, vibrate, confetti } from "../util.js";
import { icons } from "../icons.js";
import { studySet, sessionSummary, sessionFoot, nothingDue, again } from "../session.js";
import { go } from "../main.js";
import * as audio from "../audio.js";

export default function flash(root, did, query) {
  const { items: all, session, limited } = studySet(did, query);
  let order = S.settings.shuffle ? shuffle(all) : all.slice();
  let i = 0;
  let know = [], learning = [];
  const hist = [];

  const progress = h("div.progress", {}, h("i"));
  const counter = h("span.counter");
  const shuffleBtn = h("button.icon-btn", { html: icons.shuffle, "aria-label": "Перемішати", onclick: toggleShuffle });
  const stage = h("div.flash-stage");
  const tallyL = h("span.tally", { style: { color: "var(--hard)" } }, "0");
  const tallyK = h("span.tally", { style: { color: "var(--good)" } }, "0");
  const actions = h("div.flash-actions", {},
    h("button.icon-btn", { html: icons.undo, "aria-label": "Назад", onclick: undo }),
    h("button.btn.learning", { onclick: () => decide(false) }, "Ще вчу"),
    h("button.btn.know", { onclick: () => decide(true) }, "Знаю"),
  );
  const foot = h("div.study-foot", {},
    h("div", { style: { display: "flex", justifyContent: "space-between", marginBottom: "8px", padding: "0 6px" } }, tallyL, tallyK),
    actions);

  root.classList.add("study");
  root.append(
    h("header.topbar", {},
      h("button.icon-btn", { html: icons.close, onclick: () => go(`#/deck/${did}`, { replace: true }) }),
      progress, counter, shuffleBtn,
    ),
    h("div.study-body", {}, stage),
    foot,
  );
  shuffleBtn.classList.toggle("on", !!S.settings.shuffle);
  shuffleBtn.style.color = S.settings.shuffle ? "var(--accent)" : "";

  function toggleShuffle() {
    S.settings.shuffle = !S.settings.shuffle;
    save("settings");
    shuffleBtn.style.color = S.settings.shuffle ? "var(--accent)" : "";
    const rest = order.slice(i);
    order = order.slice(0, i).concat(S.settings.shuffle ? shuffle(rest) : all.filter((x) => rest.includes(x)));
    show();
  }

  function face(html, label, cls) {
    const r = rich(html);
    if ((r.textContent || "").length > 90) r.classList.add("long");
    return h("div.face." + cls, {}, h("div.face-label", {}, label), r);
  }

  function show() {
    progress.firstChild.style.width = (i / order.length) * 100 + "%";
    counter.textContent = `${Math.min(i + 1, order.length)} / ${order.length}`;
    tallyL.textContent = learning.length;
    tallyK.textContent = know.length;
    if (i >= order.length) return done();
    foot.hidden = false;
    const it = order[i];
    const card = h("div.flip", {},
      h("div.swipe-hint.know", {}, "ЗНАЮ"),
      h("div.swipe-hint.learning", {}, "ЩЕ ВЧУ"),
      face(it.promptFull || it.prompt, "Питання", "front"),
      face(it.answerFull || it.answer, "Відповідь", "back"),
    );
    attachSwipe(card);
    stage.replaceChildren(card);
    audio.play(audio.itemsIn(card.querySelector(".front")));
  }

  function attachSwipe(card) {
    let x0 = null, y0 = 0, dx = 0, moved = false;
    card.addEventListener("pointerdown", (e) => {
      if (e.target.closest(".av-btn")) return;
      x0 = e.clientX; y0 = e.clientY; dx = 0; moved = false; });
    card.addEventListener("pointermove", (e) => {
      if (x0 === null) return;
      dx = e.clientX - x0;
      if (!moved && Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(e.clientY - y0)) { moved = true; card.classList.add("dragging"); card.setPointerCapture?.(e.pointerId); }
      if (moved) {
        const flipped = card.classList.contains("flipped") ? " rotateY(180deg)" : "";
        card.style.transform = `translateX(${dx}px) rotate(${dx / 20}deg)` + flipped;
        card.querySelector(".know").style.opacity = Math.max(0, dx / 100);
        card.querySelector(".learning").style.opacity = Math.max(0, -dx / 100);
      }
    });
    const end = () => {
      if (x0 === null) return;
      x0 = null;
      card.classList.remove("dragging");
      if (moved && Math.abs(dx) > 90) {
        fly(card, dx > 0);
      } else {
        card.style.transform = "";
        card.querySelectorAll(".swipe-hint").forEach((s) => (s.style.opacity = 0));
        if (!moved) card.classList.toggle("flipped");
        if (!moved && card.classList.contains("flipped")) audio.play(audio.itemsIn(card.querySelector(".back")));
      }
    };
    card.addEventListener("pointerup", end);
    card.addEventListener("pointercancel", end);
  }

  function fly(card, known) {
    card.style.transition = "transform .3s ease-in, opacity .3s";
    const flipped = card.classList.contains("flipped") ? " rotateY(180deg)" : "";
    card.style.transform = `translateX(${known ? 600 : -600}px) rotate(${known ? 25 : -25}deg)` + flipped;
    card.style.opacity = 0;
    setTimeout(() => record(known), 200);
  }

  function decide(known) {
    const card = stage.querySelector(".flip");
    if (card) fly(card, known);
  }

  function record(known) {
    if (i >= order.length) return;
    vibrate();
    const it = order[i];
    hist.push(i);
    (known ? know : learning).push(it);
    session?.record(it, known);
    i++;
    show();
  }

  function undo() {
    if (!hist.length) return;
    i = hist.pop();
    const it = order[i];
    session?.unrecord(it);
    know = know.filter((x) => x !== it);
    learning = learning.filter((x) => x !== it);
    show();
  }

  function done() {
    foot.hidden = true;
    progress.firstChild.style.width = "100%";
    counter.textContent = "";
    const pct = Math.round((know.length / order.length) * 100);
    if (session) {
      stage.replaceChildren(h("div.summary-scroll", {},
        sessionSummary(session, { emoji: pct === 100 ? "🏆" : "👏" }),
        learning.length ? h("button.btn.outline.wide", { style: { marginBottom: "10px" }, onclick: () => restart(learning) }, `Ще раз «Ще вчу» (${learning.length}) — без зарахування`) : null,
        sessionFoot(session, "cards"),
      ));
      if (pct === 100) confetti(document.body);
      return;
    }
    stage.replaceChildren(h("div.summary", {},
      h("div", { style: { fontSize: "60px" } }, pct === 100 ? "🏆" : "👏"),
      h("h2", {}, pct === 100 ? "Ви знаєте все!" : "Коло пройдено!"),
      h("p.muted", {}, `Знаю: ${know.length} · Ще вчу: ${learning.length}`),
      h("div.stack", { style: { maxWidth: "360px", marginTop: "8px" } },
        learning.length ? h("button.btn.primary.big.wide", { onclick: () => restart(learning) }, `Повторити «Ще вчу» (${learning.length})`) : null,
        h("button.btn.outline.wide", { onclick: () => restart(all) }, "Почати спочатку"),
        limited ? h("button.btn.outline.wide", { onclick: () => again(did, "cards", query) }, "Нова добірка") : null,
        h("button.btn.ghost.wide", { onclick: () => go(`#/deck/${did}/learn`, { replace: true }) }, "Перейти до Заучування"),
      ),
    ));
    if (pct === 100) confetti(document.body);
  }

  function restart(list) {
    order = S.settings.shuffle ? shuffle(list) : list.slice();
    i = 0; know = []; learning = []; hist.length = 0;
    show();
  }

  const onKey = (e) => {
    if (e.key === " ") { e.preventDefault(); stage.querySelector(".flip")?.classList.toggle("flipped"); }
    if (e.key === "ArrowRight") decide(true);
    if (e.key === "ArrowLeft") decide(false);
  };
  document.addEventListener("keydown", onKey);
  if (!all.length) { foot.hidden = true; stage.replaceChildren(nothingDue(did, session)); }
  else show();
  return () => document.removeEventListener("keydown", onKey);
}
