// Pictures, audio and video: kept in the browser's cache for offline use.
// Cards refer to them as "media:<name>"; here the names become real files.

import { kvGet, kvSet } from "./db.js";

export const MEDIA_CACHE = "ankivan-media-gh1";
const AUDIO = /\.(mp3|wav|ogg|m4a|aac|flac|opus)$/i;
const MIME = { mp3: "audio/mpeg", wav: "audio/wav", ogg: "audio/ogg", m4a: "audio/mp4", aac: "audio/aac", png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg", gif: "image/gif", webp: "image/webp", svg: "image/svg+xml", mp4: "video/mp4", m4v: "video/mp4", mov: "video/quicktime", webm: "video/webm" };
const PIXEL = "data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==";
const urls = new Map();

// Moved-from-Anki media come in a few big packs, kept whole (thousands of
// separate cache entries are slow): name -> [pack file, offset, length]
let index = null;
async function packed() {
  if (!index) {
    index = new Map();
    for (const [file, list] of Object.entries((await kvGet("packs")) || {})) for (const [n, at, len] of list) index.set(n, [file, at, len]);
  }
  return index;
}

/** Keep a pack: 4 bytes header length, JSON [[name, size]...], then the files. */
export async function storePack(file, bytes) {
  const n = new DataView(bytes).getUint32(0, true);
  let at = 4 + n;
  const list = JSON.parse(new TextDecoder().decode(new Uint8Array(bytes, 4, n))).map(([name, len]) => [name, at, (at += len, len)]);
  await (await caches.open(MEDIA_CACHE)).put(packKey(file), new Response(bytes));
  await kvSet("packs", { ...((await kvGet("packs")) || {}), [file]: list });
  index = null;
  return list.length;
}

const packKey = (file) => new URL("mediapack/" + file, document.baseURI).href;
const keyOf = (name) => new URL("media/" + encodeURIComponent(name), document.baseURI).href;
export const typeOf = (name) => MIME[name.split(".").pop().toLowerCase()] || "application/octet-stream";

export async function storeMedia(name, data) {
  const blob = new Blob([data], { type: typeOf(name) });
  const cache = await caches.open(MEDIA_CACHE);
  await cache.put(keyOf(name), new Response(blob, { headers: { "Content-Type": typeOf(name) } }));
  if (!AUDIO.test(name)) show(name, blob);
}

export async function haveMedia() {
  const cache = await caches.open(MEDIA_CACHE);
  const have = new Set(), files = new Set();
  for (const r of await cache.keys()) {
    const p = new URL(r.url).pathname;
    if (p.includes("/mediapack/")) files.add(p.split("/").pop());
    else have.add(decodeURIComponent(p.split("/media/").pop()));
  }
  for (const [n, [file]] of await packed()) if (files.has(file)) have.add(n);
  return have;
}

/** A file of the repository's media folder as it was downloaded, or null. */
export async function rawMedia(path) {
  const name = path.split("/").pop();
  const r = await (await caches.open(MEDIA_CACHE)).match(path.startsWith("media/u/") ? keyOf(name) : packKey(name));
  return r ? r.arrayBuffer() : null;
}

export async function readMedia(name) {
  const cache = await caches.open(MEDIA_CACHE);
  const own = await cache.match(keyOf(name));
  if (own) return own.blob();
  const p = (await packed()).get(name);
  const r = p && (await cache.match(packKey(p[0])));
  return r ? (await r.blob()).slice(p[1], p[1] + p[2], typeOf(name)) : null;
}

function show(name, blob) {
  if (urls.has(name)) return;
  const url = URL.createObjectURL(blob);
  urls.set(name, url);
  // pictures that were waiting for their file
  document.querySelectorAll("[data-m]").forEach((el) => { if (el.dataset.m === encodeURIComponent(name)) { el.src = url; delete el.dataset.m; } });
}

/** Pictures and videos must be ready before a card is drawn. */
export async function preload(have) {
  for (const n of have || (await haveMedia())) {
    if (AUDIO.test(n) || urls.has(n)) continue;
    const b = await readMedia(n);
    if (b) show(n, b);
  }
}

export function resolveMedia(html) {
  return html.replace(/src="media:([^"]*)"/g, (m, enc) => {
    let name = enc;
    try { name = decodeURIComponent(enc); } catch { /* keep */ }
    const u = urls.get(name);
    return u ? `src="${u}"` : `src="${PIXEL}" data-m="${enc}"`;
  });
}
