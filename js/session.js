// Study sets for every mode.
//
//  ?n=10   a "portion": a few cards from today's queue. Each
//          card's first result in any mode is recorded as an answer
//          (Good if right, Again if wrong), which reschedules it.
//  ?f=10   free practice on the weakest cards. Does not touch the schedule.
//  (none)  free practice on the whole deck.

import { S, IX, deckTree, addEvent, removeEvent, releaseEvents } from "./store.js";
import { syncNow } from "./net.js";
import { h, plural, rich } from "./util.js";
import { reviewQueue, practiceItems, dueCounts, learnLevels, fullSide } from "./cards.js";
import { go } from "./main.js";

export const SIZES = [5, 10, 20];
export const DEFAULT_SIZE = 10;
const MODE_KEYS = ["review", "learn", "cards", "match", "blitz", "blaster", "test"];

/** The size and mode last chosen for portions. */
export function portionPrefs() {
  const p = S.settings.portion || {};
  return { size: p.size ?? DEFAULT_SIZE, mode: MODE_KEYS.includes(p.mode) ? p.mode : "learn" };
}

export const portionUrl = (did, prefs = portionPrefs()) => `#/deck/${did}/${prefs.mode}?n=${prefs.size}`;

// ---------------------------------------------------------------- picking a portion

/**
 * The next portion from today's queue:
 *  1. learning cards that are due now (they should come back soonest),
 *  2. reviews and new cards mixed: about 40% new, 30% when the review
 *     backlog is big, so old cards don't pile up,
 *  3. if that is still short, learning cards that are due a bit later
 * Most overdue first.
 */
export function batchPlan(did, size) {
  const now = Date.now();
  const ready = [], later = [], reviews = [], fresh = [];
  for (const q of reviewQueue(did)) {
    if (q.kind === 0) fresh.push(q);
    else if (q.kind === 2) reviews.push(q);
    else (q.dueAt && q.dueAt > now + 60_000 ? later : ready).push(q);
  }
  if (!size || size === Infinity) {
    later.sort((a, b) => a.dueAt - b.dueAt);
    return [...ready, ...mix(reviews, fresh, reviews.length + fresh.length), ...later];
  }
  const out = ready.slice(0, size);
  out.push(...mix(reviews, fresh, size - out.length));
  if (out.length < size) {
    later.sort((a, b) => a.dueAt - b.dueAt);
    out.push(...later.slice(0, size - out.length));
  }
  return out;
}

/** n cards: reviews and new ones interleaved . */
function mix(reviews, fresh, n) {
  if (n <= 0) return [];
  const share = reviews.length > 50 ? 0.3 : 0.4;
  let nNew = Math.min(fresh.length, Math.round(n * share));
  const nRev = Math.min(reviews.length, n - nNew);
  nNew = Math.min(fresh.length, n - nRev);
  const r = reviews.slice(0, nRev), f = fresh.slice(0, nNew);
  // spread new cards evenly between reviews
  const out = [];
  const step = f.length ? (r.length + f.length) / f.length : Infinity;
  let next = step / 2;
  for (let i = 0, ri = 0, fi = 0; i < r.length + f.length; i++) {
    if (fi < f.length && (i >= next || ri >= r.length)) { out.push(f[fi++]); next += step; }
    else out.push(r[ri++]);
  }
  return out;
}

/** What the next portion would contain, for the deck page. */
export function batchPreview(did, size) {
  const plan = batchPlan(did, size);
  const c = { new: 0, learn: 0, review: 0, total: plan.length };
  for (const q of plan) c[q.kind === 0 ? "new" : q.kind === 2 ? "review" : "learn"]++;
  return c;
}

// ---------------------------------------------------------------- items

/** A card as a question: exactly the side of the card. */
export function cardItem(c) {
  return {
    id: c.id, card: c,
    prompt: c.qs ?? c.q, answer: c.ds ?? c.d,        // the word itself
    promptFull: fullSide(c.qs, c.qx, c.q),             // with example sentences etc.
    answerFull: fullSide(c.ds, c.dx, c.d),
    promptText: c.tp, answerText: c.dp,
  };
}

