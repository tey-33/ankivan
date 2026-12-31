// Small shared helpers.
import { resolveMedia } from "./media.js";

export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

/** h("div.cls#id", {onclick, html, text, ...attrs}, ...children) */
export function h(tag, props = {}, ...children) {
  const m = tag.match(/^([a-z0-9-]+)?((?:[.#][\w-]+)*)$/i);
  const el = document.createElement(m[1] || "div");
  for (const part of m[2].match(/[.#][\w-]+/g) || []) {
    if (part[0] === ".") el.classList.add(part.slice(1));
    else el.id = part.slice(1);
  }
  for (const [k, v] of Object.entries(props || {})) {
    if (v === undefined || v === null || v === false) continue;
    if (k === "html") el.innerHTML = v;
    else if (k === "text") el.textContent = v;
    else if (k === "style" && typeof v === "object") {
      for (const [sk, sv] of Object.entries(v)) {
        if (sk.startsWith("--")) el.style.setProperty(sk, sv);
        else el.style[sk] = sv;
      }
    }
    else if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
    else if (k in el && typeof v !== "string") el[k] = v;
    else el.setAttribute(k, v === true ? "" : v);
  }
  for (const c of children.flat()) {
    if (c === null || c === undefined || c === false) continue;
    el.append(c instanceof Node ? c : document.createTextNode(String(c)));
  }
  return el;
}

export function esc(s) {
  return String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

export function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export const sample = (arr, n) => shuffle(arr).slice(0, n);
export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
export const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

/** Strip card markup that must not leak into our page (styles/scripts). */
export function safeHtml(html) {
  return resolveMedia(String(html || ""))
    .replace(/<(style|script)[^>]*>[\s\S]*?<\/\1>/gi, "")
    .replace(/<(link|meta)[^>]*>/gi, "");
}

/** Rich card content for inline display. */
export function rich(html, cls = "") {
  return h("div.rich" + (cls ? "." + cls : ""), { html: safeHtml(html) || "<span class='muted'>(порожньо)</span>" });
}

// ---------------------------------------------------------------- answers

/**
 * Canonical form for comparing typed answers. Strict about letters, umlauts,
 * ß and endings. Ignores only: spaces, punctuation other than "-", apostrophe
 * styles, the case of the very first letter, and the umlaut mark of a plural
 * marker ("-\u0308e" may be typed as "-e": there is no such key).
 */
export function normalize(s) {
  let t = String(s || "")
    .normalize("NFC")
    .replace(/[\u2010-\u2014\u2212]/g, "-")
    .replace(/-\s*[\u0308\u00a8]/g, "-")
    .replace(/[\u0308\u00a8]\s*-/g, "-")
    .replace(/[\u2018\u2019'`\u02bc]/g, "")
    .replace(/[^\p{L}\p{N}\p{M}-]+/gu, " ")
    .replace(/\s*-\s*/g, " -")
    .replace(/\s+/g, " ")
    .trim();
  return t.charAt(0).toLowerCase() + t.slice(1);
}

export function levenshtein(a, b) {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    for (let j = 1; j <= b.length; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    prev = cur;
  }
  return prev[b.length];
}

/** Typed answer check: "exact" or "wrong". Word for word, see normalize(). */
export function checkTyped(typed, expected) {
  const t = normalize(typed);
  if (!t) return "wrong";
  const full = String(expected || "");
  const variants = new Set();
  const add = (x) => {
    const v = normalize(x);
    if (v) variants.add(v);
    const bare = normalize(x.replace(/\([^)]*\)/g, " ")); // "(...)" is optional
    if (bare) variants.add(bare);
  };
  add(full);
  // alternatives: "a / b", "a; b", "a або b", and "a, b" -- but a comma before
  // a plural marker ("die Kraft, -\u0308e") belongs to the word
  const SEP = /[;/|]| або | or |,(?!\s*[-\u2010-\u2014\u0308\u00a8])/;
  for (const part of full.split(SEP)) add(part);
  // a separator inside "(...)" must not cut a word off from its note
  for (const part of full.replace(/\([^)]*\)/g, " ").split(SEP)) add(part);
  // ignore a leading English "to"/"the"/"a"
  const strip = (x) => x.replace(/^(the|a|an|to) /, "");
  for (const v of variants) {
    if (t === v || strip(t) === strip(v)) return "exact";
  }
  return "wrong";
}

export function fmtTime(ms) {
  const s = ms / 1000;
  if (s < 60) return s.toFixed(1) + " с";
  return Math.floor(s / 60) + ":" + String(Math.floor(s % 60)).padStart(2, "0");
}

export function plural(n, one, few, many) {
  const m10 = n % 10, m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return `${n} ${one}`;
  if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return `${n} ${few}`;
  return `${n} ${many}`;
}

export function vibrate(ms = 15) {
  try { navigator.vibrate?.(ms); } catch { /* iOS has no vibrate */ }
}

export function confetti(container) {
  const colors = ["#19c39c", "#ffb547", "#ff6b8b", "#6aa8ff", "#b18cff"];
  const box = h("div.confetti");
  for (let i = 0; i < 70; i++) {
    box.append(h("i", {
      style: {
        left: Math.random() * 100 + "%",
        background: colors[i % colors.length],
        animationDelay: Math.random() * 0.6 + "s",
        animationDuration: 1.6 + Math.random() * 1.4 + "s",
        transform: `rotate(${Math.random() * 360}deg)`,
      },
    }));
  }
  container.append(box);
  setTimeout(() => box.remove(), 3500);
}

/** replaceChildren that skips null/false entries (like h() does). */
export function fill(el, ...kids) {
  el.replaceChildren(...kids.flat().filter((k) => k !== null && k !== undefined && k !== false));
}
