// Grammar exercises: 10 per run, mistakes come back once at the end.
import { h, vibrate, confetti } from "../util.js";
import { icons } from "../icons.js";
import { go } from "../main.js";
import { topic, pickSet, gapOk, recordRun, levelTopics, umlautBar, gstats } from "../grammar/core.js";

export const noDeckCheck = true;
const N = 10;

/** The sentence with the right answers filled in (for feedback / summary). */
function solved(ex, typed = null) {
  return h("span.g-solved", {}, ex.parts.map((p) => {
    if (typeof p === "string") return p;
    if (p.choice) return h("b.g-ans", {}, ex.choice.options[ex.choice.right]);
    const wrong = typed && !gapOk(typed[p.gap], p.answers);
    return h("b.g-ans" + (wrong ? ".was-wrong" : ""), {}, p.answers[0]);
  }));
}

export default function practice(root, kind, id) {
  const isMix = kind === "mix";
  const t = isMix ? null : topic(id);
  if (!isMix && !t) { go("#/grammar", { replace: true }); return; }
  const ids = isMix ? levelTopics(id).map((x) => x.id) : [id];
  const home = isMix ? "#/grammar" : `#/grammar/t/${id}`;

  const items = pickSet(ids, N);
  const queue = items.map((ex) => ({ ex, retry: false }));
  const first = new Map();  // ex -> ok on first try
  let pos = 0;
  let keyHandler = null;

  const bar = h("div.progress", {}, h("i"));
  const counter = h("span.counter");
  const body = h("div.study-body.g-body");
  const foot = h("div.study-foot");
  root.classList.add("study");
  root.append(
    h("header.topbar", {},
      h("button.icon-btn", { html: icons.close, "aria-label": "Закрити", onclick: () => go(home, { replace: true }) }),
      bar, counter),
    body, foot);

  const drawProgress = () => {
    bar.firstChild.style.width = `${(first.size / items.length) * 100}%`;
    counter.textContent = `${Math.min(first.size + 1, items.length)}/${items.length}`;
  };

  function next() {
    keyHandler = null;
    if (pos >= queue.length) return finish();
    const q = queue[pos++];
    show(q);
  }

  function show(q) {
    const { ex } = q;
    drawProgress();
    const inputs = [];
    let lastFocus = null;
    let chosen = -1;
    let done = false;
    const blank = h("span.g-blank", {}, "…");

    const sentence = h("div.g-sentence", {}, ex.parts.map((p) => {
      if (typeof p === "string") return p;
      if (p.choice) return blank;
      const w = Math.max(3, ...p.answers.map((a) => a.length)) + 2;
      const inp = h("input.g-gap", {
        type: "text", autocomplete: "off", autocapitalize: "off", spellcheck: false, autocorrect: "off",
        "aria-label": `Пропуск ${p.gap + 1}`,
        style: { width: `min(100%, ${w}ch)` },
        onfocus: (e) => { lastFocus = e.target; },
        onkeydown: (e) => {
          if (e.key !== "Enter") return;
          e.preventDefault();
          e.stopPropagation();
          if (done) { next(); return; }
          const i = inputs.indexOf(e.target);
          const empty = inputs.findIndex((x, j) => j > i && !x.value.trim());
          if (empty > 0 && e.target.value.trim()) inputs[empty].focus();
          else check();
        },
      });
      inputs.push(inp);
      return inp;
    }));

    const card = h("div.g-card", {},
      isMix || q.retry ? h("div.g-card-top", {},
        isMix ? h("span", {}, topic(ex.topic)?.title) : null,
        q.retry ? h("span.g-retry", {}, "Ще раз") : null) : null,
      h("div.g-task", {}, ex.choice ? "Оберіть правильний варіант" : inputs.length > 1 ? "Заповніть пропуски" : "Заповніть пропуск"),
      sentence);
    const opts = ex.choice ? h("div.options.g-options", {}, ex.choice.options.map((o, i) =>
      h("button.option", { onclick: () => pick(i) }, h("span.key", {}, i + 1), h("span.rich", {}, o)))) : null;
    body.replaceChildren(card, opts || umlautBar(() => lastFocus || inputs[0]));
    body.scrollTop = 0;

    if (inputs.length) {
      foot.replaceChildren(h("div.row", {},
        h("button.btn.ghost", { onclick: () => { inputs.forEach((x) => (x.value = "")); check(); } }, "Не знаю"),
        h("button.btn.primary.big", { onclick: check }, "Перевірити")));
      setTimeout(() => inputs[0].focus(), 60);
    } else {
      foot.replaceChildren();
    }

    // keyboard for the choice: 1-4, arrows + Enter
    let focusOpt = -1;
    keyHandler = (e) => {
      if (done) { if (e.key === "Enter") { e.preventDefault(); next(); } return; }
      if (!opts) return;
      const btns = [...opts.children];
      const k = Number(e.key);
      if (k >= 1 && k <= btns.length) { pick(k - 1); return; }
      if (["ArrowDown", "ArrowRight", "ArrowUp", "ArrowLeft"].includes(e.key)) {
        e.preventDefault();
        const d = e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : -1;
        focusOpt = focusOpt < 0 ? (d > 0 ? 0 : btns.length - 1) : (focusOpt + d + btns.length) % btns.length;
        btns.forEach((b, i) => b.classList.toggle("focus", i === focusOpt));
      } else if (e.key === "Enter" && focusOpt >= 0) { e.preventDefault(); pick(focusOpt); }
    };

    function pick(i) {
      if (done) return;
      chosen = i;
      const ok = i === ex.choice.right;
      [...opts.children].forEach((b, j) => {
        b.disabled = true;
        b.classList.remove("focus");
        b.classList.toggle("correct", j === ex.choice.right);
        b.classList.toggle("wrong", j === i && !ok);
        if (j !== i && j !== ex.choice.right) b.classList.add("dim");
      });
      blank.textContent = ex.choice.options[i];
      blank.classList.add(ok ? "ok" : "bad");
      result(ok, false);
    }

    function check() {
      if (done) return;
      const typed = inputs.map((x) => x.value);
      let ok = true;
      ex.parts.forEach((p) => {
        if (typeof p === "string" || p.choice) return;
        const inp = inputs[p.gap];
        const good = gapOk(inp.value, p.answers);
        ok = ok && good;
        inp.readOnly = true;
        inp.classList.add(good ? "ok" : "bad");
      });
      result(ok, true, typed);
    }

    function result(ok, typedMode, typed) {
      done = true;
      vibrate(ok ? 10 : 40);
      if (!first.has(ex)) first.set(ex, ok);
      if (!ok && !q.retry) queue.push({ ex, retry: true });
      drawProgress();
      const fb = h("div.feedback" + (ok ? ".ok" : ".bad"), {},
        ok ? h("div", {}, "Правильно!") : h("div.lbl", {}, "Правильно так:"),
        ok && !ex.note ? null : h("div.g-fb-sentence", {}, solved(ex, typed)),
        ex.note ? h("div.g-note", {}, ex.note) : null);
      body.append(fb);
      setTimeout(() => fb.scrollIntoView({ behavior: "smooth", block: "nearest" }), 30);
      const btns = [];
      if (!ok && typedMode && typed.some((x) => x.trim())) {
        btns.push(h("button.btn.outline", {
          onclick: () => {
            // "I was right": count it, drop the retry
            if (!q.retry) { first.set(ex, true); queue.pop(); }
            next();
          },
        }, "Я відповів правильно"));
      }
      btns.push(h("button.btn.primary.big", { onclick: next }, "Далі"));
      foot.replaceChildren(h("div.row", {}, ...btns));
      if (typedMode) inputs[inputs.length - 1]?.focus();
    }
  }

  function finish() {
    keyHandler = null;
    const right = [...first.values()].filter(Boolean).length;
    const total = items.length;
    const pct = Math.round((right / total) * 100);
    const prevBest = isMix ? 0 : gstats()[id]?.best || 0;
    const st = isMix ? null : recordRun(id, right, total);
    const firstMastered = st && st.best >= 90 && prevBest < 90;
    bar.firstChild.style.width = "100%";
    counter.textContent = "";
    const missed = items.filter((ex) => !first.get(ex));
    body.replaceChildren(h("div.summary", {},
      h("div.g-score", { style: { "--p": pct / 100 } }, h("b", {}, `${pct}%`)),
      h("h2", {}, firstMastered ? "Тему засвоєно!" : pct >= 90 ? "Чудово!" : pct >= 60 ? "Непогано" : "Варто повторити правило"),
      h("p.muted", { style: { margin: 0 } }, `${right} з ${total} правильно з першої спроби`
        + (st ? ` · найкраще: ${st.best}%` : "")),
      missed.length ? h("div.g-missed", {},
        h("div.section-title", {}, "Помилки"),
        h("ul", {}, missed.map((ex) => h("li", {}, solved(ex), ex.note ? h("small", {}, ex.note) : null)))) : null,
    ));
    foot.replaceChildren(h("div.stack", {},
      h("button.btn.primary.big.wide", { onclick: () => go(location.hash, { replace: true }) }, "Ще 10 вправ"),
      h("button.btn.ghost.wide", { onclick: () => go(home, { replace: true }) }, isMix ? "До граматики" : "До правила")));
    if (pct >= 90) confetti(document.body);
  }

  const onKey = (e) => {
    if (e.target.closest?.("input")) return;
    if (e.key === "Enter" && e.target.closest?.("button")) return;  // the button's own click
    keyHandler?.(e);
  };
  document.addEventListener("keydown", onKey);
  next();
  return () => document.removeEventListener("keydown", onKey);
}
