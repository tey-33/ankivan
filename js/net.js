// Sync with the private GitHub repository that holds the data.
//
//   base.json                 decks and cards moved from Anki
//   log/<device>-<month>.jsonl  everything done on one device, append-only
//   state/<device>.json       practice progress (records, grammar)
//   media/pack-*.bin, media/u/*  sounds and pictures
//
// Each device writes only its own files, so two devices never overwrite each other.

import { S, save, putFile, dropFile, rebuild, mergeStats, parseLog, pendingSent, setPending } from "./store.js";
import { haveMedia, storeMedia, storePack, readMedia, rawMedia, preload } from "./media.js";
import { kvGet, kvSet } from "./db.js";
import { backup } from "./backup.js";
import { widgetData } from "./widget-data.js";

export const net = {
  online: null, syncing: false, error: null, damage: null,
  lastSync: Number(localStorage.getItem("ankivan_last_sync") || 0),
  media: { total: 0, cached: 0, running: false },
  listeners: new Set(),
};

export class AuthError extends Error {}
export class DamageError extends Error {}

export const repo = () => localStorage.getItem("ankivan_repo")
  || (location.hostname.endsWith(".github.io") ? location.hostname.split(".")[0] : "tey-33") + "/ankivan-data";
export const token = () => localStorage.getItem("ankivan_token") || "";
export const setToken = (t) => (t ? localStorage.setItem("ankivan_token", t) : localStorage.removeItem("ankivan_token"));

const device = (() => {
  let d = localStorage.getItem("ankivan_device");
  if (!d) {
    d = (/iPhone|Android/i.test(navigator.userAgent) ? "phone" : "pc") + "-" + Math.random().toString(36).slice(2, 8);
    localStorage.setItem("ankivan_device", d);
  }
  return d;
})();

function notify() { for (const fn of net.listeners) { try { fn(); } catch (e) { console.error(e); } } }
export const onNet = (fn) => { net.listeners.add(fn); return () => net.listeners.delete(fn); };

async function gh(path, { method = "GET", body, raw, etag, timeout = 30000 } = {}) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeout);
  try {
    let r;
    try {
      r = await fetch(`https://api.github.com/repos/${repo()}/${path}`, {
        method, signal: ctrl.signal, cache: "no-store",
        headers: {
          Authorization: "Bearer " + token(),
          Accept: raw ? "application/vnd.github.raw" : "application/vnd.github+json",
          ...(etag ? { "If-None-Match": etag } : {}),
        },
        body: body && JSON.stringify(body),
      });
    } catch {
      net.online = false;
      throw new Error("offline");
    }
    net.online = true;
    if (r.status === 304) return { same: true };
    if (r.status === 401) throw new AuthError("Ключ GitHub неправильний або його термін закінчився");
    if (!r.ok) {
      const e = new Error((await r.json().catch(() => ({}))).message || `HTTP ${r.status}`);
      e.status = r.status;
      if (r.status === 404 && path.startsWith("git/trees")) throw new AuthError("Ключ не має доступу до репозиторію ankivan-data");
      if (r.status === 403 && /not accessible/i.test(e.message)) throw new AuthError("Ключу бракує дозволу Contents: Read and write");
      throw e;
    }
    if (raw === "bytes") return { bytes: await r.arrayBuffer() };
    if (raw) return { text: await r.text() };
    return { data: await r.json(), etag: r.headers.get("ETag") };
  } finally { clearTimeout(timer); }
}

function b64(data) {
  const bytes = typeof data === "string" ? new TextEncoder().encode(data) : new Uint8Array(data);
  let s = "";
  for (let i = 0; i < bytes.length; i += 32768) s += String.fromCharCode(...bytes.subarray(i, i + 32768));
  return btoa(s);
}

let tree = null; // { etag, files: {path: sha} }

