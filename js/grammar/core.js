// Grammar exercises: parsing the compact exercise notation, checking answers,
// the theory mini-markup, generated drills and progress.
//
// Exercise notation (one string per exercise):
//   {bin}            a gap to type; {a/b} accepts either
//   [der|die*|das]   a choice; * marks the right option (one per exercise)
//   ... // note      an explanation shown after answering
// Text in (round brackets) right after a gap is the usual textbook hint.

import { S, save } from "../store.js";
import { h, esc, shuffle } from "../util.js";
import { LEVELS, TOPICS } from "./data.js";
import { GENERATORS } from "./gen.js";

export { LEVELS, TOPICS };
export const topic = (id) => TOPICS.find((t) => t.id === id);
export const levelTopics = (lv) => TOPICS.filter((t) => t.level === lv);

/** "Ich {bin} (sein) müde. // пояснення" -> {parts, gaps, choice, note, src} */
export function parse(src) {
  let text = src;
  let note = "";
  const ni = text.indexOf(" // ");
  if (ni >= 0) { note = text.slice(ni + 4).trim(); text = text.slice(0, ni); }
  const parts = [];
  const gaps = [];
  let choice = null;
  const re = /\{([^}]+)\}|\[([^\]]+)\]/g;
  let last = 0;
  let m;
  while ((m = re.exec(text))) {
    if (m.index > last) parts.push(text.slice(last, m.index));
    if (m[1] !== undefined) {
      const answers = m[1].split("/").map((x) => x.trim());
      gaps.push(answers);
      parts.push({ gap: gaps.length - 1, answers });
    } else {
      const raw = m[2].split("|").map((x) => x.trim());
      const right = raw.findIndex((x) => x.endsWith("*"));
      choice = { options: raw.map((x) => x.replace(/\*$/, "")), right: Math.max(0, right) };
      parts.push({ choice: true });
    }
    last = re.lastIndex;
  }
  if (last < text.length) parts.push(text.slice(last));
  return { parts, gaps, choice, note, src };
}

/** Strict comparison: spaces, quotes and final punctuation don't matter, the
 *  case of the very first letter doesn't either; everything else does. */
export function norm(s) {
  let t = String(s ?? "").normalize("NFC")
    .replace(/[\u2018\u2019\u02bc`´]/g, "'")
    .replace(/[\u201c\u201d\u201e]/g, '"')
    .replace(/\s+/g, " ")
    .replace(/\s*([,.!?;:])/g, "$1")
    .trim()
    .replace(/[.!?]+$/, "")
    .trim();
  return t.charAt(0).toLowerCase() + t.slice(1);
}

export const gapOk = (typed, answers) => answers.some((a) => norm(a) === norm(typed));

// ---------------------------------------------------------------- theory

const inline = (s) => esc(s)
  .replace(/\*\*(.+?)\*\*/g, "<b>$1</b>")
  .replace(/`(.+?)`/g, '<span class="de">$1</span>')
  .replace(/~(der|die|das)~/g, '<span class="g-$1">$1</span>');

/** Tiny markup: blank-line blocks; "|a|b" rows make a table (first row is
 *  the header); "- x" lines make a list; "> x" is a tip; **bold**, `German`. */
export function theoryHtml(src) {
  // group consecutive lines of the same kind: table rows, list items, tips, text
  const kind = (l) => (!l ? "gap" : l.startsWith("|") ? "table" : l.startsWith("- ") ? "list" : l.startsWith("> ") ? "tip" : "text");
  const groups = [];
  for (const raw of src.trim().split("\n")) {
    const l = raw.trim();
    const k = kind(l);
    const g = groups[groups.length - 1];
    if (g && g.k === k && k !== "gap") g.lines.push(l);
    else groups.push({ k, lines: [l] });
  }
  return groups.map(({ k, lines }) => {
    if (k === "table") {
      const rows = lines.map((l) => l.replace(/^\||\|$/g, "").split("|").map((c) => inline(c.trim())));
      const [head, ...rest] = rows;
      return `<div class="g-table"><table><thead><tr>${head.map((c) => `<th>${c}</th>`).join("")}</tr></thead><tbody>${
        rest.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
    }
    if (k === "list") return `<ul>${lines.map((l) => `<li>${inline(l.slice(2))}</li>`).join("")}</ul>`;
    if (k === "tip") return `<p class="g-tip">${inline(lines.map((l) => l.slice(2)).join(" "))}</p>`;
    if (k === "text") return `<p>${inline(lines.join(" "))}</p>`;
    return "";
  }).join("");
}

// ---------------------------------------------------------------- pools

/** All exercise strings of a topic: hand-written plus generated ones. */
export function topicPool(t) {
  const out = [...(t.ex || [])];
  for (const g of t.gen || []) {
    const [name, arg] = g.split(":");
    const fn = GENERATORS[name];
    if (fn) out.push(...fn(arg));
  }
  return out;
}

/** n exercises for one practice run; hand-written ones come first in the mix
 *  so a topic with a generator still shows its real sentences. */
export function pickSet(ids, n = 10) {
  const topics = ids.map(topic).filter(Boolean);
  if (topics.length === 1) {
    const t = topics[0];
    const hand = shuffle(t.ex || []);
    const gen = shuffle(topicPool(t).slice((t.ex || []).length));
    const handN = gen.length ? Math.min(hand.length, Math.ceil(n * 0.6)) : n;
    return shuffle([...hand.slice(0, handN), ...gen.slice(0, n - Math.min(handN, hand.length))])
      .slice(0, n).map((src) => ({ ...parse(src), topic: t.id }));
  }
  // mix: spread across topics
  const per = shuffle(topics).map((t) => shuffle(topicPool(t)).map((src) => ({ ...parse(src), topic: t.id })));
  const out = [];
  for (let i = 0; out.length < n && per.some((p) => p.length); i = (i + 1) % per.length) {
    const p = per[i];
    if (p.length) out.push(p.shift());
  }
  return out;
}

// ---------------------------------------------------------------- progress

export function gstats() {
  if (!S.stats.grammar) S.stats.grammar = {};
  return S.stats.grammar;
}

export function recordRun(topicId, right, total) {
  const g = gstats();
  const pct = total ? Math.round((right / total) * 100) : 0;
  const st = g[topicId] || { best: 0, runs: 0 };
  st.best = Math.max(st.best, pct);
  st.last = pct;
  st.runs++;
  st.at = Date.now();
  g[topicId] = st;
  save("stats");
  return st;
}

export const mastered = (id) => (gstats()[id]?.best || 0) >= 90;

export function levelProgress(lv) {
  const ts = levelTopics(lv);
  return { done: ts.filter((t) => mastered(t.id)).length, total: ts.length };
}

/** Small "ä ö ü ß" row that types into the last focused field. */
export function umlautBar(getInput) {
  return h("div.uml", {}, ["ä", "ö", "ü", "ß", "Ä", "Ö", "Ü"].map((ch) => h("button", {
    type: "button", tabindex: -1,
    onmousedown: (e) => e.preventDefault(),
    onclick: () => {
      const el = getInput();
      if (!el || el.readOnly) return;
      const a = el.selectionStart ?? el.value.length;
      const b = el.selectionEnd ?? a;
      el.value = el.value.slice(0, a) + ch + el.value.slice(b);
      el.setSelectionRange(a + 1, a + 1);
      el.focus();
      el.dispatchEvent(new Event("input"));
    },
  }, ch)));
}
