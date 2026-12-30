// Turning the cards into things to study.

import { S, IX, deckTree, deckStats } from "./store.js";
import { h, safeHtml, shuffle } from "./util.js";
import * as audio from "./audio.js";
import { resolveMedia } from "./media.js";

// ---------------------------------------------------------------- practice items

/**
 * Items for practice modes: one per note (reverse cards would be duplicates),
 * but every cloze card is its own fact. Suspended cards are skipped.
 */
export function practiceItems(did) {
  const decks = deckTree(did);
  const cloze = new Set(S.snap.cloze_mids || []);
  const byNote = new Map();
  const out = [];
  for (const c of S.snap.cards) {
    if (!decks.has(c.did) || c.queue === -1) continue;
    if (cloze.has(c.mid)) { out.push(c); continue; }
    const prev = byNote.get(c.nid);
    if (!prev || c.ord < prev.ord) byNote.set(c.nid, c);
  }
  out.push(...byNote.values());
  out.sort((a, b) => a.nid - b.nid || a.ord - b.ord);
  const reverse = direction(did) === "term";
  return out.map((c) => ({
    id: c.id,
    card: c,
    // what is shown / what must be recalled
    // short = the word itself; full = the whole card side (example sentences…)
    prompt: reverse ? c.ds ?? c.d : c.qs ?? c.q,
    answer: reverse ? c.qs ?? c.q : c.ds ?? c.d,
    promptFull: reverse ? fullSide(c.ds, c.dx, c.d) : fullSide(c.qs, c.qx, c.q),
    answerFull: reverse ? fullSide(c.qs, c.qx, c.q) : fullSide(c.ds, c.dx, c.d),
    promptText: reverse ? c.dp : c.tp,
    answerText: reverse ? c.tp : c.dp,
  }));
}

export const direction = (did) => S.settings.dir?.[did] || "def";

/** The word (with its plural) and, below it, example sentences. */
export function fullSide(short, extra, fallback) {
  if (short == null) return fallback;
  return extra ? `${short}<div class="ex-block">${extra}</div>` : short;
}

export function cardCount(did) {
  const decks = deckTree(did);
  let n = 0;
  for (const c of S.snap.cards) if (decks.has(c.did) && c.queue !== -1) n++;
  return n;
}

/** Can this answer reasonably be typed? */
export function typeable(item) {
  const t = item.answerText;
  return t.length > 0 && t.length <= 60 && !/<img/i.test(item.answer);
}

/** n wrong options for item, preferring similar length, unique texts */
export function distractors(item, pool, n = 3) {
  const seen = new Set([item.answerText.trim().toLowerCase()]);
  const cands = [];
  for (const o of shuffle(pool)) {
    const key = o.answerText.trim().toLowerCase();
    if (o.id === item.id || seen.has(key)) continue;
    seen.add(key);
    cands.push(o);
  }
  const len = item.answerText.length;
  // same note type and card side first, so answers look alike
  const kind = (o) => (o.card && item.card && o.card.mid === item.card.mid && o.card.ord === item.card.ord ? 0 : 1000);
  const cost = (o) => kind(o) + Math.abs(o.answerText.length - len);
  cands.sort((a, b) => cost(a) - cost(b));
  return shuffle(cands.slice(0, Math.max(n * 2, n))).slice(0, n);
}

// ---------------------------------------------------------------- today's queue

/** Today's cards for a deck and its subdecks: [{id, kind 0 new|1 learning|2 review, dueAt}] */
export function reviewQueue(did) {
  const top = IX.decks.get(did);
  const limits = (id) => {
    const d = IX.decks.get(id) || top;
    return { new: d.new_limit ?? 5, review: d.review_limit ?? 50 };
  };
  return S.model.queue(deckTree(did), limits);
}

export function dueCounts(did) {
  const q = reviewQueue(did);
  const c = { new: 0, learn: 0, review: 0 };
  for (const x of q) {
    if (x.kind === 0) c.new++;
    else if (x.kind === 2) c.review++;
    else c.learn++;
  }
  return c;
}