/** Write one file; `merge(remoteText)` rebuilds it if someone wrote meanwhile. */
async function write(path, content, sha, merge) {
  for (let i = 0; ; i++) {
    try {
      const r = await gh("contents/" + path.split("/").map(encodeURIComponent).join("/"), {
        method: "PUT", timeout: 180000, body: { message: "sync", content: b64(content), ...(sha ? { sha } : {}) },
      });
      if (tree) tree.files[path] = r.data.content.sha;
      return { sha: r.data.content.sha, content };
    } catch (e) {
      if (i >= 3 || ![409, 422].includes(e.status)) throw e;
      await new Promise((ok) => setTimeout(ok, 300 + Math.random() * 900));
      try {
        sha = (await gh("contents/" + path)).data.sha;
        if (merge) content = merge((await gh("git/blobs/" + sha, { raw: true })).text);
      } catch (e2) {
        if (e2.status !== 404) throw e2;
        sha = undefined;
      }
    }
  }
}

// ---------------------------------------------------------------- pull

const isText = (p) => p === "base.json" || p.startsWith("log/") || p.startsWith("state/");
const mediaOf = (files) => Object.fromEntries(Object.entries(files).filter(([p]) => p.startsWith("media/")));
let texts = {}; // downloaded but not accepted yet: sha -> text

/** Ask GitHub what is there now. */
async function look() {
  tree ||= (await kvGet("tree")) || null;
  if (tree?.repo !== repo()) tree = null;
  known ||= (await kvGet("mediaKnown")) || mediaOf(tree?.files || {});
  const r = await gh("git/trees/main?recursive=1", { etag: tree?.etag });
  if (r.same) return;
  if (r.data.truncated) throw new Error("Список файлів на GitHub неповний");
  tree = { repo: repo(), etag: r.etag, files: Object.fromEntries(r.data.tree.filter((f) => f.type === "blob").map((f) => [f.path, f.sha])) };
}
let known = null; // media files seen in the repository: path -> sha

async function download() {
  const want = Object.keys(tree.files).filter((p) => isText(p) && S.files[p]?.sha !== tree.files[p]);
  const got = {};
  await Promise.all(want.map(async (p) => {
    const sha = tree.files[p];
    got[p] = texts[sha] ??= (await gh("git/blobs/" + sha, { raw: true, timeout: 120000 })).text;
  }));
  return got;
}

/**
 * Files that lost something this device still has. The app only ever adds:
 * log lines, notes and media never disappear by themselves, so this means
 * someone else wrote to the repository (a stolen key) or went back to a copy.
 */
function findDamage(got) {
  const bad = [];
  for (const [p, f] of Object.entries(S.files)) {
    if (p !== "base.json" && !p.startsWith("log/")) continue;
    if (!tree.files[p]) { bad.push(p); continue; }
    if (got[p] === undefined) continue;
    if (p === "base.json") {
      try {
        const ids = new Set(JSON.parse(got[p]).notes.map((n) => n.id));
        if (JSON.parse(f.text).notes.some((n) => !ids.has(n.id))) bad.push(p);
      } catch { bad.push(p); }
    } else {
      const have = new Set(parseLog(got[p]).map((e) => e.u));
      if (parseLog(f.text).some((e) => !have.has(e.u))) bad.push(p);
    }
  }
  if (S.model) for (const [p, sha] of Object.entries(known)) if (tree.files[p] !== sha) bad.push(p);
  return bad;
}

const copyNow = (force) => backup(force).catch((e) => console.warn("backup", e));

async function pull(accept) {
  await copyNow(accept); // before anything from outside touches the device
  await look();
  let got = await download(), bad = findDamage(got);
  // Right after a write GitHub can still show the state before it.
  for (let i = 0; i < 2 && bad.length && !accept && !net.damage; i++) {
    await new Promise((ok) => setTimeout(ok, 2500));
    tree.etag = undefined;
    await look();
    got = await download();
    bad = findDamage(got);
  }
  net.damage = bad.length && !accept ? bad : null;
  if (net.damage) throw new DamageError("У сховищі на GitHub зникла частина даних. Синхронізацію зупинено, на цьому пристрої все ціле");
  if (!tree.files["base.json"]) throw new Error("У репозиторії немає base.json");
  await apply(got);
}

