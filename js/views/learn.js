// Learn: adaptive rounds. New -> multiple choice; familiar -> typed (or harder
// multiple choice); correct there -> mastered. Mistakes come back in the round.

import { S, save } from "../store.js";
import { h, rich, shuffle, vibrate, confetti, sample } from "../util.js";
import { icons } from "../icons.js";
import { typeable, learnLevels } from "../cards.js";
import { studySet, sessionSummary, sessionFoot, nothingDue, again } from "../session.js";
import { multipleChoice, typedAnswer, promptCard } from "../quiz.js";
import { go } from "../main.js";
import * as audio from "../audio.js";

const ROUND = 7;
const PRAISE = ["Чудово!", "Так тримати!", "Правильно!", "Супер!", "Блискуче!", "Влучно!", "Є!"];

export default function learn(root, did, query) {
  const { items, pool, session, limited } = studySet(did, query);
  // a portion starts from scratch; free practice remembers progress
  const levels = session ? {} : learnLevels(did);
  const roundSize = session ? Math.min(items.length, 10) : ROUND;
  let round = [];      // queue of items for this round
  let roundLog = [];   // {item, ok}
  let roundNo = 0;
  let keyHandler = null;

  const seg = h("div.seg-progress");
  const body = h("div.study-body");
  const foot = h("div.study-foot");
  root.classList.add("study");
  root.append(
    h("header.topbar", {},
      h("button.icon-btn", { html: icons.close, onclick: () => go(`#/deck/${did}`, { replace: true }) }),
      seg,
      h("div", { style: { width: "8px" } }),
    ),
    body, foot,
  );

  const level = (it) => levels[it.id] || 0;
  const setLevel = (it, v) => { levels[it.id] = v; if (!session) save("stats"); };

  function drawProgress() {
    const c = [0, 0, 0];
    for (const it of items) c[Math.min(level(it), 2)]++;
    seg.replaceChildren(
      h("i", { style: { flexGrow: c[2], background: "var(--good)" } }),
      h("i", { style: { flexGrow: c[1], background: "var(--accent-2)" } }),
      h("i", { style: { flexGrow: c[0], background: "var(--surface-2)" } }),
    );
    return c;
  }

  function startRound() {
    const open = items.filter((it) => level(it) < 2);
    if (!open.length) return allDone();
    // familiar ones first so progress moves, then new ones
    const familiar = shuffle(open.filter((it) => level(it) === 1));
    const fresh = shuffle(open.filter((it) => level(it) === 0));
    round = [...familiar, ...fresh].slice(0, roundSize);
    round = shuffle(round);
    roundLog = [];
    roundNo++;
    ask();
  }

  function ask() {
    drawProgress();
    foot.replaceChildren();
    if (!round.length) return roundSummary();
    const it = round[0];
    const lv = level(it);
    const useTyped = lv >= 1 && typeable(it);
    const label = lv === 0 ? "Оберіть правильну відповідь" : useTyped ? "Напишіть відповідь" : "Ще раз: оберіть відповідь";
    const badge = h("span", { style: { color: lv ? "var(--accent-2)" : "var(--muted)" } }, lv ? "Знайоме" : "Нове");
    const card = promptCard(it, label, badge);
    let widget;
    if (useTyped) {
      widget = typedAnswer(it, { onAnswer: (res) => result(it, res !== "wrong", res, widget) });
    } else {
      widget = multipleChoice(it, pool, { onAnswer: (ok) => result(it, ok, ok ? "exact" : "wrong", widget) });
    }
    body.replaceChildren(card, h("div.q-hint", {}, useTyped ? "Ваша відповідь" : "Варіанти"), widget);
    body.scrollTop = 0;
    audio.play(audio.itemsIn(card));
    keyHandler = (e) => {
      if (useTyped) return;
      if (["1", "2", "3", "4"].includes(e.key)) widget.pick(e.key);
      else if (e.key === "ArrowDown" || e.key === "ArrowRight") { e.preventDefault(); widget.move(1); }
      else if (e.key === "ArrowUp" || e.key === "ArrowLeft") { e.preventDefault(); widget.move(-1); }
      else if (e.key === "Enter" && widget.choose()) e.preventDefault();
    };
  }

  function result(it, ok, res, widget) {
    keyHandler = null;
    round.shift();
    roundLog.push({ item: it, ok });
    session?.record(it, ok);
    const plural = ok && widget.input ? pluralOf(it) : "";
    if (plural) return askPlural(it, plural);
    if (ok) {
      vibrate(10);
      setLevel(it, Math.min(level(it) + 1, 2));
      const msg = res === "close" ? "Майже ідеально — зараховано!" : PRAISE[Math.floor(Math.random() * PRAISE.length)];
      const fb = h("div.feedback.ok", {}, msg);
      if (res === "close") fb.append(h("div", { style: { marginTop: "6px", color: "var(--ink)", fontWeight: 400 } }, "Правильно: ", rich(it.answer)));
      body.append(fb);
      drawProgress();
      setTimeout(ask, res === "close" ? 1800 : 900);
    } else {
      vibrate(40);
      const wasTyped = !!widget.input;
      setLevel(it, 0);
      round.splice(Math.min(2, round.length), 0, it); // try again soon
      const fb = h("div.feedback.bad", {}, h("div.lbl", {}, "Ще не зовсім. Правильна відповідь:"), rich(it.answerFull || it.answer));
      body.append(fb);
      body.querySelector(".q-card")?.classList.add("shake");
      const btns = [h("button.btn.primary.big.wide", { onclick: ask }, "Продовжити")];
      if (wasTyped && widget.input.value.trim()) {
        btns.unshift(h("button.btn.outline.wide", {
          onclick: () => {
            // "I was right": undo the penalty
            round.splice(round.indexOf(it), 1);
            roundLog[roundLog.length - 1].ok = true;
            session?.correct(it);
            setLevel(it, 2);
            ask();
          },
        }, "Я відповів правильно"));
      }
      foot.replaceChildren(h("div.stack", {}, ...btns));
      setTimeout(() => fb.scrollIntoView({ behavior: "smooth", block: "nearest" }), 50);
      keyHandler = (e) => { if (e.key === "Enter") ask(); };
    }
  }

  /** Plural (or verb forms) shown next to the word the user had to type. */
  function pluralOf(it) {
    const tag = new DOMParser().parseFromString(it.answer || "", "text/html").querySelector(".pl-tag");
    const t = tag?.textContent.trim() || "";
    return t && t !== "без мн." ? t : "";
  }

  // The word was typed right: now the plural (or verb forms) must be typed too.
  function askPlural(it, plural) {
    vibrate(10);
    const isVerb = !/^Pl\. /.test(plural);
    const expected = plural.replace(/^Pl\. /, "");
    const fake = { answerText: expected, answer: expected };
    const widget = typedAnswer(fake, { onAnswer: (res) => (res === "wrong" ? wrong() : right()) });
    widget.input.placeholder = isVerb ? "Форми, напр.: wird, wurde, ist geworden" : "Множина, напр.: die Häuser";
    body.append(h("div.feedback.ok", {}, "Слово правильно!"),
      h("div.plural-check", {},
        h("div.lbl", {}, isVerb ? "Тепер форми дієслова" : "Тепер множина"),
        widget));
    foot.replaceChildren();
    keyHandler = null;
    setTimeout(() => body.lastChild.scrollIntoView({ behavior: "smooth", block: "nearest" }), 50);

    function right() {
      vibrate(10);
      setLevel(it, Math.min(level(it) + 1, 2));
      body.append(h("div.feedback.ok", {}, isVerb ? "Форми правильно!" : "Множина правильно!"));
      drawProgress();
      setTimeout(ask, 900);
    }

    function wrong() {
      vibrate(40);
      // counts as a mistake: back in this round, and "Again" in the schedule
      roundLog[roundLog.length - 1].ok = false;
      session?.downgrade(it);
      setLevel(it, 1);
      round.splice(Math.min(2, round.length), 0, it);
      drawProgress();
      const fb = h("div.feedback.bad", {}, h("div.lbl", {}, "Правильно:"), h("div.pl-big", {}, expected));
      body.append(fb);
      const btns = [h("button.btn.primary.big.wide", { onclick: ask }, "Продовжити")];
      if (widget.input.value.trim()) {
        btns.unshift(h("button.btn.outline.wide", {
          onclick: () => {
            // "I was right": undo the penalty
            round.splice(round.indexOf(it), 1);
            roundLog[roundLog.length - 1].ok = true;
            session?.correct(it);
            setLevel(it, 2);
            ask();
          },
        }, "Я відповів правильно"));
      }
      foot.replaceChildren(h("div.stack", {}, ...btns));
      setTimeout(() => fb.scrollIntoView({ behavior: "smooth", block: "nearest" }), 50);
      keyHandler = (e) => { if (e.key === "Enter") ask(); };
    }
  }

  function roundSummary() {
    const c = drawProgress();
    const seen = new Map();
    for (const r of roundLog) seen.set(r.item, (seen.get(r.item) ?? true) && r.ok);
    const remaining = items.length - c[2];
    if (!remaining) return allDone();
    body.replaceChildren(h("div.summary", {},
      h("div", { style: { fontSize: "54px" } }, "💪"),
      h("h2", {}, `Раунд ${roundNo} пройдено`),
      legend(c),
      h("ul.round-list", {}, [...seen].map(([it, ok]) => h("li", {},
        h("span.mark", { style: { background: ok ? "var(--good)" : "var(--accent-2)" } }, ok ? "✓" : "↻"),
        h("div", { style: { flex: 1, minWidth: 0 } }, rich(it.prompt)),
        h("div.muted", { style: { flex: 1, minWidth: 0, fontSize: "14px" } }, rich(it.answer)),
      ))),
    ));
    foot.replaceChildren(h("button.btn.primary.big.wide", { onclick: startRound }, "Наступний раунд"));
    keyHandler = (e) => { if (e.key === "Enter") startRound(); };
  }

  function legend(c) {
    return h("div.legend", {},
      h("span", {}, h("i", { style: { background: "var(--good)" } }), `Засвоєно ${c[2]}`),
      h("span", {}, h("i", { style: { background: "var(--accent-2)" } }), `Знайоме ${c[1]}`),
      h("span", {}, h("i", { style: { background: "var(--faint)" } }), `Нове ${c[0]}`),
    );
  }

  function allDone() {
    drawProgress();
    if (session) {
      body.replaceChildren(sessionSummary(session, { emoji: "🏆", title: "Порцію засвоєно!" }));
      foot.replaceChildren(sessionFoot(session, "learn"));
      confetti(document.body);
      return;
    }
    body.replaceChildren(h("div.summary", {},
      h("div", { style: { fontSize: "64px" } }, "🏆"),
      h("h2", {}, "Усе засвоєно!"),
      h("p.muted", {}, `${items.length} з ${items.length} термінів. Закріпіть результат тестом або грою.`),
    ));
    foot.replaceChildren(h("div.stack", {},
      h("button.btn.primary.big.wide", { onclick: () => go(`#/deck/${did}/test`, { replace: true }) }, "Пройти тест"),
      limited ? h("button.btn.outline.wide", { onclick: () => again(did, "learn", query) }, "Нова добірка") : null,
      h("button.btn.ghost.wide", {
        onclick: () => { for (const it of items) delete levels[it.id]; save("stats"); roundNo = 0; startRound(); },
      }, "Почати заучування заново"),
    ));
    confetti(document.body);
  }

  const onKey = (e) => keyHandler?.(e);
  document.addEventListener("keydown", onKey);
  if (!items.length) body.replaceChildren(nothingDue(did, session));
  else startRound();
  return () => document.removeEventListener("keydown", onKey);
}


