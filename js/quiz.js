// Question widgets shared by Learn and Test.

import { h, rich, checkTyped } from "./util.js";
import { distractors } from "./cards.js";

const KEYS = ["1", "2", "3", "4"];

/** Multiple choice. onAnswer(correct:boolean) fires once. */
export function multipleChoice(item, pool, { onAnswer, reveal = true, nOptions = 4 } = {}) {
  const opts = [item, ...distractors(item, pool, nOptions - 1)].sort(() => Math.random() - 0.5);
  let answered = false;
  const box = h("div.options");
  const buttons = opts.map((o, i) => {
    const b = h("button.option", {
      onclick: () => {
        if (answered) return;
        answered = true;
        const ok = o === item;
        if (reveal) {
          buttons.forEach((bb, j) => {
            if (opts[j] === item) bb.classList.add("correct");
            else if (bb === b) bb.classList.add("wrong");
            else bb.classList.add("dim");
          });
        } else {
          b.classList.add("picked");
        }
        onAnswer?.(ok, o);
      },
    }, h("span.key", {}, i + 1), rich(o.answer));
    return b;
  });
  box.append(...buttons);
  box.pick = (k) => buttons[KEYS.indexOf(k)]?.click();
  // keyboard: arrows move a highlight, Enter picks it
  let focus = -1;
  box.move = (d) => {
    if (answered || !buttons.length) return;
    focus = focus < 0 ? (d > 0 ? 0 : buttons.length - 1) : (focus + d + buttons.length) % buttons.length;
    buttons.forEach((b, i) => b.classList.toggle("focus", i === focus));
    buttons[focus].scrollIntoView({ block: "nearest" });
  };
  box.choose = () => {
    if (focus < 0) return false;
    buttons[focus].classList.remove("focus");
    buttons[focus].click();
    return true;
  };
  return box;
}

/** Typed answer. onAnswer(result: "exact"|"wrong", typed) */
export function typedAnswer(item, { onAnswer, autofocus = true } = {}) {
  const input = h("input", { type: "text", autocomplete: "off", autocapitalize: "off", spellcheck: false, enterkeyhint: "done", placeholder: "Введіть відповідь" });
  const wrap = h("div.typed", {}, input);
  let answered = false;
  const submit = () => {
    if (answered) return;
    answered = true;
    input.blur();
    const res = checkTyped(input.value, item.answerText);
    wrap.classList.add(res === "wrong" ? "wrong" : "correct");
    input.readOnly = true;
    go.disabled = true;
    dontKnow.hidden = true;
    onAnswer?.(res, input.value);
  };
  const go = h("button.btn.primary", { onclick: submit }, "OK");
  wrap.append(go);
  input.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); e.stopPropagation(); submit(); } });
  const dontKnow = h("button.btn.ghost", { style: { marginTop: "6px", alignSelf: "flex-start" }, onclick: () => { input.value = ""; submit(); } }, "Не знаю");
  const box = h("div.stack", { style: { gap: "4px" } }, wrap, dontKnow);
  if (autofocus) setTimeout(() => input.focus(), 250);
  box.input = input;
  box.disable = () => { answered = true; input.readOnly = true; go.disabled = true; dontKnow.hidden = true; };
  return box;
}

export function promptCard(item, label, extra) {
  const p = rich(item.prompt, "q-prompt");
  if ((p.textContent || "").length > 120) p.classList.add("long");
  return h("div.q-card", {}, h("div.q-label", {}, h("span", {}, label), extra || null), p);
}