/** Take over the downloaded files. */
async function apply(got) {
  let base = false, logs = false;
  if (got["base.json"] !== undefined) await copyNow(true);
  await Promise.all(Object.entries(got).map(async ([p, text]) => {
    await putFile(p, tree.files[p], text);
    if (p === "base.json") base = true;
    else if (p.startsWith("log/")) logs = true;
    else if (p !== `state/${device}.json`) { try { mergeStats(JSON.parse(text)); } catch { /* ignore */ } }
  }));
  for (const p of Object.keys(S.files)) if (!tree.files[p]) { await dropFile(p); logs = true; }
  texts = {};
  known = mediaOf(tree.files);
  await kvSet("mediaKnown", known);
  await kvSet("tree", tree);
  if (base || logs || !S.model) rebuild(base);
}

// ---------------------------------------------------------------- push

const HOLD = 15 * 60_000; // answers of a running portion can still change

async function push() {
  for (const name of [...S.uploads]) {
    const blob = await readMedia(name);
    if (blob) {
      const path = "media/u/" + name;
      if (!tree.files[path]) await write(path, await blob.arrayBuffer());
    }
    S.uploads = S.uploads.filter((n) => n !== name);
    await save("uploads");
  }
  const now = Date.now();
  const batch = S.pending.filter((e) => !(e.hold && now - e.t < HOLD));
  if (batch.length) {
    batch.forEach((e) => (e.sending = true));
    try {
      const path = `log/${device}-${new Date().toISOString().slice(0, 7)}.jsonl`;
      const lines = batch.map(({ hold, sending, tried, ...e }) => JSON.stringify(e));
      const join = (old) => {
        const have = new Set(parseLog(old).map((e) => e.u));
        const add = lines.filter((l) => !have.has(JSON.parse(l).u));
        return (old && !old.endsWith("\n") ? old + "\n" : old || "") + add.map((l) => l + "\n").join("");
      };
      const mine = S.files[path];
      const done = await write(path, join(mine?.text), mine?.sha, join);
      await putFile(path, done.sha, done.content);
      await pendingSent(new Set(batch.map((e) => e.u)));
    } catch (e) {
      batch.forEach((x) => (x.tried = true)); // it may have arrived after all
      throw e;
    } finally {
      batch.forEach((e) => delete e.sending);
    }
  }
  if ((S.stats.changed || 0) > ((await kvGet("statsSent")) || 0)) {
    const path = `state/${device}.json`, at = S.stats.changed;
    const text = JSON.stringify(S.stats);
    const done = await write(path, text, tree.files[path], () => text);
    await putFile(path, done.sha, text);
    await kvSet("statsSent", at);
  }
  // Also before the first answer: the widget needs the file to show anything.
  if (batch.length || !tree.files["widget.json"]) {
    const text = JSON.stringify(widgetData());
    await write("widget.json", text, tree.files["widget.json"], () => text).catch((e) => {
      if (e instanceof AuthError) throw e;
      console.warn("widget", e);
    });
  }
  await kvSet("tree", tree);
}

let running = null, again = false;

/** Full cycle: pull, push, media. Safe to call often. */
export function syncNow({ quiet = true, accept = false } = {}) {
  if (running && accept) return running.catch(() => {}).then(() => syncNow({ quiet, accept }));
  if (running) { again = true; return running; }
  // Checked before `running` is set: a throw before the first await would run
  // `finally` first and leave the rejected promise in `running` for good.
  if (!token()) return Promise.reject(new AuthError("Немає ключа GitHub"));
  return job(async () => {
    do { again = false; await pull(accept); await push(); } while (again);
    await copyNow();
  }, quiet);
}

/** One job with the repository at a time. */
function job(work, quiet) {
  running = (async () => {
    net.syncing = true;
    notify();
    try {
      await work();
      net.error = null;
      net.lastSync = Date.now();
      localStorage.setItem("ankivan_last_sync", String(net.lastSync));
      cacheMedia();
      return true;
    } catch (e) {
      net.error = e.message === "offline" ? null : e.message;
      if (!quiet || e instanceof AuthError) throw e;
      return false;
    } finally {
      net.syncing = false;
      running = null;
      notify();
    }
  })();
  return running;
}

