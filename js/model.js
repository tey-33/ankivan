// The whole study state is computed: base.json (what was moved from Anki) plus
// an append-only list of events (answers, card edits). Every device replays the
// same events and so arrives at the same schedule. Pure: also tested in node.
//
// Events: { u: unique id, t: ms, k: kind, ... }
//   a  answer        c card, e 1..4, m ms taken
//   n  save a note   id, did, mid, f fields
//   dn delete a note id
//   s  pause a note  id, v 1|0
//   d  save a deck   id, name, parent, new_limit, review_limit
//   dd delete a deck id (with its cards)
//   x  take back     r = u of the event it cancels

import { renderCard, mediaIn } from "./render.js";
import { nextStates, intervalLabel, seeded, DEFAULTS } from "./fsrs.js";

const CSS = ".card{font-family:-apple-system,system-ui,arial;font-size:22px;text-align:center;color:black;background-color:white}img,video{max-width:100%;border-radius:12px}";
const HR = "{{FrontSide}}\n\n<hr id=answer>\n\n";
export const BUILTIN = [
  { id: 1, name: "Проста", css: CSS, fields: ["Front", "Back"], tmpls: [{ name: "1", q: "{{Front}}", a: HR + "{{Back}}" }] },
  { id: 2, name: "У два боки", css: CSS, fields: ["Front", "Back"], tmpls: [
    { name: "1", q: "{{Front}}", a: HR + "{{Back}}" }, { name: "2", q: "{{Back}}", a: HR + "{{Front}}" }] },
];

export const LEARN_AHEAD = 20 * 60_000;

export class Model {
  constructor(base) {
    this.base = base;
    this.roll = base.rollover ?? 4;
    this.cfg = { ...DEFAULTS, ...(base.fsrs || {}) };
    this.types = new Map([...BUILTIN, ...base.types].map((t) => [t.id, t]));
    this.rev = 0;
    this.load([]);
  }

  // ---- days: a study day starts at 4 in the morning, like in Anki
  dayOf(ms) {
    const d = new Date(ms - this.roll * 3600_000);
    return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5;
  }
  today(now = Date.now()) { return this.dayOf(now); }

  /** Rebuild everything from a list of events. */
  load(events) {
    const seen = new Map();
    for (const e of events) if (e?.u && Number.isFinite(e.t)) seen.set(e.u, e);
    this.events = seen;
    const gone = new Set();
    for (const e of seen.values()) if (e.k === "x") gone.add(e.r);
    const list = [...seen.values()].filter((e) => e.k !== "x" && !gone.has(e.u))
      .sort((a, b) => a.t - b.t || (a.u < b.u ? -1 : 1));

    const notes = new Map(this.base.notes.map((n) => [n.id, n]));
    const decks = new Map(this.base.decks.map((d) => [d.id, d]));
    const paused = new Map();
    this.byCard = new Map();
    this.answers = [];
    for (const e of list) {
      if (e.k === "a") {
        this.answers.push(e);
        if (!this.byCard.has(e.c)) this.byCard.set(e.c, []);
        this.byCard.get(e.c).push(e);
      } else if (e.k === "n") notes.set(e.id, { id: e.id, mid: e.mid, did: e.did, f: e.f, cards: notes.get(e.id)?.cards });
      else if (e.k === "dn") notes.delete(e.id);
      else if (e.k === "s") paused.set(e.id, !!e.v);
      else if (e.k === "d") decks.set(e.id, { id: e.id, name: e.name, parent: e.parent ?? null, new_limit: e.new_limit ?? 5, review_limit: e.review_limit ?? 50 });
      else if (e.k === "dd") decks.delete(e.id);
    }
    for (const d of decks.values()) if (d.parent && !decks.has(d.parent)) decks.set(d.id, { ...d, parent: null });
    this.decks = [...decks.values()].sort((a, b) => a.name.localeCompare(b.name));
    this.notes = notes;
    this.cards = [];
    for (const n of notes.values()) {
      const type = this.types.get(n.mid);
      if (!type) continue;
      // own cards come before the big ready-made decks in the "new" queue
      const raw = n.cards || type.tmpls.map((_, ord) => ({ id: n.id + ord, ord, type: 0, due: n.id - 1e16, ivl: 0, reps: 0, lapses: 0 }));
      for (const c of raw) {
        const did = n.did ?? c.did;
        if (!decks.has(did)) continue;
        this.cards.push(new Card(this, n, type, c, did, paused.has(n.id) ? paused.get(n.id) : !!c.susp));
      }
    }
    this.index = new Map(this.cards.map((c) => [c.id, c]));
    this.rev++;
    this._use = null;
  }

  /** Many events at once: rebuild only at the end. */
  batch(fn) {
    this._batch = [];
    try { fn(); } finally {
      const b = this._batch;
      this._batch = null;
      this.load([...this.events.values(), ...b]);
    }
  }

  add(e) {
    if (this._batch) { this._batch.push(e); return; }
    if (e.k !== "a") return this.load([...this.events.values(), e]);
    if (this.events.has(e.u)) return;
    this.events.set(e.u, e);
    this.answers.push(e);
    if (!this.byCard.has(e.c)) this.byCard.set(e.c, []);
    const l = this.byCard.get(e.c);
    l.push(e);
    l.sort((a, b) => a.t - b.t || (a.u < b.u ? -1 : 1));
    this.touch(e.c);
  }

  drop(u) {
    const e = this.events.get(u);
    if (!e) return;
    this.events.delete(u);
    if (e.k !== "a") return this.load([...this.events.values()]);
    this.answers = this.answers.filter((x) => x.u !== u);
    this.byCard.set(e.c, this.byCard.get(e.c).filter((x) => x.u !== u));
    this.touch(e.c);
  }