/** Cards of the deck to borrow wrong answers from. */
function cardPool(did) {
  const decks = deckTree(did);
  return S.snap.cards.filter((c) => decks.has(c.did) && c.queue !== -1).map(cardItem);
}

/**
 * The weakest cards for free practice: ones you fail (lapses), short
 * intervals, cards still learning, and what practice modes haven't marked as
 * learned yet. A little randomness keeps sets from repeating exactly.
 */
export function weakest(did, n) {
  const items = practiceItems(did);
  const levels = learnLevels(did);
  const score = (it) => {
    const c = it.card;
    let s = Math.random() * 0.6;
    if (c.type === 0) s += 1.2;                  // never studied
    else {
      s += 2 / (1 + (c.ivl || 0) / 3);           // short interval = shaky
      s += Math.min(c.lapses || 0, 6) * 0.35;    // forgotten before
      if (c.type === 1 || c.type === 3) s += 1;  // currently learning
    }
    s -= (levels[it.id] || 0) * 0.5;             // already drilled in Learn
    return s;
  };
  return items.map((it) => [score(it), it]).sort((a, b) => b[0] - a[0]).slice(0, n).map((x) => x[1]);
}

const sizeOf = (v) => (v === "all" ? Infinity : Math.max(1, parseInt(v, 10) || DEFAULT_SIZE));

/**
 * What a mode should study, from the route's query.
 * Returns { items, pool, session, limited, label }.
 */
export function studySet(did, query) {
  if (query?.has("n")) {
    const plan = batchPlan(did, sizeOf(query.get("n")));
    const session = new Session(did, plan, query);
    const pool = cardPool(did);
    return { items: session.items, pool: pool.length >= 4 ? pool : session.items, session, limited: true, label: "Порція" };
  }
  if (query?.has("f")) {
    const items = weakest(did, sizeOf(query.get("f")));
    return { items, pool: practiceItems(did), session: null, limited: true, label: "Тренування" };
  }
  const items = practiceItems(did);
  return { items, pool: items, session: null, limited: false, label: "Тренування" };
}

// ---------------------------------------------------------------- recording answers

/** Record an answer. Returns { uid, done }: done = the card is finished for today. */
export function answerCard(cardId, ease, ms, hold = false) {
  const next = IX.cards.get(cardId).next()[ease - 1];
  const e = addEvent({ k: "a", c: cardId, e: ease, m: Math.max(0, Math.min(Math.round(ms) || 0, 60_000)), ...(hold ? { hold: true } : {}) });
  return { uid: e.u, done: next.type === 2 };
}

export class Session {
  constructor(did, plan, query) {
    this.did = did;
    this.query = query;
    this.plan = plan;
    this.items = plan.map((q) => ({ ...cardItem(IX.cards.get(q.id)), q }));
    this.results = new Map(); // card id -> { ok, uid }
    this.last = Date.now();
    this.sent = 0;
  }

  /** First result per card counts; later attempts in the same session don't. */
  record(item, ok, ease = ok ? 3 : 1) {
    if (!item?.q || this.results.has(item.id)) return;
    const now = Date.now();
    const { uid } = answerCard(item.id, ease, now - this.last, true);
    this.last = now;
    this.results.set(item.id, { ok, uid });
    // Uploaded when the portion ends (or the app is hidden), so a result can
    // still be changed until then (undo, plural check).
  }

  /** Take a result back (undo, "I was right"). */
  unrecord(item) {
    const r = this.results.get(item?.id);
    if (r) { removeEvent(r.uid); this.results.delete(item.id); }
    return true;
  }

  /** Change a result to "right" if it can still be changed. */
  correct(item) {
    if (this.results.get(item.id)?.ok) return;
    if (this.unrecord(item)) this.record(item, true);
  }