// ---------------------------------------------------------------- repair

async function alone(work) {
  while (running) await running.catch(() => {});
  if (!token()) throw new AuthError("Немає ключа GitHub");
  return job(work, false);
}

/** Put back media files that disappeared or were changed. Returns how many this device lacks. */
async function repairMedia() {
  let lost = 0;
  for (const [p, sha] of Object.entries(known)) {
    if (tree.files[p] === sha) continue;
    const bytes = await rawMedia(p);
    if (bytes) await write(p, bytes, tree.files[p]);
    else lost++;
  }
  return lost;
}

/** Put back what disappeared from the repository; newer additions stay. */
export async function repair() {
  let lost = 0;
  await alone(async () => {
    await copyNow(true);
    await look();
    const got = await download();
    for (const p of findDamage(got)) {
      if (!S.files[p]) continue; // media, below
      let text = S.files[p].text;
      if (p !== "base.json" && got[p]) {
        const have = new Set(parseLog(text).map((e) => e.u));
        text += parseLog(got[p]).filter((e) => e.u && !have.has(e.u)).map((e) => JSON.stringify(e) + "\n").join("");
      }
      const done = await write(p, text, tree.files[p]);
      await putFile(p, done.sha, text);
      delete got[p];
    }
    lost = await repairMedia();
    await apply(got);
    net.damage = null;
    rebuild(true);
    await push();
  });
  return lost;
}

/** Make the repository and this device look like the copy `b` (from openBackup). */
export async function restore(b) {
  await alone(async () => {
    await backup(true); // the way back; without it better not start
    await look();
    for (const p of Object.keys(tree.files)) {
      if (p.startsWith("log/") && !b.files[p]) await putFile(p, (await write(p, "\n", tree.files[p])).sha, "\n");
    }
    for (const [p, f] of Object.entries(b.files)) {
      if (tree.files[p] !== f.sha) await write(p, f.text, tree.files[p]);
      await putFile(p, f.sha, f.text);
    }
    await repairMedia();
    await setPending(b.pending);
    S.stats = { ...structuredClone(b.stats), resetAt: Date.now() };
    await save("stats");
    texts = {};
    known = mediaOf(tree.files);
    await kvSet("mediaKnown", known);
    net.damage = null;
    rebuild(true);
    await push();
    const text = JSON.stringify(widgetData());
    await write("widget.json", text, tree.files["widget.json"], () => text).catch((e) => console.warn("widget", e));
    await kvSet("tree", tree);
  });
}

// ---------------------------------------------------------------- media

let mediaJob = null;
export function cacheMedia() {
  if (mediaJob || !("caches" in window) || !S.model || !token()) return mediaJob;
  mediaJob = (async () => {
    net.media.running = true;
    try {
      const have = await haveMedia();
      const want = S.model.media();
      net.media.total = want.size;
      net.media.cached = [...want].filter((n) => have.has(n)).length;
      notify();
      if (net.media.cached < want.size) {
        tree ||= await kvGet("tree");
        if (!tree) return;
        for (const p of S.model.base.packs) {
          if (!p.names.some((n) => want.has(n) && !have.has(n)) || !tree.files["media/" + p.file]) continue;
          await storePack(p.file, (await gh("git/blobs/" + tree.files["media/" + p.file], { raw: "bytes", timeout: 180000 })).bytes);
          for (const x of p.names) have.add(x);
          net.media.cached = [...want].filter((x) => have.has(x)).length;
          notify();
        }
        for (const n of want) {
          const sha = tree.files["media/u/" + n];
          if (have.has(n) || !sha) continue;
          await storeMedia(n, (await gh("git/blobs/" + sha, { raw: "bytes", timeout: 180000 })).bytes);
          net.media.cached++;
          notify();
        }
      }
      await preload();
    } catch (e) {
      console.warn("media", e.message);
    } finally {
      net.media.running = false;
      mediaJob = null;
      notify();
    }
  })();
  return mediaJob;
}