// ---------------------------------------------------------------- card frame (classic review)

/** Render Anki card HTML+CSS in an isolated iframe that grows to its content. */
export function cardFrame(html, card, { onTap, autoplay } = {}) {
  const css = card._t.css || "";
  const iframe = h("iframe.card-frame", { title: "card" });
  iframe.srcdoc = `<!DOCTYPE html><html><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light dark">
<style>
:root{color-scheme:light dark}
html{-webkit-text-size-adjust:100%;background:transparent}
body{margin:0;padding:28px 20px 40px;min-height:100vh;box-sizing:border-box;word-wrap:break-word}
img,video{max-width:100%;height:auto}
hr#answer{border:0;border-top:1px solid #8884;margin:22px 0}
.av-btn{display:inline-grid;place-items:center;width:42px;height:42px;margin:4px;border-radius:50%;
  border:0;background:#19c39c;color:#fff;font-size:15px;vertical-align:middle;cursor:pointer}
body.ankivan-dark{background:transparent !important;color:var(--ink,#eef1f6) !important}
body.ankivan-light{background:transparent !important}
body.ankivan-dark a{color:#7fb4ff}
</style>
<style>${css}</style></head>
<body class="card card${card.ord + 1}">${resolveMedia(html)}</body></html>`;
  iframe.addEventListener("load", () => {
    const doc = iframe.contentDocument;
    if (!doc) return;
    const dark = matchMedia("(prefers-color-scheme: dark)").matches;
    const bg = doc.defaultView.getComputedStyle(doc.body).backgroundColor;
    // Cards using Anki's default black-on-white style follow our theme.
    if (bg === "rgb(255, 255, 255)" || bg === "rgba(0, 0, 0, 0)") {
      if (dark) {
        doc.body.classList.add("ankivan-dark", "nightMode", "night_mode");
        doc.body.style.setProperty("--ink", getComputedStyle(document.body).color);
      } else {
        doc.body.classList.add("ankivan-light");
      }
    }
    // match the app background so there is no white box in dark mode
    doc.documentElement.style.background = getComputedStyle(document.body).backgroundColor;
    const fit = () => {
      const min = iframe.parentElement?.clientHeight || 0;
      iframe.style.height = Math.max(doc.documentElement.scrollHeight, min) + "px";
    };
    fit();
    new ResizeObserver(fit).observe(doc.body);
    doc.querySelectorAll("img").forEach((img) => img.addEventListener("load", fit));
    doc.addEventListener("click", (e) => {
      const b = e.target.closest(".av-btn");
      if (b) {
        e.stopPropagation();
        audio.play([audio.itemOf(b)]);
        return;
      }
      if (!e.target.closest("a,video,input,textarea,select,button,details,summary")) onTap?.();
    });
    if (autoplay) audio.play(audio.itemsIn(doc));
  });
  return iframe;
}

// ---------------------------------------------------------------- learn progress

export function learnLevels(did) {
  const st = deckStats(did);
  st.learn ||= {};
  return st.learn;
}

export { safeHtml };

// ---------------------------------------------------------------- streak / activity

const HEAT = 105; // 15 weeks

/** Streak and answers per day, including the history moved from Anki. */
export function activity() {
  const days = S.model.heat(), today = S.model.today();
  const heat = Array.from({ length: HEAT }, (_, i) => days.get(today - i) || 0);
  let streak = 0;
  for (let d = heat[0] ? today : today - 1; days.get(d); d--) streak++;
  let best = 0, run = 0, prev = null;
  for (const d of [...days.keys()].sort((a, b) => a - b)) {
    run = d === prev + 1 ? run + 1 : 1;
    best = Math.max(best, run);
    prev = d;
  }
  return { streak, best: Math.max(best, streak), today: heat[0], active: heat[0] > 0, heat };
}