  /** Change a result to "wrong" (e.g. the plural was wrong) if still possible. */
  downgrade(item) {
    const r = this.results.get(item.id);
    if (r && !r.ok && r.uid) return;
    if (this.unrecord(item)) this.record(item, false);
  }

  has(item) { return this.results.has(item.id); }
  get good() { let n = 0; for (const r of this.results.values()) if (r.ok) n++; return n; }
  get again() { return this.results.size - this.good; }

  /** Portion done: release its answers and upload them. */
  finish() {
    releaseEvents(new Set([...this.results.values()].map((r) => r.uid)));
    syncNow().catch(() => {});
  }
}

// ---------------------------------------------------------------- shared UI

/** Same mode, next portion (or a new free set). */
export function again(did, mode, query) {
  const q = query?.toString();
  go(`#/deck/${did}/${mode}` + (q ? "?" + q : ""), { replace: true });
}

/**
 * Summary block for the end of a portion: what was counted, the
 * cards with ✓/↻, and how much is still waiting today.
 */
export function sessionSummary(session, { title, emoji = "🎯", extra } = {}) {
  session.finish();
  const left = dueCounts(session.did);
  const leftN = left.new + left.learn + left.review;
  const rows = session.items.map((it) => {
    const r = session.results.get(it.id);
    const ok = r?.ok;
    return h("li", {},
      h("span.mark", { style: { background: r ? (ok ? "var(--good)" : "var(--again)") : "var(--faint)" } }, r ? (ok ? "✓" : "↻") : "–"),
      h("div", { style: { flex: 1, minWidth: 0 } }, rich(it.prompt)),
      h("div.muted", { style: { flex: 1, minWidth: 0, fontSize: "14px" } }, rich(it.answer)),
    );
  });
  return h("div.summary", {},
    h("div", { style: { fontSize: "58px" } }, emoji),
    h("h2", {}, title || "Порцію пройдено!"),
    extra || null,
    h("div.anki-note", {},
      h("b", {}, `Зараховано: ${session.results.size}`),
      h("span", {}, `✓ ${session.good} добре · ↻ ${session.again} знову`),
      h("small", {}, session.again
        ? "Картки з ↻ повернуться за кілька хвилин."
        : "Наступну дату для кожної картки вже пораховано."),
    ),
    h("p.muted", { style: { margin: 0, fontSize: "14px" } },
      leftN ? `На сьогодні ще чекає ${plural(leftN, "картка", "картки", "карток")}.` : "На сьогодні все повторено 🎉"),
    h("ul.round-list", {}, rows),
  );
}

/** Footer buttons after a portion. */
export function sessionFoot(session, mode) {
  const left = dueCounts(session.did);
  const leftN = left.new + left.learn + left.review;
  return h("div.stack", {},
    leftN ? h("button.btn.primary.big.wide", { onclick: () => again(session.did, mode, session.query) }, "Наступна порція") : null,
    h("button.btn" + (leftN ? ".ghost" : ".primary.big") + ".wide", { onclick: () => go(`#/deck/${session.did}`, { replace: true }) }, "До колоди"),
  );
}

/** Small badge for the top bar: "Порція · 3/10" or nothing. */
export function sessionBadge(session) {
  if (!session) return null;
  const el = h("span.session-badge");
  el.update = () => { el.textContent = `${session.results.size}/${session.items.length}`; };
  el.update();
  return el;
}


/** Shown when a portion has nothing in it. */
export function nothingDue(did, session) {
  return h("div.summary", { style: { paddingTop: "50px" } },
    h("div", { style: { fontSize: "60px" } }, "🎉"),
    h("h2", {}, session ? "На зараз усе повторено" : "Тут поки немає карток"),
    h("p.muted", {}, session ? "На сьогодні карток більше немає. Можна потренуватися вільно, це не змінює розклад." : "Додайте першу картку на сторінці колоди."),
    h("button.btn.primary.big", { style: { minWidth: "220px" }, onclick: () => go(`#/deck/${did}`, { replace: true }) }, "До колоди"),
  );
}
