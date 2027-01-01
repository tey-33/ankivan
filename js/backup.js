// Backup copies kept on this device, out of reach of the GitHub key.
// One a day; texts are stored once per version ("bk:<sha>"), so a copy of an
// unchanged deck costs next to nothing.

import { S } from "./store.js";
import { kvGet, kvSet, run } from "./db.js";

const DAY = 86400_000;
const clean = ({ hold, sending, tried, ...e }) => e;
const same = (a, b) => JSON.stringify([a.files, a.stats, a.pending]) === JSON.stringify([b.files, b.stats, b.pending]);

/** Newest first: { at, files: {path: sha}, stats, pending } */
export const listBackups = async () => (await kvGet("backups")) || [];

/** Every day for a week, then one a week for two months, then one a month for a year. */
export function thin(list, now = Date.now()) {
  const seen = new Set();
  return list.filter((b, i) => {
    const age = (now - b.at) / DAY;
    if (i === 0 || age < 7) return true;
    if (age > 366) return false;
    const key = age < 60 ? "w" + Math.floor(b.at / (7 * DAY)) : "m" + new Date(b.at).toISOString().slice(0, 7);
    return !seen.has(key) && seen.add(key);
  });
}

/** Copy of what is on the device now. Without `force` only once a day. */
export async function backup(force = false) {
  if (!S.files["base.json"]) return;
  const list = await listBackups();
  if (!force && list[0] && new Date(list[0].at).toDateString() === new Date().toDateString()) return;
  const keep = Object.entries(S.files).filter(([p]) => p === "base.json" || p.startsWith("log/"));
  const b = { at: Date.now(), files: Object.fromEntries(keep.map(([p, f]) => [p, f.sha])), stats: structuredClone(S.stats), pending: S.pending.map(clean) };
  const have = new Set(list.flatMap((x) => Object.values(x.files)));
  for (const [, f] of keep) if (!have.has(f.sha)) await kvSet("bk:" + f.sha, f.text);
  const next = thin(list[0] && same(list[0], b) ? [b, ...list.slice(1)] : [b, ...list]);
  await kvSet("backups", next);
  const used = new Set(next.flatMap((x) => Object.values(x.files)));
  await run("kv", "readwrite", (s) => { for (const sha of have) if (!used.has(sha)) s.delete("bk:" + sha); });
}

/** The same with the texts: { at, files: {path: {sha, text}}, stats, pending } */
export async function openBackup(b) {
  const files = {};
  for (const [p, sha] of Object.entries(b.files)) {
    const text = await kvGet("bk:" + sha);
    if (text === undefined) throw new Error("Копія пошкоджена");
    files[p] = { sha, text };
  }
  return { ...b, files };
}

// ---------------------------------------------------------------- as a file

export async function backupFile() {
  await backup(true);
  const b = await openBackup((await listBackups())[0]);
  const files = Object.fromEntries(Object.entries(b.files).map(([p, f]) => [p, f.text]));
  return new File([JSON.stringify({ ankivan: 1, at: b.at, files, stats: b.stats, pending: b.pending })],
    `ankivan-${new Date(b.at).toISOString().slice(0, 10)}.json`, { type: "application/json" });
}

async function gitSha(text) {
  const body = new TextEncoder().encode(text);
  const head = new TextEncoder().encode(`blob ${body.length}\0`);
  const all = new Uint8Array(head.length + body.length);
  all.set(head);
  all.set(body, head.length);
  return [...new Uint8Array(await crypto.subtle.digest("SHA-1", all))].map((x) => x.toString(16).padStart(2, "0")).join("");
}

export async function readBackupFile(file) {
  const bad = new Error("Це не файл копії Ankivan");
  let o, base;
  try { o = JSON.parse(await file.text()); base = JSON.parse(o.files["base.json"]); } catch { throw bad; }
  if (o.ankivan !== 1 || !Array.isArray(base.notes) || !Array.isArray(base.decks)) throw bad;
  const files = {};
  for (const [p, text] of Object.entries(o.files)) {
    if (typeof text !== "string" || !/^(base\.json|log\/[\w-]+\.jsonl)$/.test(p)) throw bad;
    files[p] = { sha: await gitSha(text), text };
  }
  return { at: o.at, files, stats: o.stats || {}, pending: Array.isArray(o.pending) ? o.pending : [] };
}