  touch(cid) {
    const c = this.index.get(cid);
    if (c) c._st = null;
    this._use = null;
  }

  /** How much of today's limits each deck has used. */
  used(now) {
    const day = this.today(now);
    if (this._use?.day === day) return this._use.map;
    const map = new Map();
    const get = (did) => { if (!map.has(did)) map.set(did, { new: 0, rev: 0 }); return map.get(did); };
    if (day === this.base.today) for (const [did, u] of Object.entries(this.base.used_today || {})) Object.assign(get(Number(did)), { new: u.new || 0, rev: u.rev || 0 });
    const done = new Set();
    for (const e of this.answers) {
      if (this.dayOf(e.t) !== day) continue;
      const c = this.index.get(e.c);
      if (!c || done.has(e.c)) continue;
      done.add(e.c);
      void c.st;
      const kinds = c._kinds.filter((k) => this.dayOf(k.t) === day);
      if (kinds.some((k) => k.type === 0)) get(c.did).new++;
      get(c.did).rev += kinds.filter((k) => k.type === 2).length;
    }
    this._use = { day, map };
    return map;
  }

  /** Today's cards of these decks: [{id, kind 0 new|1 learning|2 review, dueAt}] */
  queue(deckIds, limits, now = Date.now()) {
    const day = this.today(now);
    const used = this.used(now);
    const learn = [], rev = new Map(), fresh = new Map();
    const put = (m, c) => { if (!m.has(c.did)) m.set(c.did, []); m.get(c.did).push(c); };
    for (const c of this.cards) {
      if (c.paused || !deckIds.has(c.did)) continue;
      const s = c.st;
      if (s.type === 0) put(fresh, c);
      else if (s.type === 2) { if (s.due <= day) put(rev, c); }
      else if (s.due <= now + LEARN_AHEAD) learn.push(c);
    }
    const reviews = [], news = [];
    const byDue = (a, b) => a.st.due - b.st.due || seeded(a.id, day) - seeded(b.id, day);
    const byPos = (a, b) => a.st.due - b.st.due || a.nid - b.nid || a.ord - b.ord;
    for (const did of deckIds) {
      const lim = limits(did), u = used.get(did) || { new: 0, rev: 0 };
      const left = Math.max(0, lim.review - u.rev - u.new);
      const r = (rev.get(did) || []).sort(byDue).slice(0, left);
      reviews.push(...r);
      news.push(...(fresh.get(did) || []).sort(byPos).slice(0, Math.max(0, Math.min(lim.new - u.new, left - r.length))));
    }
    learn.sort((a, b) => a.st.due - b.st.due);
    reviews.sort(byDue);
    const out = learn.map((c) => ({ id: c.id, kind: 1, dueAt: c.st.due }));
    // new cards spread evenly between the reviews
    const step = (reviews.length + 1) / (news.length + 1);
    let ni = 0;
    reviews.forEach((c, i) => {
      while (ni < news.length && (ni + 1) * step <= i) out.push({ id: news[ni++].id, kind: 0 });
      out.push({ id: c.id, kind: 2 });
    });
    while (ni < news.length) out.push({ id: news[ni++].id, kind: 0 });
    return out;
  }

  /** Answers per day number, from Anki and from here. */
  heat() {
    const m = new Map(Object.entries(this.base.heat || {}).map(([k, v]) => [Number(k), v]));
    for (const e of this.answers) { const d = this.dayOf(e.t); m.set(d, (m.get(d) || 0) + 1); }
    return m;
  }

  media() {
    const s = new Set();
    for (const n of this.notes.values()) for (const m of mediaIn(n.f)) s.add(m);
    return s;
  }
}

class Card {
  constructor(model, note, type, raw, did, paused) {
    this.id = raw.id; this.nid = note.id; this.ord = raw.ord; this.mid = type.id; this.did = did;
    this.paused = paused;
    // private links are non-enumerable so a card can be logged or copied safely
    for (const [k, v] of Object.entries({ _m: model, _n: note, _t: type, _raw: raw, _st: null, _r: null, _kinds: [] })) {
      Object.defineProperty(this, k, { value: v, writable: true, enumerable: false });
    }
  }
  get st() {
    if (this._st) return this._st;
    const m = this._m;
    let s = this._raw;
    this._kinds = [];
    for (const e of m.byCard.get(this.id) || []) {
      this._kinds.push({ t: e.t, type: s.type });
      const day = m.dayOf(e.t);
      s = nextStates(s, this.id, e.t, day, s.last ? m.dayOf(s.last) : day, m.cfg)[e.e - 1] || s;
    }
    return (this._st = s);
  }
  next(at = Date.now()) {
    const s = this.st, m = this._m, day = m.dayOf(at);
    return nextStates(s, this.id, at, day, s.last ? m.dayOf(s.last) : day, m.cfg);
  }
  labels(at = Date.now()) { return this.next(at).map((n) => intervalLabel(n, at)); }
  get queue() { return this.paused ? -1 : this.st.type; }
  get type() { return this.st.type; }
  get ivl() { return this.st.ivl || 0; }
  get lapses() { return this.st.lapses || 0; }
  get _c() { return (this._r ||= renderCard(this._t, this._n.f, this.ord)); }
  get q() { return this._c.q; }
  get a() { return this._c.a; }
  get d() { return this._c.d; }
  get qs() { return this._c.qs; }
  get ds() { return this._c.ds; }
  get qx() { return this._c.qx; }
  get dx() { return this._c.dx; }
  get tp() { return this._c.tp; }
  get dp() { return this._c.dp; }
}
