// Persistent state on the device (IndexedDB) and the study model built from it.

import { Model } from "./model.js";
import { uid } from "./util.js";
import { db, run, kvGet, kvSet } from "./db.js";

/** In-memory mirror of what's on disk. */
export const S = {
  snap: null,        // decks and cards the views work with
  model: null,
  files: {},         // path in the data repository -> { sha, text }
  pending: [],       // events not uploaded yet
  uploads: [],       // names of new pictures/audio not uploaded yet
  stats: {},         // practice progress: learn levels, best times, grammar
  settings: { dir: {}, shuffle: false },
};

export async function loadAll() {
  const d = await db();
  const [stats, settings, uploads, files, pending] = await Promise.all([
    kvGet("stats"), kvGet("settings"), kvGet("uploads"),
    new Promise((res, rej) => {
      const out = {};
      const r = d.transaction("files").objectStore("files").openCursor();
      r.onsuccess = () => { const c = r.result; if (c) { out[c.key] = c.value; c.continue(); } else res(out); };
      r.onerror = () => rej(r.error);
    }),
    run("pending", "readonly", (s) => s.getAll()),
  ]);
  S.stats = stats || {};
  S.settings = { ...S.settings, ...(settings || {}) };
  S.uploads = uploads || [];
  S.files = files;
  S.pending = pending || [];
  if (S.files["base.json"]) rebuild(true);
}

export const save = (key) => {
  if (key === "stats") S.stats.changed = Date.now();
  return kvSet(key, S[key]).catch((e) => console.error("save", key, e));
};

export async function putFile(path, sha, text) {
  S.files[path] = { sha, text };
  await run("files", "readwrite", (s) => s.put(S.files[path], path));
}
export async function dropFile(path) {
  delete S.files[path];
  await run("files", "readwrite", (s) => s.delete(path));
}
export async function clearDevice() {
  for (const s of ["kv", "files", "pending"]) await run(s, "readwrite", (x) => x.clear());
}

// ---------------------------------------------------------------- events

export function parseLog(text) {
  const out = [];
  for (const line of (text || "").split("\n")) {
    if (!line.trim()) continue;
    try { out.push(JSON.parse(line)); } catch { console.warn("bad log line"); }
  }
  return out;
}

const listeners = new Set();
export const onChange = (fn) => { listeners.add(fn); return () => listeners.delete(fn); };

/** Several events in one go (import). */
export function addEvents(list) {
  S.model.batch(() => list.forEach((e) => addEvent(e, true)));
  refresh();
}

/** Record something the user did. Saved at once, uploaded on the next sync. */
export function addEvent(e, quiet = false) {
  e = { u: uid(), t: Date.now(), ...e };
  S.pending.push(e);
  run("pending", "readwrite", (s) => s.put(e, e.u)).catch((err) => console.error("save event", err));
  S.model.add(e);
  if (e.k !== "a" && !quiet) refresh();
  return e;
}

/** Undo an event, whether or not it was uploaded already. */
export function removeEvent(u) {
  const i = S.pending.findIndex((e) => e.u === u);
  if (i < 0 || S.pending[i].sending || S.pending[i].tried) { addEvent({ k: "x", r: u }); return; }
  S.pending.splice(i, 1);
  run("pending", "readwrite", (s) => s.delete(u)).catch((err) => console.error("drop event", err));
  const plain = S.model.events.get(u)?.k === "a";
  S.model.drop(u);
  if (!plain) refresh();
}

export function releaseEvents(us) {
  for (const e of S.pending) {
    if (!us.has(e.u) || !e.hold) continue;
    delete e.hold;
    run("pending", "readwrite", (s) => s.put(e, e.u)).catch(() => {});
  }
}

export async function pendingSent(us) {
  S.pending = S.pending.filter((e) => !us.has(e.u));
  await run("pending", "readwrite", (s) => { for (const u of us) s.delete(u); });
}

/** Replace everything not uploaded yet (going back to a backup copy). */
export async function setPending(list) {
  S.pending = list;
  await run("pending", "readwrite", (s) => { s.clear(); for (const e of list) s.put(e, e.u); });
}

/** Recompute from files + pending. */
export function rebuild(newBase = false) {
  if (newBase || !S.model) {
    if (!S.files["base.json"]) return;
    S.model = new Model(JSON.parse(S.files["base.json"].text));
  }
  const events = [];
  for (const [p, f] of Object.entries(S.files)) if (p.startsWith("log/")) events.push(...parseLog(f.text));
  S.model.load([...events, ...S.pending]);
  refresh();
}

// ---------------------------------------------------------------- indexes

export const IX = { cards: new Map(), decks: new Map(), children: new Map() };

function refresh() {
  const m = S.model;
  S.snap = { version: m.rev, cards: m.cards, decks: m.decks, cloze_mids: [] };
  IX.cards = m.index;
  IX.decks = new Map(m.decks.map((d) => [d.id, d]));
  IX.children = new Map();
  for (const d of m.decks) {
    const p = d.parent ?? 0;
    if (!IX.children.has(p)) IX.children.set(p, []);
    IX.children.get(p).push(d);
  }
  for (const fn of listeners) fn();
}

/** ids of a deck and all its subdecks */
export function deckTree(did) {
  const out = new Set([did]);
  const walk = (id) => (IX.children.get(id) || []).forEach((c) => { if (!out.has(c.id)) { out.add(c.id); walk(c.id); } });
  walk(did);
  return out;
}

/** deck-local stats bucket */
export function deckStats(did) {
  const k = String(did);
  if (!S.stats[k]) S.stats[k] = {};
  return S.stats[k];
}

/** Take over practice progress from another device (or the old app). */
export function mergeStats(other) {
  if (!other) return false;
  const mineReset = S.stats.resetAt || 0, reset = other.resetAt || 0;
  if (reset < mineReset) return false;
  const before = JSON.stringify(S.stats);
  if (reset > mineReset) S.stats = { resetAt: reset };
  for (const [k, v] of Object.entries(other)) {
    if (!v || typeof v !== "object") continue;
    const mine = (S.stats[k] ||= {});
    for (const [f, x] of Object.entries(v)) {
      if (k === "grammar") {
        const a = mine[f];
        mine[f] = a ? { ...(a.at >= x.at ? a : x), best: Math.max(a.best || 0, x.best || 0), runs: Math.max(a.runs || 0, x.runs || 0) } : x;
      } else if (f === "learn") {
        mine.learn ||= {};
        for (const [c, l] of Object.entries(x)) mine.learn[c] = Math.max(mine.learn[c] || 0, l);
      } else if (typeof x === "number") mine[f] = mine[f] === undefined ? x : f === "matchBest" ? Math.min(mine[f], x) : Math.max(mine[f], x);
      else mine[f] ??= x;
    }
  }
  if (JSON.stringify(S.stats) === before) return false;
  kvSet("stats", S.stats).catch(() => {});
  return true;
}
