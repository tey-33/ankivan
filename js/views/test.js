// Test: a generated exam with true/false, multiple choice, written and
// matching questions, graded at the end.

import { S, save, deckStats } from "../store.js";
import { h, rich, shuffle, sample, checkTyped, confetti, fmtTime } from "../util.js";
import { icons } from "../icons.js";
import { typeable, distractors, dueCounts } from "../cards.js";
import { studySet, sessionFoot, nothingDue } from "../session.js";
import { promptCard } from "../quiz.js";
import { go } from "../main.js";

const TYPES = [
  ["tf", "Правда / неправда"],
  ["mc", "Вибір відповіді"],
  ["written", "Письмово"],
  ["match", "Відповідність"],
];

export default function test(root, did, query) {
  const { items, pool, session, limited } = studySet(did, query);
  const st = deckStats(did);
  const saved = st.testOpts || { count: 20, types: { tf: true, mc: true, written: true, match: true } };
  const opts = { count: saved.count, types: { ...saved.types } };
  opts.count = limited ? items.length : Math.min(Math.max(opts.count, 1), items.length);

  const body = h("div.study-body");
  const foot = h("div.study-foot");
  const title = h("div.title", {}, "Тест");
  root.classList.add("study");
  root.append(
    h("header.topbar", {},
      h("button.icon-btn", { html: icons.close, onclick: () => go(`#/deck/${did}`, { replace: true }) }),
      title,
      h("div", { style: { width: "42px" } }),
    ),
    body, foot,
  );

  // ------------------------------------------------------------ setup

  function setup() {
    title.textContent = "Налаштування тесту";
    const out = h("output", {}, opts.count);
    const step = (d) => { opts.count = Math.min(items.length, Math.max(1, opts.count + d)); out.textContent = opts.count; };
    const sw = (key) => {
      const input = h("input", { type: "checkbox", checked: !!opts.types[key], onchange: (e) => (opts.types[key] = e.target.checked) });
      return h("label.switch", {}, input, h("span"));
    };
    body.replaceChildren(h("div.test-setup", {},
      session ? h("div.anki-note", {}, h("b", {}, `Порція: ${items.length} карток`), h("span", {}, "Кожна відповідь зараховується після перевірки.")) : null,
      limited ? null : h("div.setting", {}, h("b", {}, `Питань (макс. ${items.length})`),
        h("div.stepper", {}, h("button", { onclick: () => step(-5) }, "−"), out, h("button", { onclick: () => step(5) }, "+"))),
      ...TYPES.map(([k, name]) => h("div.setting", {}, h("b", {}, name), sw(k))),
    ));
    foot.replaceChildren(h("button.btn.primary.big.wide", { onclick: start }, "Почати тест"));
  }

  function start() {
    const types = TYPES.map(([k]) => k).filter((k) => opts.types[k]);
    if (!types.length) { opts.types.mc = true; types.push("mc"); }
    st.testOpts = limited ? { ...saved, types: opts.types } : opts;
    save("stats");
    run(buildTest(types));
  }

  // ------------------------------------------------------------ generation

  function buildTest(types) {
    const chosen = sample(items, opts.count);
    const qs = [];
    let k = 0;
    const pool = chosen.slice();
    while (pool.length) {
      let t = types[k++ % types.length];
      if (t === "written" && !typeable(pool[0])) t = types.includes("mc") ? "mc" : "tf";
      if (t === "match") {
        const group = pool.splice(0, Math.min(4, pool.length));
        if (group.length < 2) { qs.push({ type: "mc", item: group[0] }); continue; }
        qs.push({ type: "match", items: group, answers: shuffle(group) });
        continue;
      }
      const item = pool.shift();
      if (t === "tf") {
        const truth = Math.random() < 0.5 || items.length < 2;
        const shown = truth ? item : distractors(item, pool, 1)[0] || item;
        qs.push({ type: "tf", item, shown, truth: shown === item });
      } else {
        qs.push({ type: t, item });
      }
    }
    // group like Quizlet-style exams: by type
    const order = { tf: 0, mc: 1, match: 2, written: 3 };
    return qs.sort((a, b) => order[a.type] - order[b.type]);
  }

  // ------------------------------------------------------------ run

  function run(qs) {
    const t0 = Date.now();
    title.textContent = "Тест";
    let n = 0;
    const blocks = qs.map((q) => {
      const numStart = n + 1;
      n += q.type === "match" ? q.items.length : 1;
      const label = q.type === "match" ? `${numStart}–${n}` : `${numStart}`;
      return render(q, label, n);
    });
    body.replaceChildren(...blocks.map((b) => b.el));
    body.scrollTop = 0;
    foot.replaceChildren(h("button.btn.primary.big.wide", {
      onclick: () => {
        const unanswered = blocks.reduce((s, b) => s + b.unanswered(), 0);
        if (unanswered && !confirm(`Без відповіді: ${unanswered}. Завершити тест?`)) return;
        grade(qs, blocks, Date.now() - t0);
      },
    }, "Перевірити"));
  }

  function render(q, label, total) {
    const el = h("div.test-q");
    if (q.type === "tf") {
      let val = null;
      const card = h("div.q-card", {},
        h("div.q-label", {}, h("span", {}, `${label}. Правда чи ні?`)),
        h("div.tf-pair", {}, rich(q.item.prompt, "q-prompt"), h("div.arrow", {}, "відповідь:"), rich(q.shown.answer)),
      );
      const bT = h("button.option", { onclick: () => pick(true) }, "✓ Правда");
      const bF = h("button.option", { onclick: () => pick(false) }, "✗ Неправда");
      const pick = (v) => { val = v; bT.classList.toggle("picked", v); bF.classList.toggle("picked", !v); };
      el.append(card, h("div.tf-row", { style: { marginTop: "10px" } }, bT, bF));
      return { el, card, unanswered: () => (val === null ? 1 : 0), score: () => [val === q.truth ? 1 : 0, 1],
        results: () => [[q.item, val === q.truth]],
        mark: () => { mark(card, val === q.truth, q.item); (q.truth ? bT : bF).classList.add("correct"); if (val !== null && val !== q.truth) (val ? bT : bF).classList.add("wrong"); } };
    }
    if (q.type === "mc") {
      const opts = shuffle([q.item, ...distractors(q.item, pool, 3)]);
      let picked = -1;
      const card = promptCard(q.item, `${label}. Оберіть відповідь`);
      const btns = opts.map((o, i) => h("button.option", {
        onclick: () => { picked = i; btns.forEach((b, j) => b.classList.toggle("picked", j === i)); },
      }, h("span.key", {}, i + 1), rich(o.answer)));
      el.append(card, h("div.options", { style: { marginTop: "10px" } }, btns));
      const ok = () => picked >= 0 && opts[picked] === q.item;
      return { el, card, unanswered: () => (picked < 0 ? 1 : 0), score: () => [ok() ? 1 : 0, 1],
        results: () => [[q.item, ok()]],
        mark: () => {
          mark(card, ok(), q.item);
          btns.forEach((b, j) => {
            b.style.pointerEvents = "none";
            if (opts[j] === q.item) b.classList.add("correct");
            else if (j === picked) b.classList.add("wrong");
          });
        } };
    }
    if (q.type === "written") {
      const card = promptCard(q.item, `${label}. Напишіть відповідь`);
      const input = h("input", { type: "text", autocomplete: "off", autocapitalize: "off", spellcheck: false, placeholder: "Ваша відповідь" });
      const wrap = h("div.typed", { style: { marginTop: "10px" } }, input);
      el.append(card, wrap);
      let res = null;
      return { el, card, unanswered: () => (input.value.trim() ? 0 : 1),
        score: () => { res = checkTyped(input.value, q.item.answerText); return [res === "wrong" ? 0 : 1, 1]; },
        results: () => [[q.item, res !== "wrong"]],
        mark: () => { input.readOnly = true; wrap.classList.add(res === "wrong" ? "wrong" : "correct"); mark(card, res !== "wrong", q.item); } };
    }
    // matching
    const letters = "ABCD";
    const chosen = new Map();
    const card = h("div.q-card.match-block", {}, h("div.q-label", {}, h("span", {}, `${label}. Зіставте`)));
    const rows = q.items.map((it) => {
      const btns = q.answers.map((a, j) => h("button", {
        onclick: () => {
          chosen.set(it, j);
          btns.forEach((b, k) => b.classList.toggle("on", k === j));
        },
      }, letters[j]));
      const row = h("div.m-prompt", {}, rich(it.prompt), h("div.letters", {}, btns));
      row.btns = btns;
      return row;
    });
    card.append(...rows, h("div.match-answers", {}, q.answers.map((a, j) => h("div", {}, h("span.key", {}, letters[j]), rich(a.answer)))));
    el.append(card);
    return { el, card, unanswered: () => q.items.length - chosen.size,
      score: () => [q.items.filter((it) => q.answers[chosen.get(it)] === it).length, q.items.length],
      results: () => q.items.map((it) => [it, q.answers[chosen.get(it)] === it]),
      mark: () => {
        const all = q.items.every((it) => q.answers[chosen.get(it)] === it);
        card.classList.add(all ? "right" : "missed");
        q.items.forEach((it, i) => rows[i].btns.forEach((b, j) => {
          b.disabled = true;
          if (q.answers[j] === it) b.classList.add("correct");
          else if (chosen.get(it) === j) b.classList.add("wrong");
        }));
      } };
  }

  function mark(card, ok, item) {
    card.classList.add(ok ? "right" : "missed");
    if (!ok) card.append(h("div.correct-answer", {}, "Правильна відповідь:", rich(item.answerFull || item.answer)));
  }

  function grade(qs, blocks, ms) {
    let got = 0, total = 0;
    for (const b of blocks) {
      const [g, t] = b.score();
      got += g; total += t;
      b.mark();
    }
    const pct = Math.round((got / total) * 100);
    const best = st.testBest || 0;
    if (pct > best) { st.testBest = pct; save("stats"); }
    const R = 56, C = 2 * Math.PI * R;
    const color = pct >= 80 ? "var(--good)" : pct >= 50 ? "var(--accent-2)" : "var(--again)";
    const score = h("div.score-card", {},
      h("div.ring", { html: `<svg viewBox="0 0 130 130" width="130" height="130"><circle cx="65" cy="65" r="${R}" stroke="var(--surface-2)" stroke-width="12" fill="none"/><circle cx="65" cy="65" r="${R}" stroke="${color}" stroke-width="12" fill="none" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - pct / 100)}"/></svg><b>${pct}%</b>` }),
      h("h2", {}, pct === 100 ? "Ідеально!" : pct >= 80 ? "Чудовий результат!" : pct >= 50 ? "Непогано, є куди рости" : "Варто ще повчити"),
      h("p.muted", {}, `${got} з ${total} правильно · ${fmtTime(ms)}` + (best && pct <= best ? ` · рекорд ${best}%` : pct > best && best ? " · новий рекорд!" : "")),
    );
    if (session) {
      for (const b of blocks) for (const [it, ok] of b.results()) session.record(it, ok);
      session.finish();
      const c = dueCounts(did);
      const left = c.new + c.learn + c.review;
      score.append(h("div.anki-note", { style: { marginTop: "12px" } },
        h("b", {}, `Зараховано: ${session.results.size}`),
        h("span", {}, `✓ ${session.good} добре · ↻ ${session.again} знову`),
        h("small", {}, left ? `На сьогодні ще чекає ${left}.` : "На сьогодні все повторено 🎉")));
    }
    body.prepend(score);
    body.scrollTop = 0;
    if (session) {
      foot.replaceChildren(sessionFoot(session, "test"));
      if (pct >= 90) confetti(document.body);
      return;
    }
    foot.replaceChildren(h("div.row", {},
      h("button.btn.outline", { onclick: setup }, "Новий тест"),
      h("button.btn.primary", { onclick: () => go(`#/deck/${did}/learn`, { replace: true }) }, "Заучування"),
    ));
    if (pct >= 90) confetti(document.body);
  }

  if (!items.length) body.replaceChildren(nothingDue(did, session));
  else setup();
}
